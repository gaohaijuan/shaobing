import { describe, expect, it } from 'vitest';
import { INGREDIENTS, PANTRY } from '../../assets/scripts/config/pantry';
import { Game, Rng } from '../../assets/scripts/core/game';
import { marketFor, pantryTotals, rarityFor } from '../../assets/scripts/core/pantry';
import { deserialize, serialize } from '../../assets/scripts/core/save';

const T0 = 1_000_000;
const DAY = 24 * 3600 * 1000;

function game(rolls: number[] = [0.5]): Game {
    let i = 0;
    const rng: Rng = { next: () => rolls[i++ % rolls.length] };
    return new Game({ now: T0, rng, hourOf: () => 10, dayOf: t => Math.floor(t / DAY) });
}

function unlocked(rolls?: number[]): Game {
    const g = game(rolls);
    g.state.perm.prestigeCount = PANTRY.unlockRestarts;
    return g;
}

describe('pantry', () => {
    it('opens after the first restart, one crate a day', () => {
        const g = game();
        expect(g.crateReady(T0)).toBe(false);
        expect(g.openCrate(T0)).toBeNull();
        g.state.perm.prestigeCount = 1;
        const drops = g.openCrate(T0)!;
        expect(drops).toHaveLength(PANTRY.crate.drops);
        expect(g.crateReady(T0 + 1000)).toBe(false);
        expect(g.openCrate(T0 + 1000)).toBeNull();
        expect(g.crateReady(T0 + DAY)).toBe(true);
    });

    it('unlocks an ingredient on its first drop, then gives shards', () => {
        // Every roll lands on the first common ingredient.
        const g = unlocked([0]);
        const drops = g.openCrate(T0)!;
        const id = INGREDIENTS[0].id;
        expect(drops.map(d => d.id)).toEqual([id, id, id]);
        expect(drops[0].isNew).toBe(true);
        expect(drops.slice(1).every(d => !d.isNew && d.shards === PANTRY.shards.common)).toBe(true);
        expect(g.state.perm.pantry.levels[id]).toBe(1);
        expect(g.state.perm.pantry.shards[id]).toBe(2 * PANTRY.shards.common);
    });

    it('shows the odds it uses, and guarantees a legendary in time', () => {
        expect(rarityFor(0)).toBe('common');
        expect(rarityFor(0.99)).toBe('legendary');
        const g = unlocked([0]);
        g.state.perm.pantry.sinceLegendary = PANTRY.crate.pityDays - 1;
        const first = g.openCrate(T0)![0];
        expect(INGREDIENTS.find(i => i.id === first.id)!.rarity).toBe('legendary');
        expect(g.state.perm.pantry.sinceLegendary).toBe(0);
        g.openCrate(T0 + DAY);
        expect(g.state.perm.pantry.sinceLegendary).toBe(1);
    });

    it('levels an ingredient up with shards, up to the top level', () => {
        const g = unlocked();
        const id = 'truffle';
        expect(g.upgradeIngredient(id)).toBe(false);
        g.state.perm.pantry.levels[id] = 1;
        g.state.perm.pantry.shards[id] = PANTRY.levelCost[0] - 1;
        expect(g.upgradeIngredient(id)).toBe(false);
        g.state.perm.pantry.shards[id] = 1000;
        while (g.upgradeIngredient(id));
        expect(g.state.perm.pantry.levels[id]).toBe(PANTRY.maxLevel);
        expect(g.state.perm.pantry.shards[id]).toBe(1000 - PANTRY.levelCost.reduce((a, b) => a + b, 0));
    });

    it('adds its bonuses to production', () => {
        const g = unlocked();
        g.state.run.levels.oven = 10;
        g.state.run.levels.apprentice = 10;
        const before = g.rates(T0);
        g.state.perm.pantry.levels.truffle = 10;
        g.state.perm.pantry.levels.olive_oil = 5;
        const t = pantryTotals(g.state);
        expect(t.global).toBeCloseTo(0.5);
        expect(t.tools).toBeCloseTo(0.15);
        const after = g.rates(T0);
        expect(after.perItem.oven).toBeCloseTo(before.perItem.oven * 1.5 * 1.15);
        expect(after.perItem.apprentice).toBeCloseTo(before.perItem.apprentice * 1.5);
    });

    it('keeps everything at the top level within the guard rail', () => {
        const g = unlocked();
        for (const i of INGREDIENTS) g.state.perm.pantry.levels[i.id] = PANTRY.maxLevel;
        const t = pantryTotals(g.state);
        // Production from ovens: global x tools; well under x20 (longterm.md B).
        expect((1 + t.global) * (1 + t.tools)).toBeLessThan(20);
    });

    it('sells named ingredients for gems, once each a day', () => {
        expect(marketFor(5)).toEqual(marketFor(5));
        expect(new Set(marketFor(5)).size).toBe(PANTRY.market.offers);
        const g = unlocked();
        const offers = g.marketOffers(T0);
        expect(offers.map(o => o.id)).toEqual(marketFor(Math.floor(T0 / DAY)));
        const o = offers[0];
        g.state.perm.gems = o.price - 1;
        expect(g.buyOffer(T0, o.id)).toBeNull();
        g.state.perm.gems = o.price;
        expect(g.buyOffer(T0, o.id)?.id).toBe(o.id);
        expect(g.state.perm.gems).toBe(0);
        g.state.perm.gems = 1000;
        expect(g.buyOffer(T0, o.id)).toBeNull();
        expect(g.marketOffers(T0)[0].bought).toBe(true);
        expect(g.marketOffers(T0 + DAY).every(x => !x.bought)).toBe(true);
    });

    it('keeps the pantry in the save and across a restart', () => {
        const g = unlocked([0]);
        g.openCrate(T0);
        g.state.perm.pantry.levels.truffle = 3;
        const loaded = deserialize(serialize(g.state), T0)!;
        expect(loaded.perm.pantry).toEqual(g.state.perm.pantry);
        g.state.run.earned = 1e12;
        g.state.perm.lifetimeEarned = 1e15;
        g.prestige(T0, null);
        expect(g.state.perm.pantry.levels.truffle).toBe(3);
    });
});
