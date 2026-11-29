// Who may see ads and be counted by analytics (game-studio-pipeline 07, the
// company default: a neutral age question before any ad; nothing for 12 and
// under or no answer). This game starts with the most careful setting: ads
// and analytics for adults only; teens (13-17) play exactly like children,
// without either, everywhere. Pure, so the rules are tested without an
// engine; platform/Platform applies them.
import { STAFF, TOOLS } from '../config/items';
import { GameState } from './state';

export type AgeBand = 'under13' | 'from13' | 'from16' | 'adult' | 'skip';
// In the order the question lists them.
export const AGE_BANDS: readonly AgeBand[] = ['under13', 'from13', 'from16', 'adult', 'skip'];

export interface Eligibility {
    // Rewarded videos may be requested (after the consent form where the
    // law asks for one).
    ads: boolean;
    // Analytics events may be sent.
    analytics: boolean;
    // The highest ad content rating allowed (AdMob's T = teen).
    maxAdRating: 'T' | null;
}

const NONE: Eligibility = { ads: false, analytics: false, maxAdRating: null };

export function eligibility(age: AgeBand | null): Eligibility {
    return age === 'adult' ? { ads: true, analytics: true, maxAdRating: 'T' } : NONE;
}

export function parseAge(v: unknown): AgeBand | null {
    return typeof v === 'string' && (AGE_BANDS as readonly string[]).indexOf(v) >= 0 ? v as AgeBand : null;
}

// The question comes once the first session's guidance is over (the player
// owns their first hire or machine), before any ad can be offered; an old
// save that never answered is asked at once.
export function shouldAskAge(age: AgeBand | null, state: GameState): boolean {
    if (age !== null) return false;
    if (state.perm.prestigeCount > 0) return true;
    return [...TOOLS, ...STAFF].some(d => state.run.levels[d.id] > 0);
}
