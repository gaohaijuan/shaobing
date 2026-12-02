import { FeatureId } from '../config/featureQueue';
import { advanceUnlocks, markSeen } from './featureQueue';
import { ItemId } from '../config/items';
import { ACHIEVEMENT_CHECK_SEC, CHOICE, GOLDEN, TYCOON_AT } from '../config/balance';
import { SHAOBING_KINDS } from '../config/collection';
import { AROMA, BLAZE, COMBO, CRIT, isSkillId, skillDef } from '../config/craft';
import { STAFF } from '../config/items';
import { perkCost, perkDef } from '../config/perks';
import { RouteId } from '../config/routes';
import { cardDef } from '../config/upgrades';
import { ingredientDef, PANTRY } from '../config/pantry';
import { cityDef, WORLD } from '../config/world';
import { researchDef } from '../config/lab';
import { PASS, PassReward } from '../config/pass';
import { FESTIVAL, FESTIVAL_STAGES } from '../config/festival';
import { dynastyPerkDef } from '../config/dynasty';
import { AD_BOX, ADS, BOOST } from '../config/ads';
import { DAILY_TASKS, DailyReward, EARN_TASK_MIN, GEM_SHOP, LOGIN_REWARDS, PRODUCTS, TaskKind, WEEKLY } from '../config/shop';
import { cardOwned, cardUnlocked } from './cards';
import { buildHours, cityStatus, coinSpeedBatch, coinSpeedOffer, nextStarCost, speedUpGems, worldUnlocked } from './world';
import { labUnlocked, studyCost, studyGems, studyMs, studyStatus } from './lab';
import { canClaimPass, PASS_MAX_XP, passLevel, passReward, PassTrack, passUnlocked, seasonOf } from './pass';
import { festivalDef, festivalOf, festivalOn, festivalRate, festivalUnlocked, stallCost } from './festival';
import { dynastyNodeState, dynastyUnlocked, medalsFor } from './dynasty';
import { addDrop, levelUpCost, marketFor, ofRarity, pantryUnlocked, PantryDrop, rarityFor } from './pantry';
import { newlyReached } from './achievements';
import { kindPrice, kindUnlocked } from './collection';
import { unitOf } from './format';
import {
    blazeRate, blazeSeconds, computeRates, dronesUnlocked, luckFactor, goldenDurationMult, goldenIntervalMult, goldenVisibleMult, holdTapsPerSec, isSkillVisible, levelCost,
    offlineTerms, tapTraits, perkEffectsOf, perkLevel, perkUnlocked, prestigeOwed, prestigeWorthwhile, rankIndex, Rates, recipeEarned, storyRank, Target,
} from './rules';
import { Buff, emptyCounts, FestivalState, GameState, newFestival, newGame, newPass, newRun } from './state';

export interface Rng {
    next(): number;
}

export const mathRng: Rng = { next: () => Math.random() };

export type GameEvent =
    | { type: 'rankUp'; rank: number }
    | { type: 'newUnit'; unit: string }
    | { type: 'tycoon' }
    // Rich enough for World's Richest, but branches are still to open.
    | { type: 'tycoonWaiting'; branchesLeft: number }
    // Gems in (delta > 0, source) or out (delta < 0, item), for analytics.
    | { type: 'gems'; delta: number; reason: string }
    | { type: 'collected'; kind: string }
    // A world branch finished building.
    | { type: 'branchOpened'; city: string }
    // A test kitchen study finished.
    | { type: 'studyDone'; id: string }
    // Season XP made a new pass level; a new season began.
    | { type: 'passLevel'; level: number }
    | { type: 'newSeason'; season: number }
    // A food festival began; festival coins reached a stage.
    | { type: 'festivalStarted' }
    | { type: 'festivalStage'; stage: number; grants: PassGrant[] }
    | { type: 'goldenSpawn'; until: number; box: DroneBox }
    | { type: 'goldenMissed' }
    | { type: 'buffEnded'; buff: Buff }
    | { type: 'achievement'; id: string }
    | { type: 'choice'; choice: ChoiceId }
    // 火力全开 tapped the shaobing.
    | { type: 'autoTap'; tap: TapResult }
    // The unlock queue opened a system (core/featureQueue).
    | { type: 'featureOpened'; id: FeatureId };

export interface PassGrant {
    reward: PassReward;
    gems: number;
    coins: number;
    drop: PantryDrop | null;
}

export type ChoiceId = 'influencer' | 'poach' | 'critic' | 'rain' | 'gamenight' | 'streetfest';
export const CHOICE_IDS: readonly ChoiceId[] = ['influencer', 'poach', 'critic', 'rain', 'gamenight', 'streetfest'];
export type ChoiceAnswer = 'accept' | 'decline';

export type ChoiceOutcome =
    | { kind: 'shoot'; fee: number; seconds: number }
    | { kind: 'declined' }
    | { kind: 'kept'; cost: number }
    | { kind: 'letGo'; refund: number; seconds: number }
    | { kind: 'cannotAfford'; cost: number }
    // The critic's review: stars and an all-production rush.
    | { kind: 'reviewed'; cost: number; stars: number; mult: number; seconds: number }
    // Riders sell x mult for a while (rain), or everything does (game night).
    | { kind: 'riders'; cost: number; mult: number; seconds: number }
    | { kind: 'rush'; cost: number; mult: number; seconds: number }
    | { kind: 'stall'; cost: number; coins: number };

export type GoldenOutcome =
    | { kind: 'frenzy'; mult: number; seconds: number }
    | { kind: 'livestream'; mult: number; seconds: number }
    | { kind: 'bulkOrder'; coins: number }
    // An ad box: the reward waits for claimAdBox.
    | { kind: 'adBox'; reward: AdReward };

export type DroneBox = 'plain' | 'ad';
export type AdReward = (typeof AD_BOX.rewards)[number]['kind'];
export type AdBoxOutcome =
    | { kind: 'coins'; coins: number }
    | { kind: 'rush'; mult: number; seconds: number }
    | { kind: 'blazeReady' }
    | { kind: 'gems'; amount: number }
    | { kind: 'consolation'; coins: number };

export interface TapResult {
    gain: number;
    // A lucky double tap (一铲双饼).
    double: boolean;
    // A ten-fold tap (金牌一铲).
    crit: boolean;
    // Current combo steps (手速连击); 0 without the skill or for automatic taps.
    combo: number;
    // Production paid by a combo that filled up (一气呵成), included in gain.
    burst: number;
    // The tap called the golden shaobing (金手指).
    calledGolden: boolean;
}

// 火力全开 as the button shows it.
export interface BlazeStatus {
    // Craft is high enough to show the skill.
    visible: boolean;
    level: number;
    // Seconds left while running, else 0.
    runningSec: number;
    // Seconds until it can be cast again (0 = ready, if learned).
    cooldownSec: number;
    // Seconds until the next video trial is allowed (0 = allowed).
    trialCooldownSec: number;
}

