// Analytics events (Firebase Analytics / GA4 on native builds;
// docs/design/analytics.md). GA4's recommended names where one fits (studio
// baseline 2026-11-29, game-studio-pipeline 12 item 34: tutorial_begin /
// tutorial_complete, level_start / level_end, rewarded_ad_complete /
// rewarded_ad_skipped, reward_granted, ad_load_fail; AdMob's ad_impression
// is logged by the SDK once AdMob is linked, never by hand). Parameters
// meant as report dimensions are strings (item 35).
// Names and parameter keys are a contract with the dashboards: add freely,
// rename with care. Firebase allows letters, digits and underscores, names
// up to 40 characters, 25 parameters an event.

// Where a rewarded video is offered.
export type AdPlacement = 'ad_box' | 'boost' | 'offline_double' | 'blaze_trial' | 'branch_speedup';

export type TrackParams = Record<string, string | number>;

// How a rewarded video ended: watched to the reward, closed early, or not
// shown (none loaded, timed out, an error).
export type RewardedResult = 'earned' | 'cancelled' | 'failed';

export const EVENT = {
    // First session funnel: step is tap, upgrade, hire or done; begin with
    // the first step of a new game, complete when it is done.
    tutorialStep: 'tutorial_step',
    tutorialBegin: 'tutorial_begin',
    tutorialComplete: 'tutorial_complete',
    // A level is a stage of the business in a run (config/scene STAGES ids:
    // stall, shop, ...): level_end (success 1) for the one left and
    // level_start for the one reached; starting over ends the last stage
    // and starts the stall again. A new game starts the stall.
    levelStart: 'level_start',
    levelEnd: 'level_end',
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
    // Rich enough for World's Richest while branches are still missing.
    tycoonWaiting: 'tycoon_waiting',
    // Back from offline with a payout (away_sec, capped, cps_min).
    offlineReturn: 'offline_return',
    // Gems in and out (GA4 recommended names).
    earnCurrency: 'earn_virtual_currency',
    spendCurrency: 'spend_virtual_currency',
    dynastyFound: 'dynasty_found',
    choiceShown: 'choice_shown',
    achievement: 'achievement',
    // Rewarded video: the offer was on screen, the player asked for it, how
    // it ended (watched, closed early, not shown, or none left today), and,
    // separately, the reward actually credited (vip: no video needed).
    adOffer: 'ad_offer',
    adClick: 'ad_click',
    adComplete: 'rewarded_ad_complete',
    adSkipped: 'rewarded_ad_skipped',
    adLoadFail: 'ad_load_fail',
    adCapped: 'ad_capped',
    rewardGranted: 'reward_granted',
    // Store products: tapped, and whether the store confirmed.
    iapClick: 'iap_click',
    iapResult: 'iap_result',
} as const;

// The event for how a rewarded video ended.
export const AD_RESULT_EVENT: Record<RewardedResult, string> = {
    earned: EVENT.adComplete,
    cancelled: EVENT.adSkipped,
    failed: EVENT.adLoadFail,
};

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
