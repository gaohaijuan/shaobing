// What the street scene shows: how long the queue is, how fast customers are
// served, which stage the business is at and which equipment and staff show. The view only
// animates what these return.
import { ITEMS, ToolId, TOOLS } from '../config/items';
import { QUEUE, SCENE_LAYOUT, SCENE_TOOLS, SceneProp, SceneStage, STAGES, TRAFFIC, VEHICLES } from '../config/scene';
import { GameState } from './state';

// How far the business has grown inside a stage, 0 to 1: tenfolds of
// production beyond the first output of the machine that opened the stage,
// out of `decades`. Every stage starts quiet and fills up, so growth shows
// all the way through the game rather than only in its first hour.
export function stageProgress(stage: SceneStage, cps: number, decades: number): number {
    const from = (stage.fromTool ? ITEMS.find(d => d.id === stage.fromTool)! : TOOLS[0]).baseOut;
    if (cps <= from) return 0;
    return Math.min(1, Math.log10(cps / from) / decades);
}

// People the queue should hold at this production per second: the stage's
// fewest when it is new, its most when it runs at full stretch, and every
// place there is in a rush.
export function queueTarget(stage: SceneStage, cps: number, busy: boolean): number {
    const c = stage.crowd;
    if (!c) return 0;
    if (busy) return c.rush;
    // Nobody at the stall and nothing selling on its own yet: no customers
    // (producer 2026-11-30: an empty cart at 0/sec drew a queue).
    if (cps <= 0) return 0;
    return Math.min(c.max, c.min + Math.floor((c.max - c.min + 1) * stageProgress(stage, cps, c.decades)));
}

// Seconds between two customers being served.
export function serveInterval(stage: SceneStage, cps: number, busy: boolean): number {
    if (busy) return QUEUE.serveSecRush;
    const p = stage.crowd ? stageProgress(stage, cps, stage.crowd.decades) : 0;
    return QUEUE.serveSecMax - (QUEUE.serveSecMax - QUEUE.serveSecMin) * p;
}

// Where the feet of the i-th in the queue stand (0 is the front): one file
// to the right of the pick-up point or the door, on the stage's ground line,
// closed up where people are drawn smaller.
export function queuePlace(stage: SceneStage, i: number): { x: number; y: number } {
    const Q = SCENE_LAYOUT.queue;
    return { x: (stage.queueX ?? Q.x) + i * Q.pitch * (stage.customerScale ?? 1), y: stage.groundY ?? Q.y };
}

// Where the front customer is handed a box at a stage without a door: just
// left of the queue's first place, beside the window's right end.
export function pickupX(stage: SceneStage): number {
    const L = SCENE_LAYOUT;
    return stage.queueX === undefined ? L.counter.x : stage.queueX - (L.queue.x - L.counter.x);
}

// The rope in front of the queue, as many lengths end to end as the longest
// queue needs (they share a post), drawn at the people's scale.
export function queueRopes(stage: SceneStage): { x: number; y: number; w: number; h: number }[] {
    const c = stage.crowd;
    if (!c) return [];
    const R = SCENE_LAYOUT.rope;
    const Q = SCENE_LAYOUT.queue;
    const k = stage.customerScale ?? 1;
    const first = queuePlace(stage, 0);
    const x = first.x - (Q.x - R.x) * k;
    const bottom = first.y + (R.y + R.h - Q.y) * k;
    const step = (R.w - SCENE_LAYOUT.ropePost) * k;
    const last = queuePlace(stage, c.rush - 1).x;
    const n = Math.max(1, Math.ceil((Math.min(last, 720) - x - SCENE_LAYOUT.ropePost * k) / step));
    return Array.from({ length: n }, (_, i) => ({ x: x + i * step, y: bottom - R.h * k, w: R.w * k, h: R.h * k }));
}

// Golden frenzy, a livestream rush and 火力全开 draw a crowd.
export function sceneBusy(s: GameState, now: number): boolean {
    return s.buffs.some(b => (b.kind === 'frenzy' || b.kind === 'livestream' || b.kind === 'blaze') && b.endsAt > now);
}

// Equipment and staff the player owns, in drawing order.
export function sceneProps(s: GameState, props: readonly SceneProp[]): SceneProp[] {
    return props.filter(p => s.run.levels[p.id] > 0);
}

// The stage the business has reached: the last one whose tool is owned.
export function sceneStage(s: GameState): SceneStage {
    let stage = STAGES[0];
    for (const st of STAGES) if (st.fromTool && s.run.levels[st.fromTool] > 0) stage = st;
    return stage;
}

// The one piece of equipment the stage shows: the best one owned, if any.
export function sceneTool(s: GameState, stage: SceneStage): ToolId | null {
    let tool: ToolId | null = null;
    for (const t of stage.tools) if (s.run.levels[t] > 0) tool = t;
    return tool;
}

// A stage's sprite path as loaded: bundle sprites are keyed `<bundle>/<path>`.
export function stageSprite(stage: SceneStage, path: string): string {
    return stage.bundle ? `${stage.bundle}/${path}` : path;
}

// Lorries about at once, and how long one takes to load.
export function trucksWanted(stage: SceneStage, cps: number, busy: boolean): number {
    if (busy) return TRAFFIC.trucksBusy;
    return stageProgress(stage, cps, TRAFFIC.truckDecades) >= 1 ? TRAFFIC.trucksMax : TRAFFIC.trucks;
}

export function truckLoadSec(busy: boolean): number {
    return busy ? TRAFFIC.loadSecBusy : TRAFFIC.loadSec;
}

// Every sprite a stage shows, by the subpackage it is loaded from (keyed
// `<bundle>/<path>`; a stage may borrow from another stage's subpackage, as
// the solar bakery does the factory's lorries): the background, the counter,
// the machines, its own customers, its vehicles.
export function stageFrames(stage: SceneStage): Record<string, string[]> {
    const keyed: string[] = [];
    if (stage.bundle) {
        keyed.push(`${stage.bundle}/${stage.background}`);
        if (stage.window?.sill) keyed.push(`${stage.bundle}/${stage.window.sill}`);
    }
    for (const t of stage.tools) keyed.push(...(SCENE_TOOLS[t]?.frames ?? []));
    for (const c of stage.customers ?? []) keyed.push(c.stand, ...c.steps);
    const vehicles = [...(stage.trucks ? [VEHICLES.truck] : []), ...(stage.courier ? [VEHICLES[stage.courier.vehicle]] : [])];
    for (const v of vehicles) keyed.push(v.body, v.wheel, ...(v.cargo?.states ?? []), ...(v.load ? [v.load.sprite] : []));
    if (stage.trucks) keyed.push(TRAFFIC.chuteSprite, TRAFFIC.crateSprite);
    if (stage.flyer) keyed.push(stage.flyer.sprite);
    const out: Record<string, string[]> = {};
    for (const k of keyed) {
        const cut = k.indexOf('/');
        const bundle = k.slice(0, cut);
        // The street's own sprites are in the main package, loaded at boot.
        if (bundle === 'stage-stall') continue;
        const list = out[bundle] ?? (out[bundle] = []);
        const path = k.slice(cut + 1);
        if (list.indexOf(path) < 0) list.push(path);
    }
    return out;
}
