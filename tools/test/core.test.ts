import { describe, expect, it } from 'vitest';
import { formatGain, formatNumber, formatDuration, unitOf } from '../../assets/scripts/core/format';
import { Game, Rng } from '../../assets/scripts/core/game';
import { breakthroughMult, computeRates, isSkillVisible, levelCost, nextBreakthrough, prestigeOwed, previewRates } from '../../assets/scripts/core/rules';
import { deserialize, serialize } from '../../assets/scripts/core/save';
import { GOLDEN, OFFLINE, PRESTIGE, TYCOON_AT } from '../../assets/scripts/config/balance';
import { CITIES } from '../../assets/scripts/config/world';
import { COMBO, skillDef } from '../../assets/scripts/config/craft';
import { BONDS, BREAKTHROUGH, ITEMS, TAP, TOOLS } from '../../assets/scripts/config/items';

// Lifetime earnings that owe exactly n recipe points.
const pointsAt = (n: number) => PRESTIGE.divisor * Math.pow(n, 1 / PRESTIGE.exponent);

const T0 = Date.UTC(2026, 10, 18, 4, 0, 0);

function fixedRng(values: number[]): Rng {
    let i = 0;
    return { next: () => values[i++ % values.length] };
}

function game(opts: { rng?: Rng; hour?: number } = {}) {
    return new Game({ now: T0, rng: opts.rng, hourOf: () => opts.hour ?? 10 });
}

describe('formatNumber', () => {
    it('keeps small numbers plain', () => {
        expect(formatNumber(0)).toBe('0');
        expect(formatNumber(0.5)).toBe('0.5');
        expect(formatNumber(45)).toBe('45');
        expect(formatNumber(999.9)).toBe('999');
    });
    it('uses K/M/B/T then two-letter units, and floors', () => {
        expect(formatNumber(9999.9)).toBe('9.99K');
        expect(formatNumber(12345)).toBe('12.3K');
        expect(formatNumber(99999999)).toBe('99.9M');
        expect(formatNumber(1e9)).toBe('1B');
        expect(formatNumber(3e12)).toBe('3T');
        expect(formatNumber(4.56e17)).toBe('456aa');
        expect(formatNumber(1e18)).toBe('1ab');
        expect(formatNumber(1e69)).toBe('1as');
        expect(formatNumber(1.234e75)).toBe('1.23e75');
    });
    it('keeps trailing zeros of whole mantissas', () => {
        expect(formatNumber(100_265_060.6)).toBe('100M');
        expect(formatNumber(160_000)).toBe('160K');
        expect(formatNumber(1.2e6)).toBe('1.2M');
        expect(formatNumber(1.2e5)).toBe('120K');
        expect(formatNumber(2e11)).toBe('200B');
        expect(formatNumber(10.5)).toBe('10.5');
        expect(formatNumber(20)).toBe('20');
    });
    it('reports units and durations', () => {
        expect(unitOf(500)).toBeNull();
        expect(unitOf(2e16)).toBe('aa');
        expect(formatDuration(3720)).toBe('1 h 2 min');
        expect(formatDuration(42)).toBe('42s');
    });
});

