import { CHOICE } from '../config/balance';
import { SKILLS, SkillId } from '../config/craft';
import { ITEMS, ItemId } from '../config/items';
import { RouteId } from '../config/routes';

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
}

export interface PermanentState {
    lifetimeEarned: number;
    lifetimeClicks: number;
    // Recipe points ever claimed, spent or not. Never derived from the balance.
    prestigeClaimed: number;
    prestigePoints: number;
    prestigeCount: number;
    perks: string[];
    achievements: string[];
    collection: string[];
    skin: string;
    tycoonAt: number | null;
    lastRunEarned: number;
    // Gift drones caught, ever, for the drone cards and achievements.
    dronesCaught: number;
}

export type BuffKind = 'frenzy' | 'livestream' | 'shoot' | 'staffCut' | 'blaze';
export const BUFF_KINDS: readonly BuffKind[] = ['frenzy', 'livestream', 'shoot', 'staffCut', 'blaze'];

// frenzy: all production x mult. livestream: taps x mult. shoot: an
// influencer filming (no effect until it ends). staffCut: staff output x mult.
// blaze: 火力全开, `mult` automatic taps per second.
export interface Buff {
    kind: BuffKind;
    mult: number;
    endsAt: number;
    // A shoot that goes viral (网红探店) starts a frenzy when it ends.
    then?: { mult: number; seconds: number };
    // Seconds added by 饼香四溢 so far.
    ext?: number;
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
    return { coins: 0, earned: 0, clicks: 0, tapLevel: 1, levels: emptyLevels(), skills: emptySkills(), route, startedAt: now, cards: [], handmade: 0 };
}

export function newPermanent(): PermanentState {
    return {
        lifetimeEarned: 0,
        lifetimeClicks: 0,
        prestigeClaimed: 0,
        prestigePoints: 0,
        prestigeCount: 0,
        perks: [],
        achievements: [],
        collection: ['plain'],
        skin: 'plain',
        tycoonAt: null,
        lastRunEarned: 0,
        dronesCaught: 0,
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
    };
}
