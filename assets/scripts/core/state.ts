import { CHOICE } from '../config/balance';
import { SKILLS, SkillId } from '../config/craft';
import { ITEMS, ItemId } from '../config/items';
import { LookId } from '../config/pass';
import { RouteId } from '../config/routes';
import { TaskKind } from '../config/shop';
import { FeatureId } from '../config/featureQueue';

// Save structure. Field names are persisted: never rename them, only add
// fields and bump SAVE_VERSION with a migration in save.ts.
// Version 2 (growth system v1.2) replaced building counts with item levels.

export const SAVE_VERSION = 2;

export interface RunState {
    coins: number;
    earned: number;
    clicks: number;
    // The owner's craft level; starts at 1.
    tapLevel: number;
    // Tool and staff levels; 0 means not acquired yet.
    levels: Record<ItemId, number>;
    // Craft skill levels (config/craft); 0 means not learned.
    skills: Record<SkillId, number>;
    route: RouteId | null;
    startedAt: number;
    // Upgrade cards bought this run (config/upgrades).
    cards: string[];
    // Sales made by tapping this run, for the peel cards.
    handmade: number;
    // Test kitchen studies finished this run, and the one under way.
    research: string[];
    study: { id: string; startedAt: number; endsAt: number } | null;
}

// The unlock queue (core/featureQueue, config/featureQueue).
export interface UnlockState {
    // Seconds the game has been open (ticks only; time away is not counted).
    playSec: number;
    // When each system opened, in playSec.
    opened: Partial<Record<FeatureId, number>>;
    // Systems whose page the player has opened (their intro shown).
    seen: FeatureId[];
}

export function newUnlocks(): UnlockState {
    return { playSec: 0, opened: {}, seen: [] };
}

export interface PermanentState {
    lifetimeEarned: number;
    lifetimeClicks: number;
    // Recipe points ever claimed, spent or not. Never derived from the balance.
    prestigeClaimed: number;
    prestigePoints: number;
    prestigeCount: number;
    // Recipe levels by id; a recipe without one is left out.
    perkLevels: Record<string, number>;
    achievements: string[];
    collection: string[];
    skin: string;
    tycoonAt: number | null;
    lastRunEarned: number;
    // Gift drones caught, ever, for the drone cards and achievements.
    dronesCaught: number;
    // The latest local calendar day seen. Days never go back past it, so
    // moving the time zone back and forth over midnight cannot hand out the
    // daily rewards twice (audit P1 19).
    maxDay: number;
    // Review stars from food critics, on top of one per achievement.
    bonusStars: number;
    // Secret ingredients (config/pantry), kept across restarts.
    pantry: PantryState;
    // World branches (config/world), kept across restarts.
    world: WorldState;
    // Test kitchen studies ever finished: known recipes, cheaper to redo.
    recipes: string[];
    // This season's pass (config/pass), and the looks ever won.
    pass: PassState;
    looks: LookId[];
    // The latest food festival (config/festival).
    festival: FestivalState;
    // Dynasty medals and bonuses (config/dynasty).
    dynasty: DynastyState;
    // Boss avatar chosen in the settings (config/popupPages BOSS_AVATARS).
    avatar: number;
    // Premium currency (monetization.md 3).
    gems: number;
    // Business licences bought with gems (config/shop), kept across restarts.
    licences: number;
    // Store purchases.
    vip: boolean;
    starter: boolean;
    // The unlock queue: when each system opened, which were looked at.
    unlocks: UnlockState;
}

// The day's login reward and tasks (config/shop). `day` is the local day the
// counts belong to.
export interface DailyState {
    day: number;
    // Last local day the login reward was claimed, and the next calendar slot.
    loginDay: number;
    loginIndex: number;
    counts: Record<TaskKind, number>;
    // The earning task's target, fixed when the day starts.
    earnTarget: number;
    claimed: TaskKind[];
    // Days that counted toward the weekly chest.
    weekDays: number;
    warps: number;
}

export function emptyCounts(): Record<TaskKind, number> {
    return { taps: 0, levels: 0, drones: 0, cards: 0, earned: 0 };
}

export type BuffKind = 'frenzy' | 'livestream' | 'shoot' | 'staffCut' | 'blaze' | 'adRush' | 'itemBoost';
export const BUFF_KINDS: readonly BuffKind[] = ['frenzy', 'livestream', 'shoot', 'staffCut', 'blaze', 'adRush', 'itemBoost'];

// frenzy: all production x mult. livestream: taps x mult. shoot: an
// influencer filming (no effect until it ends). staffCut: staff output x mult.
// blaze: 火力全开, `mult` automatic taps per second. adRush: an ad box's
// all-production boost, on top of a frenzy. itemBoost: one item's output
// x mult (雨天外卖暴增 boosts the riders).
export interface Buff {
    kind: BuffKind;
    mult: number;
    endsAt: number;
    // A shoot that goes viral (网红探店) starts a frenzy when it ends.
    then?: { mult: number; seconds: number };
    // Seconds added by 饼香四溢 so far.
    ext?: number;
    // The item an itemBoost applies to.
    item?: ItemId;
}

