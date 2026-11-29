import { STAFF } from '../config/items';
import { levelCost, Target } from './rules';
import { GameState } from './state';

// First-session guidance (gameplay.md 4.1): derived from the state, so it
// needs no save field and never comes back once the player is past it.
//   tap:     nothing sold yet: tap the big shaobing.
//   upgrade: the first craft level is affordable: buy it.
//   hire:    the first staff member is affordable and nothing is owned yet.

export type TutorialStep = { kind: 'tap' } | { kind: 'upgrade' | 'hire'; target: Target };

// The tutorial is behind the player: no step left and something bought (not
// just a pause between steps while coins are short), or a restart done.
export function tutorialDone(state: GameState): boolean {
    if (tutorialStep(state) !== null) return false;
    return state.perm.prestigeCount > 0 || Object.values(state.run.levels).some(l => l > 0);
}

export function tutorialStep(state: GameState): TutorialStep | null {
    const { run, perm } = state;
    if (perm.prestigeCount > 0) return null;
    if (perm.lifetimeClicks === 0) return { kind: 'tap' };
    if (run.tapLevel === 1 && run.coins >= levelCost(state, 'tap')) return { kind: 'upgrade', target: 'tap' };
    const first = STAFF[0].id;
    const ownsNothing = Object.values(run.levels).every(l => l === 0);
    if (ownsNothing && run.coins >= levelCost(state, first)) return { kind: 'hire', target: first };
    return null;
}
