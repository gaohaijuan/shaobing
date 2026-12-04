import { describe, expect, it } from 'vitest';
import { RANKS, TYCOON_AT } from '../../assets/scripts/config/balance';
import { ITEMS } from '../../assets/scripts/config/items';
import { CITIES, WORLD } from '../../assets/scripts/config/world';
import { Game } from '../../assets/scripts/core/game';
import { storyRank } from '../../assets/scripts/core/rules';
import { deserialize, serialize } from '../../assets/scripts/core/save';
import { cityStatus, speedUpGems, worldTotals, worldUnlocked } from '../../assets/scripts/core/world';

const T0 = 1_000_000;
const DAY = 24 * 3600 * 1000;
const HOUR = 3600 * 1000;

function game(): Game {
    const g = new Game({ now: T0, hourOf: () => 10, dayOf: t => Math.floor(t / DAY) });
    g.state.run.levels.oven = 20;
    g.state.perm.lifetimeEarned = RANKS[WORLD.unlockRank].at;
    g.state.run.coins = 1e30;
    return g;
}

describe('world branches', () => {
    it('opens the map at City Favorite, cities in order of sales', () => {
        const g = game();
        expect(worldUnlocked(g.state)).toBe(true);
        g.state.perm.lifetimeEarned = RANKS[WORLD.unlockRank].at - 1;
        expect(worldUnlocked(g.state)).toBe(false);
        for (let i = 1; i < CITIES.length; i++) expect(CITIES[i].at).toBeGreaterThan(CITIES[i - 1].at);
        expect(CITIES[0].at).toBeLessThanOrEqual(RANKS[WORLD.unlockRank].at);
    });

    it('builds one branch at a time, for coins and real time', () => {
        const g = game();
        const naples = CITIES[0];
        expect(cityStatus(g.state, naples)).toBe('available');
        expect(cityStatus(g.state, CITIES[1])).toBe('locked');
        const cost = g.branchCost(T0);
        const coins = g.state.run.coins;
        expect(g.startBuild(T0, 'naples')).toBe(true);
        expect(g.state.run.coins).toBe(coins - cost);
        expect(cityStatus(g.state, naples)).toBe('building');
        g.state.perm.lifetimeEarned = 1e30;
        expect(g.startBuild(T0, 'newyork')).toBe(false);
        g.tick(T0 + naples.hours * WORLD.buildHoursMult * HOUR - 1000);
        expect(cityStatus(g.state, naples)).toBe('building');
        g.tick(T0 + naples.hours * WORLD.buildHoursMult * HOUR);
        expect(cityStatus(g.state, naples)).toBe('open');
        expect(g.drainEvents().some(e => e.type === 'branchOpened' && e.city === 'naples')).toBe(true);
        expect(g.state.perm.world.built.naples).toEqual({ stars: 1, points: 0 });
    });

    it('finishes a build while away', () => {
        const g = game();
        g.startBuild(T0, 'naples');
        g.settleOffline(T0 + CITIES[0].hours * WORLD.buildHoursMult * HOUR + HOUR);
        expect(cityStatus(g.state, CITIES[0])).toBe('open');
    });

    it('lets gems save the second half of the wait only', () => {
        const g = game();
        g.startBuild(T0, 'naples');
        const total = CITIES[0].hours * WORLD.buildHoursMult * HOUR;
        expect(speedUpGems(g.state, T0 + 1000)).toBeNull();
        expect(g.speedUpBuild(T0 + 1000)).toBe(false);
        const t = T0 + total / 2;
        const gems = speedUpGems(g.state, t)!;
        expect(gems).toBe(Math.ceil(total / 2 / 600_000) * WORLD.gemsPer10Min);
        g.state.perm.gems = gems;
        expect(g.speedUpBuild(t)).toBe(true);
        expect(g.state.perm.gems).toBe(0);
        expect(cityStatus(g.state, CITIES[0])).toBe('open');
    });

    it('adds city bonuses to production, more with stars', () => {
        const g = game();
        const before = g.rates(T0).perItem.oven;
        g.state.perm.world.built.chicago = { stars: 5, points: 0 };
        expect(worldTotals(g.state).tools).toBeCloseTo(CITIES.find(c => c.id === 'chicago')!.perStar * 5);
        expect(g.rates(T0).perItem.oven).toBeCloseTo(before * (1 + worldTotals(g.state).tools));
        // Every branch at five stars stays well under the pantry's guard rail.
        for (const c of CITIES) g.state.perm.world.built[c.id] = { stars: WORLD.maxStars, points: 0 };
        const t = worldTotals(g.state);
        expect((1 + t.global) * (1 + t.tools)).toBeLessThan(3);
    });

    it('turns done city orders into stars, once each a day', () => {
        const g = game();
        g.state.perm.world.built.naples = { stars: 1, points: 0 };
        const orders = g.cityOrders(T0);
        expect(orders.map(o => o.kind)).toEqual(['taps', 'levels', 'drones']);
        expect(g.claimOrder(T0, 0, 'naples')).toBe(false);
        g.state.daily.counts.taps = WORLD.orders[0].target;
        expect(g.claimOrder(T0, 0, 'naples')).toBe(true);
        expect(g.claimOrder(T0, 0, 'naples')).toBe(false);
        g.state.daily.counts.levels = 100;
        g.state.daily.counts.drones = 100;
        g.claimOrder(T0, 1, 'naples');
        g.claimOrder(T0, 2, 'naples');
        expect(g.state.perm.world.built.naples).toEqual({ stars: 2, points: 0 });
        // A new day, new orders.
        expect(g.cityOrders(T0 + DAY).every(o => !o.claimed)).toBe(true);
    });

    it('keeps the branches in the save and across a restart', () => {
        const g = game();
        g.startBuild(T0, 'naples');
        g.state.perm.world.built.newyork = { stars: 3, points: 2 };
        const loaded = deserialize(serialize(g.state), T0)!;
        expect(loaded.perm.world.built).toEqual(g.state.perm.world.built);
        expect(loaded.perm.world.building?.city).toBe('naples');
        g.state.run.earned = 1e12;
        g.prestige(T0, null);
        expect(g.state.perm.world.built.newyork.stars).toBe(3);
    });
});

