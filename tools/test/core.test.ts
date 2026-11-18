import { describe, expect, it } from 'vitest';
import { formatNumber, formatDuration, unitOf } from '../../assets/scripts/core/format';
import { Game, Rng } from '../../assets/scripts/core/game';
import { buildingCost, computeRates, prestigeOwed } from '../../assets/scripts/core/rules';
import { deserialize, serialize } from '../../assets/scripts/core/save';
import { GOLDEN, HEAT, OFFLINE, PRESTIGE, TYCOON_AT } from '../../assets/scripts/config/balance';
import { BUILDINGS } from '../../assets/scripts/config/buildings';
import { UPGRADES } from '../../assets/scripts/config/upgrades';

const T0 = Date.UTC(2026, 10, 18, 4, 0, 0);

function fixedRng(values: number[]): Rng {
    let i = 0;
    return { next: () => values[i++ % values.length] };
}

function game(opts: { rng?: Rng; hour?: number } = {}) {
    return new Game({ now: T0, rng: opts.rng, hourOf: () => opts.hour ?? 12 });
}

describe('formatNumber', () => {
    it('keeps small numbers plain', () => {
        expect(formatNumber(0)).toBe('0');
        expect(formatNumber(0.5)).toBe('0.5');
        expect(formatNumber(45)).toBe('45');
        expect(formatNumber(9999.9)).toBe('9999');
    });
    it('uses wan-based units and floors', () => {
        expect(formatNumber(12345)).toBe('1.23万');
        expect(formatNumber(123456)).toBe('12.3万');
        expect(formatNumber(99999999)).toBe('9999万');
        expect(formatNumber(1e8)).toBe('1亿');
        expect(formatNumber(3e12)).toBe('3万亿');
        expect(formatNumber(4.56e17)).toBe('45.6京');
        expect(formatNumber(1e20)).toBe('1垓');
        expect(formatNumber(1e68)).toBe('1无量大数');
        expect(formatNumber(1.234e75)).toBe('1.23e75');
    });
    it('keeps trailing zeros of whole mantissas', () => {
        expect(formatNumber(1_002_650.6)).toBe('100万');
        expect(formatNumber(16_000_000)).toBe('1600万');
        expect(formatNumber(1.2e6)).toBe('120万');
        expect(formatNumber(1.2e5)).toBe('12万');
        expect(formatNumber(2e10)).toBe('200亿');
        expect(formatNumber(10.5)).toBe('10.5');
        expect(formatNumber(20)).toBe('20');
    });
    it('reports units and durations', () => {
        expect(unitOf(500)).toBeNull();
        expect(unitOf(2e16)).toBe('京');
        expect(formatDuration(3720)).toBe('1小时2分钟');
        expect(formatDuration(42)).toBe('42秒');
    });
});

describe('economy', () => {
    it('prices buildings as a geometric series', () => {
        const g = game();
        const one = buildingCost(g.state, 'oven', 1);
        expect(one).toBe(BUILDINGS[0].baseCost);
        const ten = buildingCost(g.state, 'oven', 10);
        let sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += buildingCost(g.state, 'oven', 1);
            g.state.run.buildings.oven++;
        }
        expect(Math.abs(ten - sum)).toBeLessThanOrEqual(10);
    });

    it('spends only current coins, never lifetime earnings', () => {
        const g = game();
        for (let i = 0; i < 40; i++) g.tap(T0 + i * 1000);
        const lifetime = g.state.perm.lifetimeEarned;
        expect(g.state.run.coins).toBe(lifetime);
        expect(g.buyBuilding('oven')).toBe(true);
        expect(g.state.run.coins).toBe(lifetime - BUILDINGS[0].baseCost);
        expect(g.state.perm.lifetimeEarned).toBe(lifetime);
        expect(g.buyBuilding('solar')).toBe(false);
    });

    it('produces automatically and doubles at the milestone', () => {
        const g = game();
        g.state.run.buildings.oven = 10;
        const before = g.rates(T0).baseCps;
        expect(before).toBeCloseTo(10 * BUILDINGS[0].baseCps);
        g.state.run.coins = 1e9;
        expect(g.buyUpgrade('oven_m10')).toBe(true);
        expect(g.rates(T0).baseCps).toBeCloseTo(before * 2);
        expect(g.buyUpgrade('oven_m25')).toBe(false);
    });

    it('credits production on tick, capped per tick', () => {
        const g = game();
        g.state.run.buildings.oven = 10;
        g.tick(T0 + 5000);
        expect(g.state.run.coins).toBeCloseTo(10 * 0.2 * 5);
        g.tick(T0 + 5000 + 3600_000);
        expect(g.state.run.coins).toBeCloseTo(10 * 0.2 * 15);
    });

    it('has unique upgrade ids', () => {
        expect(new Set(UPGRADES.map(u => u.id)).size).toBe(UPGRADES.length);
    });
});