export interface DailyTask {
    kind: TaskKind;
    target: number;
    progress: number;
    gems: number;
    claimed: boolean;
}

export interface OfflineReport {
    seconds: number;
    coins: number;
    capped: boolean;
    // The share of steady production paid while away (audit P1: shown, so
    // coming back to less than the HUD rate does not read as being cheated).
    rate: number;
}

// Online ticks longer than this are not credited; the platform layer settles
// longer gaps (app hidden, device asleep) through settleOffline instead.
const MAX_TICK_MS = 10_000;

export class Game {
    readonly state: GameState;
    private readonly rng: Rng;
    private readonly hourOf: (now: number) => number;
    private readonly dayOf: (now: number) => number;
    private events: GameEvent[] = [];

    // Transient: not saved.
    private combo = 0;
    private lastTapAt = -Infinity;
    private goldenVisibleUntil: number | null = null;
    private goldenBox: DroneBox = 'plain';
    private pendingAdBox: AdReward | null = null;
    private offlineBonusAvailable = 0;
    private achievementsAt = 0;
    private pendingChoice: ChoiceId | null = null;
    // Fractions of a tap carried between frames, for holding and 火力全开.
    private holdCarry = 0;
    private blazeCarry = 0;

    constructor(opts: { state?: GameState; now: number; rng?: Rng; hourOf?: (now: number) => number; dayOf?: (now: number) => number }) {
        this.rng = opts.rng ?? mathRng;
        this.hourOf = opts.hourOf ?? (t => {
            const d = new Date(t);
            return d.getHours() + d.getMinutes() / 60;
        });
        // Local calendar day, for the login reward, daily tasks, crates,
        // orders and calendars; never earlier than the latest day seen.
        const localDay = opts.dayOf ?? (t => {
            const d = new Date(t);
            return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
        });
        this.dayOf = t => {
            const perm = this.state.perm;
            perm.maxDay = Math.max(perm.maxDay, localDay(t));
            return perm.maxDay;
        };
        this.state = opts.state ?? newGame(opts.now, opts.now + GOLDEN.firstSpawnSec * 1000);
        this.rollDay(opts.now);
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
        const lifetimeBefore = perm.lifetimeEarned;
        const rankBefore = storyRank(perm);
        const unitBefore = unitOf(perm.lifetimeEarned);
        this.state.run.coins += amount;
        this.state.run.earned += amount;
        this.state.daily.counts.earned += amount;
        perm.lifetimeEarned += amount;
        perm.dynasty.earned += amount;
        const rankAfter = storyRank(perm);
        if (rankAfter > rankBefore) this.events.push({ type: 'rankUp', rank: rankAfter });
        const unitAfter = unitOf(perm.lifetimeEarned);
        if (unitAfter && unitAfter !== unitBefore) this.events.push({ type: 'newUnit', unit: unitAfter });
        this.checkTycoon();
        if (perm.tycoonAt === null && lifetimeBefore < TYCOON_AT && perm.lifetimeEarned >= TYCOON_AT) {
            this.events.push({ type: 'tycoonWaiting', branchesLeft: this.branchesToTycoon() });
        }
        this.checkCollection();
    }

    // Branches still to open before World's Richest (0 once the gate is met).
    branchesToTycoon(): number {
        return Math.max(0, WORLD.tycoonBranches - Object.keys(this.state.perm.world.built).length);
    }

    // World's Richest needs the lifetime sales and every gated branch open;
    // checked on earnings and when a branch opens.
    private checkTycoon(): void {
        const perm = this.state.perm;
        if (perm.tycoonAt !== null || perm.lifetimeEarned < TYCOON_AT) return;
        if (this.branchesToTycoon() > 0) return;
        const rankBefore = storyRank(perm);
        perm.tycoonAt = this.state.lastActiveAt;
        const rankAfter = storyRank(perm);
        if (rankAfter > rankBefore) this.events.push({ type: 'rankUp', rank: rankAfter });
        this.events.push({ type: 'tycoon' });
    }

    private checkCollection(): void {
        const perm = this.state.perm;
        for (const k of SHAOBING_KINDS) {
            if (perm.collection.includes(k.id) || !kindUnlocked(k, perm)) continue;
            perm.collection.push(k.id);
            this.events.push({ type: 'collected', kind: k.id });
        }
    }

    // Buys a kind sold for gems and puts it on the big pizza; looks only.
    buyKind(kind: string): boolean {
        const perm = this.state.perm;
        const def = SHAOBING_KINDS.find(k => k.id === kind);
        const price = def ? kindPrice(def) : null;
        if (price === null || perm.collection.includes(kind) || !this.spendGems(price, 'collection')) return false;
        perm.collection.push(kind);
        perm.skin = kind;
        return true;
    }

    // Puts an unlocked kind on the big shaobing; looks only.
    wear(kind: string): boolean {
        const perm = this.state.perm;
        if (!perm.collection.includes(kind) || perm.skin === kind) return false;
        perm.skin = kind;
        return true;
    }

