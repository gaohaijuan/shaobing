import { ANALYTICS, EVENT, TrackParams } from '../config/analytics';
import { GameEvent } from './game';
import { GameState } from './state';
import { TutorialStep } from './tutorial';

// What the rules' own events mean for analytics. The view reports player
// actions (pages opened, purchases, ads) itself; this maps the things that
// happen inside the rules so no call site forgets them.

export interface Tracked {
    name: string;
    params: TrackParams;
}

export function trackedEvent(e: GameEvent, state: GameState): Tracked | null {
    const perm = state.perm;
    switch (e.type) {
        case 'rankUp':
            return e.rank >= ANALYTICS.minRank ? { name: EVENT.rankUp, params: { rank: e.rank, restarts: perm.prestigeCount } } : null;
        case 'tycoon':
            return { name: EVENT.worldRichest, params: { restarts: perm.prestigeCount, branches: Object.keys(perm.world.built).length } };
        case 'branchOpened':
            return { name: EVENT.branchOpen, params: { city: e.city, branches: Object.keys(perm.world.built).length } };
        case 'studyDone':
            return { name: EVENT.studyDone, params: { id: e.id } };
        case 'achievement':
            return { name: EVENT.achievement, params: { id: e.id } };
        case 'choice':
            return { name: EVENT.choiceShown, params: { id: e.choice } };
        default:
            return null;
    }
}

// The funnel step to report when the tutorial moves on: its kind, or 'done'
// once the last step is behind (null: nothing new to say).
export function tutorialProgress(before: TutorialStep | null, after: TutorialStep | null, state: GameState): string | null {
    const a = before?.kind ?? null;
    const b = after?.kind ?? null;
    if (a === b) return null;
    if (b !== null) return b;
    // No step left: done only once the player owns staff or ovens, not in
    // the pauses between steps while coins are short.
    return Object.values(state.run.levels).some(l => l > 0) ? 'done' : null;
}
