// What the street scene shows: how long the queue is, how fast customers are
// served, which stage the business is at and which equipment and staff show. The view only
// animates what these return.
import { ToolId } from '../config/items';
import { QUEUE, SCENE_LAYOUT, SCENE_TOOLS, SceneProp, SceneStage, STAGES, TRAFFIC, VEHICLES } from '../config/scene';
import { GameState } from './state';

function decades(cps: number): number {
    return Math.max(0, Math.log10(Math.max(cps, 1) / QUEUE.cpsBase) + 1);
}

// People the queue should hold at this production per second.
export function queueTarget(cps: number, busy: boolean): number {
    const max = SCENE_LAYOUT.queue.length;
    if (busy) return max;
    return Math.min(max, QUEUE.minPeople + Math.floor(decades(cps)));
}

// Seconds between two customers being served.
export function serveInterval(cps: number, busy: boolean): number {
    if (busy) return QUEUE.serveSecMin;
    return Math.max(QUEUE.serveSecMin, QUEUE.serveSecMax - QUEUE.serveSecPerDecade * decades(cps));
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
export function trucksWanted(busy: boolean): number {
    return busy ? TRAFFIC.trucksBusy : TRAFFIC.trucks;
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
        if (stage.window) keyed.push(`${stage.bundle}/${stage.window.sill}`);
    }
    for (const t of stage.tools) keyed.push(...(SCENE_TOOLS[t]?.frames ?? []));
    for (const c of stage.customers ?? []) keyed.push(c.stand, ...c.steps);
    const vehicles = [...(stage.trucks ? [VEHICLES.truck] : []), ...(stage.courier ? [VEHICLES[stage.courier.vehicle]] : [])];
    for (const v of vehicles) keyed.push(v.body, v.wheel, ...(v.cargo?.states ?? []));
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
