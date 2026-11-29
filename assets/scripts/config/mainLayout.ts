// Main screen layout, measured on the approved mock-up M1
// (docs/work-log/main-screen-slices/layout.json) in design pixels: 720 wide,
// y grows downward from M1's top edge.
//
// anchor 'top': follows the top safe inset (HUD and news bar).
// anchor 'bottom': follows the bottom safe inset (everything else, including
// the background, so the scene stays aligned with the counter and panels).

import { t } from './locale';
export type Anchor = 'top' | 'bottom';

export interface LayoutRect {
    x: number;
    y: number;
    w: number;
    h: number;
    anchor: Anchor;
}

export interface LocalRect {
    x: number;
    y: number;
    w: number;
    h: number;
}

// Native Android / iOS: the engine's safe area gives the notch and the home
// indicator; at least this much stays clear at the top (design px) so the
// HUD never touches the screen edge on phones without a cutout.
export const NATIVE_INSETS = { minTop: 24, minBottom: 0 };

// The game is laid out for phones held upright: 720 design pixels wide and
// from 9:16 (1280 high) to 9:22 (1760 high). A window outside that range (a
// desktop browser dragged wide or narrow, a tablet) shows the nearest phone
// shape centred with bars beside or above and below it, instead of a layout
// cut off or padded with empty street. After the window changes size the
// screen is laid out again once it has been still for `settleSec`.
export const SCREEN_FIT = { width: 720, minHeight: 1280, maxHeight: 1760, settleSec: 0.25 };

export const MOCKUP = {
    height: 1349.6,
    // Bottom of the reserved notch/capsule band in M1.
    topBandBottom: 143.1,
    // Top of the reserved home-indicator band in M1.
    bottomBandTop: 1288.3,
};

// Background image in design pixels; its lower MOCKUP.height part lines up
// with M1, the extra height above is sky for tall screens.
export const BACKGROUND = { w: 720, h: 1560, mockupOffsetY: 210.4 };

const T = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'top' });
const B = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'bottom' });

// Main screen redo L3 (art/approved/main-redo/L3.png, 2026-11-29): HUD band,
// entry bar, a shorter street scene, the "next" bar, cards, four upgrade rows,
// tabs. Measured in docs/work-log/main-redo-slices/layout.json (page mainRedo):
// L3's own frame, 720 x 1280 with no reserved bands, mapped onto M1's
// anchors (HT follows the top inset, HB the bottom one).
export const L3_HEIGHT = 1280;
const HT = (x: number, y: number, w: number, h: number): LayoutRect => T(x, y + MOCKUP.topBandBottom, w, h);
const HB = (x: number, y: number, w: number, h: number): LayoutRect => B(x, y + MOCKUP.bottomBandTop - L3_HEIGHT, w, h);

// The street scene (config/scene) is still measured on M1; L3 shows it this
// much higher, its upper floors under the HUD and the entry bar (the front
// customer's feet at L3's y 409.35).
export const SCENE_LIFT = 164;

// The big pizza sits on a round wooden board in the middle of the street's
// lower half (home stage, 2026-11-29: docs/work-log/home-stage-final-slices
// layout.json, page homeStage). Steam and sparks were measured on M1 round
// its pizza; they map from M1's pizza rect onto this one.
const PIZZA_M1 = { x: 129.6, y: 591.6, w: 443.3333, h: 192 };
const PIZZA = { x: 162.2, y: 406.3, w: 396.3, h: 171.4 };
const P = (x: number, y: number, w: number, h: number): LayoutRect => {
    const kx = PIZZA.w / PIZZA_M1.w;
    const ky = PIZZA.h / PIZZA_M1.h;
    return HB(PIZZA.x + (x - PIZZA_M1.x) * kx, PIZZA.y + (y - PIZZA_M1.y) * ky, w * kx, h * ky);
};
// A skill tile (config/tech SKILL_BAR.slots), in mock-up coordinates like
// everything beside the pizza.
export const skillSlot = (r: LocalRect): LayoutRect => HB(r.x, r.y, r.w, r.h);

