// Rewarded video ads (gameplay.md 11.3). Empty until a WeChat AppID and an
// ad unit exist; the game hides ad buttons while this is empty.
export const ADS = {
    rewardedUnitId: '',
    // The offline bonus pays this many times the settled amount once more.
    offlineBonusMult: 1,
    // Outside WeChat (the desktop play package) a video counts as watched
    // after this pause, so ad rewards can be tried; WeChat uses real ads.
    simulateInBrowser: true,
    simulatedAdMs: 800,
};
