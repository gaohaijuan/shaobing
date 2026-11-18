import { BuildingId } from '../config/buildings';
import { GOLDEN, HEAT, TYCOON_AT } from '../config/balance';
import { upgradeDef, UPGRADES } from '../config/upgrades';
import { perkDef } from '../config/perks';
import { RouteId } from '../config/routes';
import { unitOf } from './format';
import {
    availableUpgrades, buildingCost, computeRates, goldenDurationMult, goldenIntervalMult,
    heatZone, isUpgradeUnlocked, offlineTerms, perkEffectsOf, prestigeOwed, rankIndex, Rates, upgradeCost,
} from './rules';
import { Buff, GameState, newGame, newRun } from './state';

export interface Rng {
    next(): number;
}

export const mathRng: Rng = { next: () => Math.random() };

export type GameEvent =
    | { type: 'rankUp'; rank: number }
    | { type: 'newUnit'; unit: string }
    | { type: 'tycoon' }
    | { type: 'goldenSpawn'; until: number }
    | { type: 'goldenMissed' }
    | { type: 'buffEnded'; kind: Buff['kind'] };

export type GoldenOutcome =
    | { kind: 'frenzy'; mult: number; seconds: number }
    | { kind: 'livestream'; mult: number; seconds: number }
    | { kind: 'bulkOrder'; coins: number };

export interface TapResult {
    gain: number;
    crit: boolean;
    burnt: boolean;
    heat: number;
}

export interface OfflineReport {
    seconds: number;
    coins: number;
    capped: boolean;
}

// Online ticks longer than this are not credited; the platform layer settles
// longer gaps (app hidden, device asleep) through settleOffline instead.
const MAX_TICK_MS = 10_000;

export class Game {
    readonly state: GameState;
    private readonly rng: Rng;
    private readonly hourOf: (now: number) => number;
    private events: GameEvent[] = [];

    // Transient: not saved.
    private heat = 0;
    private heatAt = 0;
    private burntUntil = 0;
    private goldenVisibleUntil: number | null = null;
    private offlineBonusAvailable = 0;

    constructor(opts: { state?: GameState; now: number; rng?: Rng; hourOf?: (now: number) => number }) {
        this.rng = opts.rng ?? mathRng;
        this.hourOf = opts.hourOf ?? (t => new Date(t).getHours());
        this.state = opts.state ?? newGame(opts.now, opts.now + GOLDEN.firstSpawnSec * 1000);
        this.heatAt = opts.now;
    }

    drainEvents(): GameEvent[] {
        const e = this.events;
        this.events = [];
        return e;
    }

    rates(now: number): Rates {
        return computeRates(this.state, { now, hour: this.hourOf(now) });
    }

    // Single entry point for income so every source updates the same totals.
    private earn(amount: number): void {
        if (!(amount > 0)) return;
        const perm = this.state.perm;
        const rankBefore = rankIndex(perm.lifetimeEarned);
        const unitBefore = unitOf(perm.lifetimeEarned);
        this.state.run.coins += amount;
        this.state.run.earned += amount;
        perm.lifetimeEarned += amount;
        const rankAfter = rankIndex(perm.lifetimeEarned);
        if (rankAfter > rankBefore) this.events.push({ type: 'rankUp', rank: rankAfter });
        const unitAfter = unitOf(perm.lifetimeEarned);
        if (unitAfter && unitAfter !== unitBefore) this.events.push({ type: 'newUnit', unit: unitAfter });
        if (perm.tycoonAt === null && perm.lifetimeEarned >= TYCOON_AT) {
            perm.tycoonAt = this.state.lastActiveAt;
            this.events.push({ type: 'tycoon' });
        }
    }

