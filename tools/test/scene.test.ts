import { describe, expect, it } from 'vitest';
import { QUEUE, SCENE_LAYOUT } from '../../assets/scripts/config/scene';
import { MAIN_LAYOUT } from '../../assets/scripts/config/mainLayout';
import { resolveRect } from '../../assets/scripts/core/layout';
import { queueTarget, sceneBusy, sceneProps, serveInterval } from '../../assets/scripts/core/scene';
import { Game } from '../../assets/scripts/core/game';

describe('street scene', () => {
    it('keeps the stall in the middle of the screen', () => {
        const c = SCENE_LAYOUT.stallCart;
        expect(c.x + c.w / 2).toBeCloseTo(360);
    });

    it('puts equipment left of the stall and the queue right of it', () => {
        const c = SCENE_LAYOUT.stallCart;
        for (const t of SCENE_LAYOUT.tools) expect(t.rect.x + t.rect.w / 2).toBeLessThan(c.x);
        for (const q of SCENE_LAYOUT.queue) expect(q.x - SCENE_LAYOUT.person.w / 2).toBeGreaterThan(c.x + c.w - SCENE_LAYOUT.person.w);
    });

    it('keeps the queue below the goal block on a 16:9 phone', () => {
        const m = { visibleHeight: 1280, safeTop: 0, safeBottom: 0 };
        const goal = resolveRect(MAIN_LAYOUT.goalCard, m);
        for (const q of SCENE_LAYOUT.queue) {
            const feet = resolveRect({ x: q.x, y: q.y, w: 0, h: 0, anchor: 'bottom' }, m);
            expect(feet.y - SCENE_LAYOUT.person.h * SCENE_LAYOUT.farScale).toBeGreaterThan(goal.y + goal.h - 30);
        }
    });

    it('grows the queue with production', () => {
        expect(queueTarget(0, false)).toBe(QUEUE.minPeople);
        expect(queueTarget(50, false)).toBe(QUEUE.minPeople + 1);
        expect(queueTarget(5e3, false)).toBe(QUEUE.minPeople + 3);
        expect(queueTarget(1e15, false)).toBe(SCENE_LAYOUT.queue.length);
        expect(queueTarget(0, true)).toBe(SCENE_LAYOUT.queue.length);
    });

    it('serves faster as production grows, within limits', () => {
        expect(serveInterval(0, false)).toBe(QUEUE.serveSecMax);
        expect(serveInterval(1e3, false)).toBeLessThan(serveInterval(10, false));
        expect(serveInterval(1e15, false)).toBe(QUEUE.serveSecMin);
    });

    it('shows owned equipment and staff, and crowds during a frenzy', () => {
        const g = new Game({ now: 0, hourOf: () => 12 });
        expect(sceneProps(g.state, SCENE_LAYOUT.tools)).toEqual([]);
        g.state.run.levels.oven = 1;
        g.state.run.levels.apprentice = 2;
        expect(sceneProps(g.state, SCENE_LAYOUT.tools).map(p => p.id)).toEqual(['oven']);
        expect(sceneProps(g.state, SCENE_LAYOUT.staff).map(p => p.id)).toEqual(['apprentice']);
        expect(sceneBusy(g.state, 0)).toBe(false);
        g.state.buffs.push({ kind: 'frenzy', mult: 7, endsAt: 1000 });
        expect(sceneBusy(g.state, 500)).toBe(true);
        expect(sceneBusy(g.state, 1500)).toBe(false);
    });
});
