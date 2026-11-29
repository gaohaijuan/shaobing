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
    // Main menu redo A (art/approved/main-menu/N1A_16x9.png, 用户授权 Claude
    // 选定 2026-11-29): one HUD row — coins over production, the title with
    // its progress (opens the collection), the gems (open the shop), the
    // settings. Measured in docs/work-log/main-menu-slices/layout.json (page
    // menu16); N1A's frame is L3's (720 x 1280, no reserved bands), so HT /
    // HB map it too.
    hudPanel: HT(0, 0, 720, 94),
    iconCoinHud: HT(24, 11, 50, 62),
    coinText: HT(84, 4, 136, 40),
    pillRate: HT(86, 45, 130, 35),
    rateText: HT(92, 47, 117, 30),
    coinDivider: HT(233, 14, 3, 64),
    crown: HT(268, 4, 48, 46),
    rankText: HT(320, 6, 150, 40),
    rankTrack: HT(259, 53, 201, 25),
    rankFill: HT(261, 55, 197, 21),
    rankDivider: HT(477, 14, 3, 64),
    gemPill: HT(491, 17, 119, 59),
    gemIcon: HT(507, 29, 35, 35),
    gemText: HT(544, 22, 60, 46),
    gemDivider: HT(620, 14, 3, 64),
    settingsFace: HT(636, 10, 66, 72),
    settingsIcon: HT(645, 20, 48, 52),
    // The business boost (its timer, or how to get one): main-menu-slices'
    // suggested slot above the roofs under the news bar, a little taller so
    // it is easier to tap.
    boostPill: HT(212, 167, 140, 30),
    boostIcon: HT(220, 169, 19, 25),
    boostText: HT(240, 168, 106, 28),
    // On the Legacy button when starting over is worth it: its top right
    // corner, like the other menu dots.
    legacyDot: HB(682, 1140, 26, 27.5),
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
    // The header's tap strip, as tall as the window's top border: the chevron
    // (its texture points up), the three-way switch and the buying step sit
    // in it (SEG_LAYOUT, config/tech BUY_MODE_BUTTON).
    listHeader: { h: 52 },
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

    // The bottom menu, in L3's tab bar place: five equal buttons (N1A).
    tabbar: HB(0, 1137, 720, 142.4),
    tabs: [0, 1, 2, 3, 4].map(i => ({
        button: HB(6 + i * 142.2, 1144, 139.2, 123),
        icon: HB(6 + i * 142.2 + 22, 1151, 95, 64),
        text: HB(6 + i * 142.2 + 4, 1216, 131, 39),
    })),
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

// Under the HUD: M1's news bar, restored (producer 2026-11-29: "以前最早第一版
//那个广告播报的感觉挺有意思的，应该保留"). It always shows a line: a toast
// or the tutorial step while they last, else the news. The street starts
// under it. PROVISIONAL (N1A).
export const NEWS_LAYOUT = {
    bar: HT(10, 99, 700, 63),
    icon: HT(45, 101, 70, 56),
    text: HT(132, 104, 566, 49),
    style: { size: 26, color: '#4A2410', bold: true },
    // The menu's pages start this far under the bar.
    pageGap: 2,
};

// Round buttons at the street's top left (N1A), top first: daily, the pass
// once it is open, the food festival while one is on (its time left under
// it). Top-anchored, under the news bar. Parts are relative to a button.
export const ROUND_LAYOUT = {
    x: 5, y: 167, size: 62, gap: 4,
    sprite: 'ui/round_button',
    icon: { x: 10, y: 10, w: 42, h: 42 },
    dot: { x: 45, y: -2, w: 20, h: 21 },
    time: { x: -12, y: 56, w: 86, h: 24 },
    timeStyle: { size: 18, color: '#FFFFFF', bold: true, outline: '#5B2009', outlineWidth: 2 },
};

// The bottom menu (N1A): the stall (the main screen), then the systems that
// open as pages between the news bar and the menu, then Legacy. Locked
// systems show dimmed and say how they open.
export const MENU = [
    { id: 'stall', label: t('经营', 'Stall'), icon: 'ui/icon_stall' },
    { id: 'lab', label: t('研发', 'Lab'), icon: 'ui/icon_lab' },
    { id: 'pantry', label: t('配料', 'Pantry'), icon: 'ui/icon_pantry' },
    { id: 'world', label: t('全球', 'World'), icon: 'ui/icon_world' },
    { id: 'legacy', label: t('传承', 'Legacy'), icon: 'ui/tab_heritage' },
] as const;
export type MenuId = (typeof MENU)[number]['id'];
export const MENU_STYLE = { lockedTint: '#9C958E', lockedText: '#5E5650' };

// The upgrade list's three-way switch on its header strip (N1A), after the
// chevron; positions relative to the strip (main-menu-slices, menu16).
export const SEG_LAYOUT = {
    chevron: { x: 58, y: 12, w: 34, h: 24 },
    first: { x: 122, y: 4, w: 145, h: 43 },
    gap: 2,
    on: 'ui/seg_on',
    off: 'ui/seg_off',
    style: { size: 25, color: '#35150A', bold: true },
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

// The upgrade list's three pages, switched on its header strip.
export const TABS = [t('手艺', 'Craft'), t('设备', 'Ovens'), t('员工', 'Staff')] as const;

// Locked rows show the next item's own icon multiplied to a dark silhouette.
export const LOCKED_TINT = '#3A2A22';

// Colours for highlighted parts of the efficiency text.
export const EFFECT_COLORS = { next: '#08990A', breakthrough: '#E0561B', extra: '#8C4F30' };