describe('levels and breakthroughs', () => {
    it('prices levels as a geometric series', () => {
        const g = game();
        expect(levelCost(g.state, 'oven', 1)).toBe(TOOLS[0].baseCost);
        const ten = levelCost(g.state, 'oven', 10);
        let sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += levelCost(g.state, 'oven', 1);
            g.state.run.levels.oven++;
        }
        expect(Math.abs(ten - sum)).toBeLessThanOrEqual(10);
        // Craft starts at level 1, so its first upgrade costs the base price.
        expect(levelCost(g.state, 'tap', 1)).toBe(TAP.baseCost);
    });

    it('multiplies output at breakthrough levels', () => {
        expect(breakthroughMult(9)).toBe(1);
        expect(breakthroughMult(10)).toBe(2);
        const b = BREAKTHROUGH.every25;
        expect(breakthroughMult(25)).toBeCloseTo(2 * b);
        expect(breakthroughMult(100)).toBeCloseTo(2 * Math.pow(b, 4) * 2);
        expect(breakthroughMult(500)).toBeCloseTo(2 * Math.pow(b, 20) * Math.pow(2, 5) * 5);
        expect(nextBreakthrough(8)).toEqual({ level: 10, mult: 2 });
        expect(nextBreakthrough(10)).toEqual({ level: 25, mult: b });
        expect(nextBreakthrough(99)).toEqual({ level: 100, mult: b * 2 });
    });

    it('lets a long-levelled old tool outproduce a newer one', () => {
        // The design goal: pushing the oven through big breakthroughs beats a
        // freshly bought later tool.
        const g = game();
        g.state.run.levels.oven = 500;
        g.state.run.levels.factory = 1;
        const r = g.rates(T0);
        expect(r.perItem.oven).toBeGreaterThan(r.perItem.factory);
    });

    it('spends only current coins, never lifetime earnings', () => {
        const g = game();
        for (let i = 0; i < 60; i++) g.tap(T0 + i * 1000);
        const lifetime = g.state.perm.lifetimeEarned;
        expect(g.state.run.coins).toBe(lifetime);
        expect(g.buyLevels('oven')).toBe(true);
        expect(g.state.run.coins).toBe(lifetime - TOOLS[0].baseCost);
        expect(g.state.perm.lifetimeEarned).toBe(lifetime);
        expect(g.buyLevels('solar')).toBe(false);
    });

    it('starts the oven at 0.2 per second and taps at 1', () => {
        const g = game();
        expect(g.rates(T0).click).toBe(1);
        g.state.run.levels.oven = 1;
        expect(g.rates(T0).baseCps).toBeCloseTo(0.2);
        g.state.run.levels.oven = 10;
        expect(g.rates(T0).baseCps).toBeCloseTo(0.2 * 10 * 2);
    });

    it('previews the effect of the next level without changing state', () => {
        const g = game();
        g.state.run.levels.oven = 9;
        const ctx = { now: T0, hour: 10 };
        const after = previewRates(g.state, ctx, 'oven', 1);
        expect(after.perItem.oven).toBeCloseTo(0.2 * 10 * 2);
        expect(g.state.run.levels.oven).toBe(9);
        expect(previewRates(g.state, ctx, 'tap', 1).click).toBe(2);
        expect(g.state.run.tapLevel).toBe(1);
    });

    it('applies staff bonuses additively per breakthrough step', () => {
        const g = game();
        g.state.run.levels.apprentice = 1;
        expect(g.rates(T0).click).toBeCloseTo(1.5);
        g.state.run.levels.apprentice = 25;
        // Hired (1) + Lv10 + Lv25 = 3 steps of +50%.
        expect(g.rates(T0).click).toBeCloseTo(2.5);
    });

    it('activates bonds when both sides reach the tier', () => {
        const g = game();
        g.state.run.levels.oven = 25;
        g.state.run.levels.apprentice = 24;
        const before = g.rates(T0).perItem.oven;
        g.state.run.levels.apprentice = 25;
        expect(g.rates(T0).perItem.oven).toBeCloseTo(before * 2);
        expect(BONDS.every(b => ITEMS.some(i => i.id === b.staff) && ITEMS.some(i => i.id === b.tool))).toBe(true);
    });

    it('credits production on tick, capped per tick', () => {
        const g = game();
        g.state.run.levels.oven = 5;
        g.tick(T0 + 5000);
        expect(g.state.run.coins).toBeCloseTo(5 * 0.2 * 5);
        g.tick(T0 + 5000 + 3600_000);
        expect(g.state.run.coins).toBeCloseTo(5 * 0.2 * 15);
    });

    it('has unique item ids', () => {
        expect(new Set(ITEMS.map(i => i.id)).size).toBe(ITEMS.length);
    });
});