    tick(now: number): void {
        const dt = Math.min(Math.max(0, now - this.state.lastActiveAt), MAX_TICK_MS);
        // Credit production at the rate in effect at the start of the step;
        // ticks are short enough that buff edges do not matter.
        if (dt > 0) this.earn(this.rates(this.state.lastActiveAt).cps * dt / 1000);
        this.state.lastActiveAt = now;

        const kept: Buff[] = [];
        for (const b of this.state.buffs) {
            if (b.endsAt > now) kept.push(b);
            else this.events.push({ type: 'buffEnded', kind: b.kind });
        }
        this.state.buffs = kept;

        if (this.goldenVisibleUntil !== null && now >= this.goldenVisibleUntil) {
            this.goldenVisibleUntil = null;
            this.scheduleGolden(now);
            this.events.push({ type: 'goldenMissed' });
        }
        if (this.goldenVisibleUntil === null && now >= this.state.goldenNextAt) {
            this.goldenVisibleUntil = now + GOLDEN.visibleSec * 1000;
            this.events.push({ type: 'goldenSpawn', until: this.goldenVisibleUntil });
        }
    }

    // ---- Heat and taps ----

    heatAtTime(now: number): number {
        const dt = Math.max(0, now - this.heatAt) / 1000;
        return Math.max(0, this.heat - HEAT.decayPerSec * dt);
    }

    isBurnt(now: number): boolean {
        return now < this.burntUntil;
    }

    tap(now: number): TapResult {
        this.heat = this.heatAtTime(now);
        this.heatAt = now;
        const click = this.rates(now).click;
        let gain: number;
        let crit = false;
        let burnt = false;
        if (this.isBurnt(now)) {
            burnt = true;
            gain = click * HEAT.burntMult;
        } else {
            this.heat += HEAT.perTap;
            const zone = heatZone(this.state);
            if (this.heat >= HEAT.burnAt) {
                burnt = true;
                this.burntUntil = now + HEAT.burntSeconds * 1000;
                this.heat = HEAT.resetAfterBurn;
                gain = click * HEAT.burntMult;
            } else if (this.heat >= zone.min && this.heat <= zone.max) {
                crit = true;
                gain = click * zone.crit;
            } else {
                gain = click;
            }
        }
        this.state.run.clicks++;
        this.state.perm.lifetimeClicks++;
        this.earn(gain);
        return { gain, crit, burnt, heat: this.heat };
    }

    // Long-press: steady taps at the lower edge of the golden zone, never crits.
    hold(now: number, dtSec: number): number {
        if (this.isBurnt(now)) return 0;
        this.heat = heatZone(this.state).min - 0.01;
        this.heatAt = now;
        const gain = this.rates(now).click * HEAT.holdTapsPerSec * dtSec;
        this.earn(gain);
        return gain;
    }

    // ---- Purchases ----

    buyBuilding(id: BuildingId, qty = 1): boolean {
        const cost = buildingCost(this.state, id, qty);
        if (qty < 1 || cost > this.state.run.coins) return false;
        this.state.run.coins -= cost;
        this.state.run.buildings[id] += qty;
        return true;
    }

    buyUpgrade(id: string): boolean {
        const def = upgradeDef(id);
        if (!def || this.state.run.upgrades.includes(id) || !isUpgradeUnlocked(this.state, def)) return false;
        const cost = upgradeCost(this.state, def);
        if (cost > this.state.run.coins) return false;
        this.state.run.coins -= cost;
        this.state.run.upgrades.push(id);
        return true;
    }

    availableUpgrades() {
        return availableUpgrades(this.state);
    }

    // ---- Golden shaobing ----

    goldenVisible(): number | null {
        return this.goldenVisibleUntil;
    }

    private scheduleGolden(now: number): void {
        const span = GOLDEN.maxIntervalSec - GOLDEN.minIntervalSec;
        const sec = (GOLDEN.minIntervalSec + this.rng.next() * span) * goldenIntervalMult(this.state);
        this.state.goldenNextAt = now + sec * 1000;
    }

    clickGolden(now: number): GoldenOutcome | null {
        if (this.goldenVisibleUntil === null || now > this.goldenVisibleUntil) return null;
        this.goldenVisibleUntil = null;
        this.scheduleGolden(now);

        const fx = GOLDEN.effects;
        const total = fx.frenzy.weight + fx.livestream.weight + fx.bulkOrder.weight;
        let roll = this.rng.next() * total;
        const durMult = goldenDurationMult(this.state);
        if ((roll -= fx.frenzy.weight) < 0) {
            const seconds = fx.frenzy.durationSec * durMult;
            this.addBuff({ kind: 'frenzy', mult: fx.frenzy.mult, endsAt: now + seconds * 1000 });
            return { kind: 'frenzy', mult: fx.frenzy.mult, seconds };
        }
        if ((roll -= fx.livestream.weight) < 0) {
            const seconds = fx.livestream.durationSec * durMult;
            this.addBuff({ kind: 'livestream', mult: fx.livestream.clickMult, endsAt: now + seconds * 1000 });
            return { kind: 'livestream', mult: fx.livestream.clickMult, seconds };
        }
        const cps = this.rates(now).cps;
        const coins = Math.min(this.state.run.coins * fx.bulkOrder.coinsFrac, cps * fx.bulkOrder.cpsSeconds) + fx.bulkOrder.flat;
        this.earn(coins);
        return { kind: 'bulkOrder', coins };
    }