export const MAIN_LAYOUT = {
    // HUD band: coins, production and the business boost on the left, the
    // title with its progress in the middle, shop / daily / settings tiles.
    hudPanel: HT(0, 0, 720, 128.5),
    iconCoinHud: HT(16.1, 2.3, 54.3, 55.1),
    coinText: HT(75.7, 2.3, 118.6, 45.1),
    pillRate: HT(49.7, 45.9, 148.4, 33.7),
    rateText: HT(61.2, 48.2, 127, 27.5),
    boostPill: HT(32.9, 79.6, 165.3, 34.4),
    boostIcon: HT(47.4, 77.3, 24.5, 34.4),
    boostText: HT(73.5, 81.9, 116.3, 28.3),
    coinDivider: HT(203.5, 16.1, 3.8, 91.1),
    crown: HT(256.3, 3.8, 60.4, 48.2),
    rankText: HT(212.7, 50.5, 148.4, 30.6),
    rankTrack: HT(214.2, 85.7, 145.4, 22.2),
    rankFill: HT(215.8, 87.2, 142.2, 19.1),
    rankDivider: HT(365, 16.8, 3.8, 90.3),
    shopTile: HT(369.6, 6.1, 121.7, 114),
    gemTray: HT(374.2, 10.7, 110.2, 49.7),
    shopGem: HT(378, 22.2, 42.8, 33.7),
    shopGems: HT(420.1, 16.8, 58.9, 37.5),
    shopButton: HT(374.2, 62, 109.4, 42.8),
    shopLabel: HT(381.8, 63.5, 93.3, 36.7),
    dailyTile: HT(492, 6.1, 106.4, 114),
    dailyIcon: HT(514.9, 13, 59.7, 59.7),
    dailyDot: HT(557.8, 3.8, 26, 27.5),
    // On the Legacy tab when starting over is worth it: the top right corner
    // of its button, like the daily button's.
    legacyDot: HB(680, 1144, 26, 27.5),
    dailyLabel: HT(501.2, 71.2, 88.8, 36),
    settingsTile: HT(602.2, 6.1, 111.7, 114),
    settingsFace: HT(612.1, 18.4, 90.3, 88),
    settingsIcon: HT(623.6, 26.8, 68.1, 67.3),
    // Progress fills are the orange texture tinted green, as in L3.
    rankFillTint: '#22FA05',
    nextFillTint: '#17FF08',

    // The street: lifted M1 scene, the pizza on its board, 火力全开 left of it
    // (base, cooldown track and ring, flame, glow while ready, name plate)
    // and the skill tiles right of it.
    shaobing: HB(PIZZA.x, PIZZA.y, PIZZA.w, PIZZA.h),
    pizzaBoard: HB(144.2, 392.5, 431.5, 217.3),
    // The frenzy ring round the pizza: its texture is the pizza's plus room
    // for the glow (725 x 314 against 665 x 288), on the same centre.
    frenzyRing: HB(PIZZA.x - PIZZA.w * (725 / 665 - 1) / 2, PIZZA.y - PIZZA.h * (314 / 288 - 1) / 2, PIZZA.w * 725 / 665, PIZZA.h * 314 / 288),
    steams: [P(236.6, 537.3, 59, 83.3), P(332.5, 574.2, 56.6, 40.1), P(452, 582.9, 42.4, 49.5)],
    sparkLeft: P(110, 615.1, 56.6, 59),
    sparkRight: P(560, 579, 25.2, 40.9),
    blazeGlow: HB(6.9, 419.3, 159.2, 159.2),
    blazeButton: HB(16.8, 430.8, 140, 140),
    blazeRing: HB(24.5, 438.4, 124, 124),
    blazeFlame: HB(52, 454.5, 74.2, 81.1),
    blazePlate: HB(14.5, 547.1, 146.9, 45.9),
    blazeLabel: HB(28.3, 550.9, 120.1, 34.4),

    // The cream backing from the "next" bar to the tabs, and the bar itself
    // (the goal, its progress, one-tap Buy as tall as the bar allows).
    lowerPanel: HB(0, 650.4, 720, 490.5),
    lowerTint: '#FFEDC6',
    nextBar: HB(0.8, 651.1, 718.5, 79.6),
    nextText: HB(20.7, 665.7, 295.3, 39),
    nextTrack: HB(322.9, 669.5, 209.6, 43.6),
    nextFill: HB(324.4, 671.8, 206.6, 39),
    nextLabel: HB(346.6, 669.5, 157.6, 39.8),
    nextBuy: HB(539.4, 652.6, 172.9, 76.6),

    // The upgrade list is one window: a plain green-and-gold frame whose top
    // edge is the header strip (tap it to open the list or fold it), the rows
    // scrolling inside. `list` is the whole window; `listFrame.inset` is
    // where the rows' viewport sits inside it.
    list: HB(0, 740.7, 720, 387.9),
    // Fully open, the window reaches this far below the entry bar, over the
    // street and the "next" bar.
    listExpandedGap: 2.3,
    listFrame: { inset: { t: 52.8, b: 19.9, l: 23, r: 20.6 } },
    // The header's tap strip. Its chevron (the texture points up) and word
    // are centred together: `gap` between them, and a Latin letter taken as
    // `latinEm` of the font size wide (a CJK character as one).
    listHeader: { h: 42.8, chevron: { y: 8.4, w: 36, h: 26, gap: 14 }, text: { y: 3.8, w: 220, h: 35.2 }, latinEm: 0.56 },
    // Rows sit 78.8 apart, edge to edge (L3's window holds four).
    rowHeight: 78.5,
    rowGap: 0.3,
    // Producer 2026-11-29: the list rests showing `rest` rows on every
    // screen, everything above it moving down to match; a tap on the header
    // opens it over the "next" bar to `mid` rows, a second tap to the whole
    // height under the entry bar, a third folds it back.
    listRows: { rest: 3, mid: 6 },
    // Height a screen has beyond L3's frame goes to the street: `share` of
    // it (at most `max`) between the shop row and the pizza, the rest above
    // the shop row (upper floors, roofs, sky).
    streetGap: { share: 0.3, max: 100 },

    tabbar: HB(0, 1137, 720, 142.4),
    tabs: [
        { button: HB(9.9, 1146.2, 175.2, 119.4), icon: HB(46.7, 1152.3, 110.9, 58.2), text: HB(27.5, 1210.5, 143.1, 42.8) },
        { button: HB(190.5, 1146.2, 166, 119.4), icon: HB(225.7, 1153.8, 95.6, 55.9), text: HB(199.7, 1209.7, 145.4, 43.6) },
        { button: HB(361.9, 1146.2, 166, 119.4), icon: HB(407.1, 1150.8, 75.7, 63.5), text: HB(383.3, 1210.5, 122.4, 42.8) },
        { button: HB(532.5, 1146.2, 178.3, 119.4), icon: HB(571.6, 1152.3, 98.7, 55.1), text: HB(542.5, 1208.9, 159.2, 44.4) },
    ],
};

