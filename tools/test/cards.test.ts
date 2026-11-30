import { describe, expect, it } from 'vitest';
import { Game, Rng } from '../../assets/scripts/core/game';
import { availableCards, reviewStars } from '../../assets/scripts/core/cards';
import { computeRates, goldenIntervalMult, goldenVisibleMult, legacyShare } from '../../assets/scripts/core/rules';
import { techFamilies } from '../../assets/scripts/core/panel';
import { CARDS, cardDef, FAMILIES, LEGACY, MASTERY, PEELS, REVIEWS } from '../../assets/scripts/config/upgrades';
import { GOLDEN, PRESTIGE, RUSH_HOURS } from '../../assets/scripts/config/balance';
import { ECONOMY, itemDef } from '../../assets/scripts/config/items';

// Upgrade cards, rush hours and drone timing (gameplay-v3 §5, §8).

const T0 = Date.UTC(2026, 0, 5, 10);
const game = (rng?: Rng) => new Game({ now: T0, rng, hourOf: () => 10 });
const ctx = { now: T0, hour: 10 };

describe('upgrade cards', () => {
    it('prices mastery at `save` times the next level and doubles the tool', () => {
        const g = game();
        const first = MASTERY[0];
        g.state.run.levels.oven = first.at - 1;
        expect(availableCards(g.state).map(c => c.id)).not.toContain('mastery_oven_1');
        g.state.run.levels.oven = first.at;
        const card = cardDef('mastery_oven_1')!;
        expect(availableCards(g.state, 'tools').map(c => c.id)).toContain(card.id);
        expect(card.price).toBe(Math.ceil(itemDef('oven').baseCost * Math.pow(ECONOMY.levelGrowth, first.at) * first.save));
        const before = computeRates(g.state, ctx).perItem.oven;
        g.state.run.coins = card.price;
        expect(g.buyCard(card.id)).toBe(true);
        expect(g.state.run.coins).toBe(0);
        expect(computeRates(g.state, ctx).perItem.oven).toBeCloseTo(before * 2);
        // Once per run.
        g.state.run.coins = card.price;
        expect(g.buyCard(card.id)).toBe(false);
    });

    it('refuses cards that are locked or unaffordable', () => {
        const g = game();
        expect(g.buyCard('mastery_oven_1')).toBe(false);
        g.state.run.levels.oven = MASTERY[0].at;
        g.state.run.coins = cardDef('mastery_oven_1')!.price - 1;
        expect(g.buyCard('mastery_oven_1')).toBe(false);
        expect(g.buyCard('no_such_card')).toBe(false);
    });

    it('unlocks peels by tapping sales and adds a share of production to each tap', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        expect(availableCards(g.state, 'craft').some(c => c.id === 'peel_1')).toBe(false);
        g.state.run.handmade = PEELS.first;
        expect(availableCards(g.state, 'craft').some(c => c.id === 'peel_1')).toBe(true);
        const r = computeRates(g.state, ctx);
        g.state.run.coins = cardDef('peel_1')!.price;
        g.buyCard('peel_1');
        expect(computeRates(g.state, ctx).click).toBeCloseTo(r.click + r.baseCps * PEELS.share);
    });

    it('counts tapping sales for the peels', () => {
        const g = game();
        const gain = g.tap(T0).gain;
        expect(g.state.run.handmade).toBeCloseTo(gain);
    });

    it('turns review stars into production', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        g.state.perm.achievements = Array.from({ length: REVIEWS[0].stars }, (_, i) => `a${i}`);
        expect(reviewStars(g.state)).toBe(REVIEWS[0].stars);
        const before = computeRates(g.state, ctx).baseCps;
        g.state.run.coins = REVIEWS[0].price;
        expect(g.buyCard('reviews_1')).toBe(true);
        expect(computeRates(g.state, ctx).baseCps).toBeCloseTo(before * (1 + REVIEWS[0].stars * REVIEWS[0].perStar));
    });

    it('activates the recipe points step by step after a restart', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        g.state.perm.prestigeClaimed = 100;
        g.state.perm.prestigeCount = 1;
        expect(legacyShare(g.state)).toBe(LEGACY.base);
        const base = computeRates(g.state, ctx).baseCps / (1 + 100 * PRESTIGE.cpsPerPoint * LEGACY.base);
        g.state.run.coins = 1e9;
        for (let i = 1; i <= LEGACY.cards.length; i++) expect(g.buyCard(`legacy_${i}`)).toBe(true);
        expect(legacyShare(g.state)).toBeCloseTo(1);
        expect(computeRates(g.state, ctx).baseCps).toBeCloseTo(base * (1 + 100 * PRESTIGE.cpsPerPoint));
    });

    it('makes drones come more often and stay longer', () => {
        const g = game();
        const interval = goldenIntervalMult(g.state);
        g.state.perm.dronesCaught = 7;
        g.state.run.coins = 1e12;
        expect(g.buyCard('drone_1')).toBe(true);
        expect(goldenIntervalMult(g.state)).toBeLessThan(interval);
        expect(goldenVisibleMult(g.state)).toBeGreaterThan(1);
    });

    it('groups the cards on offer into families, cheapest first, with the gain and payback', () => {
        const g = game();
        g.state.run.levels.oven = 30;
        g.state.run.levels.doubleOven = 30;
        const mastery = techFamilies(g.state, ctx).find(f => f.id === 'mastery')!;
        expect(mastery.cards.length).toBeGreaterThan(1);
        expect(mastery.cards.map(c => c.cost)).toEqual([...mastery.cards.map(c => c.cost)].sort((a, b) => a - b));
        expect(mastery.cards[0].gain).toMatch(/\/sec$/);
        expect(mastery.cards[0].payback).toMatch(/payback$/);
        expect(mastery.cost).toBe(mastery.cards[0].cost);
        expect(mastery.owned).toBe(0);
        g.state.run.coins = mastery.cost;
        expect(g.buyCard(mastery.cards[0].id)).toBe(true);
        expect(techFamilies(g.state, ctx).find(f => f.id === 'mastery')!.owned).toBe(1);
    });

    it('lists one family per kind of card, the ones the coins cover first', () => {
        const g = game();
        expect(techFamilies(g.state, ctx)).toEqual([]);
        // After a restart the three family recipes are all on offer: one icon.
        g.state.perm.prestigeCount = 1;
        let f = techFamilies(g.state, ctx);
        expect(f.map(x => x.id)).toEqual(['legacy']);
        expect(f[0].cards.map(c => c.id)).toEqual(['legacy_1', 'legacy_2', 'legacy_3']);
        expect(f[0]).toMatchObject({ owned: 0, total: 3, cost: 100, affordable: false });
        g.state.run.levels.oven = 5;
        g.state.run.coins = 100;
        f = techFamilies(g.state, ctx);
        expect(f.map(x => x.id)).toEqual(['legacy', 'mastery']);
        expect(f[0].affordable).toBe(true);
        expect(new Set(CARDS.map(c => c.family))).toEqual(new Set(FAMILIES.map(x => x.id)));
    });

    it('gives every card a unique id', () => {
        expect(new Set(CARDS.map(c => c.id)).size).toBe(CARDS.length);
    });
});