    tick(now: number): void {
        this.finishBuild(now);
        this.finishStudy(now);
        this.festivalState(now);
        const dt = Math.min(Math.max(0, now - this.state.lastActiveAt), MAX_TICK_MS);
        // Credit production at the rate in effect at the start of the step;
        // ticks are short enough that buff edges do not matter.
        if (dt > 0) {
            const r = this.rates(this.state.lastActiveAt);
            const t = tapTraits(this.state);
            // The apprentice taps while the game is open (学徒代点), with lucky
            // doubles and ten-fold taps on average.
            const autoTaps = t.autoTapsPerSec * luckFactor(t);
            this.earn((r.cps + r.click * autoTaps) * dt / 1000);
        }
        this.state.lastActiveAt = now;
        this.rollDay(now);
        this.tickBlaze(now, dt / 1000);
        const opened = advanceUnlocks(this.state, dt / 1000, () => ({
            restartWorthwhile: this.prestigePreview().worthwhile,
            festivalOn: this.festivalState(now) !== null,
        }));
        if (opened) this.events.push({ type: 'featureOpened', id: opened });

        const kept: Buff[] = [];
        const ended: Buff[] = [];
        for (const b of this.state.buffs) (b.endsAt > now ? kept : ended).push(b);
        this.state.buffs = kept;
        for (const b of ended) {
            if (b.then) this.addBuff({ kind: 'frenzy', mult: b.then.mult, endsAt: now + b.then.seconds * 1000 }, now);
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
        // Before the middle game no drone comes; the first waits until then.
        if (this.goldenVisibleUntil === null && !dronesUnlocked(this.state)) {
            this.state.goldenNextAt = Math.max(this.state.goldenNextAt, now + GOLDEN.firstSpawnSec * 1000);
        }
        if (this.goldenVisibleUntil === null && now >= this.state.goldenNextAt) {
            this.goldenVisibleUntil = now + GOLDEN.visibleSec * goldenVisibleMult(this.state) * 1000;
            this.goldenBox = this.rng.next() < AD_BOX.share ? 'ad' : 'plain';
            this.events.push({ type: 'goldenSpawn', until: this.goldenVisibleUntil, box: this.goldenBox });
        }
    }

    // The player opened a system's page: its intro is behind them and the
    // queue may move on (core/featureQueue). True the first time only.
    seeFeature(id: FeatureId): boolean {
        return markSeen(this.state, id);
    }

    // ---- Achievements ----

    checkAchievements(now: number): void {
        const reached = newlyReached(this.state, this.rates(now));
        for (const a of reached) {
            this.state.perm.achievements.push(a.id);
            this.events.push({ type: 'achievement', id: a.id });
        }
        // Some pizza kinds come with an achievement.
        if (reached.length > 0) this.checkCollection();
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
        const rank = rankIndex(this.state.perm.lifetimeEarned);
        if (rank < CHOICE.minRank) return out;
        out.push('influencer', 'gamenight', 'streetfest');
        if (STAFF.some(s => this.state.run.levels[s.id] > 0)) out.push('poach');
        if (rank >= CHOICE.critic.minRank) out.push('critic');
        if (this.state.run.levels.rider > 0) out.push('rain');
        return out;
    }

    // Coins the accepting answer costs: the influencer's hosting fee, the
    // raise that keeps the staff, and so on.
    choicePrice(now: number, choice: ChoiceId): number {
        const sec = {
            influencer: CHOICE.influencer.feeCpsSec, poach: CHOICE.poach.keepCostCpsSec, critic: CHOICE.critic.feeCpsSec,
            rain: CHOICE.rain.feeCpsSec, gamenight: CHOICE.gamenight.feeCpsSec, streetfest: CHOICE.streetfest.feeCpsSec,
        }[choice];
        return Math.ceil(this.rates(now).baseCps * sec);
    }

    answerChoice(now: number, answer: ChoiceAnswer): ChoiceOutcome | null {
        const choice = this.pendingChoice;
        if (choice === null) return null;
        const accept = answer === 'accept';
        const cost = accept ? this.choicePrice(now, choice) : 0;
        if (cost > this.state.run.coins) return { kind: 'cannotAfford', cost };
        this.state.run.coins -= cost;
        const out = this.choiceOutcome(now, choice, accept, cost);
        this.pendingChoice = null;
        const span = CHOICE.maxIntervalSec - CHOICE.minIntervalSec;
        this.state.choiceInSec = CHOICE.minIntervalSec + this.rng.next() * span;
        return out;
    }

    // What an answer does, once its price is paid.
    private choiceOutcome(now: number, choice: ChoiceId, accept: boolean, cost: number): ChoiceOutcome {
        const until = (sec: number) => now + sec * 1000;
        switch (choice) {
            case 'influencer': {
                const c = CHOICE.influencer;
                if (!accept) return { kind: 'declined' };
                const rush = this.rng.next() < c.successChance ? { mult: c.rushMult, seconds: c.rushSec } : undefined;
                this.addBuff({ kind: 'shoot', mult: 1, endsAt: until(c.shootSec), then: rush }, now);
                return { kind: 'shoot', fee: cost, seconds: c.shootSec };
            }
            case 'poach': {
                const c = CHOICE.poach;
                if (accept) return { kind: 'kept', cost };
                // The rival's compensation is not a sale: coins only.
                const refund = this.rates(now).baseCps * c.refundCpsSec;
                this.state.run.coins += refund;
                this.addBuff({ kind: 'staffCut', mult: c.cutMult, endsAt: until(c.cutSec) }, now);
                return { kind: 'letGo', refund, seconds: c.cutSec };
            }
            case 'critic': {
                const c = CHOICE.critic;
                if (!accept) return { kind: 'declined' };
                this.state.perm.bonusStars += c.stars;
                this.addBuff({ kind: 'frenzy', mult: c.mult, endsAt: until(c.sec) }, now);
                return { kind: 'reviewed', cost, stars: c.stars, mult: c.mult, seconds: c.sec };
            }
            case 'rain': {
                const c = CHOICE.rain;
                const mult = accept ? c.acceptMult : c.declineMult;
                this.addBuff({ kind: 'itemBoost', item: 'rider', mult, endsAt: until(c.sec) }, now);
                return { kind: 'riders', cost, mult, seconds: c.sec };
            }
            case 'gamenight': {
                const r = accept ? CHOICE.gamenight.accept : CHOICE.gamenight.decline;
                this.addBuff({ kind: 'frenzy', mult: r.mult, endsAt: until(r.sec) }, now);
                return { kind: 'rush', cost, mult: r.mult, seconds: r.sec };
            }
            case 'streetfest': {
                if (!accept) return { kind: 'declined' };
                // The fair's takings are sales.
                const coins = this.rates(now).baseCps * CHOICE.streetfest.rewardCpsSec;
                this.earn(coins);
                return { kind: 'stall', cost, coins };
            }
        }
    }

    // ---- Taps ----

    tap(now: number): TapResult {
        const t = tapTraits(this.state);
        this.combo = now - this.lastTapAt <= COMBO.windowMs ? Math.min(this.combo + 1, t.comboCap) : 0;
        this.lastTapAt = now;
        const r = this.tapOnce(now, 1 + this.combo * COMBO.perStep);
        r.combo = this.combo;
        // 一气呵成: a full combo pays out and starts again.
        if (t.burstPerStep > 0 && t.comboCap > 0 && this.combo >= t.comboCap) {
            r.burst = this.rates(now).cps * t.burstPerStep * t.comboCap;
            r.gain += r.burst;
            this.state.run.handmade += r.burst;
            this.earn(r.burst);
            this.combo = 0;
        }
        return r;
    }

    // Long-press: taps at holdTapsPerSec, without combo (a combo needs rhythm).
    hold(now: number, dtSec: number): TapResult[] {
        this.holdCarry += holdTapsPerSec(this.state) * dtSec;
        const out: TapResult[] = [];
        while (this.holdCarry >= 1) {
            this.holdCarry--;
            out.push(this.tapOnce(now, 1));
        }
        return out;
    }

    endHold(): void {
        this.holdCarry = 0;
    }

    // One tap worth `comboMult` x the click value, with lucky doubles and
    // ten-fold taps, the golden call and 饼香四溢.
    private tapOnce(now: number, comboMult: number): TapResult {
        const t = tapTraits(this.state);
        const double = this.rng.next() < t.doubleChance;
        const crit = t.critChance > 0 && this.rng.next() < t.critChance;
        const gain = this.rates(now).click * comboMult * (double ? 2 : 1) * (crit ? CRIT.mult : 1);
        let calledGolden = false;
        if (this.goldenVisibleUntil === null && t.goldenCallChance > 0 && this.rng.next() < t.goldenCallChance) {
            this.state.goldenNextAt = Math.min(this.state.goldenNextAt, now);
            calledGolden = true;
        }
        if (t.aromaSec > 0) {
            for (const b of this.state.buffs) {
                if ((b.kind !== 'frenzy' && b.kind !== 'livestream') || b.endsAt <= now) continue;
                const add = Math.min(t.aromaSec, AROMA.maxExtendSec - (b.ext ?? 0));
                if (add <= 0) continue;
                b.endsAt += add * 1000;
                b.ext = (b.ext ?? 0) + add;
            }
        }
        this.state.run.clicks++;
        this.state.perm.lifetimeClicks++;
        this.state.run.handmade += gain;
        this.state.daily.counts.taps++;
        this.earn(gain);
        return { gain, double, crit, combo: 0, burst: 0, calledGolden };
    }

    // ---- 火力全开 ----

    blazeStatus(now: number): BlazeStatus {
        const buff = this.state.buffs.find(b => b.kind === 'blaze' && b.endsAt > now);
        const sec = (t: number) => Math.max(0, (t - now) / 1000);
        return {
            visible: isSkillVisible(this.state, skillDef('blaze')),
            level: this.state.run.skills.blaze,
            runningSec: buff ? sec(buff.endsAt) : 0,
            cooldownSec: sec(this.state.blaze.readyAt),
            trialCooldownSec: sec(this.state.blaze.trialReadyAt),
        };
    }

    castBlaze(now: number): boolean {
        const st = this.blazeStatus(now);
        if (st.level < 1 || st.runningSec > 0 || st.cooldownSec > 0) return false;
        this.addBuff({ kind: 'blaze', mult: blazeRate(st.level), endsAt: now + blazeSeconds(st.level) * 1000 }, now);
        this.state.blaze.readyAt = now + BLAZE.cooldownSec * 1000;
        return true;
    }

    // After a watched video: the top level for BLAZE.trialSec.
    startBlazeTrial(now: number): boolean {
        const st = this.blazeStatus(now);
        if (!st.visible || st.runningSec > 0 || st.trialCooldownSec > 0) return false;
        this.addBuff({ kind: 'blaze', mult: blazeRate(skillDef('blaze').maxLevel), endsAt: now + BLAZE.trialSec * 1000 }, now);
        this.state.blaze.trialReadyAt = now + BLAZE.trialCooldownSec * 1000;
        return true;
    }

    private tickBlaze(now: number, dtSec: number): void {
        const buff = this.state.buffs.find(b => b.kind === 'blaze' && b.endsAt > now);
        if (!buff) {
            this.blazeCarry = 0;
            return;
        }
        this.blazeCarry += buff.mult * dtSec;
        while (this.blazeCarry >= 1) {
            this.blazeCarry--;
            this.events.push({ type: 'autoTap', tap: this.tapOnce(now, 1) });
        }
    }

    // ---- Purchases ----

    buyLevels(target: Target, qty = 1): boolean {
        const cost = levelCost(this.state, target, qty);
        if (qty < 1 || cost > this.state.run.coins) return false;
        this.state.run.coins -= cost;
        if (target === 'tap') this.state.run.tapLevel += qty;
        else if (isSkillId(target)) this.state.run.skills[target] += qty;
        else this.state.run.levels[target] += qty;
        this.state.daily.counts.levels += qty;
        return true;
    }

    // Upgrade cards (config/upgrades): once each per run.
    buyCard(id: string): boolean {
        const def = cardDef(id);
        if (!def || cardOwned(this.state, id) || !cardUnlocked(this.state, def)) return false;
        if (def.price > this.state.run.coins) return false;
        this.state.run.coins -= def.price;
        this.state.run.cards.push(id);
        this.state.daily.counts.cards++;
        return true;
    }

    // ---- Golden shaobing ----

    goldenVisible(): number | null {
        return this.goldenVisibleUntil;
    }

    // Cookie Clicker's timing: never before the minimum, ever more likely
    // after it, always by the maximum (config/balance GOLDEN).
    private scheduleGolden(now: number): void {
        const span = GOLDEN.maxIntervalSec - GOLDEN.minIntervalSec;
        const u = Math.min(this.rng.next(), 1 - 1e-12);
        const x = Math.min(1, Math.pow(-Math.log(1 - u) / GOLDEN.bunching, 1 / 6));
        const sec = (GOLDEN.minIntervalSec + x * span) * goldenIntervalMult(this.state);
        this.state.goldenNextAt = now + sec * 1000;
    }

    clickGolden(now: number): GoldenOutcome | null {
        if (this.goldenVisibleUntil === null || now > this.goldenVisibleUntil) return null;
        this.goldenVisibleUntil = null;
        this.scheduleGolden(now);
        this.state.perm.dronesCaught++;
        this.state.daily.counts.drones++;
        if (this.goldenBox === 'ad') {
            this.pendingAdBox = this.rollAdReward();
            return { kind: 'adBox', reward: this.pendingAdBox };
        }

        const fx = GOLDEN.effects;
        const total = fx.frenzy.weight + fx.livestream.weight + fx.bulkOrder.weight;
        let roll = this.rng.next() * total;
        const durMult = goldenDurationMult(this.state);
        if ((roll -= fx.frenzy.weight) < 0) {
            const seconds = fx.frenzy.durationSec * durMult;
            this.addBuff({ kind: 'frenzy', mult: fx.frenzy.mult, endsAt: now + seconds * 1000 }, now);
            return { kind: 'frenzy', mult: fx.frenzy.mult, seconds };
        }
        if ((roll -= fx.livestream.weight) < 0) {
            const seconds = fx.livestream.durationSec * durMult;
            this.addBuff({ kind: 'livestream', mult: fx.livestream.clickMult, endsAt: now + seconds * 1000 }, now);
            return { kind: 'livestream', mult: fx.livestream.clickMult, seconds };
        }
        const cps = this.rates(now).cps;
        const coins = Math.min(this.state.run.coins * fx.bulkOrder.coinsFrac, cps * fx.bulkOrder.cpsSeconds) + fx.bulkOrder.flat;
        this.earn(coins);
        return { kind: 'bulkOrder', coins };
    }

    private rollAdReward(): AdReward {
        const learned = this.state.run.skills.blaze > 0;
        const options = AD_BOX.rewards.filter(r => r.kind !== 'blazeReady' || learned);
        let roll = this.rng.next() * options.reduce((a, r) => a + r.weight, 0);
        for (const r of options) if ((roll -= r.weight) < 0) return r.kind;
        return options[options.length - 1].kind;
    }

    get adBoxPending(): AdReward | null {
        return this.pendingAdBox;
    }

    // The ad box's reward after a watched ad, or the consolation without one.
    claimAdBox(now: number, watched: boolean): AdBoxOutcome | null {
        const reward = this.pendingAdBox;
        if (reward === null) return null;
        this.pendingAdBox = null;
        const cps = this.rates(now).baseCps;
        if (!watched) {
            const coins = cps * AD_BOX.consolationCpsSec;
            this.earn(coins);
            return { kind: 'consolation', coins };
        }
        const r = AD_BOX.rewards.find(x => x.kind === reward)!;
        switch (r.kind) {
            case 'coins': {
                const coins = cps * r.cpsSec;
                this.earn(coins);
                return { kind: 'coins', coins };
            }
            case 'rush':
                this.addBuff({ kind: 'adRush', mult: r.mult, endsAt: now + r.durationSec * 1000 }, now);
                return { kind: 'rush', mult: r.mult, seconds: r.durationSec };
            case 'blazeReady':
                this.state.blaze.readyAt = Math.min(this.state.blaze.readyAt, now);
                return { kind: 'blazeReady' };
            case 'gems':
                this.addGems(r.amount, 'ad_box');
                return { kind: 'gems', amount: r.amount };
        }
    }

    // ---- Rewarded ads and the business boost ----

    private adDay(now: number): number {
        return Math.floor(now / 86_400_000);
    }

    adsLeft(now: number): number {
        // No-ads VIP: rewards come without ads and without a cap.
        if (this.state.perm.vip) return Infinity;
        const a = this.state.ads;
        return ADS.dailyCap - (a.day === this.adDay(now) ? a.count : 0);
    }

    // Counts a watched ad toward the daily cap.
    recordAd(now: number): void {
        const day = this.adDay(now);
        if (this.state.ads.day !== day) this.state.ads = { day, count: 0 };
        this.state.ads.count++;
    }

    boostLeftSec(now: number): number {
        return Math.max(0, (this.state.boostUntil - now) / 1000);
    }

    // Adds one ad's worth of business boost; false when already full.
    addBoost(now: number): boolean {
        const left = this.boostLeftSec(now);
        if (left + BOOST.perAdSec > BOOST.maxSec + 1e-6) return false;
        this.state.boostUntil = now + (left + BOOST.perAdSec) * 1000;
        return true;
    }

    // ---- Test kitchen (config/lab) ----

    studyCost(now: number, id: string): number {
        const def = researchDef(id);
        return def ? studyCost(this.state, def, this.rates(now).baseCps) : Infinity;
    }

    // Starts a study once the kitchen is open; one at a time.
    startStudy(now: number, id: string): boolean {
        const def = researchDef(id);
        if (!def || !labUnlocked(this.state) || this.state.run.study || studyStatus(this.state, def) !== 'available') return false;
        const cost = this.studyCost(now, id);
        if (cost > this.state.run.coins) return false;
        this.state.run.coins -= cost;
        this.state.run.study = { id, startedAt: now, endsAt: now + studyMs(this.state, def) };
        return true;
    }

    speedUpStudy(now: number): boolean {
        const gems = studyGems(this.state, now);
        if (gems === null || this.state.perm.gems < gems) return false;
        this.state.perm.gems -= gems;
        this.gemsSpent(gems, 'study_speedup');
        this.state.run.study!.endsAt = now;
        this.finishStudy(now);
        return true;
    }

    private finishStudy(now: number): void {
        const st = this.state.run.study;
        if (!st || now < st.endsAt) return;
        this.state.run.study = null;
        this.state.run.research.push(st.id);
        if (!this.state.perm.recipes.includes(st.id)) this.state.perm.recipes.push(st.id);
        this.events.push({ type: 'studyDone', id: st.id });
    }

    // ---- World branches (config/world) ----

    // Coins a branch costs if started now.
    branchCost(now: number): number {
        return Math.ceil(this.rates(now).baseCps * WORLD.costCpsSec);
    }

    // Starts building in an available city; one branch builds at a time.
    startBuild(now: number, city: string): boolean {
        const c = cityDef(city);
        const w = this.state.perm.world;
        if (!c || !worldUnlocked(this.state) || w.building || cityStatus(this.state, c) !== 'available') return false;
        const cost = this.branchCost(now);
        if (cost > this.state.run.coins) return false;
        this.state.run.coins -= cost;
        w.building = { city, startedAt: now, endsAt: now + buildHours(c) * 3_600_000 };
        return true;
    }

    // Spends gems to finish the build once half of it has passed.
    speedUpBuild(now: number): boolean {
        const gems = speedUpGems(this.state, now);
        if (gems === null || this.state.perm.gems < gems) return false;
        this.state.perm.gems -= gems;
        this.gemsSpent(gems, 'branch_speedup');
        this.state.perm.world.building!.endsAt = now;
        this.finishBuild(now);
        return true;
    }

    // Coins to cut the build by one step (docs/design/branch-speedup.md),
    // or null when nothing is building.
    coinSpeedOffer(now: number): { cost: number; cutMs: number } | null {
        return coinSpeedOffer(this.state, now, this.rates(now).baseCps);
    }

    speedUpBuildCoins(now: number): boolean {
        const offer = this.coinSpeedOffer(now);
        if (!offer || offer.cost > this.state.run.coins) return false;
        this.state.run.coins -= offer.cost;
        this.state.perm.world.building!.endsAt -= offer.cutMs;
        this.finishBuild(now);
        return true;
    }

    // The most coin steps affordable now (coins: the run's), or the whole
    // rest of the build with coins = Infinity.
    coinSpeedBatch(now: number, coins = this.state.run.coins): { steps: number; cost: number; cutMs: number; done: boolean } | null {
        return coinSpeedBatch(this.state, now, this.rates(now).baseCps, coins);
    }

    // Buys every step the coins pay for ("speed up to done"); false when not even one.
    speedUpBuildCoinsBatch(now: number): boolean {
        const batch = this.coinSpeedBatch(now);
        if (!batch || batch.steps === 0) return false;
        this.state.run.coins -= batch.cost;
        this.state.perm.world.building!.endsAt -= batch.cutMs;
        this.finishBuild(now);
        return true;
    }

    // After a watched video (the view counts it toward the daily cap): the
    // build loses WORLD.adSpeedShare of the time left; under a minute left
    // finishes it.
    adSpeedUpBuild(now: number): boolean {
        const b = this.state.perm.world.building;
        if (!b || b.endsAt <= now) return false;
        const left = (b.endsAt - now) * (1 - WORLD.adSpeedShare);
        b.endsAt = left < 60_000 ? now : now + left;
        this.finishBuild(now);
        return true;
    }

    private finishBuild(now: number): void {
        const w = this.state.perm.world;
        if (!w.building || now < w.building.endsAt) return;
        const city = w.building.city;
        w.built[city] = { stars: 1, points: 0 };
        w.building = null;
        this.events.push({ type: 'branchOpened', city });
        this.checkTycoon();
        this.checkCollection();
    }

    // Today's city orders and how far along each is.
    cityOrders(now: number): { kind: 'taps' | 'levels' | 'drones'; target: number; have: number; claimed: boolean }[] {
        this.rollDay(now);
        const w = this.state.perm.world;
        if (w.ordersDay !== this.dayOf(now)) {
            w.ordersDay = this.dayOf(now);
            w.claimed = [];
        }
        const counts = this.state.daily.counts;
        return WORLD.orders.map((o, i) => ({ kind: o.kind, target: o.target, have: Math.min(o.target, counts[o.kind]), claimed: w.claimed.includes(i) }));
    }

    // Gives a done order's city point to a branch; enough points add a star.
    claimOrder(now: number, index: number, city: string): boolean {
        const o = this.cityOrders(now)[index];
        const b = this.state.perm.world.built[city];
        if (!o || o.claimed || o.have < o.target || !b) return false;
        const cost = nextStarCost(b.stars);
        if (cost === null) return false;
        this.state.perm.world.claimed.push(index);
        b.points += 1;
        if (b.points >= cost) {
            b.stars += 1;
            b.points = 0;
        }
        this.addPassXp(now, PASS.xp.order);
        return true;
    }

    // ---- Secret ingredients (config/pantry) ----

    // The free crate opens once a local day once the pantry is unlocked.
    crateReady(now: number): boolean {
        return pantryUnlocked(this.state) && this.state.perm.pantry.crateDay !== this.dayOf(now);
    }

    // Opens today's crate: PANTRY.crate.drops ingredients by the shown odds,
    // a legendary guaranteed once enough crates went without one.
    openCrate(now: number): PantryDrop[] | null {
        if (!this.crateReady(now)) return null;
        const p = this.state.perm.pantry;
        const C = PANTRY.crate;
        const out: PantryDrop[] = [];
        let legendary = false;
        for (let i = 0; i < C.drops; i++) {
            const pity = i === 0 && p.sinceLegendary >= C.pityDays - 1;
            const rarity = pity ? 'legendary' : rarityFor(this.rng.next());
            const pool = ofRarity(rarity);
            const def = pool[Math.floor(this.rng.next() * pool.length)];
            if (rarity === 'legendary') legendary = true;
            out.push(addDrop(this.state, def, PANTRY.shards[rarity]));
        }
        p.sinceLegendary = legendary ? 0 : p.sinceLegendary + 1;
        p.crateDay = this.dayOf(now);
        return out;
    }

    // Spends shards on an ingredient's next level.
    upgradeIngredient(id: string): boolean {
        const cost = levelUpCost(this.state, id);
        const p = this.state.perm.pantry;
        if (cost === null || (p.shards[id] ?? 0) < cost) return false;
        p.shards[id] -= cost;
        p.levels[id] += 1;
        return true;
    }

    // Today's market offers, rolled the first time they are asked for.
    marketOffers(now: number): { id: string; price: number; shards: number; bought: boolean }[] {
        const p = this.state.perm.pantry;
        const day = this.dayOf(now);
        if (p.marketDay !== day) {
            p.marketDay = day;
            p.offers = marketFor(day);
            p.bought = [];
        }
        return p.offers.map(id => {
            const r = ingredientDef(id)!.rarity;
            return { id, price: PANTRY.market.price[r], shards: PANTRY.market.shards[r], bought: p.bought.includes(id) };
        });
    }

    buyOffer(now: number, id: string): PantryDrop | null {
        if (!pantryUnlocked(this.state)) return null;
        const offer = this.marketOffers(now).find(o => o.id === id);
        if (!offer || offer.bought || this.state.perm.gems < offer.price) return null;
        this.state.perm.gems -= offer.price;
        this.gemsSpent(offer.price, 'pantry_offer');
        this.state.perm.pantry.bought.push(id);
        return addDrop(this.state, ingredientDef(id)!, offer.shards);
    }

    // ---- Food season pass (config/pass) ----

    // This season's pass; a new season starts it over.
    passState(now: number): GameState['perm']['pass'] {
        const season = seasonOf(this.dayOf(now));
        const p = this.state.perm.pass;
        // The first season takes the pass as it is (premium may already be
        // bought); later ones start it over.
        if (p.season < 0) p.season = season;
        else if (p.season !== season) {
            if (passUnlocked(this.state)) this.events.push({ type: 'newSeason', season });
            this.state.perm.pass = { ...newPass(), season };
        }
        return this.state.perm.pass;
    }

    // Local calendar day number, for the season and festival calendars.
    localDay(now: number): number {
        return this.dayOf(now);
    }

    addPassXp(now: number, xp: number): void {
        if (!passUnlocked(this.state)) return;
        const p = this.passState(now);
        const before = passLevel(this.state);
        p.xp = Math.min(PASS_MAX_XP, p.xp + xp);
        const after = passLevel(this.state);
        if (after > before) this.events.push({ type: 'passLevel', level: after });
    }

    // Claims one reward; returns what it gave, or null.
    claimPass(now: number, track: PassTrack, level: number): PassGrant | null {
        this.passState(now);
        if (!canClaimPass(this.state, track, level)) return null;
        const p = this.state.perm.pass;
        (track === 'free' ? p.free : p.paid).push(level);
        return this.grantReward(now, passReward(track, level));
    }

    // Pays a pass or festival reward.
    private grantReward(now: number, reward: PassReward): PassGrant {
        const out: PassGrant = { reward, gems: 0, coins: 0, drop: null };
        if ('gems' in reward) {
            out.gems = reward.gems;
            this.addGems(reward.gems, 'pass');
        } else if ('cpsSec' in reward) {
            out.coins = this.rates(now).baseCps * reward.cpsSec;
            this.earn(out.coins);
        } else if ('ingredient' in reward) {
            out.drop = addDrop(this.state, ingredientDef(reward.ingredient)!, reward.shards);
        } else if (!this.state.perm.looks.includes(reward.look)) {
            this.state.perm.looks.push(reward.look);
        } else {
            out.gems = PASS.ownedLookGems;
            this.addGems(out.gems, 'pass');
        }
        return out;
    }

    buyPassWithGems(now: number): boolean {
        const p = this.passState(now);
        if (!passUnlocked(this.state) || p.premium || !this.spendGems(PASS.premiumGems, 'pass')) return false;
        p.premium = true;
        return true;
    }

    // ---- Weekend food festival (config/festival) ----

    // The festival on now, with its coins credited up to `now`; null when
    // none is on. A new festival starts from scratch.
    festivalState(now: number): FestivalState | null {
        if (!festivalUnlocked(this.state)) return null;
        const day = this.dayOf(now);
        if (!festivalOn(day)) return null;
        const id = festivalOf(day);
        let f = this.state.perm.festival;
        if (f.id !== id) {
            // The first stall opens with the festival.
            const levels = festivalDef(id).stalls.map((_, i) => (i === 0 ? 1 : 0));
            f = this.state.perm.festival = { ...newFestival(), id, coins: FESTIVAL.startCoins, levels, lastAt: now };
            this.events.push({ type: 'festivalStarted' });
        }
        const sec = Math.max(0, now - f.lastAt) / 1000;
        f.lastAt = Math.max(f.lastAt, now);
        if (sec > 0) this.addFestivalCoins(now, festivalRate(this.state) * sec);
        return f;
    }

    private addFestivalCoins(now: number, coins: number): void {
        const f = this.state.perm.festival;
        f.coins += coins;
        f.earned += coins;
        while (f.stages < FESTIVAL_STAGES.length && f.earned >= FESTIVAL_STAGES[f.stages].at) {
            const stage = FESTIVAL_STAGES[f.stages];
            f.stages++;
            const grants = stage.rewards.map(r => this.grantReward(now, r));
            this.addPassXp(now, PASS.xp.festivalStage);
            this.events.push({ type: 'festivalStage', stage: f.stages, grants });
        }
    }

    upgradeStall(now: number, index: number): boolean {
        const f = this.festivalState(now);
        if (!f || index < 0 || index >= festivalDef(f.id).stalls.length) return false;
        const cost = stallCost(this.state, index);
        if (f.coins < cost) return false;
        f.coins -= cost;
        f.levels[index] = (f.levels[index] ?? 0) + 1;
        return true;
    }

    // An hour (FESTIVAL.warp) of festival production for gems; the coins, or 0.
    buyFestivalWarp(now: number): number {
        const f = this.festivalState(now);
        const W = FESTIVAL.warp;
        if (!f || f.warps >= W.perFestival || !this.spendGems(W.gems, 'festival_warp')) return 0;
        f.warps++;
        const coins = festivalRate(this.state) * W.sec;
        this.addFestivalCoins(now, coins);
        return coins;
    }

    // ---- Daily login and tasks (config/shop) ----

    // Starts a new day's counts once the local day changes.
    private rollDay(now: number): void {
        const day = this.dayOf(now);
        const d = this.state.daily;
        if (d.day === day) return;
        d.day = day;
        d.counts = emptyCounts();
        d.claimed = [];
        d.warps = 0;
        d.earnTarget = Math.max(EARN_TASK_MIN, this.rates(now).baseCps * DAILY_TASKS.find(t => t.kind === 'earned')!.target);
    }

    loginAvailable(now: number): boolean {
        return this.state.daily.loginDay !== this.dayOf(now);
    }

    // The next login reward, and its calendar slot (0-6).
    loginReward(): { index: number; reward: DailyReward } {
        const index = this.state.daily.loginIndex;
        return { index, reward: LOGIN_REWARDS[index] };
    }

    claimLogin(now: number): { gems: number; coins: number } | null {
        if (!this.loginAvailable(now)) return null;
        const d = this.state.daily;
        const r = LOGIN_REWARDS[d.loginIndex];
        const out = this.grant(now, r);
        d.loginDay = this.dayOf(now);
        d.loginIndex = (d.loginIndex + 1) % LOGIN_REWARDS.length;
        this.addPassXp(now, PASS.xp.login);
        return out;
    }

    private grant(now: number, r: DailyReward): { gems: number; coins: number } {
        const gems = r.gems ?? 0;
        const coins = (r.cpsSec ?? 0) * this.rates(now).baseCps;
        if (gems > 0) this.addGems(gems, 'login');
        this.earn(coins);
        return { gems, coins };
    }

    dailyTasks(now: number): DailyTask[] {
        this.rollDay(now);
        const d = this.state.daily;
        return DAILY_TASKS.map(t => ({
            kind: t.kind,
            target: t.kind === 'earned' ? d.earnTarget : t.target,
            progress: d.counts[t.kind],
            gems: t.gems,
            claimed: d.claimed.includes(t.kind),
        }));
    }

    claimTask(now: number, kind: TaskKind): number {
        const task = this.dailyTasks(now).find(t => t.kind === kind);
        if (!task || task.claimed || task.progress < task.target) return 0;
        const d = this.state.daily;
        d.claimed.push(kind);
        this.addGems(task.gems, 'task');
        if (d.claimed.length === WEEKLY.tasksPerDay) d.weekDays++;
        this.addPassXp(now, PASS.xp.task);
        return task.gems;
    }

    weeklyReady(): boolean {
        return this.state.daily.weekDays >= WEEKLY.days;
    }

    claimWeekly(now: number): number {
        if (!this.weeklyReady()) return 0;
        this.state.daily.weekDays -= WEEKLY.days;
        this.addGems(WEEKLY.gems, 'weekly');
        this.addPassXp(now, PASS.xp.weekly);
        return WEEKLY.gems;
    }

    // ---- Gem shop and store purchases (config/shop) ----

    warpsLeft(now: number): number {
        this.rollDay(now);
        return GEM_SHOP.warpsPerDay - this.state.daily.warps;
    }

    private spendGems(gems: number, item: string): boolean {
        if (gems > this.state.perm.gems) return false;
        this.state.perm.gems -= gems;
        this.gemsSpent(gems, item);
        return true;
    }

    private addGems(gems: number, source: string): void {
        this.state.perm.gems += gems;
        this.events.push({ type: 'gems', delta: gems, reason: source });
    }

    private gemsSpent(gems: number, item: string): void {
        if (gems > 0) this.events.push({ type: 'gems', delta: -gems, reason: item });
    }

    // Instant production; returns the coins, or 0 when not allowed.
    buyWarp(now: number, id: string): number {
        const w = GEM_SHOP.warps.find(x => x.id === id);
        if (!w || this.warpsLeft(now) <= 0 || !this.spendGems(w.gems, 'warp')) return 0;
        this.state.daily.warps++;
        const coins = this.rates(now).baseCps * w.seconds;
        this.earn(coins);
        return coins;
    }

    refillBlaze(now: number): boolean {
        if (this.state.run.skills.blaze < 1 || this.blazeStatus(now).cooldownSec <= 0) return false;
        if (!this.spendGems(GEM_SHOP.blazeRefillGems, 'blaze_refill')) return false;
        this.state.blaze.readyAt = now;
        return true;
    }

    buyLicence(): boolean {
        const next = GEM_SHOP.licences[this.state.perm.licences];
        if (!next || !this.spendGems(next.gems, 'licence')) return false;
        this.state.perm.licences++;
        return true;
    }

    // A one-time product the store says is owned (restoring purchases, e.g.
    // after a reinstall): what lasts comes back, its gems do not. false when
    // it is not one-time or is already in place.
    restorePurchase(productId: string): boolean {
        const perm = this.state.perm;
        if (productId === PRODUCTS.vip.id) {
            if (perm.vip) return false;
            perm.vip = true;
            return true;
        }
        if (productId === PRODUCTS.starter.id) {
            if (perm.starter) return false;
            perm.starter = true;
            perm.licences = Math.min(GEM_SHOP.licences.length, perm.licences + PRODUCTS.starter.licences);
            return true;
        }
        return false;
    }

    // Grants a completed store purchase.
    applyPurchase(productId: string): boolean {
        const perm = this.state.perm;
        if (productId === PRODUCTS.vip.id) {
            if (perm.vip) return false;
            perm.vip = true;
            this.addGems(PRODUCTS.vip.gems, 'iap');
            return true;
        }
        if (productId === PRODUCTS.starter.id) {
            if (perm.starter) return false;
            perm.starter = true;
            this.addGems(PRODUCTS.starter.gems, 'iap');
            perm.licences = Math.min(GEM_SHOP.licences.length, perm.licences + PRODUCTS.starter.licences);
            return true;
        }
        if (productId === PRODUCTS.pass.id) {
            // Bought from the open pass page, so for the season it shows.
            if (perm.pass.premium) return false;
            perm.pass.premium = true;
            return true;
        }
        const pack = PRODUCTS.gemPacks.find(p => p.id === productId);
        if (!pack) return false;
        this.addGems(pack.gems, 'iap');
        return true;
    }

    // Same kind refreshes instead of stacking with itself; different kinds combine.
    // One buff of a kind (per item) at a time (audit P1 8: a second one only
    // stretched the first and kept its multiplier, so a ×2 review swallowed a
    // ×7 frenzy, or stretched it to five minutes). The same multiplier runs
    // on to the later end, and the ad box's ×2 adds its time; a different
    // one keeps whichever is worth more, gain times time left.
    private addBuff(buff: Buff, now: number): void {
        const i = this.state.buffs.findIndex(b => b.kind === buff.kind && b.item === buff.item && b.endsAt > now);
        if (i < 0) {
            this.state.buffs = this.state.buffs.filter(b => !(b.kind === buff.kind && b.item === buff.item));
            this.state.buffs.push(buff);
            return;
        }
        const old = this.state.buffs[i];
        if (old.mult === buff.mult) {
            old.endsAt = buff.kind === 'adRush' ? old.endsAt + (buff.endsAt - now) : Math.max(old.endsAt, buff.endsAt);
            if (buff.then) old.then = buff.then;
            return;
        }
        const worth = (b: Buff) => Math.abs(b.mult - 1) * (b.endsAt - now);
        if (worth(buff) > worth(old)) this.state.buffs[i] = buff;
    }

    // ---- Offline ----

    // Credits the steady production for the time away. Call once on load and
    // on every return to the foreground; it consumes the gap, so the same span
    // can never be paid twice.
    settleOffline(now: number): OfflineReport {
        this.finishBuild(now);
        this.finishStudy(now);
        this.festivalState(now);
        const gapSec = Math.max(0, now - this.state.lastActiveAt) / 1000;
        this.state.lastActiveAt = Math.max(this.state.lastActiveAt, now);
        // Temporary buffs belong to the online session that earned them.
        this.state.buffs = this.state.buffs.filter(b => b.endsAt > now);
        const { rate, capHours } = offlineTerms(this.state);
        const seconds = Math.min(gapSec, capHours * 3600);
        // The business boost keeps running while away: the credited span
        // starts at the old lastActiveAt.
        const from = now - gapSec * 1000;
        const boosted = Math.max(0, Math.min(this.state.boostUntil, from + seconds * 1000) - from) / 1000;
        const coins = this.rates(now).baseCps * (seconds + boosted * (BOOST.mult - 1)) * rate;
        this.earn(coins);
        // Away again before answering the welcome back (audit P1): the
        // doubling covers both spans, not just the latest few seconds.
        if (seconds > 0) this.offlineBonusAvailable += coins;
        return { seconds, coins, capped: gapSec > seconds, rate };
    }

    // The welcome back was answered without the extra: nothing left to double.
    dropOfflineBonus(): void {
        this.offlineBonusAvailable = 0;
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

    prestigePreview(): { gain: number; owed: number; worthwhile: boolean } {
        const owed = prestigeOwed(recipeEarned(this.state));
        const gain = owed - this.state.perm.prestigeClaimed;
        return { gain, owed, worthwhile: prestigeWorthwhile(gain, this.state.perm.prestigeClaimed) };
    }

    prestige(now: number, route: RouteId | null): boolean {
        const { gain } = this.prestigePreview();
        if (gain < 1) return false;
        const perm = this.state.perm;
        perm.prestigeClaimed += gain;
        perm.prestigePoints += gain;
        perm.prestigeCount++;
        perm.lastRunEarned = this.state.run.earned;

        this.restartRun(now, route);
        return true;
    }

    // A new run with what the perks carry into it.
    private restartRun(now: number, route: RouteId | null): void {
        const perm = this.state.perm;
        const keepShare = Math.max(0, ...perkEffectsOf(this.state, 'keepTapLevel').map(e => e.share));
        const keptTap = Math.floor(this.state.run.tapLevel * keepShare);
        // Each legacy slot carries one of the run's priciest cards.
        const slots = perkEffectsOf(this.state, 'legacySlot').reduce((a, e) => a + e.slots, 0);
        const carried = [...this.state.run.cards].sort((a, b) => (cardDef(b)?.price ?? 0) - (cardDef(a)?.price ?? 0)).slice(0, slots);
        this.state.run = newRun(now, route);
        this.state.run.cards = carried;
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
    }

    // ---- Dynasty (config/dynasty) ----

    // Medals founding a dynasty now would give: for the recipe points of
    // this dynasty, those a restart would claim included.
    medalsOwed(): number {
        return medalsFor(this.state.perm.prestigeClaimed + Math.max(0, this.prestigePreview().gain));
    }

    // Trades the recipe points and tree for medals and starts the shop over;
    // returns the medals, or 0.
    foundDynasty(now: number): number {
        const medals = this.medalsOwed();
        if (!dynastyUnlocked(this.state) || medals < 1) return 0;
        const perm = this.state.perm;
        perm.dynasty.medals += medals;
        perm.dynasty.count++;
        perm.dynasty.earned = 0;
        perm.prestigeClaimed = 0;
        perm.prestigePoints = 0;
        perm.perkLevels = {};
        perm.prestigeCount++;
        perm.lastRunEarned = this.state.run.earned;
        this.restartRun(now, null);
        return medals;
    }

    buyDynastyPerk(id: string): boolean {
        const def = dynastyPerkDef(id);
        if (!def || dynastyNodeState(this.state, def) !== 'buyable') return false;
        this.state.perm.dynasty.medals -= def.cost;
        this.state.perm.dynasty.perks.push(id);
        return true;
    }

    // One more level of a recipe, for recipe points.
    buyPerk(id: string): boolean {
        const def = perkDef(id);
        const perm = this.state.perm;
        if (!def) return false;
        const level = perkLevel(this.state, id);
        if (level >= def.maxLevel) return false;
        if (!perkUnlocked(this.state, def)) return false;
        const cost = perkCost(def, level);
        if (cost > perm.prestigePoints) return false;
        perm.prestigePoints -= cost;
        perm.perkLevels[id] = level + 1;
        return true;
    }
}
