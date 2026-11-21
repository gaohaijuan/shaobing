import { describe, expect, it } from 'vitest';
import { QUEUE, SCENE_LAYOUT, STAGES } from '../../assets/scripts/config/scene';
import { MAIN_LAYOUT } from '../../assets/scripts/config/mainLayout';
import { resolveRect } from '../../assets/scripts/core/layout';
import { previewInsets } from '../../assets/scripts/core/safeArea';
import { queueTarget, sceneBusy, sceneProps, sceneStage, serveInterval } from '../../assets/scripts/core/scene';
import { Game } from '../../assets/scripts/core/game';

describe('street scene', () => {
    it('keeps the stall in the middle of the screen', () => {
        const c = SCENE_LAYOUT.stallCart;
        expect(c.x + c.w / 2).toBeCloseTo(360);
    });

    it('puts equipment left of the stall and the queue right of it', () => {
        const c = SCENE_LAYOUT.stallCart;
        for (const t of SCENE_LAYOUT.tools) expect(t.rect.x + t.rect.w / 2).toBeLessThan(c.x);
        for (const q of SCENE_LAYOUT.queue) expect(q.x).toBeGreaterThan(c.x + c.w);
        // The rope runs in front of the whole queue.
        const r = SCENE_LAYOUT.rope;
        for (const q of SCENE_LAYOUT.queue) {
            expect(q.x).toBeGreaterThan(r.x);
            expect(q.x).toBeLessThan(r.x + r.w);
        }
    });

    it('keeps the queue between the goal block and the big shaobing on real phone shapes', () => {
        // A notch on a 16:9 screen does not exist (docs/standards/CURRENT.md).
        const phones = [['classic', 1280], ['classic', 1386], ['classic', 1560], ['notch', 1560]] as const;
        for (const [dev, h] of phones) {
            const s = previewInsets(dev, h, 720);
            const m = { visibleHeight: s.visibleHeight, safeTop: s.top, safeBottom: s.bottom };
            const goal = resolveRect(MAIN_LAYOUT.goalCard, m);
            const shaobing = resolveRect(MAIN_LAYOUT.shaobing, m);
            SCENE_LAYOUT.queue.forEach((q, i) => {
                const feet = resolveRect({ x: q.x, y: q.y, w: 0, h: 0, anchor: 'bottom' }, m);
                const scale = i >= SCENE_LAYOUT.farFrom ? SCENE_LAYOUT.farScale : 1;
                expect(feet.y - (SCENE_LAYOUT.personMaxH * scale + QUEUE.stepHeight)).toBeGreaterThanOrEqual(goal.y + goal.h);
                expect(feet.y).toBeLessThan(shaobing.y + shaobing.h / 2);
            });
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

    it('moves into bigger buildings as lifetime sales grow, and keeps them after a restart', () => {
        const g = new Game({ now: 0, hourOf: () => 12 });
        const at = (earned: number) => {
            g.state.perm.lifetimeEarned = earned;
            return sceneStage(g.state).id;
        };
        expect([0, 5e3, 5e5, 5e7, 5e10, 3e12].map(at)).toEqual(['stall', 'stall', 'shop', 'restaurant', 'hq', 'hq']);
        g.state.run.earned = 0;
        expect(at(6e5)).toBe('shop');
    });

    it('has a window spot for every staff member in stages that show staff', () => {
        for (const st of STAGES) if (st.window) expect(st.window.staff).toHaveLength(SCENE_LAYOUT.staff.length);
        expect(STAGES.filter(st => st.cart).map(st => st.id)).toEqual(['stall']);
    });
});
