// What the street scene shows: how long the queue is, how fast customers are
// served and which equipment and staff stand at the stall. The view only
// animates what these return.
import { QUEUE, SCENE_LAYOUT, SceneProp, SceneStage, STAGES } from '../config/scene';
import { rankIndex } from './rules';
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

// The stage the business has reached; lifetime sales never go down, so a
// restart keeps it.
export function sceneStage(s: GameState): SceneStage {
    const rank = rankIndex(s.perm.lifetimeEarned);
    let stage = STAGES[0];
    for (const st of STAGES) if (rank >= st.fromRank) stage = st;
    return stage;
}

// A stage's sprite path as loaded: bundle sprites are keyed `<bundle>/<path>`.
export function stageSprite(stage: SceneStage, path: string): string {
    return stage.bundle ? `${stage.bundle}/${path}` : path;
}