// Positions inside one upgrade row (home stage rows, measured from row 1),
// relative to the row's top-left corner: icon | name over level | efficiency
// now -> next with one line of detail | button with the price inside, and a
// "突破" badge when the next level breaks through.
export const ROW_LAYOUT = {
    icon: { x: 12.2, y: 0, w: 88, h: 78.5 },
    name: { x: 110.9, y: 5.3, w: 140.8, h: 32.1 },
    level: { x: 111.7, y: 36, w: 133.9, h: 34 },
    divider1: { x: 254, y: 12, w: 3.1, h: 55.1 },
    effect: { x: 264, y: 4, w: 240, h: 70.5 },
    button: { x: 508.8, y: 0.7, w: 165.3, h: 77.1 },
    buttonTitle: { x: 10, y: 0.8, w: 145.4, h: 36.7 },
    // A maxed-out button shows its title alone, centred.
    buttonTitleMaxed: { x: 0, y: 2, w: 165.3, h: 73 },
    buttonCoin: { x: 19.9, y: 37.5, w: 35.2, h: 35.2 },
    buttonCost: { x: 58, y: 34.5, w: 97, h: 40.6 },
    badge: { x: 618, y: 0, w: 56, h: 32 },
    lockedIcon: { x: 12.2, y: 0, w: 88, h: 78.5 },
    lockedHint: { x: 264, y: 9, w: 402, h: 60 },
} satisfies Record<string, LocalRect>;

// The entry bar under the HUD (L3): one pill per system, World / Lab /
// Pantry / Pass, plus the food festival while one is on. Locked systems show
// dimmed and say how they open. Pill parts are relative to the pill.
export const ENTRY_LAYOUT = {
    bar: HT(0, 128.5, 720, 97.2),
    row: { x: 9.2, y: 136.2 + MOCKUP.topBandBottom, w: 702.4, h: 78.8, gap: 5 },
    icon: { x: 11.5, y: 4.6, w: 65.8, h: 65 },
    label: { x: 80.3, y: 14.5, w: 91.8, h: 41.3 },
    labelStyle: { size: 30, color: '#35150A', bold: true },
    // The festival pill's countdown in place of a name.
    timeStyle: { size: 20, color: '#7A3A12', bold: true },
    // From the pill's right edge.
    dot: { x: -28.4, y: -3.1, w: 25.2, h: 26.8 },
    lockedTint: '#9C958E',
    lockedText: '#5E5650',
};

