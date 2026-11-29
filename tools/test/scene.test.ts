import { describe, expect, it } from 'vitest';
import { ToolId } from '../../assets/scripts/config/items';
import { readFileSync } from 'fs';
import { join } from 'path';
import { QUEUE, SCENE_FRAMES, SCENE_LAYOUT, SCENE_TOOLS, STAGES, TAKEAWAY, TRAFFIC, VEHICLES } from '../../assets/scripts/config/scene';
import { ENTRY_LAYOUT, L3_HEIGHT, MAIN_LAYOUT, SCENE_LIFT } from '../../assets/scripts/config/mainLayout';
import { resolveRect, tallListLift } from '../../assets/scripts/core/layout';
import { previewInsets } from '../../assets/scripts/core/safeArea';
import { queueTarget, sceneBusy, sceneProps, sceneStage, sceneTool, serveInterval, stageFrames, truckLoadSec, trucksWanted } from '../../assets/scripts/core/scene';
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

    it('loads lorries at the factory and the solar bakery instead of queueing customers', () => {
        const loading = STAGES.filter(st => st.trucks).map(st => st.id);
        expect(loading).toEqual(['factory', 'global']);
        const truck = VEHICLES.truck;
        for (const st of STAGES.filter(x => x.trucks)) {
            const bay = st.trucks!;
            expect(st.door, st.id).toBeNull();
            expect(st.groundY, st.id).toBeDefined();
            // Lorries stand one behind the other without touching, the last
            // one partly beyond the right edge.
            const xs = [bay.loadX, ...bay.waitX];
            for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1], st.id).toBeGreaterThan(truck.w);
            expect(xs.length).toBeGreaterThanOrEqual(TRAFFIC.trucksBusy);
            // The chute ends over the loading lorry's cargo bay, and the boxes slide down and left into it.
            const bayRight = bay.loadX + truck.cargo!.x + truck.cargo!.w;
            expect(bay.chute.x, st.id).toBeLessThanOrEqual(bayRight + 20);
            expect(bay.crate.to.x, st.id).toBeLessThan(bay.crate.from.x);
            expect(bay.crate.to.y, st.id).toBeGreaterThan(bay.crate.from.y);
            expect(bay.crate.to.x, st.id).toBeLessThan(bayRight);
        }
        expect(trucksWanted(true)).toBeGreaterThan(trucksWanted(false));
        expect(truckLoadSec(true)).toBeLessThan(truckLoadSec(false));
        // Wheels reach below the body, and the cargo bay lies inside it.
        for (const v of Object.values(VEHICLES)) {
            for (const w of v.wheels) expect(w.y + v.wheelSize / 2).toBeGreaterThanOrEqual(v.h - 6);
            if (v.cargo) expect(v.cargo.x + v.cargo.w).toBeLessThanOrEqual(v.w);
        }
    });

    it('knows every sprite a stage needs and which subpackage holds it', () => {
        const by = (id: string) => stageFrames(STAGES.find(st => st.id === id)!);
        expect(by('stall')).toEqual({});
        expect(by('shop')['stage-shop']).toEqual(expect.arrayContaining(['bg_shop', 'shop_counter', 'shop_mixer_1', 'shop_line_3']));
        expect(by('factory')['stage-factory']).toEqual(expect.arrayContaining(['bg_factory', 'truck_body', 'truck_wheel', 'truck_cargo_full', 'chute', 'crate_stack']));
        // The solar bakery borrows the factory's lorries.
        const solar = by('global');
        expect(solar['stage-global']).toEqual(expect.arrayContaining(['bg_solar', 'airship']));
        expect(solar['stage-factory']).toEqual(expect.arrayContaining(['truck_body', 'chute']));
        expect(solar['stage-factory']).not.toContain('bg_factory');
        expect(by('flagship')['stage-factory']).toEqual(expect.arrayContaining(['bg_flagship', 'scooter_body', 'scooter_wheel']));
        const moon = by('space');
        expect(moon['stage-global']).toEqual(expect.arrayContaining(['bg_space', 'rover_body', 'customer_alien_green_stand']));
        for (const st of STAGES) for (const list of Object.values(stageFrames(st))) expect(new Set(list).size).toBe(list.length);
        // Every machine runs on three frames.
        for (const st of STAGES) for (const id of st.tools) expect(SCENE_TOOLS[id]!.frames.length, id).toBe(3);
    });

    // docs/design/scene-animation.md section 1: the rules every stage keeps.
    it('lets people through a door only where the background has one registered, never into a wall', () => {
        const pages = JSON.parse(readFileSync(join(__dirname, '../../docs/work-log/stage-motion-slices/layout.json'), 'utf8')).pages as Record<string, { doorBottomCenter: { x: number; y: number } }>;
        const page: Record<string, string> = { flagship: 'flagship', space: 'space' };
        for (const st of STAGES) {
            if (!st.door) continue;
            // A door needs a measured opening on that stage's background...
            const measured = pages[page[st.id]]?.doorBottomCenter;
            expect(measured, st.id).toBeDefined();
            // ...and stands exactly there (background y to scene y: -210.4).
            expect(st.door.x, st.id).toBeCloseTo(measured.x, 0);
            expect(st.door.y, st.id).toBeCloseTo(measured.y - 210.4, 0);
            // People shrink going in: the doorway is further away than the queue.
            expect(st.door.scale, st.id).toBeLessThan(st.customerScale ?? 1);
        }
        // The street stages serve at the pick-up point.
        expect(STAGES.find(st => st.id === 'stall')!.door).toBeNull();
        expect(STAGES.find(st => st.id === 'shop')!.door).toBeNull();
    });

    it('runs the goods from left to right: machine, staff, pick-up point, customer', () => {
        const L = SCENE_LAYOUT;
        const shop = STAGES.find(st => st.id === 'shop')!;
        // The pick-up point is right of the cart, the shop window and everyone in them.
        const staffRight = Math.max(...L.staff.map(p => p.rect.x + p.rect.w), ...shop.window!.staff.map(r => r.x + r.w));
        expect(L.counter.x).toBeGreaterThan(staffRight);
        expect(L.counter.x).toBeGreaterThan(shop.window!.sillRect.x + shop.window!.sillRect.w);
        expect(L.counter.x).toBeGreaterThan(L.stallCart.x + L.stallCart.w);
        // The one who hands the box over is the staff member nearest it, facing right.
        const hand = L.staff.filter(p => p.hand !== undefined);
        expect(hand.length).toBe(1);
        expect(hand[0].mirror).toBe(true);
        expect(hand[0].hand!).toBeLessThan(hand[0].sprites.length);
        expect(hand[0].rect.x).toBe(Math.max(...L.staff.map(p => p.rect.x)));
        // The conveyor ovens' way out faces the staff.
        expect(SCENE_TOOLS.tunnel!.mirror).toBe(true);
        expect(SCENE_TOOLS.line!.mirror).toBe(true);
        // Leaving: on a lane nearer the camera than the queue, to beyond the right edge.
        expect(QUEUE.exitLane).toBeGreaterThan(0);
        const widest = Math.max(...STAGES.flatMap(st => st.customers ?? L.customers).map(c => Math.max(c.w, c.stepW)));
        expect(QUEUE.exitX - widest / 2).toBeGreaterThanOrEqual(720);
        expect(SCENE_FRAMES).toContain(TAKEAWAY.sprite);
    });

    it('keeps a queue and a courier at the flagship and on the moon', () => {
        for (const id of ['flagship', 'space']) {
            const st = STAGES.find(x => x.id === id)!;
            expect(st.trucks, id).toBeUndefined();
            expect(st.door, id).not.toBeNull();
            expect(st.courier, id).toBeDefined();
            // The door is behind the forecourt line, the courier starts left of it.
            expect(st.door!.y, id).toBeLessThan(st.groundY!);
            expect(st.courier!.startX + VEHICLES[st.courier!.vehicle].w, id).toBeLessThanOrEqual(st.door!.x + 60);
        }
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