    // Same kind refreshes instead of stacking with itself; different kinds combine.
    private addBuff(buff: Buff): void {
        const existing = this.state.buffs.find(b => b.kind === buff.kind);
        if (existing) existing.endsAt = Math.max(existing.endsAt, buff.endsAt);
        else this.state.buffs.push(buff);
    }

    // ---- Offline ----

    // Credits the steady production for the time away. Call once on load and
    // on every return to the foreground; it consumes the gap, so the same span
    // can never be paid twice.
    settleOffline(now: number): OfflineReport {
        const gapSec = Math.max(0, now - this.state.lastActiveAt) / 1000;
        this.state.lastActiveAt = Math.max(this.state.lastActiveAt, now);
        // Temporary buffs belong to the online session that earned them.
        this.state.buffs = this.state.buffs.filter(b => b.endsAt > now);
        const { rate, capHours } = offlineTerms(this.state);
        const seconds = Math.min(gapSec, capHours * 3600);
        const coins = this.rates(now).baseCps * seconds * rate;
        this.earn(coins);
        // A repeated settlement with no gap (e.g. two onShow callbacks) must not
        // wipe the bonus the player has not claimed yet.
        if (seconds > 0) this.offlineBonusAvailable = coins;
        return { seconds, coins, capped: gapSec > seconds };
    }

    // Optional extra (e.g. after a rewarded ad): pays `extraMult` x the last
    // settlement, at most once per settlement.
    claimOfflineBonus(extraMult: number): number {
        const coins = this.offlineBonusAvailable * extraMult;
        this.offlineBonusAvailable = 0;
        this.earn(coins);
        return coins;
    }

    // ---- Prestige ----

    prestigePreview(): { gain: number; owed: number } {
        const owed = prestigeOwed(this.state.perm.lifetimeEarned);
        return { gain: owed - this.state.perm.prestigeClaimed, owed };
    }

    prestige(now: number, route: RouteId | null): boolean {
        const { gain } = this.prestigePreview();
        if (gain < 1) return false;
        const perm = this.state.perm;
        perm.prestigeClaimed += gain;
        perm.prestigePoints += gain;
        perm.prestigeCount++;
        perm.lastRunEarned = this.state.run.earned;

        const kept = perkEffectsOf(this.state, 'keepClickUpgrades').length > 0
            ? this.state.run.upgrades.filter(id => {
                const k = UPGRADES.find(u => u.id === id)?.effect.kind;
                return k === 'click' || k === 'clickCps';
            })
            : [];
        this.state.run = newRun(now, route);
        this.state.run.upgrades = kept;
        for (const e of perkEffectsOf(this.state, 'startBuildings')) {
            for (const [id, n] of Object.entries(e.buildings)) {
                this.state.run.buildings[id as BuildingId] += n ?? 0;
            }
        }
        for (const e of perkEffectsOf(this.state, 'startCoinsFrac')) {
            // Starting capital is a carry-over, not new sales: it does not count
            // toward lifetime earnings or recipe points.
            this.state.run.coins += perm.lastRunEarned * e.frac;
        }
        this.state.buffs = [];
        this.burntUntil = 0;
        this.heat = 0;
        return true;
    }

    buyPerk(id: string): boolean {
        const def = perkDef(id);
        const perm = this.state.perm;
        if (!def || perm.perks.includes(id)) return false;
        if (def.requires && !perm.perks.includes(def.requires)) return false;
        if (def.cost > perm.prestigePoints) return false;
        perm.prestigePoints -= def.cost;
        perm.perks.push(id);
        return true;
    }
}
