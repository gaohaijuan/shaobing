import { describe, expect, it } from 'vitest';

// Economy and pacing targets (docs/design/economy.md, decisions.md 1),
// checked by playing the real rules with the simulators.
process.env.SIM_LIB = '1';
const { analyse } = await import('../sim/balance');
const { PROFILES, simulate } = await import('../sim/run');

describe('economy', () => {
    it('makes every new tool and staff member worth opening soon after it is reachable', () => {
        const minutes = 200;
        const { reveals } = analyse(minutes);
        const late = reveals.filter(r => r.minute >= 1);
        expect(late.length).toBeGreaterThanOrEqual(12);
        // Gameplay v3 follows Cookie Clicker: a new tier's first level pays
        // back about 2-3x slower than the best upgrade of what is owned (its
        // pull is the mastery cards and the new scene), but none sits unbought
        // for long. Items revealed in the last 40 minutes cannot be judged.
        for (const r of late.filter(x => x.minute <= minutes - 40)) expect(r.boughtAfterMin ?? Infinity, r.name).toBeLessThanOrEqual(40);
        for (const r of late) expect(r.ratio, r.name).toBeLessThanOrEqual(3.5);
    });

    it('hits the pacing targets for a normal player', () => {
        const p = simulate(PROFILES.find(x => x.name === '普通玩家')!);
        expect(p.firstAutoSec!).toBeLessThanOrEqual(60);
        expect(p.firstPrestigeMin!).toBeGreaterThanOrEqual(40);
        expect(p.firstPrestigeMin!).toBeLessThanOrEqual(60);
        // Gameplay v3 §13: world-richest is a month-plus goal.
        expect(p.tycoonDay!).toBeGreaterThanOrEqual(35);
        expect(p.tycoonDay!).toBeLessThanOrEqual(45);
        // The second run reaches the same earnings about twice as fast.
        expect(p.runSpeedMin[1]).toBeLessThanOrEqual(p.runSpeedMin[0] / 1.8);
        // The second restart asks a little more than the first, not a leap
        // (producer feedback 2026-11-22): the panel calls it worth it at
        // 1.5-3x the lifetime earnings of the first.
        const first = p.prestigeAt[0];
        expect(first.nextWorthAt / first.lifetime).toBeGreaterThanOrEqual(1.5);
        expect(first.nextWorthAt / first.lifetime).toBeLessThanOrEqual(3);
    });
}, 600_000);
