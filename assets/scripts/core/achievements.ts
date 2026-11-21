import { ACHIEVEMENTS, AchievementDef } from '../config/achievements';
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
    }
}

export function newlyReached(state: GameState, rates: Rates): AchievementDef[] {
    return ACHIEVEMENTS.filter(a => !state.perm.achievements.includes(a.id) && reached(state, rates, a));
}

// Every achievement in order, and whether it is reached.
export function achievementList(state: GameState): { def: AchievementDef; done: boolean }[] {
    return ACHIEVEMENTS.map(def => ({ def, done: state.perm.achievements.includes(def.id) }));
}
