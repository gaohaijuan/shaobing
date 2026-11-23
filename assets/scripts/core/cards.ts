import { BOND_TIERS, BONDS } from '../config/items';
import { CardDef, CardEffect, CardTab, CARDS, cardDef } from '../config/upgrades';
import { GameState } from './state';

// Which upgrade cards the player can see and buy (gameplay-v3 §5). Pure.

// Review stars: every achievement reached is one star.
// One per achievement reached, plus the food critics' (content-v4 §8).
export function reviewStars(state: GameState): number {
    return state.perm.achievements.length + state.perm.bonusStars;
}

export function cardUnlocked(state: GameState, def: CardDef): boolean {
    const u = def.unlock;
    const run = state.run;
    switch (u.kind) {
        case 'level': return run.levels[u.id] >= u.at;
        case 'handmade': return run.handmade >= u.at;
        case 'bond': {
            const b = BONDS.find(x => x.tool === u.tool)!;
            return run.levels[b.tool] >= BOND_TIERS[0] && run.levels[b.staff] >= BOND_TIERS[0];
        }
        case 'stars': return reviewStars(state) >= u.at;
        case 'runEarned': return run.earned >= u.at;
        case 'drones': return state.perm.dronesCaught >= u.at;
        case 'restarted': return state.perm.prestigeCount > 0;
    }
}

export function cardOwned(state: GameState, id: string): boolean {
    return state.run.cards.includes(id);
}

// Cards on offer: unlocked, not bought yet, cheapest first.
export function availableCards(state: GameState, tab?: CardTab): CardDef[] {
    return CARDS
        .filter(c => (!tab || c.tab === tab) && !cardOwned(state, c.id) && cardUnlocked(state, c))
        .sort((a, b) => a.price - b.price);
}

// Effects of the cards bought this run, of one kind.
export function ownedCardEffects<K extends CardEffect['kind']>(state: GameState, kind: K): Extract<CardEffect, { kind: K }>[] {
    const out: Extract<CardEffect, { kind: K }>[] = [];
    for (const id of state.run.cards) {
        const e = cardDef(id)?.effect;
        if (e && e.kind === kind) out.push(e as Extract<CardEffect, { kind: K }>);
    }
    return out;
}
