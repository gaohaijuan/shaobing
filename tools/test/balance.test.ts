import { describe, expect, it } from 'vitest';

// Economy and pacing targets (docs/design/economy.md, decisions.md 1),
// checked by playing the real rules with the simulators.
process.env.SIM_LIB = '1';
const { analyse } = await import('../sim/balance');
const { PROFILES, simulate } = await import('../sim/run');
// The unified 30-day player (docs/work-log/sim-30d/report.md 1): 5 sessions
// of 8-10 minutes a day, login, gems on branch speed-ups, coin speed-ups.
const { run: run30 } = await import('../sim/sim30');

// Whole-game pacing runs take minutes on GitHub's 2-core runner (CI timed
// out at 8 min, 2026-12-04): skipped there, run locally with `npx vitest run`.
describe.skipIf(!!process.env.CI)('economy', () => {
    it('makes every new tool and staff member worth opening soon after it is reachable', () => {
        const minutes = 200;
        const { reveals } = analyse(minutes);
        const late = reveals.filter(r => r.minute >= 1);
        expect(late.length).toBeGreaterThanOrEqual(10);
        // Gameplay v3 follows Cookie Clicker: a new tier's first level pays
        // back 2-5x slower than the best upgrade of what is owned (its
        // pull is the mastery cards and the new scene), but none sits unbought
        // for long. Items revealed in the last hour cannot be judged.
        for (const r of late.filter(x => x.minute <= minutes - 60)) expect(r.boughtAfterMin ?? Infinity, r.name).toBeLessThanOrEqual(60);
        for (const r of late) expect(r.ratio, r.name).toBeLessThanOrEqual(5);
    });

    it('hits the pacing targets for a normal player', () => {
        // The old profile, for its first days only: the early-run checks.
        const p = simulate({ ...PROFILES.find(x => x.name === '普通玩家')!, days: 3 });
        expect(p.firstAutoSec!).toBeLessThanOrEqual(60);
        // The second run reaches the same earnings clearly faster. Recipes
        // v5 (producer 2026-11-25 and 28: smaller bonuses, many levels) make
        // the first restart worth about x1.6, down from x1.9.
        expect(p.runSpeedMin[1]).toBeLessThanOrEqual(p.runSpeedMin[0] / 1.5);
        // The second restart asks a little more than the first, not a leap
        // (producer feedback 2026-11-22): the panel calls it worth it at
        // 1.5-3x the lifetime earnings of the first.
        const first = p.prestigeAt[0];
        expect(first.nextWorthAt / first.lifetime).toBeGreaterThanOrEqual(1.5);
        expect(first.nextWorthAt / first.lifetime).toBeLessThanOrEqual(3);
        // v1.1 targets (docs/work-log/sim-30d/report-1.1.md), unified player.
        const r = run30('normal', 'payback', 1);
        expect(r.firstPrestigeMin!).toBeGreaterThanOrEqual(40);
        expect(r.firstPrestigeMin!).toBeLessThanOrEqual(60);
        expect(r.tycoonDay!).toBeGreaterThanOrEqual(28);
        expect(r.tycoonDay!).toBeLessThanOrEqual(35);
        expect(r.day1Stages).toBeGreaterThanOrEqual(2);
        // A goal within five minutes after the first days (coin speed-ups).
        expect(r.maxGapLate).toBeLessThanOrEqual(300);
    });

    // The other two players of the chosen scheme (N-gate4,
    // docs/work-log/pacing-compare/report.md). Slow to simulate, so only
    // with BALANCE_ALL=1: run it whenever pacing numbers change.
    it.runIf(process.env.BALANCE_ALL)('keeps heavy players past day 20 and light players within two months', () => {
        const heavy = simulate(PROFILES.find(x => x.name === '重度玩家')!);
        expect(heavy.tycoonDay!).toBeGreaterThanOrEqual(20);
        const light = simulate(PROFILES.find(x => x.name === '轻度玩家')!);
        expect(light.tycoonDay!).toBeLessThanOrEqual(60);
    }, 3_600_000);
}, 600_000);