describe('rush hours and drone timing', () => {
    it('doubles production at lunch and dinner by the local clock', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        const at = (hour: number) => computeRates(g.state, { now: T0, hour });
        expect(at(10).rush).toBe(false);
        expect(at(12).rush).toBe(true);
        expect(at(12).cps).toBeCloseTo(at(10).cps * RUSH_HOURS.mult);
        expect(at(13.75).rush).toBe(false);
        expect(at(18.5).rush).toBe(true);
    });

    it('schedules drones between the minimum and the maximum, mostly early', () => {
        const waits: number[] = [];
        for (const u of [0, 0.25, 0.5, 0.75, 0.999999]) {
            const g = game({ next: () => u });
            g.state.perm.prestigeCount = 1; // drones fly from the middle game or after a restart
            const spawnAt = T0 + GOLDEN.firstSpawnSec * 1000;
            g.tick(spawnAt);
            g.clickGolden(spawnAt);
            waits.push((g.state.goldenNextAt - spawnAt) / 1000);
        }
        for (const w of waits) {
            expect(w).toBeGreaterThanOrEqual(GOLDEN.minIntervalSec);
            expect(w).toBeLessThanOrEqual(GOLDEN.maxIntervalSec);
        }
        // The median wait is in the first half of the window.
        expect(waits[2]).toBeLessThan((GOLDEN.minIntervalSec + GOLDEN.maxIntervalSec) / 2);
    });

    it('counts drones caught', () => {
        const g = game();
        g.state.perm.prestigeCount = 1; // drones fly from the middle game or after a restart
        const spawnAt = T0 + GOLDEN.firstSpawnSec * 1000;
        g.tick(spawnAt);
        g.clickGolden(spawnAt);
        expect(g.state.perm.dronesCaught).toBe(1);
    });
});
