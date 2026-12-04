import { describe, expect, it } from 'vitest';
import { ToolId } from '../../assets/scripts/config/items';
import { readFileSync } from 'fs';
import { join } from 'path';
import { QUEUE, SALE, SCENE_FRAMES, SCENE_LAYOUT, SCENE_TOOLS, SceneStage, STAGES, TAKEAWAY, TRAFFIC, VEHICLES } from '../../assets/scripts/config/scene';
import { FRAMES } from '../../assets/scripts/config/slices';
import { NEWS_LAYOUT, MAIN_LAYOUT } from '../../assets/scripts/config/mainLayout';
import { mainLifts, resolveRect } from '../../assets/scripts/core/layout';
import { previewInsets } from '../../assets/scripts/core/safeArea';
import { pickupX, queuePlace, queueRopes, queueTarget, sceneBusy, sceneProps, sceneStage, sceneTool, serveInterval, stageFrames, stageProgress, truckLoadSec, trucksWanted } from '../../assets/scripts/core/scene';
import { Game } from '../../assets/scripts/core/game';

const stageOf = (id: string): SceneStage => STAGES.find(st => st.id === id)!;
const STALL = STAGES[0];
// Every place a stage's queue can hold, front first.
const places = (st: SceneStage) => Array.from({ length: st.crowd!.rush }, (_, i) => queuePlace(st, i));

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
        for (const q of places(STALL)) expect(q.x).toBeGreaterThan(c.x + c.w);
        // The rope runs in front of the whole queue, at every stage with one.
        for (const st of STAGES.filter(x => x.crowd)) {
            const ropes = queueRopes(st);
            const left = ropes[0].x;
            const right = ropes[ropes.length - 1].x + ropes[ropes.length - 1].w;
            for (const q of places(st)) {
                expect(q.x, st.id).toBeGreaterThan(left);
                // The last place may be beyond the screen's edge.
                if (q.x <= 720) expect(q.x, st.id).toBeLessThan(right);
            }
        }
        expect(queueRopes(STALL)).toEqual([{ x: SCENE_LAYOUT.rope.x, y: SCENE_LAYOUT.rope.y, w: SCENE_LAYOUT.rope.w, h: SCENE_LAYOUT.rope.h }]);
        expect(queueRopes(stageOf('factory'))).toEqual([]);
    });

    it('keeps the queue between the entry bar and the big pizza on real phone shapes', () => {
        // A notch on a 16:9 screen does not exist (docs/standards/CURRENT.md).
        const phones = [['classic', 1280], ['classic', 1386], ['classic', 1560], ['notch', 1560]] as const;
        for (const [dev, h] of phones) {
            const s = previewInsets(dev, h, 720);
            const m = { visibleHeight: s.visibleHeight, safeTop: s.top, safeBottom: s.bottom };
            // As the main screen lifts them (view/MainScreen constructor).
            const lifts = mainLifts(m);
            const scene = { ...m, lift: lifts.scene };
            const bar = resolveRect(NEWS_LAYOUT.bar, m);
            const pizza = resolveRect(MAIN_LAYOUT.shaobing, { ...m, lift: lifts.upper });
            places(STALL).forEach(q => {
                const feet = resolveRect({ x: q.x, y: q.y, w: 0, h: 0, anchor: 'bottom' }, scene);
                expect(feet.y - (SCENE_LAYOUT.personMaxH + QUEUE.stepHeight)).toBeGreaterThanOrEqual(bar.y + bar.h);
                expect(feet.y).toBeLessThan(pizza.y + pizza.h / 2);
            });
        }
    });

    it('moves everyone only a short step towards the counter when the queue advances', () => {
        const L = SCENE_LAYOUT;
        for (const st of STAGES.filter(x => x.crowd)) {
            const Q = places(st);
            // One file: newcomers come from the right and every step, paying
            // included, goes left.
            for (const q of Q) expect(q.y).toBe(Q[0].y);
            expect(st.door ? st.door.x : pickupX(st), st.id).toBeLessThan(Q[0].x);
            expect(L.enter.x, st.id).toBeGreaterThan(Q[Q.length - 2].x);
            for (let i = 1; i < Q.length; i++) {
                const step = Q[i].x - Q[i - 1].x;
                expect(step, `slot ${i} to ${i - 1}`).toBeGreaterThan(0);
                expect(step, `slot ${i} to ${i - 1}`).toBeLessThanOrEqual(100);
            }
        }
    });

    it('starts every stage with a short queue that fills as production grows', () => {
        for (const st of STAGES.filter(x => x.crowd)) {
            const c = st.crowd!;
            expect(queueTarget(st, 1e-6, false), st.id).toBe(c.min);
            expect(queueTarget(st, 1e30, false), st.id).toBe(c.max);
            expect(c.max, st.id).toBeGreaterThan(c.min);
            // Never fewer for more production.
            let last = 0;
            for (let e = -2; e < 20; e += 0.25) {
                const n = queueTarget(st, Math.pow(10, e), false);
                expect(n, `${st.id} 1e${e}`).toBeGreaterThanOrEqual(last);
                last = n;
            }
        }
        // Nothing selling on its own yet (a new game, nobody at the stall): no queue.
        expect(queueTarget(STALL, 0, false)).toBe(0);
        // The stall's first sales already bring a second customer.
        expect(queueTarget(STALL, 1, false)).toBe(2);
        expect(stageProgress(STALL, 0, 2)).toBe(0);
        expect(stageProgress(stageOf('shop'), 1e30, 2)).toBe(1);
        // Lorry stages have no queue at all.
        expect(queueTarget(stageOf('factory'), 1e30, true)).toBe(0);
    });

    it('shows a rush: every place taken up to the screen edge, served and walking faster', () => {
        for (const st of STAGES.filter(x => x.crowd)) {
            const c = st.crowd!;
            expect(queueTarget(st, 0, true), st.id).toBe(c.rush);
            // Visibly more than the busiest ordinary day.
            expect(c.rush, st.id).toBeGreaterThan(c.max);
            const Q = places(st);
            // The line reaches the screen's right edge; at most the last one is beyond it.
            expect(Q[Q.length - 1].x, st.id).toBeGreaterThan(690);
            expect(Q[Q.length - 2].x, st.id).toBeLessThan(720);
            // The busiest ordinary queue is all on screen.
            expect(Q[c.max - 1].x, st.id).toBeLessThan(700);
            expect(serveInterval(st, 1e30, true), st.id).toBeLessThan(serveInterval(st, 1e30, false));
        }
        expect(QUEUE.serveSecRush).toBeLessThan(QUEUE.serveSecMin);
        expect(QUEUE.rushWalk).toBeGreaterThan(1);
        expect(QUEUE.rushWork).toBeLessThan(1);
        expect(QUEUE.joinGapRush).toBeLessThan(QUEUE.serveSecRush);
        expect(TRAFFIC.courierSecBusy).toBeLessThan(TRAFFIC.courierSec);
        // Every sale throws up a coin, more in a rush.
        expect(FRAMES).toContain(SALE.sprite);
        expect(SALE.coinsRush).toBeGreaterThan(SALE.coins);
    });

    it('serves faster as production grows, within limits', () => {
        expect(serveInterval(STALL, 0, false)).toBe(QUEUE.serveSecMax);
        expect(serveInterval(STALL, 10, false)).toBeLessThan(serveInterval(STALL, 1, false));
        expect(serveInterval(STALL, 1e15, false)).toBeCloseTo(QUEUE.serveSecMin);
    });

    it('draws people and vehicles to the size of the building behind them', () => {
        const pages = JSON.parse(readFileSync(join(__dirname, '../../docs/work-log/stage-motion-slices/layout.json'), 'utf8')).pages as Record<string, { elements: { id: string; rect: { width: number; height: number } }[] }>;
        const sizeOf = (page: string, id: string) => pages[page].elements.find(e => e.id === id)!.rect;
        const tallest = (st: SceneStage) => Math.max(...(st.customers ?? SCENE_LAYOUT.customers).map(c => c.h - SCENE_LAYOUT.feetMargin));
        for (const id of ['flagship', 'space']) {
            const st = stageOf(id);
            const door = sizeOf(id, 'door');
            // In the doorway the tallest fits under the lintel; in the queue,
            // a few steps nearer, nobody is more than a quarter taller than it.
            expect(tallest(st) * st.door!.scale, id).toBeLessThanOrEqual(door.height);
            expect(tallest(st) * st.customerScale!, id).toBeLessThanOrEqual(door.height * 1.25);
            // The queue starts right of the doorway, clear of it.
            expect(st.queueX!, id).toBeGreaterThan(st.door!.x + door.width / 2);
        }
        // A lorry is no more than half as high as the factory, its courier no taller than twice a door.
        const truck = VEHICLES.truck;
        for (const page of ['factory', 'solar']) expect(truck.h * truck.scale!, page).toBeLessThanOrEqual(sizeOf(page, 'building').height * 0.5);
        const scooter = VEHICLES.scooter;
        expect(scooter.h * scooter.scale!).toBeLessThanOrEqual(sizeOf('flagship', 'door').height * 1.1);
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

    it('moves with the equipment: stall, shop, two fronts, the row restaurant, flagship, factory, global, space', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        const buy = (id: ToolId) => {
            g.state.run.levels[id] = 1;
            const stage = sceneStage(g.state);
            return `${stage.id}:${sceneTool(g.state, stage)}`;
        };
        const seen = (['oven', 'doubleOven', 'mixer', 'stoneOven', 'tunnel', 'line', 'fleet', 'kitchen', 'factory', 'farm', 'airship', 'solar', 'orbital'] as ToolId[]).map(buy);
        expect(seen).toEqual([
            'stall:oven', 'stall:doubleOven', 'shop:mixer', 'shop:stoneOven', 'shop2:tunnel', 'shop2:line',
            'diner:null', 'flagship:null', 'factory:null', 'factory:null', 'global:null', 'global:null', 'space:null',
        ]);
        // Every machine shown in a scene has its picture.
        for (const st of STAGES) for (const id of st.tools) expect(SCENE_TOOLS[id], id).toBeDefined();
        // A restart resets the equipment, so the stall comes back.
        for (const id of Object.keys(g.state.run.levels) as ToolId[]) g.state.run.levels[id] = 0;
        expect(sceneStage(g.state).id).toBe('stall');
    });

    it('stands the shop machine left of the staff in the window, without overlapping them', () => {
        for (const shop of STAGES.filter(st => st.window)) {
        const w = shop.window!;
        // (Beside a conveyor oven the packer reaches the machine: next test.)
        const staffLeft = Math.min(...w.staff.map(r => r.x));
        for (const id of shop.tools) {
            const r = SCENE_TOOLS[id]!.rect;
            expect(r.x, id).toBeGreaterThanOrEqual(w.sillRect.x);
            expect(r.x + r.w, id).toBeLessThanOrEqual(staffLeft);
            // Its foot is behind the sill; most of it shows above.
            expect(r.y + r.h, id).toBeGreaterThan(w.sillRect.y);
            expect(w.sillRect.y - r.y, id).toBeGreaterThan(r.h / 2);
        }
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
            const k = truck.scale!;
            const xs = [bay.loadX, ...bay.waitX];
            for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1], st.id).toBeGreaterThan(truck.w * k);
            expect(xs.length).toBeGreaterThanOrEqual(TRAFFIC.trucksBusy);
            // All of them stand on the screen.
            expect(xs[xs.length - 1] + truck.w * k, st.id).toBeLessThanOrEqual(720);
            // The chute ends over the loading lorry's cargo bay, and the boxes slide down and left into it.
            const bayLeft = bay.loadX + truck.cargo!.x * k;
            const bayRight = bay.loadX + (truck.cargo!.x + truck.cargo!.w) * k;
            expect(bay.chute.x, st.id).toBeLessThanOrEqual(bayRight + 20);
            expect(bay.crate.to.x, st.id).toBeLessThan(bay.crate.from.x);
            expect(bay.crate.to.y, st.id).toBeGreaterThan(bay.crate.from.y);
            expect(bay.crate.to.x, st.id).toBeLessThan(bayRight);
            expect(bay.crate.to.x, st.id).toBeGreaterThan(bayLeft);
            // ...at the height of the bay: above its floor, under its roof.
            const wheelsDown = Math.max(...truck.wheels.map(w => w.y + truck.wheelSize / 2));
            const bayTop = st.groundY! - (wheelsDown - truck.cargo!.y) * k;
            const bayFloor = st.groundY! - (wheelsDown - truck.cargo!.y - truck.cargo!.h) * k;
            expect(bay.crate.to.y, st.id).toBeGreaterThan(bayTop);
            expect(bay.crate.to.y + bay.crate.h, st.id).toBeLessThanOrEqual(bayFloor + 2);
        }
        const factory = stageOf('factory');
        expect(trucksWanted(factory, 0, false)).toBe(TRAFFIC.trucks);
        expect(trucksWanted(factory, 1e30, false)).toBe(TRAFFIC.trucksMax);
        expect(trucksWanted(factory, 0, true)).toBe(TRAFFIC.trucksBusy);
        expect(TRAFFIC.trucksBusy).toBeGreaterThan(TRAFFIC.trucks);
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
        expect(by('shop')['stage-shop']).toEqual(expect.arrayContaining(['bg_shop', 'shop_counter', 'shop_mixer_1', 'shop_stoneOven_3']));
        // The second shop front draws its own sill from its background.
        expect(by('shop2')['stage-shop']).toEqual(['bg_shop2', 'shop_tunnel_1', 'shop_tunnel_2', 'shop_tunnel_3', 'shop_line_1', 'shop_line_2', 'shop_line_3']);
        expect(by('diner')['stage-shop']).toEqual(['bg_diner']);
        expect(by('diner')['stage-factory']).toEqual(expect.arrayContaining(['scooter_body', 'scooter_wheel']));
        expect(by('factory')['stage-factory']).toEqual(expect.arrayContaining(['bg_factory', 'truck_body', 'truck_wheel', 'truck_cargo_full', 'chute', 'crate_stack']));
        // The solar bakery borrows the factory's lorries.
        const solar = by('global');
        expect(solar['stage-global']).toEqual(expect.arrayContaining(['bg_solar', 'airship']));
        expect(solar['stage-factory']).toEqual(expect.arrayContaining(['truck_body', 'chute']));
        expect(solar['stage-factory']).not.toContain('bg_factory');
        expect(by('flagship')['stage-factory']).toEqual(expect.arrayContaining(['bg_flagship', 'scooter_body', 'scooter_wheel']));
        const moon = by('space');
        expect(moon['stage-global']).toEqual(expect.arrayContaining(['bg_space', 'rover_body', 'rover_cargo', 'customer_alien_green_stand']));
        for (const st of STAGES) for (const list of Object.values(stageFrames(st))) expect(new Set(list).size).toBe(list.length);
        // Every machine runs on three frames.
        for (const st of STAGES) for (const id of st.tools) expect(SCENE_TOOLS[id]!.frames.length, id).toBe(3);
    });

    // docs/design/scene-animation.md section 1: the rules every stage keeps.
    it('lets people through a door only where the background has one registered, never into a wall', () => {
        const pages = JSON.parse(readFileSync(join(__dirname, '../../docs/work-log/stage-motion-slices/layout.json'), 'utf8')).pages as Record<string, { doorBottomCenter: { x: number; y: number } }>;
        const steps = JSON.parse(readFileSync(join(__dirname, '../../docs/work-log/stage-steps-slices/layout.json'), 'utf8')).pages as Record<string, { doorCenterX: number; threshold: { y: number } }>;
        const page: Record<string, string> = { flagship: 'flagship', space: 'space' };
        for (const st of STAGES) {
            if (!st.door) continue;
            // A door needs a measured opening on that stage's background...
            const d = steps[st.id];
            const measured = d ? { x: d.doorCenterX, y: d.threshold.y } : pages[page[st.id]]?.doorBottomCenter;
            expect(measured, st.id).toBeDefined();
            // ...and stands exactly there (background y to scene y: -210.4).
            expect(st.door.x, st.id).toBeCloseTo(measured.x, 0);
            expect(st.door.y, st.id).toBeCloseTo(measured.y - 210.4, 0);
            // People shrink going in: the doorway is further away than the queue.
            expect(st.door.scale, st.id).toBeLessThan(st.customerScale ?? 1);
        }
        // The street stages serve at the pick-up point; so do the middle and
        // top tier shops (shop-depth: open kitchens behind a counter, no door).
        for (const id of ['stall', 'shop', 'shop2', 'diner']) expect(STAGES.find(st => st.id === id)!.door, id).toBeNull();
    });

    it('runs the goods from left to right: machine, staff, pick-up point, customer', () => {
        const L = SCENE_LAYOUT;
        const shop = STAGES.find(st => st.id === 'shop2')!;
        // The pick-up point is right of the cart, the shop window and everyone in them.
        const staffRight = Math.max(...L.staff.map(p => p.rect.x + p.rect.w), ...shop.window!.staff.map(r => r.x + r.w));
        expect(L.counter.x).toBeGreaterThan(staffRight);
        expect(L.counter.x).toBeGreaterThan(shop.window!.sillRect.x + shop.window!.sillRect.w);
        expect(L.counter.x).toBeGreaterThan(L.stallCart.x + L.stallCart.w);
        // At every counter stage the customer is handed the box right of
        // the staff behind it.
        for (const st of STAGES.filter(x => x.window)) for (const r of st.window!.staff) expect(pickupX(st), st.id).toBeGreaterThan(r.x + r.w);
        // The one who hands the box over is the staff member nearest it, drawn
        // facing right, holding the box out on the customer's side; the empty
        // hands after it are a frame of their own, and neither is in the loop.
        const hand = L.staff.filter(p => p.hand !== undefined);
        expect(hand.length).toBe(1);
        expect(hand[0].mirror).toBeUndefined();
        for (const f of hand[0].sprites) expect(f).toMatch(/_r\d$/);
        expect(hand[0].hand!).toBeLessThan(hand[0].sprites.length);
        expect(hand[0].after!).toBeLessThan(hand[0].sprites.length);
        expect(hand[0].after).not.toBe(hand[0].hand);
        expect(hand[0].handAt!.x).toBeGreaterThan(0.6);
        expect(hand[0].rect.x).toBe(Math.max(...L.staff.map(p => p.rect.x)));
        // Beside a conveyor oven the one in the middle packs, standing
        // between the machine and the one who hands over, reaching both.
        const packer = L.staff.filter(p => p.packing);
        expect(packer.map(p => p.id)).toEqual(['master']);
        expect(packer[0].packing!.sprites.length).toBe(4);
        expect(shop.tools.filter(id => SCENE_TOOLS[id]!.packing)).toEqual(['tunnel', 'line']);
        const pw = packer[0].packing!.window;
        const handIn = shop.window!.staff[L.staff.indexOf(hand[0])];
        for (const id of ['tunnel', 'line'] as const) expect(pw.x, id).toBeLessThan(SCENE_TOOLS[id]!.rect.x + SCENE_TOOLS[id]!.rect.w);
        expect(pw.x + pw.w).toBeGreaterThan(handIn.x);
        expect(pw.x + pw.w / 2).toBeLessThan(handIn.x + handIn.w / 2);
        for (const f of packer[0].packing!.sprites) expect(SCENE_FRAMES).toContain(f);
        // The conveyor ovens' way out faces the staff.
        expect(SCENE_TOOLS.tunnel!.mirror).toBe(true);
        expect(SCENE_TOOLS.line!.mirror).toBe(true);
        // Leaving: on a lane of its own beside the queue (behind it, their
        // heads still under the entry bar on a 16:9 phone; or outside the
        // rope), to beyond the right edge.
        expect(QUEUE.exitLane).toBeGreaterThan(0);
        expect(QUEUE.exitLaneBack).toBeGreaterThan(8);
        expect(QUEUE.exitLaneBack).toBeLessThanOrEqual(30);
        // Behind the queue is still in front of the doorway.
        for (const st of STAGES) if (st.door) expect(st.groundY! - QUEUE.exitLaneBack * st.customerScale!, st.id).toBeGreaterThan(st.door.y);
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
            // ...and pulls up clear of the queue.
            const v = VEHICLES[st.courier!.vehicle];
            expect(st.courier!.startX + v.w * (v.scale ?? 1), id).toBeLessThanOrEqual(st.door!.x);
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
        // They walk on a drawn cycle like the street's customers.
        for (const k of kinds) {
            expect(k.cycle, k.stand).toBe(true);
            expect(k.steps.length, k.stand).toBe(4);
            expect(k.stepW, k.stand).toBeGreaterThanOrEqual(k.w);
            expect(k.stepH, k.stand).toBeGreaterThanOrEqual(k.h);
        }
        // Only the moon has a crowd of its own.
        expect(STAGES.filter(st => st.customers).map(st => st.id)).toEqual(['space']);
    });

    it('has a window spot for every staff member in stages that show staff', () => {
        for (const st of STAGES) if (st.window) expect(st.window.staff).toHaveLength(SCENE_LAYOUT.staff.length);
        expect(STAGES.filter(st => st.cart).map(st => st.id)).toEqual(['stall']);
    });
});