describe('craft skills', () => {
    it('unlock at craft levels and stop at their cap', () => {
        const g = game();
        expect(isSkillVisible(g.state, skillDef('double'))).toBe(false);
        g.state.run.tapLevel = skillDef('double').unlockAt;
        expect(isSkillVisible(g.state, skillDef('double'))).toBe(true);
        g.state.run.coins = 1e30;
        expect(g.buyLevels('double', skillDef('double').maxLevel)).toBe(true);
        expect(g.buyLevels('double', 1)).toBe(false);
        expect(levelCost(g.state, 'double', 1)).toBe(Infinity);
    });

    it('double taps pay twice on a lucky roll', () => {
        const g = game({ rng: fixedRng([0]) });
        g.state.run.skills.double = 4;
        const plain = g.rates(T0).click;
        const r = g.tap(T0);
        expect(r.double).toBe(true);
        expect(r.gain).toBeCloseTo(plain * 2);
    });

    it('rhythm taps build a combo up to the cap; a pause resets it', () => {
        const g = game({ rng: fixedRng([0.99]) });
        g.state.run.skills.combo = 1;
        const cap = skillDef('combo').per;
        let t = T0;
        let last = g.tap(t);
        for (let i = 0; i < 10; i++) last = g.tap((t += 300));
        expect(last.combo).toBe(cap);
        expect(last.gain).toBeCloseTo(g.rates(t).click * (1 + cap * COMBO.perStep));
        expect(g.tap(t + COMBO.windowMs + 1).combo).toBe(0);
    });

    it('the shout skill adds a share of production to every tap', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        const before = g.rates(T0);
        g.state.run.skills.shout = 2;
        expect(g.rates(T0).click - before.click).toBeCloseTo(before.baseCps * 2 * skillDef('shout').per);
    });

    it('the apprentice taps while the game is open', () => {
        const g = game();
        g.state.run.skills.helper = 2;
        const click = g.rates(T0).click;
        g.tick(T0 + 1000);
        expect(g.state.run.earned).toBeCloseTo(click * 2 * skillDef('helper').per);
    });

    it('lucky taps call the golden shaobing early', () => {
        const g = game({ rng: fixedRng([0.99, 0]) });
        g.state.perm.prestigeCount = 1; // drones fly from the middle game or after a restart
        g.state.run.skills.lucky = 1;
        expect(g.tap(T0).calledGolden).toBe(true);
        g.tick(T0 + 10);
        expect(g.drainEvents().some(e => e.type === 'goldenSpawn')).toBe(true);
    });

    it('reset with the run', () => {
        const g = game();
        g.state.run.skills.shout = 3;
        g.state.perm.lifetimeEarned = pointsAt(2);
        g.prestige(T0, null);
        expect(g.state.run.skills.shout).toBe(0);
    });
});

describe('golden shaobing', () => {
    it('spawns after the first delay and can be missed', () => {
        const g = game({ rng: fixedRng([0]) });
        g.state.perm.prestigeCount = 1; // drones fly from the middle game or after a restart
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
        // Each drone: plain box (0.9), its next time (0), then the effect roll:
        // 0 -> frenzy, then 0.5 -> livestream (45..60 of 100).
        const g = game({ rng: fixedRng([0.9, 0, 0, 0.9, 0, 0.5]) });
        g.state.perm.prestigeCount = 1; // drones fly from the middle game or after a restart
        g.state.run.levels.oven = 10;
        const spawnAt = T0 + GOLDEN.firstSpawnSec * 1000;
        g.state.lastActiveAt = spawnAt;
        g.tick(spawnAt);
        const base = g.rates(spawnAt);
        expect(g.clickGolden(spawnAt)?.kind).toBe('frenzy');
        const fx = GOLDEN.effects;
        expect(g.rates(spawnAt).cps).toBeCloseTo(base.cps * fx.frenzy.mult);
        g.state.goldenNextAt = spawnAt + 1000;
        g.tick(spawnAt + 1000);
        expect(g.clickGolden(spawnAt + 1000)?.kind).toBe('livestream');
        expect(g.rates(spawnAt + 1000).click).toBeCloseTo(base.click * fx.frenzy.mult * fx.livestream.clickMult);
        expect(g.rates(spawnAt + (fx.frenzy.durationSec + 1) * 1000).cps).toBeCloseTo(base.cps);
    });

    it('bulk order pays in proportion to the business', () => {
        const g = game({ rng: fixedRng([0.9, 0, 0.99]) });
        g.state.perm.prestigeCount = 1; // drones fly from the middle game or after a restart
        g.state.run.coins = 1e6;
        g.state.run.levels.master = 100;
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
        g.state.run.levels.master = 10;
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
        g.state.run.levels.master = 10;
        const report = g.settleOffline(T0 + 48 * 3600_000);
        expect(report.capped).toBe(true);
        expect(report.seconds).toBe(OFFLINE.baseCapHours * 3600);
        const back = game();
        back.state.run.levels.master = 10;
        expect(back.settleOffline(T0 - 3600_000).coins).toBe(0);
    });

    it('excludes temporary buffs and the rush hours', () => {
        const g = new Game({ now: T0, hourOf: () => 12.5 });
        g.state.run.levels.master = 10;
        g.state.buffs.push({ kind: 'frenzy', mult: 5, endsAt: T0 + 30_000 });
        const r = g.rates(T0);
        expect(r.rush).toBe(true);
        expect(r.cps).toBeCloseTo(r.baseCps * 10);
        const report = g.settleOffline(T0 + 600_000);
        expect(report.coins).toBeCloseTo(r.baseCps * 600 * OFFLINE.baseRate);
    });
});

