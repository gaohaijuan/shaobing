import { IngredientDef, IngredientKind, INGREDIENTS, PANTRY, Rarity, RARITIES } from '../config/pantry';
import { GameState } from './state';

// Secret ingredients (config/pantry): what the collection adds, and how
// drops, levels and the daily market work. Pure; Game calls these.

export function pantryUnlocked(state: GameState): boolean {
    return state.perm.prestigeCount >= PANTRY.unlockRestarts;
}

// Bonus per kind from every ingredient owned, before it multiplies.
export function pantryTotals(state: GameState): Record<IngredientKind, number> {
    const out: Record<IngredientKind, number> = { global: 0, tap: 0, staff: 0, tools: 0, offline: 0, golden: 0 };
    for (const def of INGREDIENTS) out[def.kind] += def.per * (state.perm.pantry.levels[def.id] ?? 0);
    return out;
}

// Shards the next level costs, or null at the top level or when not owned.
export function levelUpCost(state: GameState, id: string): number | null {
    const level = state.perm.pantry.levels[id] ?? 0;
    if (level <= 0 || level >= PANTRY.maxLevel) return null;
    return PANTRY.levelCost[level - 1];
}

export interface PantryDrop {
    id: string;
    // The first of an ingredient unlocks it at level 1; later ones give shards.
    isNew: boolean;
    shards: number;
}

// Adds an ingredient found in a crate or bought in the market.
export function addDrop(state: GameState, def: IngredientDef, shards: number): PantryDrop {
    const p = state.perm.pantry;
    if (!p.levels[def.id]) {
        p.levels[def.id] = 1;
        p.shards[def.id] = 0;
        return { id: def.id, isNew: true, shards: 0 };
    }
    p.shards[def.id] = (p.shards[def.id] ?? 0) + shards;
    return { id: def.id, isNew: false, shards };
}

// A rarity from a roll in [0, 1), by the crate's odds.
export function rarityFor(roll: number): Rarity {
    const w = PANTRY.crate.weights;
    const total = RARITIES.reduce((a, r) => a + w[r], 0);
    let x = roll * total;
    for (const r of RARITIES) {
        if (x < w[r]) return r;
        x -= w[r];
    }
    return 'common';
}

export function ofRarity(rarity: Rarity): IngredientDef[] {
    return INGREDIENTS.filter(i => i.rarity === rarity);
}

// The day's market: ingredients picked from the day alone, so every
// reload shows the same offers.
export function marketFor(day: number): string[] {
    let seed = (Math.floor(day) * 2654435761) >>> 0;
    const next = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 0x100000000;
    };
    const pool = INGREDIENTS.map(i => i.id);
    const out: string[] = [];
    while (out.length < PANTRY.market.offers && pool.length > 0) out.push(pool.splice(Math.floor(next() * pool.length), 1)[0]);
    return out;
}