describe('heat', () => {
    function run(tapIntervalMs: number, seconds: number): number {
        const g = game();
        let t = T0;
        const end = T0 + seconds * 1000;
        while (t < end) {
            g.tap(t);
            t += tapIntervalMs;
        }
        return g.state.run.earned / seconds;
    }

    it('rewards rhythm over spamming', () => {
        // A player watching the bar: tap whenever heat is below the zone's
        // upper part, at most 7 taps/s, otherwise wait.
        const g = game();
        let t = T0;
        const end = T0 + 30_000;
        while (t < end) {
            if (g.heatAtTime(t) <= 0.72) g.tap(t);
            t += 1000 / 7;
        }
        const rhythm = g.state.run.earned / 30;
        const spam = run(1000 / 7, 30);
        expect(rhythm).toBeGreaterThan(spam * 1.3);
        expect(rhythm).toBeGreaterThan(5);
    });

    it('burns when overheated and recovers', () => {
        const g = game();
        let t = T0;
        let burnt = false;
        for (let i = 0; i < 20 && !burnt; i++) { burnt = g.tap(t).burnt; t += 50; }
        expect(burnt).toBe(true);
        expect(g.tap(t + 100).gain).toBe(0);
        expect(g.tap(t + HEAT.burntSeconds * 1000 + 10).burnt).toBe(false);
    });
});

describe('golden shaobing', () => {
    it('spawns after the first delay and can be missed', () => {
        const g = game({ rng: fixedRng([0]) });
        g.tick(T0 + 1000);
        expect(g.goldenVisible()).toBeNull();
        const spawnAt = T0 + GOLDEN.firstSpawnSec * 1000;
        g.state.lastActiveAt = spawnAt - 1000;
        g.tick(spawnAt);
        expect(g.goldenVisible()).not.toBeNull();
        g.drainEvents();
        g.tick(spawnAt + GOLDEN.visibleSec * 1000 + 1);
        expect(g.drainEvents().some(e => e.type === 'goldenMissed')).toBe(true);
        expect(g.state.goldenNextAt).toBeGreaterThan(spawnAt);
    });

    it('frenzy multiplies production and combines with livestream', () => {
        // Roll 0 -> frenzy, then 0.5 -> livestream (45..60 of 100).
        const g = game({ rng: fixedRng([0, 0, 0, 0.5]) });
        g.state.run.buildings.oven = 10;
        const spawnAt = T0 + GOLDEN.firstSpawnSec * 1000;
        g.state.lastActiveAt = spawnAt;
        g.tick(spawnAt);
        const base = g.rates(spawnAt);
        expect(g.clickGolden(spawnAt)?.kind).toBe('frenzy');
        expect(g.rates(spawnAt).cps).toBeCloseTo(base.cps * 5);
        g.state.goldenNextAt = spawnAt + 1000;
        g.tick(spawnAt + 1000);
        expect(g.clickGolden(spawnAt + 1000)?.kind).toBe('livestream');
        expect(g.rates(spawnAt + 1000).click).toBeCloseTo(base.click * 100);
        expect(g.rates(spawnAt + 31_000).cps).toBeCloseTo(base.cps);
    });

    it('bulk order pays in proportion to the business', () => {
        const g = game({ rng: fixedRng([0, 0.99]) });
        g.state.run.coins = 1e6;
        g.state.run.buildings.master = 100;
        g.state.goldenNextAt = T0;
        g.tick(T0);
        const out = g.clickGolden(T0);
        expect(out?.kind).toBe('bulkOrder');
        const cps = g.rates(T0).cps;
        expect(out && out.kind === 'bulkOrder' && out.coins).toBeCloseTo(Math.min(1e6 * 0.15, cps * 900) + 13);
    });
});

