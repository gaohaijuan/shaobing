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
    route: RouteId | null;
    startedAt: number;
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
}

export interface Buff {
    kind: 'frenzy' | 'livestream';
    mult: number;
    endsAt: number;
}

export interface GameState {
    version: number;
    run: RunState;
    perm: PermanentState;
    buffs: Buff[];
    goldenNextAt: number;
    // Time production was last credited, online or offline.
    lastActiveAt: number;
}

export function emptyLevels(): Record<ItemId, number> {
    const l = {} as Record<ItemId, number>;
    for (const i of ITEMS) l[i.id] = 0;
    return l;
}

export function newRun(now: number, route: RouteId | null = null): RunState {
    return { coins: 0, earned: 0, clicks: 0, tapLevel: 1, levels: emptyLevels(), route, startedAt: now };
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
    };
}

export function newGame(now: number, firstGoldenAt: number): GameState {
    return {
        version: SAVE_VERSION,
        run: newRun(now),
        perm: newPermanent(),
        buffs: [],
        goldenNextAt: firstGoldenAt,
        lastActiveAt: now,
    };
}
