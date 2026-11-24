import { DYNASTY, DYNASTY_PERKS, DynastyPerkDef } from '../config/dynasty';
import { GameState } from './state';

// Dynasty (config/dynasty): when it opens, medals for recipe points and
// which bonuses can be bought. Pure; Game calls these.

export function dynastyUnlocked(state: GameState): boolean {
    return state.perm.tycoonAt !== null;
}

export function medalsFor(points: number): number {
    // The epsilon keeps exact squares from rounding down.
    return Math.floor(Math.pow(Math.max(0, points) / DYNASTY.divisor, DYNASTY.exponent) + 1e-9);
}

// Recipe points that make the given number of medals.
export function pointsForMedals(medals: number): number {
    return Math.ceil(Math.pow(medals, 1 / DYNASTY.exponent) * DYNASTY.divisor);
}

// A row opens once a bonus in the row above is owned.
export function dynastyRowOpen(state: GameState, row: number): boolean {
    return row === 0 || DYNASTY_PERKS.some(p => p.row === row - 1 && state.perm.dynasty.perks.includes(p.id));
}

export type DynastyNodeState = 'owned' | 'buyable' | 'short' | 'locked';

export function dynastyNodeState(state: GameState, def: DynastyPerkDef): DynastyNodeState {
    const d = state.perm.dynasty;
    if (d.perks.includes(def.id)) return 'owned';
    if (!dynastyRowOpen(state, def.row)) return 'locked';
    return d.medals >= def.cost ? 'buyable' : 'short';
}
