// v1.1 branch speed-ups (docs/design/branch-speedup.md) and the analytics
// events added with them.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RANKS } from '../../assets/scripts/config/balance';
import { ADS } from '../../assets/scripts/config/ads';
import { EVENT } from '../../assets/scripts/config/analytics';
import { CITIES, WORLD } from '../../assets/scripts/config/world';
import { Game } from '../../assets/scripts/core/game';
import { offlineReturnEvent, trackedEvent } from '../../assets/scripts/core/analytics';
import { buildHours } from '../../assets/scripts/core/world';
import { readFileSync } from 'node:fs';

const T0 = 1_000_000;
const DAY = 24 * 3600 * 1000;
const HOUR = 3600 * 1000;

function building(): Game {
    const g = new Game({ now: T0, hourOf: () => 10, dayOf: t => Math.floor(t / DAY) });
    g.state.run.levels.oven = 20;
    g.state.perm.lifetimeEarned = RANKS[WORLD.unlockRank].at;
    g.state.run.coins = 1e30;
    expect(g.startBuild(T0, 'naples')).toBe(true);
    return g;
}
const full = CITIES[0].hours * WORLD.buildHoursMult * HOUR;

describe('coin speed-up', () => {
    it('costs maxMin minutes of production at the start, less near the end', () => {
        const g = building();
        const cps = g.rates(T0).baseCps;
        const start = g.coinSpeedOffer(T0)!;
        expect(start.cost).toBe(Math.ceil(cps * 60 * WORLD.coinSpeed.maxMin));
        expect(start.cutMs).toBe(WORLD.coinSpeed.stepHours * HOUR);
        const late = g.coinSpeedOffer(T0 + full - 10 * 60_000)!;
        expect(late.cost).toBeLessThan(start.cost);
        expect(late.cost).toBeGreaterThanOrEqual(Math.floor(cps * 60 * WORLD.coinSpeed.minMin));
        expect(late.cutMs).toBe(Math.min(10 * 60_000, WORLD.coinSpeed.stepHours * HOUR));
    });

    it('cuts one step for coins and finishes the build on the last step', () => {
        const g = building();
        const before = g.state.perm.world.building!.endsAt;
        const coins = g.state.run.coins;
        const cost = g.coinSpeedOffer(T0)!.cost;
        expect(g.speedUpBuildCoins(T0)).toBe(true);
        expect(g.state.run.coins).toBe(coins - cost);
        expect(g.state.perm.world.building!.endsAt).toBe(before - WORLD.coinSpeed.stepHours * HOUR);
        // Less than one step left: the next purchase finishes the build.
        const t = g.state.perm.world.building!.endsAt - WORLD.coinSpeed.stepHours * HOUR / 2;
        expect(g.speedUpBuildCoins(t)).toBe(true);
        expect(g.state.perm.world.building).toBeNull();
        expect(g.state.perm.world.built.naples).toBeDefined();
        expect(g.coinSpeedOffer(t)).toBeNull();
    });

    it('refuses without the coins', () => {
        const g = building();
        g.state.run.coins = 0;
        expect(g.speedUpBuildCoins(T0)).toBe(false);
    });
});

describe('coin speed-up to done', () => {
    // The price arithmetic with no coin limit; the limit has its own tests below.
    const shipped = WORLD.coinSpeed.maxShare;
    beforeEach(() => { (WORLD.coinSpeed as { maxShare: number }).maxShare = 1; });
    afterEach(() => { (WORLD.coinSpeed as { maxShare: number }).maxShare = shipped; });

    it('prices the rest of the build as the sum of the single steps', () => {
        const g = building();
        const all = g.coinSpeedBatch(T0, Infinity)!;
        const stepMs = WORLD.coinSpeed.stepHours * HOUR;
        expect(all.steps).toBe(Math.ceil(full / stepMs));
        expect(all.cutMs).toBe(full);
        expect(all.done).toBe(true);
        // The same total as buying the steps one by one.
        const h = building();
        let sum = 0;
        while (h.state.perm.world.building) {
            sum += h.coinSpeedOffer(T0)!.cost;
            expect(h.speedUpBuildCoins(T0)).toBe(true);
        }
        expect(all.cost).toBe(sum);
    });

    it('buys as many steps as the coins pay for', () => {
        const g = building();
        const one = g.coinSpeedOffer(T0)!.cost;
        g.state.run.coins = one * 3.5;
        const can = g.coinSpeedBatch(T0)!;
        expect(can.steps).toBe(3);
        expect(can.done).toBe(false);
        const before = g.state.perm.world.building!.endsAt;
        expect(g.speedUpBuildCoinsBatch(T0)).toBe(true);
        expect(g.state.perm.world.building!.endsAt).toBe(before - can.cutMs);
        expect(g.state.run.coins).toBeCloseTo(one * 3.5 - can.cost, 0);
        g.state.run.coins = 0;
        expect(g.speedUpBuildCoinsBatch(T0)).toBe(false);
    });

    it('finishes the build when everything is affordable', () => {
        const g = building();
        expect(g.speedUpBuildCoinsBatch(T0)).toBe(true);
        expect(g.state.perm.world.building).toBeNull();
        expect(g.state.perm.world.built.naples).toBeDefined();
        expect(g.coinSpeedBatch(T0)).toBeNull();
    });
});

