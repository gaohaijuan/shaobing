import { ACHIEVEMENTS, AchievementDef, STORY_ACHIEVEMENTS } from '../config/achievements';
import { TOOLS } from '../config/items';
import { Rates } from './rules';
import { GameState } from './state';

// Which achievements the state has reached. Pure; Game records new ones.

function reached(state: GameState, rates: Rates, def: AchievementDef): boolean {
    const c = def.check;
    const perm = state.perm;
    switch (c.kind) {
        case 'lifetimeEarned': return perm.lifetimeEarned >= c.at;
        case 'lifetimeClicks': return perm.lifetimeClicks >= c.at;
        case 'baseCps': return rates.baseCps >= c.at;
        case 'toolTier': return TOOLS.some(t => t.tier === c.tier && state.run.levels[t.id] > 0);
        case 'prestigeCount': return perm.prestigeCount >= c.at;
        case 'tycoon': return perm.tycoonAt !== null;
        case 'itemLevel': return state.run.levels[c.id] >= c.at;
        case 'dronesCaught': return perm.dronesCaught >= c.at;
        case 'collection': return perm.collection.length >= c.at;
    }
}

export function newlyReached(state: GameState, rates: Rates): AchievementDef[] {
    return ACHIEVEMENTS.filter(a => !state.perm.achievements.includes(a.id) && reached(state, rates, a));
}

// The story achievements in order, and whether each is reached; the
// achievements page lists these (the milestones only count as stars until
// the U2 grid is in).
export function achievementList(state: GameState): { def: AchievementDef; done: boolean }[] {
    return STORY_ACHIEVEMENTS.map(def => ({ def, done: state.perm.achievements.includes(def.id) }));
}
