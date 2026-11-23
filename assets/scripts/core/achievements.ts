import { ACHIEVEMENTS, AchievementDef } from '../config/achievements';
import { REVIEWS } from '../config/upgrades';
import { ownedCardEffects, reviewStars } from './cards';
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

// Which of U2's eight badges an achievement wears.
export type BadgeKind = 'oven' | 'staff' | 'money' | 'tap' | 'drone' | 'legacy' | 'globe' | 'pizza';

export function badgeOf(def: AchievementDef): BadgeKind {
    const c = def.check;
    switch (c.kind) {
        case 'lifetimeEarned': return 'money';
        case 'lifetimeClicks': return 'tap';
        case 'baseCps': return 'oven';
        case 'toolTier': return 'globe';
        case 'prestigeCount': return 'legacy';
        case 'tycoon': return 'globe';
        case 'itemLevel': return TOOLS.some(t => t.id === c.id) ? 'oven' : 'staff';
        case 'dronesCaught': return 'drone';
        case 'collection': return 'pizza';
    }
}

export interface AchievementsView {
    badges: { def: AchievementDef; badge: BadgeKind; done: boolean }[];
    // Review stars (one per achievement reached) and how many there are.
    stars: number;
    total: number;
    // Stars the next review card unlocks at, and the stars since the last
    // one, for U2's bar; null once every review card is unlocked.
    nextReview: { at: number; from: number } | null;
    // What the review cards bought this run add to production, in percent.
    reviewBonusPct: number;
}

// Approved U2: every achievement as a badge, reached ones first within the
// page order (story set, then the milestones), plus the review stars.
export function achievementsView(state: GameState): AchievementsView {
    const stars = reviewStars(state);
    const next = REVIEWS.find(r => r.stars > stars);
    const prev = [...REVIEWS].reverse().find(r => r.stars <= stars);
    let mult = 1;
    for (const e of ownedCardEffects(state, 'reviews')) mult *= 1 + stars * e.perStar;
    return {
        badges: ACHIEVEMENTS.map(def => ({ def, badge: badgeOf(def), done: state.perm.achievements.includes(def.id) })),
        stars,
        total: ACHIEVEMENTS.length,
        nextReview: next ? { at: next.stars, from: prev?.stars ?? 0 } : null,
        reviewBonusPct: Math.round((mult - 1) * 100),
    };
}