export interface PantryState {
    // Level of each ingredient owned (missing = not found yet), and its
    // spare shards towards the next level.
    levels: Record<string, number>;
    shards: Record<string, number>;
    // Local day the free crate was last opened, and crates since the last
    // legendary in one.
    crateDay: number;
    sinceLegendary: number;
    // Today's market: its day, the ingredients on offer and those bought.
    marketDay: number;
    offers: string[];
    bought: string[];
}

export function newPantry(): PantryState {
    return { levels: {}, shards: {}, crateDay: -1, sinceLegendary: 0, marketDay: -1, offers: [], bought: [] };
}

export interface WorldState {
    // Branches open, with their stars and the city points towards the next.
    built: Record<string, { stars: number; points: number }>;
    // The branch being built, if any.
    building: { city: string; startedAt: number; endsAt: number } | null;
    // Local day of the city orders, and the ones claimed that day.
    ordersDay: number;
    claimed: number[];
}

export function newWorld(): WorldState {
    return { built: {}, building: null, ordersDay: -1, claimed: [] };
}

export interface PassState {
    // Season number the rest belongs to (-1 = none yet).
    season: number;
    xp: number;
    premium: boolean;
    // Levels claimed on each track.
    free: number[];
    paid: number[];
}

export function newPass(): PassState {
    return { season: -1, xp: 0, premium: false, free: [], paid: [] };
}

export interface FestivalState {
    // Festival number the rest belongs to (-1 = none yet).
    id: number;
    coins: number;
    // Festival coins made, spent or not: they reach the stages.
    earned: number;
    // Level of each stall, in config order.
    levels: number[];
    // Stages reached (and paid).
    stages: number;
    // Time festival coins were last credited.
    lastAt: number;
    warps: number;
}

export function newFestival(): FestivalState {
    return { id: -1, coins: 0, earned: 0, levels: [], stages: 0, lastAt: 0, warps: 0 };
}

export interface DynastyState {
    // Medals to spend, and dynasties founded.
    medals: number;
    count: number;
    // Sales since the last founding: recipe points come from these once a
    // dynasty is founded (lifetime sales are too large to subtract from).
    earned: number;
    perks: string[];
}

export function newDynasty(): DynastyState {
    return { medals: 0, count: 0, earned: 0, perks: [] };
}

export interface GameState {
    version: number;
    run: RunState;
    perm: PermanentState;
    buffs: Buff[];
    goldenNextAt: number;
    // Online time left before the next choice event, in seconds.
    choiceInSec: number;
    // 火力全开 cooldowns: when it can be cast again, and when the next video
    // trial is allowed. Kept across restarts.
    blaze: { readyAt: number; trialReadyAt: number };
    // Time production was last credited, online or offline.
    lastActiveAt: number;
    // Business boost runs until this time (0 = none).
    boostUntil: number;
    // Rewarded ads watched on `day` (days since the epoch, UTC).
    ads: { day: number; count: number };
    daily: DailyState;
}

export function emptyLevels(): Record<ItemId, number> {
    const l = {} as Record<ItemId, number>;
    for (const i of ITEMS) l[i.id] = 0;
    return l;
}

export function emptySkills(): Record<SkillId, number> {
    const s = {} as Record<SkillId, number>;
    for (const d of SKILLS) s[d.id] = 0;
    return s;
}

export function newRun(now: number, route: RouteId | null = null): RunState {
    return { coins: 0, earned: 0, clicks: 0, tapLevel: 1, levels: emptyLevels(), skills: emptySkills(), route, startedAt: now, cards: [], handmade: 0, research: [], study: null };
}

export function newPermanent(): PermanentState {
    return {
        lifetimeEarned: 0,
        lifetimeClicks: 0,
        prestigeClaimed: 0,
        prestigePoints: 0,
        prestigeCount: 0,
        perkLevels: {},
        achievements: [],
        collection: ['plain'],
        skin: 'plain',
        tycoonAt: null,
        lastRunEarned: 0,
        dronesCaught: 0,
        maxDay: 0,
        bonusStars: 0,
        pantry: newPantry(),
        world: newWorld(),
        recipes: [],
        pass: newPass(),
        looks: [],
        festival: newFestival(),
        dynasty: newDynasty(),
        avatar: 0,
        gems: 0,
        licences: 0,
        vip: false,
        starter: false,
        unlocks: newUnlocks(),
    };
}

export function newGame(now: number, firstGoldenAt: number): GameState {
    return {
        version: SAVE_VERSION,
        run: newRun(now),
        perm: newPermanent(),
        buffs: [],
        goldenNextAt: firstGoldenAt,
        choiceInSec: CHOICE.firstSec,
        blaze: { readyAt: 0, trialReadyAt: 0 },
        lastActiveAt: now,
        boostUntil: 0,
        ads: { day: 0, count: 0 },
        daily: { day: -1, loginDay: -1, loginIndex: 0, counts: emptyCounts(), earnTarget: 0, claimed: [], weekDays: 0, warps: 0 },
    };
}
