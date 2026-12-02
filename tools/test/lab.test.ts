import { describe, expect, it } from 'vitest';
import { LAB, RESEARCH } from '../../assets/scripts/config/lab';
import { Game } from '../../assets/scripts/core/game';
import { studyGems, studyMs, studyStatus } from '../../assets/scripts/core/lab';
import { deserialize, serialize } from '../../assets/scripts/core/save';

const T0 = 1_000_000;
const HOUR = 3_600_000;

function game(): Game {
    const g = new Game({ now: T0, hourOf: () => 10 });
    g.state.run.levels.oven = 20;
    g.state.run.levels[LAB.unlockTool] = 1;
    g.state.run.coins = 1e30;
    return g;
}

describe('test kitchen', () => {
    it('opens with its tool, studies in order', () => {
        const g = game();
        g.state.run.levels[LAB.unlockTool] = 0;
        expect(g.startStudy(T0, RESEARCH[0].id)).toBe(false);
        g.state.run.levels[LAB.unlockTool] = 1;
        expect(studyStatus(g.state, RESEARCH[0])).toBe('available');
        expect(studyStatus(g.state, RESEARCH[1])).toBe('locked');
        expect(g.startStudy(T0, RESEARCH[1].id)).toBe(false);
    });

    it('takes coins and real time, one study at a time', () => {
        const g = game();
        const first = RESEARCH[0];
        const coins = g.state.run.coins;
        const cost = g.studyCost(T0, first.id);
        expect(g.startStudy(T0, first.id)).toBe(true);
        expect(g.state.run.coins).toBe(coins - cost);
        expect(studyStatus(g.state, first)).toBe('active');
        g.tick(T0 + first.hours * HOUR - 1000);
        expect(studyStatus(g.state, first)).toBe('active');
        g.tick(T0 + first.hours * HOUR);
        expect(studyStatus(g.state, first)).toBe('done');
        expect(g.drainEvents().some(e => e.type === 'studyDone' && e.id === first.id)).toBe(true);
        expect(studyStatus(g.state, RESEARCH[1])).toBe('available');
    });

    it('adds what a finished study does to production', () => {
        const g = game();
        const before = g.rates(T0).perItem.oven;
        g.state.run.research.push('frozen_dough');
        expect(g.rates(T0).perItem.oven).toBeCloseTo(before * 1.2);
        const click = g.rates(T0).click;
        g.state.run.research.push('oven_control');
        expect(g.rates(T0).click).toBeCloseTo(click * 2);
    });

    it('finishes with gems at any time, by what is left', () => {
        const g = game();
        g.startStudy(T0, RESEARCH[0].id);
        const gems = studyGems(g.state, T0)!;
        expect(gems).toBe(Math.ceil(RESEARCH[0].hours * HOUR / 600_000) * LAB.gemsPer10Min);
        g.state.perm.gems = gems;
        expect(g.speedUpStudy(T0)).toBe(true);
        expect(studyStatus(g.state, RESEARCH[0])).toBe('done');
    });

    it('keeps known recipes after a restart: cheaper and quicker to redo', () => {
        const g = game();
        const first = RESEARCH[0];
        const full = studyMs(g.state, first);
        const fullCost = g.studyCost(T0, first.id);
        const fullCps = g.rates(T0).baseCps;
        g.startStudy(T0, first.id);
        g.tick(T0 + first.hours * HOUR);
        g.state.run.earned = 1e12;
        g.state.perm.lifetimeEarned = 1e12;
        g.prestige(T0 + first.hours * HOUR, null);
        expect(g.state.run.research).toEqual([]);
        expect(g.state.perm.recipes).toEqual([first.id]);
        g.state.run.levels[LAB.unlockTool] = 1;
        g.state.run.levels.oven = 20;
        expect(studyMs(g.state, first)).toBeCloseTo(full * LAB.knownShare);
        expect(g.studyCost(T0, first.id)).toBe(Math.ceil(g.rates(T0).baseCps * first.costCpsSec * LAB.knownShare));
        expect(fullCost).toBe(Math.ceil(fullCps * first.costCpsSec));
    });

    it('is faster with the food scientist, and saved', () => {
        const g = game();
        const slow = studyMs(g.state, RESEARCH[0]);
        g.state.run.levels.scientist = 100;
        expect(studyMs(g.state, RESEARCH[0])).toBeLessThan(slow);
        g.startStudy(T0, RESEARCH[0].id);
        const loaded = deserialize(serialize(g.state), T0)!;
        expect(loaded.run.study?.id).toBe(RESEARCH[0].id);
    });
});
