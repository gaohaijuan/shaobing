import { RANKS } from '../config/balance';
import { IngredientKind } from '../config/pantry';
import { CITIES, CityDef, WORLD } from '../config/world';
import { GameState } from './state';

// World branches (config/world): when the map opens, what each city costs,
// and what the branches add. Pure; Game calls these.

export function worldUnlocked(state: GameState): boolean {
    return state.perm.lifetimeEarned >= RANKS[WORLD.unlockRank].at;
}

export type CityStatus = 'locked' | 'available' | 'building' | 'open';

export function cityStatus(state: GameState, c: CityDef): CityStatus {
    const w = state.perm.world;
    if (c.id in w.built) return 'open';
    if (w.building?.city === c.id) return 'building';
    return state.perm.lifetimeEarned >= c.at ? 'available' : 'locked';
}

// What a branch adds at its stars (0.1 = +10%).
export function cityBonus(c: CityDef, stars: number): number {
    return c.perStar * stars;
}

// Bonus per kind from every branch open, before it multiplies.
export function worldTotals(state: GameState): Record<IngredientKind, number> {
    const out: Record<IngredientKind, number> = { global: 0, tap: 0, staff: 0, tools: 0, offline: 0, golden: 0 };
    for (const c of CITIES) {
        const b = state.perm.world.built[c.id];
        if (b) out[c.kind] += cityBonus(c, b.stars);
    }
    return out;
}

// The coin speed-up on offer: what it costs and how much of the build it
// cuts (docs/design/branch-speedup.md), or null when nothing is building.
// (buildHours below is the one place the build multiplier is applied.)
export function coinSpeedOffer(state: GameState, now: number, baseCps: number): { cost: number; cutMs: number } | null {
    const b = state.perm.world.building;
    if (!b) return null;
    const left = b.endsAt - now;
    if (left <= 0) return null;
    const c = CITIES.find(x => x.id === b.city);
    const full = buildHours(c) * 3_600_000;
    const share = Math.min(1, left / full);
    const S = WORLD.coinSpeed;
    const room = coinRoom(b, full);
    if (room <= 0) return null;
    const minutes = S.minMin + (S.maxMin - S.minMin) * share;
    return { cost: Math.ceil(baseCps * 60 * minutes), cutMs: Math.min(left, room, S.stepHours * 3_600_000) };
}

// How much earlier coins may still pull the end (WORLD.coinSpeed.maxShare:
// the build lasts at least 1 - maxShare of its full time from its start).
function coinRoom(b: { startedAt: number; endsAt: number }, full: number): number {
    return b.endsAt - (b.startedAt + full * (1 - WORLD.coinSpeed.maxShare));
}

// Several coin steps bought at once, each priced at the time left when it is
// bought (the sum of the single-step prices), as many as `coins` pays for;
// Infinity prices the whole rest of the build. null when nothing is building.
export function coinSpeedBatch(state: GameState, now: number, baseCps: number, coins: number): { steps: number; cost: number; cutMs: number; done: boolean } | null {
    const b = state.perm.world.building;
    if (!b || b.endsAt <= now) return null;
    const c = CITIES.find(x => x.id === b.city);
    const full = buildHours(c) * 3_600_000;
    const S = WORLD.coinSpeed;
    const stepMs = S.stepHours * 3_600_000;
    let left = b.endsAt - now;
    let room = coinRoom(b, full);
    let steps = 0;
    let cost = 0;
    let cutMs = 0;
    while (left > 0 && room > 0) {
        const share = Math.min(1, left / full);
        const price = Math.ceil(baseCps * 60 * (S.minMin + (S.maxMin - S.minMin) * share));
        if (cost + price > coins) break;
        cost += price;
        const cut = Math.min(left, room, stepMs);
        left -= cut;
        room -= cut;
        cutMs += cut;
        steps++;
    }
    return { steps, cost, cutMs, done: left <= 0 };
}

// Gems to finish the build now, or null while more than half is left
// (longterm.md A: gems save at most half the wait).
export function speedUpGems(state: GameState, now: number): number | null {
    const b = state.perm.world.building;
    if (!b) return null;
    const left = b.endsAt - now;
    if (left <= 0) return 0;
    if (left > (b.endsAt - b.startedAt) * WORLD.speedUpFromShare) return null;
    return Math.max(1, Math.ceil(left / 600_000) * WORLD.gemsPer10Min);
}

// City points for the branch's next star, or null at the top.
export function nextStarCost(stars: number): number | null {
    return stars >= WORLD.maxStars ? null : WORLD.starCost[stars - 1];
}

// Real build time of a city in hours: the table value times the global
// multiplier. Every display and rule uses this, so the confirm text, the
// toast and the speed-up buttons agree (1.1 emulator check: the confirm said
// 96 h while the build actually took 144 h).
export function buildHours(c: { hours: number } | undefined): number {
    return (c ? c.hours : 1) * WORLD.buildHoursMult;
}
