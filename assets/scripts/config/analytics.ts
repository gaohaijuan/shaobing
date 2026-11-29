// Analytics events (Firebase Analytics on native builds; docs/design/analytics.md).
// Names and parameter keys are a contract with the dashboards: add freely,
// rename with care. Firebase allows letters, digits and underscores, names
// up to 40 characters, 25 parameters an event.

// Where a rewarded video is offered.
export type AdPlacement = 'ad_box' | 'boost' | 'offline_double' | 'blaze_trial';

export type TrackParams = Record<string, string | number>;

export const EVENT = {
    // First session funnel: step is tap, upgrade, hire or done.
    tutorialStep: 'tutorial_step',
    // Story rank reached (index into balance RANKS).
    rankUp: 'rank_up',
    // A system's entry appeared: world, lab, pantry, pass.
    systemUnlock: 'system_unlock',
    // A page was opened from the main screen.
    panelOpen: 'panel_open',
    // Restart for recipe points: count after it, points gained, route.
    prestige: 'prestige',
    perkBuy: 'perk_buy',
    cardBuy: 'card_buy',
    branchStart: 'branch_start',
    branchOpen: 'branch_open',
    studyStart: 'study_start',
    studyDone: 'study_done',
    // World's Richest, and a dynasty founded after it.
    worldRichest: 'world_richest',
    dynastyFound: 'dynasty_found',
    choiceShown: 'choice_shown',
    achievement: 'achievement',
    // Rewarded video: the offer was on screen, the player asked for it, and
    // how it ended (done, skipped, unavailable, capped).
    adOffer: 'ad_offer',
    adClick: 'ad_click',
    adResult: 'ad_result',
    // Store products: tapped, and whether the store confirmed.
    iapClick: 'iap_click',
    iapResult: 'iap_result',
} as const;

export const ANALYTICS = {
    // Outside native builds nothing is sent; the latest events stay in
    // memory so the browser play package and tests can read them.
    keepInMemory: 200,
    // Events from before the age answer are held (and sent only if it allows
    // analytics), at most this many.
    holdBeforeAnswer: 100,
    // Ranks at or above this index are reported (the first ones come within
    // seconds and say nothing).
    minRank: 1,
};

// AdMob (docs/design/monetization.md 2): rewarded video only. These are
// Google's public test ids; the real ones replace them before release
// together with the app id in native/engine/android/app/AndroidManifest.xml.
export const ADMOB = {
    android: { rewarded: 'ca-app-pub-3940256099942544/5224354917' },
    ios: { rewarded: 'ca-app-pub-3940256099942544/1712485313' },
    // Seconds to wait for the native side to answer a rewarded request
    // (loading and playing together); past it the ad counts as not watched.
    timeoutSec: 120,
};
