// Motion: durations (seconds), curves, scale factors and distances (design
// pixels) for interface animation (audit 2026-11-29, docs/work-log/
// ui-gameplay-audit/report.md section 3). Curves are cc tween easing names.

export const ANIM = {
    // Dialogs: the dim fades in while the sheet grows past full size and settles.
    dialogIn: { sec: 0.26, fromScale: 0.86, easing: 'backOut', fadeShare: 0.6 },
    // Full-screen panels rise a little while fading in.
    panelIn: { sec: 0.24, rise: 70, easing: 'quadOut', fadeShare: 0.6 },
    // Leaving: dialogs shrink a little, panels sink, both fade.
    dialogOut: { sec: 0.14, toScale: 0.92, easing: 'quadIn' },
    panelOut: { sec: 0.16, sink: 40, easing: 'quadIn' },
    dimInSec: 0.16,
    dimOutSec: 0.14,

    // A pressed button sinks, then springs back on release.
    press: { sec: 0.06, scale: 0.92 },
    release: { sec: 0.18, easing: 'backOut' },
    // "Look here": a quick grow and settle (bought level, new value).
    punch: { upSec: 0.08, downSec: 0.16, scale: 1.25 },
    // A small punch for steady repeats (holding to buy, coins on each tap).
    punchSoft: { upSec: 0.06, downSec: 0.12, scale: 1.1 },

    // The coin count rolls toward the real amount instead of jumping: the gap
    // shrinks by e every `tau` seconds and snaps once within `snapShare`.
    coinRoll: { tau: 0.09, snapShare: 0.002 },
    // A one-frame gain of at least this share of the coins punches the count.
    coinPunchShare: 0.05,
    coinPunchGapSec: 0.25,
    // Production per second rising by at least this factor punches its pill.
    rateJump: 1.5,

    // Tap floats: pop at the tap point, rise easing out, fade over the end.
    float: {
        popSec: 0.12, popFrom: 0.6, popPeak: 1.15, settleSec: 0.08,
        riseSec: 0.8, rise: 120, easing: 'quadOut', fadeFrom: 0.6,
        // Start spread round the finger, then drift sideways while rising,
        // so fast taps on one spot fan out instead of stacking.
        jitterX: 70, jitterY: 30, drift: 70, max: 8,
    },
    // Spending: the price floats up from the button.
    spend: { riseSec: 0.6, rise: 70, easing: 'quadOut', fadeFrom: 0.5, gapSec: 0.25 },

    // Tapping the big pizza: squash fast, spring back.
    tapSquash: { downSec: 0.05, x: 0.92, y: 0.88, downEasing: 'quadOut', upSec: 0.18, upEasing: 'backOut' },
    autoSquash: { downSec: 0.04, x: 0.96, y: 0.93, upSec: 0.1, upEasing: 'quadOut' },

    // The upgrade list growing to half the screen and back.
    list: { sec: 0.2, easing: 'quadOut' },
    // A newly chosen list tab, and the list fading in with its rows.
    tabPunch: { upSec: 0.06, downSec: 0.1, scale: 1.08 },
    listFadeSec: 0.14,
    // New cards and rows pop in.
    appear: { sec: 0.22, fromScale: 0.6, easing: 'backOut' },

    // Rewards: coins burst out, then fly into the coin counter.
    coinFly: { count: 8, size: 44, spread: 90, burstSec: 0.25, flySec: 0.45, stagger: 0.035 },

    // News line: the new text slides up into place.
    news: { sec: 0.2, slide: 18, easing: 'quadOut' },
    // Notice floating over dialogs and panels (they cover the news line).
    notice: { inSec: 0.18, holdSec: 2.4, outSec: 0.25, rise: 20 },
};

// The news pill (toasts, the tutorial step, news lines). L3's street band is
// too short for it, so it covers the entry bar for its few seconds (tap to
// dismiss); it also floats over dialogs and panels for toasts. Design pixels
// from the top of the safe area, its size and its text.
export const NOTICE_LAYOUT = { y: 133, w: 700, h: 86, textInset: 26 };
export const NOTICE_STYLE = { size: 25, color: '#4A2410', bold: true };
export const SPEND_STYLE = { size: 34, color: '#E8442B', bold: true, outline: '#FFFFFF', outlineWidth: 3 };
