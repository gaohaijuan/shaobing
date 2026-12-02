import { FeatureId, UNLOCK } from '../config/featureQueue';
import { dynastyUnlocked } from './dynasty';
import { festivalUnlocked } from './festival';
import { labReady } from './lab';
import { pantryUnlocked } from './pantry';
import { passUnlocked } from './pass';
import { GameState, newUnlocks, UnlockState } from './state';
import { worldUnlocked } from './world';

// The unlock queue (config/featureQueue): systems open one at a time, spaced by
// play time, so each is learned before the next comes. Pure; Game ticks it.

// What only the Game knows: a restart pays now, a festival is on now.
export interface UnlockContext {
    restartWorthwhile: boolean;
    festivalOn: boolean;
}

// A system's own condition is met (it may still wait in the queue).
export function featureReady(state: GameState, id: FeatureId, ctx: UnlockContext): boolean {
    switch (id) {
        case 'lab': return labReady(state);
        case 'world': return worldUnlocked(state);
        case 'legacy': return state.perm.prestigeCount > 0 || ctx.restartWorthwhile;
        case 'pantry': return pantryUnlocked(state);
        case 'pass': return passUnlocked(state);
        // Its button shows only while a festival is on, so it opens then.
        case 'festival': return festivalUnlocked(state) && ctx.festivalOn;
        case 'dynasty': return dynastyUnlocked(state);
    }
}

export function featureOpen(state: GameState, id: FeatureId): boolean {
    return state.perm.unlocks.opened[id] !== undefined;
}

export function featureSeen(state: GameState, id: FeatureId): boolean {
    return state.perm.unlocks.seen.includes(id);
}

// The most recently opened system and when, or null before the first.
function lastOpened(u: UnlockState): { id: FeatureId; at: number } | null {
    let last: { id: FeatureId; at: number } | null = null;
    for (const id of UNLOCK.order) {
        const at = u.opened[id];
        if (at !== undefined && (last === null || at >= last.at)) last = { id, at };
    }
    return last;
}

// The queue may open the next system now.
export function queueFree(u: UnlockState): boolean {
    const last = lastOpened(u);
    if (last === null) return true;
    const since = u.playSec - last.at;
    if (since < UNLOCK.gapSec) return false;
    return u.seen.includes(last.id) || since >= UNLOCK.unseenWaitSec;
}

// Adds `dtSec` of play and opens at most one system. Returns it, or null.
export function advanceUnlocks(state: GameState, dtSec: number, ctx: () => UnlockContext): FeatureId | null {
    const u = state.perm.unlocks;
    u.playSec += Math.max(0, dtSec);
    if (!queueFree(u)) return null;
    const waiting = UNLOCK.order.filter(id => u.opened[id] === undefined);
    if (waiting.length === 0) return null;
    // The context costs a restart preview: only worked out when needed.
    const c = ctx();
    const next = waiting.find(id => featureReady(state, id, c));
    if (!next) return null;
    u.opened[next] = u.playSec;
    return next;
}

export function markSeen(state: GameState, id: FeatureId): boolean {
    const u = state.perm.unlocks;
    if (u.opened[id] === undefined || u.seen.includes(id)) return false;
    u.seen.push(id);
    return true;
}

// The open system the player has not looked at yet (first in queue order),
// for the guide hand; null when there is none.
export function featureToShow(state: GameState): FeatureId | null {
    const u = state.perm.unlocks;
    return UNLOCK.order.find(id => u.opened[id] !== undefined && !u.seen.includes(id)) ?? null;
}

// A save from before the queue: every system already met stays open and
// counts as seen, so nobody loses a button or gets intros for what they know.
export function migrateUnlocks(state: GameState): UnlockState {
    const u = newUnlocks();
    const ctx: UnlockContext = { restartWorthwhile: false, festivalOn: false };
    for (const id of UNLOCK.order) {
        const met = id === 'festival' ? festivalUnlocked(state) : featureReady(state, id, ctx);
        if (met) {
            u.opened[id] = -UNLOCK.gapSec;
            u.seen.push(id);
        }
    }
    return u;
}