describe('prestige', () => {
    it('owes points by lifetime earnings and never pays twice', () => {
        const g = game();
        expect(prestigeOwed(PRESTIGE.divisor * 16)).toBe(2);
        g.state.perm.lifetimeEarned = pointsAt(2);
        g.state.run.earned = pointsAt(2);
        expect(g.prestigePreview().gain).toBe(2);
        expect(g.prestige(T0, null)).toBe(true);
        expect(g.state.perm.prestigePoints).toBe(2);
        g.state.perm.prestigePoints = 6;
        expect(g.buyPerk('craft_hands')).toBe(true);
        expect(g.state.perm.prestigePoints).toBe(1);
        // Spending does not make the same earnings claimable again.
        expect(g.prestigePreview().gain).toBe(0);
        expect(g.prestige(T0, null)).toBe(false);
    });

    it('resets the run and keeps permanent progress', () => {
        const g = game();
        g.state.perm.lifetimeEarned = pointsAt(3);
        g.state.run.earned = 5e6;
        g.state.run.coins = 1e6;
        g.state.run.levels.oven = 50;
        g.state.run.tapLevel = 61;
        g.state.perm.achievements = ['first_sale'];
        g.state.perm.prestigePoints = 300;
        g.state.perm.prestigeClaimed = 0;
        for (let i = 0; i < 3; i++) g.buyPerk('ven_open');
        for (let i = 0; i < 2; i++) g.buyPerk('ven_manual');
        g.prestige(T0 + 1, 'heritage');
        const s = g.state;
        expect(s.run.coins).toBe(0);
        expect(s.run.levels.oven).toBe(30);
        expect(s.run.levels.apprentice).toBe(30);
        // ven_open at Lv.3 starts craft at 30; ven_manual at Lv.2 keeps 20% of 61.
        expect(s.run.tapLevel).toBe(30);
        expect(s.perm.prestigePoints).toBe(300 - (5 + 10 + 20) - (50 + 125) + 3);
        expect(s.run.route).toBe('heritage');
        expect(s.perm.lifetimeEarned).toBe(pointsAt(3));
        expect(s.perm.achievements).toEqual(['first_sale']);
        expect(s.perm.prestigeClaimed).toBe(3);
        expect(computeRates(s, { now: T0, hour: 10 }).baseCps).toBeGreaterThan(0);
    });

    it('fires the tycoon event once at the fixed goal', () => {
        const g = game();
        for (const c of CITIES) g.state.perm.world.built[c.id] = { stars: 1, points: 0 };
        g.state.perm.lifetimeEarned = TYCOON_AT - 1;
        g.state.run.levels.solar = 1;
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
        g.buyLevels('tap');
        const loaded = deserialize(serialize(g.state), T0 + 20_000)!;
        expect(loaded).toEqual(g.state);
    });

    it('rejects garbage and repairs bad fields', () => {
        expect(deserialize('not json', T0)).toBeNull();
        expect(deserialize('{"version":99}', T0)).toBeNull();
        // Prototype saves from before the level system start fresh.
        expect(deserialize(JSON.stringify({ version: 1, run: { coins: 5 } }), T0)).toBeNull();
        const s = deserialize(JSON.stringify({ version: 2, run: { coins: 'x', tapLevel: 0, levels: { oven: -3 } }, perm: { lifetimeEarned: null }, lastActiveAt: T0 + 1e9 }), T0)!;
        expect(s.run.coins).toBe(0);
        expect(s.run.tapLevel).toBe(1);
        expect(s.run.levels.oven).toBe(0);
        expect(s.perm.lifetimeEarned).toBe(0);
        expect(s.lastActiveAt).toBe(T0);
    });
});