describe('offline', () => {
    it('pays base production at the offline rate, once', () => {
        const g = game();
        g.state.run.buildings.master = 10;
        const cps = g.rates(T0).baseCps;
        const back = T0 + 3600_000;
        const report = g.settleOffline(back);
        expect(report.seconds).toBe(3600);
        expect(report.coins).toBeCloseTo(cps * 3600 * OFFLINE.baseRate);
        expect(g.settleOffline(back).coins).toBe(0);
        expect(g.claimOfflineBonus(1)).toBeCloseTo(report.coins);
        expect(g.claimOfflineBonus(1)).toBe(0);
    });

    it('caps long absences and ignores clocks moved backwards', () => {
        const g = game();
        g.state.run.buildings.master = 10;
        const report = g.settleOffline(T0 + 48 * 3600_000);
        expect(report.capped).toBe(true);
        expect(report.seconds).toBe(OFFLINE.baseCapHours * 3600);
        const back = game();
        back.state.run.buildings.master = 10;
        expect(back.settleOffline(T0 - 3600_000).coins).toBe(0);
    });

    it('excludes temporary buffs and the morning rush', () => {
        const g = new Game({ now: T0, hourOf: () => 7 });
        g.state.run.buildings.master = 10;
        g.state.buffs.push({ kind: 'frenzy', mult: 5, endsAt: T0 + 30_000 });
        const r = g.rates(T0);
        expect(r.morningRush).toBe(true);
        expect(r.cps).toBeCloseTo(r.baseCps * 10);
        const report = g.settleOffline(T0 + 600_000);
        expect(report.coins).toBeCloseTo(r.baseCps * 600 * OFFLINE.baseRate);
    });
});

describe('prestige', () => {
    it('owes points by lifetime earnings and never pays twice', () => {
        const g = game();
        expect(prestigeOwed(PRESTIGE.divisor * 8)).toBe(2);
        g.state.perm.lifetimeEarned = PRESTIGE.divisor * 8;
        g.state.run.earned = PRESTIGE.divisor * 8;
        expect(g.prestigePreview().gain).toBe(2);
        expect(g.prestige(T0, null)).toBe(true);
        expect(g.state.perm.prestigePoints).toBe(2);
        expect(g.buyPerk('craft_hands')).toBe(true);
        expect(g.state.perm.prestigePoints).toBe(1);
        // Spending does not make the same earnings claimable again.
        expect(g.prestigePreview().gain).toBe(0);
        expect(g.prestige(T0, null)).toBe(false);
    });

    it('resets the run and keeps permanent progress', () => {
        const g = game();
        g.state.perm.lifetimeEarned = PRESTIGE.divisor * 27;
        g.state.run.earned = 5e6;
        g.state.run.coins = 1e6;
        g.state.run.buildings.oven = 50;
        g.state.run.upgrades = ['click_1', 'oven_m10'];
        g.state.perm.achievements = ['first_sale'];
        g.state.perm.prestigePoints = 30;
        g.state.perm.prestigeClaimed = 0;
        g.buyPerk('ven_open');
        g.buyPerk('ven_manual');
        g.prestige(T0 + 1, 'heritage');
        const s = g.state;
        expect(s.run.coins).toBe(0);
        expect(s.run.buildings.oven).toBe(5);
        expect(s.run.buildings.master).toBe(1);
        expect(s.run.upgrades).toEqual(['click_1']);
        expect(s.run.route).toBe('heritage');
        expect(s.perm.lifetimeEarned).toBe(PRESTIGE.divisor * 27);
        expect(s.perm.achievements).toEqual(['first_sale']);
        expect(s.perm.prestigeClaimed).toBe(3);
        expect(computeRates(s, { now: T0, hour: 12 }).baseCps).toBeGreaterThan(0);
    });

    it('fires the tycoon event once at the fixed goal', () => {
        const g = game();
        g.state.perm.lifetimeEarned = TYCOON_AT - 1;
        g.state.run.buildings.solar = 1;
        g.tick(T0 + 1000);
        expect(g.drainEvents().filter(e => e.type === 'tycoon')).toHaveLength(1);
        g.tick(T0 + 2000);
        expect(g.drainEvents().filter(e => e.type === 'tycoon')).toHaveLength(0);
        expect(g.state.perm.tycoonAt).not.toBeNull();
    });
});

describe('save', () => {
    it('round-trips state', () => {
        const g = game();
        for (let i = 0; i < 30; i++) g.tap(T0 + i * 400);
        g.buyBuilding('oven');
        const loaded = deserialize(serialize(g.state), T0 + 20_000)!;
        expect(loaded).toEqual(g.state);
    });

    it('rejects garbage and repairs bad fields', () => {
        expect(deserialize('not json', T0)).toBeNull();
        expect(deserialize('{"version":99}', T0)).toBeNull();
        const s = deserialize(JSON.stringify({ version: 1, run: { coins: 'x', buildings: { oven: -3 } }, perm: { lifetimeEarned: null }, lastActiveAt: T0 + 1e9 }), T0)!;
        expect(s.run.coins).toBe(0);
        expect(s.run.buildings.oven).toBe(0);
        expect(s.perm.lifetimeEarned).toBe(0);
        expect(s.lastActiveAt).toBe(T0);
    });
});

