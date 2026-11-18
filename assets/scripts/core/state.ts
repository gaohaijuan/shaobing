import { BUILDING_IDS, BuildingId } from '../config/buildings';
import { RouteId } from '../config/routes';

// Save structure. Field names are persisted: never rename them, only add
// fields and bump SAVE_VERSION with a migration in save.ts.

export const SAVE_VERSION = 1;

export interface RunState {
    coins: number;
    earned: number;
    clicks: number;
    buildings: Record<BuildingId, number>;
    upgrades: string[];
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

export function emptyBuildings(): Record<BuildingId, number> {
    const b = {} as Record<BuildingId, number>;
    for (const id of BUILDING_IDS) b[id] = 0;
    return b;
}

export function newRun(now: number, route: RouteId | null = null): RunState {
    return { coins: 0, earned: 0, clicks: 0, buildings: emptyBuildings(), upgrades: [], route, startedAt: now };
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