describe('audit fixes 2026-11-29', () => {
    it('keeps one buff of a kind: the same multiplier runs on, a different one keeps the better', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        const add = (b: any, now: number) => (g as any).addBuff(b, now);
        add({ kind: 'frenzy', mult: 7, endsAt: 60_000 }, 0);
        // A ×2 review for five minutes is worth less than ×7 for a minute: the ×7 stays, unstretched.
        add({ kind: 'frenzy', mult: 2, endsAt: 300_000 }, 0);
        expect(g.state.buffs).toEqual([{ kind: 'frenzy', mult: 7, endsAt: 60_000 }]);
        // Halfway through, ×2 for five minutes is worth more than 30 s of ×7.
        add({ kind: 'frenzy', mult: 2, endsAt: 330_000 }, 30_000);
        expect(g.state.buffs).toEqual([{ kind: 'frenzy', mult: 2, endsAt: 330_000 }]);
        // The ad box's ×2 adds its time; boosts of different items stay apart.
        add({ kind: 'adRush', mult: 2, endsAt: 600_000 }, 0);
        add({ kind: 'adRush', mult: 2, endsAt: 600_000 }, 0);
        expect(g.state.buffs.find(b => b.kind === 'adRush')!.endsAt).toBe(1_200_000);
        add({ kind: 'itemBoost', item: 'rider', mult: 3, endsAt: 100_000 }, 0);
        add({ kind: 'itemBoost', item: 'oven', mult: 3, endsAt: 100_000 }, 0);
        expect(g.state.buffs.filter(b => b.kind === 'itemBoost')).toHaveLength(2);
    });

    it('never hands out a day twice when the time zone moves back over midnight', () => {
        let day = 100;
        const g = new Game({ now: 0, hourOf: () => 10, dayOf: () => day });
        expect(g.loginAvailable(0)).toBe(true);
        g.claimLogin(0);
        day = 101;
        expect(g.loginAvailable(0)).toBe(true);
        g.claimLogin(0);
        // Back a day, then forward again: nothing new until a later day comes.
        day = 100;
        expect(g.loginAvailable(0)).toBe(false);
        day = 101;
        expect(g.loginAvailable(0)).toBe(false);
        day = 102;
        expect(g.loginAvailable(0)).toBe(true);
    });

    it('doubles both spans away when the welcome back was not answered in between', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        g.state.run.levels.oven = 20;
        const a = g.settleOffline(3_600_000).coins;
        const b = g.settleOffline(7_200_000).coins;
        expect(g.claimOfflineBonus(1)).toBeCloseTo(a + b);
        // Answered without the extra: nothing is left to double later.
        g.settleOffline(10_800_000);
        g.dropOfflineBonus();
        expect(g.claimOfflineBonus(1)).toBe(0);
    });

    it('lets the delivery rider\'s training cards raise offline earnings', async () => {
        const { offlineTerms } = await import('../../assets/scripts/core/rules');
        const { CARDS } = await import('../../assets/scripts/config/upgrades');
        const g = new Game({ now: 0, hourOf: () => 10 });
        g.state.run.levels.rider = 100;
        const before = offlineTerms(g.state).rate;
        const cards = CARDS.filter(c => c.effect.kind === 'training' && (c.effect as any).id === 'rider');
        expect(cards.length).toBeGreaterThan(0);
        g.state.run.cards.push(cards[0].id);
        expect(offlineTerms(g.state).rate).toBeGreaterThan(before);
    });
});

describe('small gains on tech cards (play test 2026-11-30)', () => {
    it('keeps two significant digits below 1 instead of showing 0', () => {
        expect(formatGain(0.05)).toBe('0.05');
        expect(formatGain(0.5)).toBe('0.5');
        expect(formatGain(0.1234)).toBe('0.12');
        expect(formatGain(0.0071)).toBe('0.0071');
        expect(formatGain(3.4)).toBe(formatNumber(3.4));
        expect(formatGain(0)).toBe('0');
    });
});