// Text styles sampled from M1 (layout.json "texts"); the L3 HUD, entry bar
// and "next" bar ones are PROVISIONAL (see MAIN_LAYOUT).
export const TEXT_STYLE = {
    coin: { size: 43, color: '#35150A', bold: true },
    rate: { size: 25, color: '#35150A', bold: true },
    boost: { size: 23, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 1.5 },
    rankName: { size: 26, color: '#35150A', bold: true },
    tileLabel: { size: 32, color: '#35150A', bold: true },
    tileValue: { size: 30, color: '#35150A', bold: true },
    next: { size: 29, color: '#35150A', bold: true },
    nextProgress: { size: 38, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2.3 },
    nextBuy: { size: 46, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2.5 },
    blazeName: { size: 25, color: '#35150A', bold: true },
    listHeader: { size: 29, color: '#FFFFFF', bold: true, outline: '#0F3A10', outlineWidth: 2 },
    buyMode: { size: 24, color: '#35150A', bold: true },
    hud: { size: 29, color: '#522306', bold: true },
    rank: { size: 25, color: '#FCF9F9', bold: true, outline: '#8E2515', outlineWidth: 2 },
    news: { size: 27, color: '#532306', bold: true },
    goalTitle: { size: 24, color: '#552306', bold: true },
    goal: { size: 19, color: '#552306', bold: true },
    progress: { size: 17, color: '#F7F5F5', bold: true, outline: '#5B2009', outlineWidth: 2 },
    rowName: { size: 26, color: '#35150A', bold: true },
    rowValue: { size: 30, color: '#4F2005', bold: true },
    rowLevel: { size: 28, color: '#35150A', bold: true },
    effect: { size: 21, color: '#35150A', bold: true },
    buttonTitle: { size: 31, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2 },
    buttonCost: { size: 31, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2 },
    badge: { size: 17, color: '#FAF7F8', bold: true, outline: '#973D0F', outlineWidth: 1.5 },
    rowLocked: { size: 27, color: '#724B38', bold: true },
    button: { size: 32, color: '#532104', bold: true },
    tab: { size: 34, color: '#35150A', bold: true },
    // Smaller than M1's lone "+10" so a run of taps stays readable (audit 3 D1).
    float: { size: 44, color: '#FEE427', bold: true, outline: '#673000', outlineWidth: 4 },
    floatDouble: { size: 50, color: '#FFFFFF', bold: true, outline: '#C2410C', outlineWidth: 4 },
    // A lucky tap: red-orange on white, with its multiplier on a line above.
    floatCrit: { size: 84, color: '#FF3D12', bold: true, outline: '#FFFFFF', outlineWidth: 6 },
    floatTag: { size: 28, color: '#FFFFFF', bold: true, outline: '#673000', outlineWidth: 3 },
    floatCritTag: { size: 40, color: '#FFE23A', bold: true, outline: '#8A1500', outlineWidth: 4 },
    blaze: { size: 23, color: '#FFFFFF', bold: true, outline: '#673000', outlineWidth: 2.5 },
};

// The coin and the price in a button are centred together: estimated glyph
// widths (share of the font size, bold with outline) and the coin's gap.
export const ROW_COST = { digit: 0.64, letter: 0.7, dot: 0.32, cjk: 1.02, gap: 4 };

// Buttons that cannot be pressed yet (shop items locked or owned).
export const DISABLED_TINT = '#A9A39C';

// 火力全开 button tint while it cannot be cast.

// Bottom tabs (growth system v1.2, approved G2).
export const TABS = [t('手艺', 'Craft'), t('设备', 'Ovens'), t('员工', 'Staff'), t('传承', 'Legacy')] as const;
export const TAB_ICONS = ['ui/tab_craft', 'ui/icon_oven_small', 'ui/tab_staff', 'ui/tab_heritage'] as const;

// Locked rows show the next item's own icon multiplied to a dark silhouette.
export const LOCKED_TINT = '#3A2A22';

// Colours for highlighted parts of the efficiency text.
export const EFFECT_COLORS = { next: '#08990A', breakthrough: '#E0561B', extra: '#8C4F30' };
