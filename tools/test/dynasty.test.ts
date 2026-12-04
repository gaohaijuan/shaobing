import { existsSync } from 'fs';
import { describe, expect, it } from 'vitest';
import { DYNASTY, DYNASTY_PERKS } from '../../assets/scripts/config/dynasty';
import { PERKS } from '../../assets/scripts/config/perks';
import { CARDS } from '../../assets/scripts/config/upgrades';
import { PERK_TILE_FRAMES, perkTile } from '../../assets/scripts/config/slices';
import { CITIES } from '../../assets/scripts/config/world';
import { Game } from '../../assets/scripts/core/game';
import { dynastyNodeState, medalsFor, pointsForMedals } from '../../assets/scripts/core/dynasty';
import { prestigeOwed } from '../../assets/scripts/core/rules';
import { deserialize, serialize } from '../../assets/scripts/core/save';

const T0 = 1_000_000;

function game(): Game {
    const g = new Game({ now: T0, hourOf: () => 10 });
    g.state.run.levels.oven = 20;
    return g;
}

describe('recipe tree of 36', () => {
    it('has twelve recipes a branch, three of them legacy slots, opening by levels owned in the branch', () => {
        expect(PERKS).toHaveLength(36);
        for (const b of ['craft', 'industry', 'venture']) expect(PERKS.filter(p => p.branch === b)).toHaveLength(12);
        expect(PERKS.filter(p => p.at(1).kind === 'legacySlot')).toHaveLength(3);
        expect(new Set(PERKS.map(p => p.id)).size).toBe(36);
        PERKS.forEach((p, i) => {
            // Thresholds never drop going down a branch, and each one can be
            // reached with the recipes listed above it.
            const above = PERKS.slice(0, i).filter(q => q.branch === p.branch);
            const prev = above.length ? above[above.length - 1].unlockLevels ?? 0 : 0;
            expect(p.unlockLevels ?? 0, p.id).toBeGreaterThanOrEqual(prev);
            expect(above.reduce((s, q) => s + q.maxLevel, 0), p.id).toBeGreaterThanOrEqual(p.unlockLevels ?? 0);
        });
        // Every recipe has its own tile (perk-tiles-v5, 2026-11-28), and the
        // art is in the popups bundle.
        expect(PERK_TILE_FRAMES).toHaveLength(36);
        expect(perkTile('craft_toss')).toBe('popups/perk_tile_craft_toss');
        expect(perkTile('ven_brand')).toBe('popups/perk_tile_ven_brand');
        for (const p of PERKS) expect(existsSync(`../../assets/bundles/popups/perk_tile_${p.id}.png`), p.id).toBe(true);
    });

    it('carries the priciest cards of the run into the next, one a slot', () => {
        const g = game();
        const cards = [...CARDS].sort((a, b) => b.price - a.price);
        g.state.run.cards = [cards[5].id, cards[0].id, cards[9].id, cards[2].id];
        g.state.run.earned = 1e12;
        g.state.perm.lifetimeEarned = 1e12;
        g.state.perm.perkLevels = { craft_hands: 1, craft_zone: 1, craft_signature: 1, ind_night: 1, ind_late: 1, ind_allday: 1, ind_treasure: 1 };
        expect(g.prestige(T0, null)).toBe(true);
        expect(g.state.run.cards).toEqual([cards[0].id, cards[2].id]);
        g.state.run.earned = 1e13;
        g.state.perm.lifetimeEarned = 1e13;
        g.state.perm.perkLevels = { craft_signature: 2, ven_menu: 1 };
        g.prestige(T0, null);
        expect(g.state.run.cards).toEqual([cards[0].id, cards[2].id]);
        g.state.run.earned = 1e14;
        g.state.perm.lifetimeEarned = 1e14;
        g.state.perm.perkLevels = {};
        g.prestige(T0, null);
        expect(g.state.run.cards).toEqual([]);
    });
});

describe('dynasty', () => {
    it('opens at World\'s Richest and pays medals for recipe points', () => {
        const g = game();
        g.state.perm.prestigeClaimed = pointsForMedals(3);
        expect(g.medalsOwed()).toBe(3);
        expect(g.foundDynasty(T0)).toBe(0);
        g.state.perm.tycoonAt = T0;
        expect(medalsFor(DYNASTY.divisor - 1)).toBe(0);
        expect(medalsFor(DYNASTY.divisor)).toBe(1);
        expect(medalsFor(DYNASTY.divisor * 9)).toBe(3);
    });

    it('starts recipe points, the tree and the shop over', () => {
        const g = game();
        g.state.perm.tycoonAt = T0;
        g.state.perm.lifetimeEarned = 1e40;
        g.state.perm.prestigeClaimed = prestigeOwed(1e40);
        g.state.perm.prestigePoints = 1234;
        g.state.perm.perkLevels = { craft_hands: 3, ind_stove: 1 };
        g.state.perm.collection.push('newyork');
        g.state.run.coins = 1e30;
        const medals = g.foundDynasty(T0);
        expect(medals).toBe(medalsFor(prestigeOwed(1e40)));
        const p = g.state.perm;
        expect([p.prestigeClaimed, p.prestigePoints, Object.keys(p.perkLevels).length, p.dynasty.medals, p.dynasty.count]).toEqual([0, 0, 0, medals, 1]);
        expect(g.state.run.coins).toBe(0);
        expect(p.collection).toContain('newyork');
        // Recipe points come only from sales after the founding.
        expect(g.prestigePreview().gain).toBe(0);
        (g as unknown as { earn(n: number): void }).earn(1e12);
        expect(g.prestigePreview().gain).toBe(prestigeOwed(1e12));
    });

    it('buys bonuses a row at a time, and they last', () => {
        const g = game();
        const d = g.state.perm.dynasty;
        d.medals = 20;
        const [crown, castle, key] = DYNASTY_PERKS;
        expect(dynastyNodeState(g.state, key)).toBe('locked');
        expect(g.buyDynastyPerk(key.id)).toBe(false);
        const before = g.rates(T0).baseCps;
        expect(g.buyDynastyPerk(crown.id)).toBe(true);
        expect(g.rates(T0).baseCps).toBeCloseTo(before * 2);
        expect(dynastyNodeState(g.state, key)).toBe('buyable');
        expect(g.buyDynastyPerk(crown.id)).toBe(false);
        d.medals = 0;
        expect(dynastyNodeState(g.state, castle)).toBe('short');
        // Castle's head start applies on the next restart.
        d.medals = 1;
        g.buyDynastyPerk(castle.id);
        g.state.run.earned = 1e12;
        g.state.perm.lifetimeEarned = 1e12;
        g.prestige(T0, null);
        expect(g.state.run.levels.kitchen).toBe(10);
        expect(g.state.perm.dynasty.perks).toEqual([crown.id, castle.id]);
    });

    it('scales recipe point and branch bonuses', () => {
        const g = game();
        g.state.perm.prestigeClaimed = 1000;
        g.state.perm.world.built[CITIES[1].id] = { stars: 5, points: 0 };
        const before = g.rates(T0).baseCps;
        g.state.perm.dynasty.perks = ['crown', 'golden_key', 'globe'];
        expect(g.rates(T0).baseCps).toBeGreaterThan(before * 2);
    });

    it('is saved', () => {
        const g = game();
        g.state.perm.dynasty = { medals: 4, count: 2, earned: 5e20, perks: ['crown', 'nope'] };
        const loaded = deserialize(serialize(g.state), T0)!;
        expect(loaded.perm.dynasty).toEqual({ medals: 4, count: 2, earned: 5e20, perks: ['crown'] });
    });
});
