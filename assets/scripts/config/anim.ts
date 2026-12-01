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
    // A bottom menu page (producer 2026-12-01: pages, not popups): swapped in
    // place with a short fade, no rise; it goes at once.
    pageInSec: 0.12,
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

    // Tap floats (producer feedback 2026-11-29: they all popped in one place
    // and a lucky tap felt like any other). Each number pops at the finger
    // and is thrown out like a fountain: up and to one side, each tap a
    // different way round the fan, slowing down and dropping a little as it
    // fades.
    float: {
        popSec: 0.1, popFrom: 0.5, popPeak: 1.2, settleSec: 0.08,
        // How long it flies, how far (shortest and longest), the fan's half
        // angle from straight up in degrees, and how far it drops by the end.
        // It leaves fast and slows down (cubic), so two numbers a tenth of a
        // second apart are already well clear of each other.
        flySec: 0.8, dist: [150, 235], fanDeg: 72, fall: 50,
        // Where it starts: just above the finger, a little to either side,
        // already this share of the way along its path.
        startUp: 30, startJitter: 14, lead: 0.2,
        // Each one leans a few degrees and is a little bigger or smaller.
        tiltDeg: 7, sizeJitter: 0.1,
        fadeFrom: 0.62, max: 10,
        // A double (x2) is this much bigger than a plain tap.
        doubleScale: 1.15,
    },
    // A lucky tap (x10, x20, a finished combo): the number slams in big over
    // the finger, holds long enough to read, then rises and fades.
    floatCrit: {
        popSec: 0.13, popFrom: 0.3, popPeak: 1.55, settleSec: 0.12,
        holdSec: 0.3, riseSec: 0.65, rise: 130, easing: 'quadIn', fadeFrom: 0.5,
        startUp: 70, tiltDeg: 6, max: 3,
    },
    // What goes with it: a ring of light bursting from the finger, coins
    // thrown out of the pizza, the pizza squashed hard and shaken.
    critFx: {
        ring: { size: 230, fromScale: 0.35, toScale: 1.7, sec: 0.42, opacity: 235, easing: 'quadOut' },
        coins: { count: 8, size: 40, dist: [110, 200], sec: 0.62, fall: 150, fadeFrom: 0.55, spinDeg: 220 },
        squash: { downSec: 0.05, x: 0.84, y: 0.78, upSec: 0.3, upEasing: 'elasticOut' },
        shake: { amp: 10, stepSec: 0.035, steps: 6 },
        // Automatic taps (holding, Full Blast) show it at most this often.
        autoGapSec: 0.35,
    },
    // Tapping the pizza throws up a few crumbs (approved K3B: cheese, basil,
    // tomato, crust, flour): out over a fan above the finger, spinning, then
    // dropping as they fade. A lucky tap throws more; automatic taps throw
    // one every few taps.
    crumbs: {
        sprites: ['fx/crumb_cheese', 'fx/crumb_basil', 'fx/crumb_tomato', 'fx/crumb_crust', 'fx/crumb_flour'],
        count: [2, 3], critCount: 7, autoEvery: 3,
        size: 32, dist: [55, 125], fanDeg: 75, sec: 0.62, fall: 140, spinDeg: 320, fadeFrom: 0.6, max: 18,
    },
    // A button the coins now cover: a streak of light crosses it once (K4A).
    sheen: { sec: 0.55, w: 88, h: 110, inset: 4, easing: 'quadInOut' },
    // Frenzy (approved K5B), while a gift drone's "all production x7" lasts:
    // a gold ring breathing round the pizza, wisps of heat rising from it, a
    // warm glow round the screen's edges, and the rate pill turned orange
    // showing the multiplier and the time left.
    frenzy: {
        inSec: 0.35, outSec: 0.5,
        ring: { breatheSec: 0.55, scale: 1.045, dim: 185 },
        edge: { breatheSec: 0.9, dim: 150 },
        wisp: { everySec: 0.2, w: 34, h: 46, rise: [70, 120], sec: 0.95, drift: 16, max: 7 },
    },
    // A new title (approved K6B): the light spreads, the portrait pops and
    // the crown drops on it, the ribbon unrolls, confetti bursts out from the
    // portrait to where it lies, then the name and the button come in.
    rankUp: {
        raysSec: 0.45, raysFrom: 0.35, raysTurnSec: 16,
        portraitDelay: 0.08, portraitSec: 0.32, portraitFrom: 0.3,
        crownDelay: 0.3, crownDrop: 70, crownSec: 0.4,
        ribbonDelay: 0.28, ribbonSec: 0.3, ribbonFrom: 0.15,
        confettiDelay: 0.3, confettiSec: 0.55, confettiSpinDeg: 360, swaySec: 1.1, swayDeg: 12,
        nameDelay: 0.5, nameSec: 0.25, buttonDelay: 0.85,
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
