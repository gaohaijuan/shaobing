import { describe, expect, it } from 'vitest';
import { Game } from '../../assets/scripts/core/game';
import { buildPanel } from '../../assets/scripts/core/panel';
import { affordableLevels, BUY_MODES, buyQty, levelCost, nextBreakthrough } from '../../assets/scripts/core/rules';
import { skillDef } from '../../assets/scripts/config/craft';

// The slow count the closed form replaces.
function countLevels(g: Game, target: Parameters<typeof levelCost>[1], limit: number): number {
    let n = 0;
    while (n < limit && levelCost(g.state, target, n + 1) <= g.state.run.coins) n++;
    return n;
}

describe('buying several levels at once', () => {
    it('counts the affordable levels exactly, from a few coins to a fortune', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        g.state.run.levels.oven = 37;
        g.state.run.levels.mixer = 3;
        g.state.run.tapLevel = 64;
        for (const coins of [0, 9, 50, 51, 1e3, 12345, 1e6, 3.3e9, 7.7e15]) {
            g.state.run.coins = coins;
            for (const target of ['oven', 'mixer', 'tap', 'apprentice'] as const) {
                expect(affordableLevels(g.state, target, 500), `${target} ${coins}`).toBe(countLevels(g, target, 500));
                expect(affordableLevels(g.state, target, 7), `${target} ${coins}`).toBe(countLevels(g, target, 7));
            }
        }
        // Never past a skill's top level.
        g.state.run.tapLevel = 200;
        g.state.run.coins = 1e30;
        const d = skillDef('double');
        g.state.run.skills.double = d.maxLevel - 2;
        expect(affordableLevels(g.state, 'double', 1000)).toBe(2);
    });

    it('buys 1, 10, up to the next breakthrough, or as many as the coins cover', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        g.state.run.levels.oven = 18;
        g.state.run.coins = 1e6;
        expect(buyQty(g.state, 'oven', 'one')).toBe(1);
        expect(buyQty(g.state, 'oven', 'ten')).toBe(10);
        expect(buyQty(g.state, 'oven', 'next')).toBe(nextBreakthrough(18).level - 18);
        expect(buyQty(g.state, 'oven', 'max')).toBe(affordableLevels(g.state, 'oven', Infinity));
        // With nothing affordable, "max" still shows the price of one.
        g.state.run.coins = 0;
        expect(buyQty(g.state, 'oven', 'max')).toBe(1);
        // A skill near its top: never more than it has left; none when maxed.
        const d = skillDef('double');
        g.state.run.tapLevel = 200;
        g.state.run.skills.double = d.maxLevel - 3;
        for (const mode of ['ten', 'next', 'max'] as const) expect(buyQty(g.state, 'double', mode), mode).toBeLessThanOrEqual(3);
        g.state.run.skills.double = d.maxLevel;
        for (const mode of BUY_MODES) expect(buyQty(g.state, 'double', mode), mode).toBe(0);
    });

    it('shows each row the price of the whole step, affordable only when all of it is', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        g.state.run.levels.oven = 5;
        const ten = levelCost(g.state, 'oven', 10);
        g.state.run.coins = ten - 1;
        const ctx = { now: 0, hour: 10 };
        const rates = g.rates(0);
        const row = (mode: typeof BUY_MODES[number]) => buildPanel(g.state, ctx, 'tools', rates, mode).rows.find(r => r.target === 'oven')!;
        expect(row('one')).toMatchObject({ qty: 1, affordable: true });
        expect(row('ten')).toMatchObject({ qty: 10, cost: ten, affordable: false });
        const max = row('max');
        expect(max.qty).toBe(9);
        expect(max.affordable).toBe(true);
        expect(max.cost).toBe(levelCost(g.state, 'oven', 9));
        // Up to the next breakthrough (level 10) is five levels and crosses it.
        expect(row('next')).toMatchObject({ qty: 5, breakthrough: true });
        // The craft tab follows the step too.
        expect(buildPanel(g.state, ctx, 'craft', rates, 'ten').rows[0].qty).toBe(10);
    });
});