describe('coin speed-up limit (WORLD.coinSpeed.maxShare)', () => {
    it('ships at 70%: coins alone leave 30% of the build (sim-routes report 3)', () => {
        expect(WORLD.coinSpeed.maxShare).toBe(0.7);
        const g = building();
        const all = g.coinSpeedBatch(T0, Infinity)!;
        expect(all.cutMs).toBeCloseTo(full * 0.7, -1);
        expect(all.done).toBe(false);
    });

    it('stops coins once the build is down to 1 - maxShare of its time; videos still cut', () => {
        const saved = WORLD.coinSpeed.maxShare;
        try {
            (WORLD.coinSpeed as { maxShare: number }).maxShare = 0.5;
            const g = building();
            const all = g.coinSpeedBatch(T0, Infinity)!;
            expect(all.cutMs).toBe(full / 2);
            expect(all.done).toBe(false);
            g.state.run.coins = all.cost;
            expect(g.speedUpBuildCoinsBatch(T0)).toBe(true);
            expect(g.state.perm.world.building!.endsAt).toBe(T0 + full / 2);
            expect(g.coinSpeedOffer(T0)).toBeNull();
            expect(g.adSpeedUpBuild(T0)).toBe(true);
        } finally {
            (WORLD.coinSpeed as { maxShare: number }).maxShare = saved;
        }
    });
});

describe('video speed-up', () => {
    it('cuts adSpeedShare of the time left, and finishes under a minute left', () => {
        const g = building();
        expect(g.adSpeedUpBuild(T0)).toBe(true);
        expect(g.state.perm.world.building!.endsAt).toBeCloseTo(T0 + full * (1 - WORLD.adSpeedShare), -1);
        const t = g.state.perm.world.building!.endsAt - 30_000;
        expect(g.adSpeedUpBuild(t)).toBe(true);
        expect(g.state.perm.world.building).toBeNull();
        expect(g.adSpeedUpBuild(t)).toBe(false);
    });

    it('shares the daily cap with the other videos', () => {
        const g = building();
        expect(ADS.dailyCap).toBe(12);
        expect(g.adsLeft(T0)).toBe(ADS.dailyCap);
        g.recordAd(T0);
        expect(g.adsLeft(T0)).toBe(ADS.dailyCap - 1);
    });
});

describe('analytics for v1.1', () => {
    it('reports gems in and out with GA4 names', () => {
        const g = building();
        g.drainEvents();
        g.applyPurchase('pizza.gems.80');
        g.state.perm.gems = 1000;
        g.buyLicence();
        const events = g.drainEvents().map(e => trackedEvent(e, g.state)).filter(Boolean);
        expect(events).toContainEqual({ name: EVENT.earnCurrency, params: { virtual_currency_name: 'gems', value: 80, source: 'iap' } });
        expect(events.some(e => e!.name === EVENT.spendCurrency && e!.params.item_name === 'licence')).toBe(true);
    });

    it('reports money ready while branches are missing', () => {
        const g = building();
        const e = trackedEvent({ type: 'tycoonWaiting', branchesLeft: 3 }, g.state)!;
        expect(e.name).toBe('tycoon_waiting');
        expect(e.params.branches_left).toBe(3);
    });

    it('reports an offline return in minutes of production', () => {
        const e = offlineReturnEvent({ seconds: 8 * 3600, coins: 600, capped: false }, 1);
        expect(e).toEqual({ name: 'offline_return', params: { away_sec: 28800, capped: '0', cps_min: 10 } });
    });
});

describe('build hours shown match the real build (1.1 emulator check)', () => {
    it('applies the multiplier once, in one place', () => {
        const city = CITIES[CITIES.length - 1];
        expect(buildHours(city)).toBeCloseTo(city.hours * WORLD.buildHoursMult);
        const src = readFileSync(new URL('../../assets/scripts/view/WorldPanel.ts', import.meta.url), 'utf8');
        expect(src).not.toMatch(/city\.hours \* 3600/);
    });
});