describe('world richest gate (N-gate4, producer 2026-11-28)', () => {
    it('needs every branch open, not only the sales', () => {
        expect(WORLD.tycoonBranches).toBe(CITIES.length);
        const g = game();
        for (const def of ITEMS) g.state.run.levels[def.id] = 400;
        // A second of sales crosses the line (TYCOON_AT - 1 is TYCOON_AT in
        // floating point).
        const cps = g.rates(T0).cps;
        expect(cps).toBeGreaterThan(TYCOON_AT * 1e-14);
        g.state.perm.lifetimeEarned = TYCOON_AT - cps / 2;
        g.tick(T0 + 1000);
        const events = g.drainEvents();
        expect(g.state.perm.lifetimeEarned).toBeGreaterThanOrEqual(TYCOON_AT);
        expect(g.state.perm.tycoonAt).toBeNull();
        expect(events.filter(e => e.type === 'tycoon')).toHaveLength(0);
        expect(events.filter(e => e.type === 'rankUp')).toHaveLength(0);
        expect(events.filter(e => e.type === 'tycoonWaiting')).toEqual([{ type: 'tycoonWaiting', branchesLeft: CITIES.length }]);
        // The shown rank stops one short of World's Richest.
        expect(storyRank(g.state.perm)).toBe(RANKS.length - 2);
        expect(g.branchesToTycoon()).toBe(CITIES.length);
        // Said once, when the sales cross the line.
        g.tick(T0 + 2000);
        expect(g.drainEvents().filter(e => e.type === 'tycoonWaiting')).toHaveLength(0);
    });

    it('names the player World\'s Richest when the last branch opens', () => {
        const g = game();
        g.state.perm.lifetimeEarned = TYCOON_AT;
        const last = CITIES[CITIES.length - 1];
        for (const c of CITIES) if (c !== last) g.state.perm.world.built[c.id] = { stars: 1, points: 0 };
        expect(g.branchesToTycoon()).toBe(1);
        expect(g.startBuild(T0, last.id)).toBe(true);
        g.tick(T0 + last.hours * WORLD.buildHoursMult * HOUR - 1000);
        expect(g.state.perm.tycoonAt).toBeNull();
        g.drainEvents();
        g.tick(T0 + last.hours * WORLD.buildHoursMult * HOUR);
        const types = g.drainEvents().map(e => e.type);
        expect(types).toEqual(expect.arrayContaining(['branchOpened', 'rankUp', 'tycoon']));
        expect(types.filter(t => t === 'tycoon')).toHaveLength(1);
        expect(g.state.perm.tycoonAt).not.toBeNull();
        expect(storyRank(g.state.perm)).toBe(RANKS.length - 1);
        expect(g.branchesToTycoon()).toBe(0);
    });

    it('takes about three weeks to build every branch one after another', () => {
        const days = CITIES.reduce((a, c) => a + c.hours, 0) / 24;
        expect(days).toBeGreaterThanOrEqual(20);
        expect(days).toBeLessThanOrEqual(22);
    });
});
