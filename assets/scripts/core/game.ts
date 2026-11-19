import { ItemId } from '../config/items';
import { ACHIEVEMENT_CHECK_SEC, CHOICE, GOLDEN, HOLD, TYCOON_AT } from '../config/balance';
import { COMBO, isSkillId } from '../config/craft';
import { STAFF } from '../config/items';
import { perkDef } from '../config/perks';
import { RouteId } from '../config/routes';
import { newlyReached } from './achievements';
import { unitOf } from './format';
import {
    computeRates, goldenDurationMult, goldenIntervalMult, levelCost, offlineTerms, tapTraits,
    perkEffectsOf, prestigeOwed, rankIndex, Rates, Target,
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
    | { type: 'buffEnded'; buff: Buff }
    | { type: 'achievement'; id: string }
    | { type: 'choice'; choice: ChoiceId };

export type ChoiceId = 'influencer' | 'poach';
export type ChoiceAnswer = 'accept' | 'decline';

export type ChoiceOutcome =
    | { kind: 'shoot'; fee: number; seconds: number }
    | { kind: 'declined' }
    | { kind: 'kept'; cost: number }
    | { kind: 'letGo'; refund: number; seconds: number }
    | { kind: 'cannotAfford'; cost: number };

export type GoldenOutcome =
    | { kind: 'frenzy'; mult: number; seconds: number }
    | { kind: 'livestream'; mult: number; seconds: number }
    | { kind: 'bulkOrder'; coins: number };

export interface TapResult {
    gain: number;
    // A lucky double tap (一铲双饼).
    double: boolean;
    // Current combo steps (手速连击); 0 without the skill.
    combo: number;
    // The tap called the golden shaobing (金手指).
    calledGolden: boolean;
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
    private combo = 0;
    private lastTapAt = -Infinity;
    private goldenVisibleUntil: number | null = null;
    private offlineBonusAvailable = 0;
    private achievementsAt = 0;
    private pendingChoice: ChoiceId | null = null;

    constructor(opts: { state?: GameState; now: number; rng?: Rng; hourOf?: (now: number) => number }) {
        this.rng = opts.rng ?? mathRng;
        this.hourOf = opts.hourOf ?? (t => new Date(t).getHours());
        this.state = opts.state ?? newGame(opts.now, opts.now + GOLDEN.firstSpawnSec * 1000);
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
        if (dt > 0) {
            const r = this.rates(this.state.lastActiveAt);
            const t = tapTraits(this.state);
            // The apprentice taps while the game is open (学徒代点), with lucky doubles on average.
            const autoTaps = t.autoTapsPerSec * (1 + t.doubleChance);
            this.earn((r.cps + r.click * autoTaps) * dt / 1000);
        }
        this.state.lastActiveAt = now;

        const kept: Buff[] = [];
        const ended: Buff[] = [];
        for (const b of this.state.buffs) (b.endsAt > now ? kept : ended).push(b);
        this.state.buffs = kept;
        for (const b of ended) {
            if (b.then) this.addBuff({ kind: 'frenzy', mult: b.then.mult, endsAt: now + b.then.seconds * 1000 });
            this.events.push({ type: 'buffEnded', buff: b });
        }
        this.tickChoice(dt);
        if (now - this.achievementsAt >= ACHIEVEMENT_CHECK_SEC * 1000) {
            this.achievementsAt = now;
            this.checkAchievements(now);
        }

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

    // ---- Achievements ----

    checkAchievements(now: number): void {
        for (const a of newlyReached(this.state, this.rates(now))) {
            this.state.perm.achievements.push(a.id);
            this.events.push({ type: 'achievement', id: a.id });
        }
    }

    // ---- Choice events ----

    get choicePending(): ChoiceId | null {
        return this.pendingChoice;
    }

    // Counts down online play only; a choice waits while one is pending.
    private tickChoice(dtMs: number): void {
        if (this.pendingChoice !== null) return;
        this.state.choiceInSec -= dtMs / 1000;
        if (this.state.choiceInSec > 0) return;
        const options = this.availableChoices();
        if (options.length === 0) {
            this.state.choiceInSec = CHOICE.minIntervalSec;
            return;
        }
        this.pendingChoice = options[Math.floor(this.rng.next() * options.length)];
        this.events.push({ type: 'choice', choice: this.pendingChoice });
    }

    private availableChoices(): ChoiceId[] {
        const out: ChoiceId[] = [];
        if (rankIndex(this.state.perm.lifetimeEarned) < CHOICE.minRank) return out;
        out.push('influencer');
        if (STAFF.some(s => this.state.run.levels[s.id] > 0)) out.push('poach');
        return out;
    }

    // Hosting fee for the influencer's shoot.
    influencerFee(now: number): number {
        return Math.ceil(this.rates(now).baseCps * CHOICE.influencer.feeCpsSec);
    }

    // Coins needed to keep the staff when a rival tries to poach them.
    poachKeepCost(now: number): number {
        return Math.ceil(this.rates(now).baseCps * CHOICE.poach.keepCostCpsSec);
    }

    answerChoice(now: number, answer: ChoiceAnswer): ChoiceOutcome | null {
        const choice = this.pendingChoice;
        if (choice === null) return null;
        let out: ChoiceOutcome;
        if (choice === 'influencer') {
            const c = CHOICE.influencer;
            if (answer === 'decline') out = { kind: 'declined' };
            else {
                const fee = this.influencerFee(now);
                if (fee > this.state.run.coins) return { kind: 'cannotAfford', cost: fee };
                this.state.run.coins -= fee;
                const rush = this.rng.next() < c.successChance ? { mult: c.rushMult, seconds: c.rushSec } : undefined;
                this.addBuff({ kind: 'shoot', mult: 1, endsAt: now + c.shootSec * 1000, then: rush });
                out = { kind: 'shoot', fee, seconds: c.shootSec };
            }
        } else {
            const c = CHOICE.poach;
            if (answer === 'accept') {
                const cost = this.poachKeepCost(now);
                if (cost > this.state.run.coins) return { kind: 'cannotAfford', cost };
                this.state.run.coins -= cost;
                out = { kind: 'kept', cost };
            } else {
                // The rival's compensation is not a sale: coins only.
                const refund = this.rates(now).baseCps * c.refundCpsSec;
                this.state.run.coins += refund;
                this.addBuff({ kind: 'staffCut', mult: c.cutMult, endsAt: now + c.cutSec * 1000 });
                out = { kind: 'letGo', refund, seconds: c.cutSec };
            }
        }
        this.pendingChoice = null;
        const span = CHOICE.maxIntervalSec - CHOICE.minIntervalSec;
        this.state.choiceInSec = CHOICE.minIntervalSec + this.rng.next() * span;
        return out;
    }

    // ---- Taps ----

    tap(now: number): TapResult {
        const t = tapTraits(this.state);
        this.combo = now - this.lastTapAt <= COMBO.windowMs ? Math.min(this.combo + 1, t.comboCap) : 0;
        this.lastTapAt = now;
        const double = this.rng.next() < t.doubleChance;
        const gain = this.rates(now).click * (1 + this.combo * COMBO.perStep) * (double ? 2 : 1);
        let calledGolden = false;
        if (this.goldenVisibleUntil === null && t.goldenCallChance > 0 && this.rng.next() < t.goldenCallChance) {
            this.state.goldenNextAt = Math.min(this.state.goldenNextAt, now);
            calledGolden = true;
        }
        this.state.run.clicks++;
        this.state.perm.lifetimeClicks++;
        this.earn(gain);
        return { gain, double, combo: this.combo, calledGolden };
    }

    // Long-press: steady taps at HOLD.tapsPerSec, lucky doubles on average,
    // no combo (a combo needs rhythm).
    hold(now: number, dtSec: number): number {
        const gain = this.rates(now).click * HOLD.tapsPerSec * (1 + tapTraits(this.state).doubleChance) * dtSec;
        this.earn(gain);
        return gain;
    }

    // ---- Purchases ----

    buyLevels(target: Target, qty = 1): boolean {
        const cost = levelCost(this.state, target, qty);
        if (qty < 1 || cost > this.state.run.coins) return false;
        this.state.run.coins -= cost;
        if (target === 'tap') this.state.run.tapLevel += qty;
        else if (isSkillId(target)) this.state.run.skills[target] += qty;
        else this.state.run.levels[target] += qty;
        return true;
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

        const keepShare = Math.max(0, ...perkEffectsOf(this.state, 'keepTapLevel').map(e => e.share));
        const keptTap = Math.floor(this.state.run.tapLevel * keepShare);
        this.state.run = newRun(now, route);
        for (const e of perkEffectsOf(this.state, 'startLevels')) {
            if (e.tap) this.state.run.tapLevel = Math.max(this.state.run.tapLevel, e.tap);
            for (const [id, n] of Object.entries(e.items)) {
                const key = id as ItemId;
                this.state.run.levels[key] = Math.max(this.state.run.levels[key], n ?? 0);
            }
        }
        this.state.run.tapLevel = Math.max(this.state.run.tapLevel, keptTap);
        for (const e of perkEffectsOf(this.state, 'startCoinsFrac')) {
            // Starting capital is a carry-over, not new sales: it does not count
            // toward lifetime earnings or recipe points.
            this.state.run.coins += perm.lastRunEarned * e.frac;
        }
        this.state.buffs = [];
        this.combo = 0;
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
