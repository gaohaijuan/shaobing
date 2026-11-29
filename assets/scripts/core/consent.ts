// Who may see ads and be counted by analytics (studio baseline 2026-11-29,
// game-studio-pipeline 07 sections 2-3 and 11 section 4.4): a neutral age
// question with three answers, asked once before the first ad could be
// offered. Everyone plays the same game; the answer only decides how ads
// are requested and whether anything is counted:
//   12 or under, 13-17: ads with child treatment (never personalised, the
//     advertising ID not sent, content rated G, no consent form), no
//     analytics;
//   18 or over: ordinary ads (the consent form first where the law asks for
//     one, content up to T) and analytics unless switched off;
//   not answered yet: nothing is requested and nothing is sent.
// Pure, so the rules are tested without an engine; platform/Platform
// applies them.

export type AgeBand = 'under13' | 'teen' | 'adult';
// In the order the question lists them.
export const AGE_BANDS: readonly AgeBand[] = ['under13', 'teen', 'adult'];

export interface Eligibility {
    // Rewarded videos may be requested.
    ads: boolean;
    // Ad requests carry child treatment: no personalisation, no advertising
    // ID, no consent form.
    child: boolean;
    // Analytics events may be sent.
    analytics: boolean;
    // The highest ad content rating allowed (AdMob's G = general, T = teen).
    maxAdRating: 'G' | 'T' | null;
    // Paid offers may open by themselves (never for 12 and under: the
    // families policy forbids pressing children to buy). The game has none
    // today; anything added later asks here first.
    autoOffers: boolean;
}

const NONE: Eligibility = { ads: false, child: true, analytics: false, maxAdRating: null, autoOffers: false };

// `analyticsOn`: the player's switch in Privacy & Help (on unless turned
// off). Where the consent form applies (EEA / UK / Switzerland) its answer
// reaches analytics through the form's own consent mode on the native side.
export function eligibility(age: AgeBand | null, analyticsOn = true): Eligibility {
    if (age === 'adult') return { ads: true, child: false, analytics: analyticsOn, maxAdRating: 'T', autoOffers: true };
    if (age === 'teen') return { ads: true, child: true, analytics: false, maxAdRating: 'G', autoOffers: true };
    if (age === 'under13') return { ads: true, child: true, analytics: false, maxAdRating: 'G', autoOffers: false };
    return NONE;
}

// A saved answer. The five-answer question of earlier builds maps onto the
// three: both teen bands are 'teen'; "prefer not to say" is no answer, so
// the question comes again.
export function parseAge(v: unknown): AgeBand | null {
    if (v === 'from13' || v === 'from16') return 'teen';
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
