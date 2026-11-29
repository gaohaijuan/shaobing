// Who may see ads and be counted by analytics (game-studio-pipeline 07, the
// company default: a neutral age question before any ad; nothing for 12 and
// under or no answer). This game starts with the most careful setting: ads
// and analytics for adults only; teens (13-17) play exactly like children,
// without either, everywhere. Pure, so the rules are tested without an
// engine; platform/Platform applies them.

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

// `analyticsOn`: the player's switch in Privacy & Help (on unless turned
// off). Where the consent form applies (EEA / UK), the native side also
// keeps analytics off unless its answer allows storage on the device.
export function eligibility(age: AgeBand | null, analyticsOn = true): Eligibility {
    return age === 'adult' ? { ads: true, analytics: analyticsOn, maxAdRating: 'T' } : NONE;
}

export function parseAge(v: unknown): AgeBand | null {
    return typeof v === 'string' && (AGE_BANDS as readonly string[]).indexOf(v) >= 0 ? v as AgeBand : null;
}

// The question comes once, before the first ad could be offered: when the
// tutorial is behind the player (a save already past it is asked at once).
// No terms page and no agreement at the first launch (studio baseline items
// 25-26, game-studio-pipeline 11 section 4): the policy and the terms are
// in the settings. Until it is answered no ad is offered and nothing is
// sent. Never asked again.
export function shouldAskAge(age: AgeBand | null, tutorialDone: boolean): boolean {
    return age === null && tutorialDone;
}
