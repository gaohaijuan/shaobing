import { describe, expect, it } from 'vitest';

// Economy and pacing targets (docs/design/economy.md, decisions.md 1),
// checked by playing the real rules with the simulators.
process.env.SIM_LIB = '1';
const { analyse } = await import('../sim/balance');
const { PROFILES, simulate } = await import('../sim/run');

describe('economy', () => {
    it('makes every new tool and staff member worth opening soon after it is reachable', () => {
        const { reveals } = analyse(200);
        const late = reveals.filter(r => r.minute >= 1);
        expect(late.length).toBeGreaterThanOrEqual(12);
        for (const r of late) expect(r.boughtAfterMin ?? Infinity, r.name).toBeLessThanOrEqual(20);
        const geo = Math.exp(late.reduce((a, r) => a + Math.log(r.ratio), 0) / late.length);
        expect(geo).toBeLessThanOrEqual(1.4);
    });

    it('hits the pacing targets for a normal player', () => {
        const p = simulate(PROFILES.find(x => x.name === '普通玩家')!);
        expect(p.firstAutoSec!).toBeLessThanOrEqual(60);
        expect(p.firstPrestigeMin!).toBeGreaterThanOrEqual(40);
        expect(p.firstPrestigeMin!).toBeLessThanOrEqual(60);
        expect(p.tycoonDay!).toBeGreaterThanOrEqual(5);
        expect(p.tycoonDay!).toBeLessThanOrEqual(7);
        // The second run reaches the same earnings at least twice as fast.
        expect(p.runSpeedMin[1]).toBeLessThanOrEqual(p.runSpeedMin[0] * 0.5);
        // The second restart asks a little more than the first, not a leap
        // (producer feedback 2026-11-22): the panel calls it worth it at
        // 1.5-3x the lifetime earnings of the first.
        const first = p.prestigeAt[0];
        expect(first.nextWorthAt / first.lifetime).toBeGreaterThanOrEqual(1.5);
        expect(first.nextWorthAt / first.lifetime).toBeLessThanOrEqual(3);
    });
}, 120_000);
