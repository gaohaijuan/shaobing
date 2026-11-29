import { describe, expect, it } from 'vitest';
import { ToolId } from '../../assets/scripts/config/items';
import { QUEUE, SCENE_FRAMES, SCENE_LAYOUT, SCENE_TOOLS, STAGES } from '../../assets/scripts/config/scene';
import { ENTRY_LAYOUT, L3_HEIGHT, MAIN_LAYOUT, SCENE_LIFT } from '../../assets/scripts/config/mainLayout';
import { resolveRect, tallListLift } from '../../assets/scripts/core/layout';
import { previewInsets } from '../../assets/scripts/core/safeArea';
import { queueTarget, sceneBusy, sceneProps, sceneStage, sceneTool, serveInterval } from '../../assets/scripts/core/scene';
import { Game } from '../../assets/scripts/core/game';

describe('street scene', () => {
    it('keeps the stall in the middle of the screen', () => {
        const c = SCENE_LAYOUT.stallCart;
        expect(c.x + c.w / 2).toBeCloseTo(360);
    });

    it('puts equipment left of the stall and the queue right of it', () => {
        const c = SCENE_LAYOUT.stallCart;
        // At the stall the machines stand on the pavement left of the cart; in
        // the shop they stand inside it.
        for (const id of STAGES[0].tools) expect(SCENE_TOOLS[id]!.rect.x + SCENE_TOOLS[id]!.rect.w / 2).toBeLessThan(c.x);
        for (const q of SCENE_LAYOUT.queue) expect(q.x).toBeGreaterThan(c.x + c.w);
        // The rope runs in front of the whole queue.
        const r = SCENE_LAYOUT.rope;
        for (const q of SCENE_LAYOUT.queue) {
            expect(q.x).toBeGreaterThan(r.x);
            expect(q.x).toBeLessThan(r.x + r.w);
        }
    });

    it('keeps the queue between the entry bar and the big pizza on real phone shapes', () => {
        // A notch on a 16:9 screen does not exist (docs/standards/CURRENT.md).
        const phones = [['classic', 1280], ['classic', 1386], ['classic', 1560], ['notch', 1560]] as const;
        for (const [dev, h] of phones) {
            const s = previewInsets(dev, h, 720);
            const m = { visibleHeight: s.visibleHeight, safeTop: s.top, safeBottom: s.bottom };
            // As the main screen lifts them (view/MainScreen constructor).
            const tall = tallListLift(m, L3_HEIGHT, MAIN_LAYOUT.tallListRows * (MAIN_LAYOUT.rowHeight + MAIN_LAYOUT.rowGap));
            const scene = { ...m, lift: tall + SCENE_LIFT };
            const bar = resolveRect(ENTRY_LAYOUT.bar, m);
            const pizza = resolveRect(MAIN_LAYOUT.shaobing, { ...m, lift: tall });
            SCENE_LAYOUT.queue.forEach(q => {
                const feet = resolveRect({ x: q.x, y: q.y, w: 0, h: 0, anchor: 'bottom' }, scene);
                expect(feet.y - (SCENE_LAYOUT.personMaxH + QUEUE.stepHeight)).toBeGreaterThanOrEqual(bar.y + bar.h);
                expect(feet.y).toBeLessThan(pizza.y + pizza.h / 2);
            });
        }
    });

    it('moves everyone only a short step towards the counter when the queue advances', () => {
        const L = SCENE_LAYOUT;
        const Q = L.queue;
        // One file: newcomers come from the right and every step, paying
        // included, goes left.
        for (const q of Q) expect(q.y).toBe(Q[0].y);
        expect(L.counter.x).toBeLessThan(Q[0].x);
        expect(L.enter.x).toBeGreaterThan(Q[Q.length - 1].x);
        for (let i = 1; i < Q.length; i++) {
            const step = Q[i].x - Q[i - 1].x;
            expect(step, `slot ${i} to ${i - 1}`).toBeGreaterThan(0);
            expect(step, `slot ${i} to ${i - 1}`).toBeLessThanOrEqual(100);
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
        const g = new Game({ now: 0, hourOf: () => 10 });
        expect(sceneTool(g.state, sceneStage(g.state))).toBe(null);
        g.state.run.levels.oven = 1;
        g.state.run.levels.apprentice = 2;
        expect(sceneTool(g.state, sceneStage(g.state))).toBe('oven');
        expect(sceneProps(g.state, SCENE_LAYOUT.staff).map(p => p.id)).toEqual(['apprentice']);
        expect(sceneBusy(g.state, 0)).toBe(false);
        g.state.buffs.push({ kind: 'frenzy', mult: 7, endsAt: 1000 });
        expect(sceneBusy(g.state, 500)).toBe(true);
        expect(sceneBusy(g.state, 1500)).toBe(false);
    });

    it('moves with the equipment: stall, shop, flagship, factory, global, space', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        const buy = (id: ToolId) => {
            g.state.run.levels[id] = 1;
            const stage = sceneStage(g.state);
            return `${stage.id}:${sceneTool(g.state, stage)}`;
        };
        const seen = (['oven', 'doubleOven', 'mixer', 'stoneOven', 'tunnel', 'line', 'fleet', 'kitchen', 'factory', 'farm', 'airship', 'solar', 'orbital'] as ToolId[]).map(buy);
        expect(seen).toEqual([
            'stall:oven', 'stall:doubleOven', 'shop:mixer', 'shop:stoneOven', 'shop:tunnel', 'shop:line',
            'flagship:null', 'flagship:null', 'factory:null', 'factory:null', 'global:null', 'global:null', 'space:null',
        ]);
        // Every machine shown in a scene has its picture.
        for (const st of STAGES) for (const id of st.tools) expect(SCENE_TOOLS[id], id).toBeDefined();
        // A restart resets the equipment, so the stall comes back.
        for (const id of Object.keys(g.state.run.levels) as ToolId[]) g.state.run.levels[id] = 0;
        expect(sceneStage(g.state).id).toBe('stall');
    });

    it('stands the shop machine left of the staff in the window, without overlapping them', () => {
        const shop = STAGES.find(st => st.id === 'shop')!;
        const w = shop.window!;
        const staffLeft = Math.min(...w.staff.map(r => r.x));
        for (const id of shop.tools) {
            const r = SCENE_TOOLS[id]!.rect;
            expect(r.x, id).toBeGreaterThanOrEqual(w.sillRect.x);
            expect(r.x + r.w, id).toBeLessThanOrEqual(staffLeft);
            // Its foot is behind the sill; most of it shows above.
            expect(r.y + r.h, id).toBeGreaterThan(w.sillRect.y);
            expect(w.sillRect.y - r.y, id).toBeGreaterThan(r.h / 2);
        }
        // The stall's ovens stand against the cart.
        const c = SCENE_LAYOUT.stallCart;
        for (const id of STAGES[0].tools) expect(c.x - (SCENE_TOOLS[id]!.rect.x + SCENE_TOOLS[id]!.rect.w), id).toBeLessThan(12);
    });

    it('gives street customers a four-frame walk cycle and staff four work frames', () => {
        for (const k of SCENE_LAYOUT.customers) {
            expect(k.cycle, k.stand).toBe(true);
            expect(k.steps.length, k.stand).toBe(4);
            // Wider for the stride, never smaller than the stand frame.
            expect(k.stepW, k.stand).toBeGreaterThanOrEqual(k.w);
            expect(k.stepH, k.stand).toBeGreaterThanOrEqual(k.h);
            expect(k.stepH - k.h, k.stand).toBeLessThan(3);
        }
        for (const p of SCENE_LAYOUT.staff) expect(p.sprites.length, p.id).toBe(4);
        expect(new Set(SCENE_FRAMES).size).toBe(SCENE_FRAMES.length);
    });

    it('queues astronauts and aliens on the moon, from the stage\'s own subpackage', () => {
        const moon = STAGES.find(st => st.id === 'space')!;
        const kinds = moon.customers!;
        expect(kinds.some(k => k.stand.includes('astro_'))).toBe(true);
        expect(kinds.some(k => k.stand.includes('alien_'))).toBe(true);
        for (const st of STAGES) for (const k of st.customers ?? []) {
            expect(k.stand.startsWith(`${st.bundle}/`), k.stand).toBe(true);
            for (const f of k.steps) expect(f.startsWith(`${st.bundle}/`), f).toBe(true);
            expect(k.w, k.stand).toBeGreaterThan(0);
            // Heads stay under the goal block like the street's customers.
            expect(k.h - SCENE_LAYOUT.feetMargin, k.stand).toBeLessThanOrEqual(SCENE_LAYOUT.personMaxH + 12);
            expect(k.h, k.stand).toBeGreaterThan(SCENE_LAYOUT.feetMargin);
        }
        // Only the moon has a crowd of its own.
        expect(STAGES.filter(st => st.customers).map(st => st.id)).toEqual(['space']);
    });

    it('has a window spot for every staff member in stages that show staff', () => {
        for (const st of STAGES) if (st.window) expect(st.window.staff).toHaveLength(SCENE_LAYOUT.staff.length);
        expect(STAGES.filter(st => st.cart).map(st => st.id)).toEqual(['stall']);
    });
});
