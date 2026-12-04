// Rewarded video ads (monetization.md 2). Every ad is the player's choice;
// there are no interstitials or banners. Native builds play AdMob ads
// (config/analytics ADMOB); the browser play package simulates them.
export const ADS = {
    // The retired WeChat path's unit; unused on the stores.
    rewardedUnitId: '',
    // The offline bonus pays this many times the settled amount once more.
    offlineBonusMult: 1,
    // In the browser (the desktop play package) a video counts as watched
    // after this pause, so ad rewards can be tried; native builds use real ads.
    simulateInBrowser: true,
    simulatedAdMs: 800,
    // Rewarded ads per day, all placements together (UTC day).
    dailyCap: 12,
};

// Gift drones carrying an ad box (monetization.md 1): tapping one offers a
// reward for watching an ad, or a small consolation without one.
export const AD_BOX = {
    share: 1 / 3,
    rewards: [
        // Coins: this many seconds of production per second.
        { kind: 'coins', weight: 50, cpsSec: 1800 },
        // All production x mult for a while (stacks with a frenzy).
        { kind: 'rush', weight: 30, mult: 2, durationSec: 600 },
        // Full Blast ready again; only offered once it is learned.
        { kind: 'blazeReady', weight: 10 },
        { kind: 'gems', weight: 10, amount: 5 },
    ] as const,
    consolationCpsSec: 300,
};

// Business boost (monetization.md 2): each ad adds perAdSec of all
// production x mult, up to maxSec ahead; it runs offline too.
export const BOOST = {
    mult: 2,
    perAdSec: 7200,
    maxSec: 28800,
};
