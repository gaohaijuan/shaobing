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

// The pizza, its box, steam and sparks were measured on M1 round the box; L3
// draws the box flatter and smaller beside 火力全开, so they map from M1's box
// onto L3's (layout.json pizzaBox / pizza spriteRect).
const BOX_M1 = { x: 75.9, y: 585, w: 550.6667, h: 211.3333 };
const BOX_L3 = { x: 179.3, y: 410.7, w: 488, h: 135.3 };
const P = (x: number, y: number, w: number, h: number): LayoutRect => {
    const kx = BOX_L3.w / BOX_M1.w;
    const ky = BOX_L3.h / BOX_M1.h;
    return HB(BOX_L3.x + (x - BOX_M1.x) * kx, BOX_L3.y + (y - BOX_M1.y) * ky, w * kx, h * ky);
};
// 火力全开 sits this much lower than in L3, off the neighbour's window sill
// (main-redo-slices integration note).
const BLAZE_DROP = 14;
const BZ = (x: number, y: number, w: number, h: number): LayoutRect => HB(x, y + BLAZE_DROP, w, h);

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
    dailyLabel: HT(501.2, 71.2, 88.8, 36),
    settingsTile: HT(602.2, 6.1, 111.7, 114),
    settingsFace: HT(612.1, 18.4, 90.3, 88),
    settingsIcon: HT(623.6, 26.8, 68.1, 67.3),
    // Progress fills are the orange texture tinted green, as in L3.
    rankFillTint: '#22FA05',
    nextFillTint: '#17FF08',

    // The street: lifted M1 scene, the pizza in its box, 火力全开 on the left
    // (base, cooldown track and ring, flame, glow while ready, name plate).
    shaobing: P(129.6, 591.6, 443.3333, 192),
    pizzaBox: P(75.9, 585, 550.6667, 211.3333),
    steams: [P(236.6, 537.3, 59, 83.3), P(332.5, 574.2, 56.6, 40.1), P(452, 582.9, 42.4, 49.5)],
    sparkLeft: P(110, 615.1, 56.6, 59),
    sparkRight: P(560, 579, 25.2, 40.9),
    blazeGlow: BZ(6.1, 342, 179, 179),
    blazeButton: BZ(19.1, 355.8, 153, 153),
    blazeRing: BZ(27.5, 363.4, 136.2, 136.2),
    blazeFlame: BZ(58.9, 384.9, 78.8, 84.9),
    blazePlate: BZ(19.9, 482.8, 152.3, 43.6),
    blazeLabel: BZ(32.1, 485.9, 133.1, 35.2),

    // The cream backing from the "next" bar to the tabs, and the bar itself
    // (the goal, its progress, one-tap Buy at 88 px rather than L3's 72.7).
    lowerPanel: HB(0, 540.2, 720, 576.9),
    lowerTint: '#FFEDC6',
    nextBar: HB(2.3, 541.7, 716.2, 85.7),
    nextText: HB(19.9, 559.3, 296.9, 44.4),
    nextTrack: HB(322.9, 563.1, 208.9, 43.6),
    nextFill: HB(324.4, 565.4, 205.9, 39),
    nextLabel: HB(339.7, 562.4, 169.1, 42.1),
    nextBuy: HB(539.4, 541, 173.7, 88),

    // Upgrade list viewport, from the card row down to the tab bar; the card
    // row and the rows scroll inside it.
    list: HB(5.4, 630.5, 710.1, 479),
    // The handle grows the list (producer feedback 2026-11-23) up to this far
    // below the entry bar, over the street and the "next" bar: L3's list
    // already starts at half the screen.
    listExpandedGap: 8,
    listFrame: { outset: { l: 0, t: 0, r: 0, b: 0 }, inset: { t: 0, b: 0 } },
    listHandle: { w: 96, h: 34, above: 14, chevron: { w: 26, h: 15, below: 1 } },
    // L3's rows sit 91.3 apart, edge to edge.
    rowHeight: 91,
    rowGap: 0.3,
    // Tall screens: up to this many extra rows of height go to the list
    // (lifting everything above it); the rest goes to the street.
    tallListRows: 2,

    tabbar: HB(0, 1109.5, 720, 169.9),
    tabs: [
        { button: HB(9.9, 1120.2, 175.2, 143.1), icon: HB(46.7, 1127.8, 110.9, 68.9), text: HB(27.5, 1197.5, 143.1, 50.5) },
        { button: HB(190.5, 1120.2, 166, 143.1), icon: HB(225.7, 1129.4, 95.6, 66.6), text: HB(199.7, 1195.9, 145.4, 52) },
        { button: HB(361.9, 1120.2, 166, 143.1), icon: HB(407.1, 1125.5, 75.7, 76.5), text: HB(383.3, 1196.7, 122.4, 52) },
        { button: HB(532.5, 1120.2, 178.3, 143.1), icon: HB(571.6, 1127.8, 98.7, 65.8), text: HB(542.5, 1195.2, 159.2, 53.6) },
    ],
};

// Positions inside one upgrade row (L3 rows, measured from row 1), relative
// to the row's top-left corner: icon | name over level | efficiency now ->
// next with one line of detail | button with the price inside, and a "突破"
// badge when the next level breaks through.
export const ROW_LAYOUT = {
    icon: { x: 13.7, y: 0, w: 101, h: 91 },
    name: { x: 119.3, y: 7.7, w: 146.1, h: 38.3 },
    level: { x: 123.1, y: 39.8, w: 139.3, h: 42.1 },
    divider1: { x: 270.1, y: 18.4, w: 3.1, h: 54 },
    effect: { x: 281.5, y: 4, w: 240, h: 83 },
    button: { x: 524.8, y: 1, w: 184.4, h: 89 },
    buttonTitle: { x: 13.1, y: 1.5, w: 159.2, h: 42.8 },
    // A maxed-out button shows its title alone, centred.
    buttonTitleMaxed: { x: 0, y: 2, w: 184.4, h: 85 },
    buttonCoin: { x: 20.7, y: 43.6, w: 40.6, h: 40.6 },
    buttonCost: { x: 65.1, y: 41.3, w: 107.1, h: 45.9 },
    badge: { x: 650, y: 0, w: 58, h: 34 },
    lockedIcon: { x: 13.7, y: 0, w: 101, h: 91 },
    lockedHint: { x: 281.5, y: 14, w: 420, h: 60 },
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

// Upgrade cards in one row at the top of the list (L3): a cream slot per
// card, its picture and price; wide slots put the price beside the picture,
// narrow ones under it. Tapping a card opens its bubble under the row with
// the Buy button (bubble parts in U1's design pixels, drawn scaled).
export const CARD_STRIP = {
    h: 95.6,
    slot: { top: 0, h: 95.6, gap: 3.4 },
    // Slots at least this wide put the price beside the picture.
    wideFrom: 190,
    wide: { icon: { x: 18.4, y: 6.1, w: 100.2, h: 75 }, price: { x: 121.7, y: 20.6, h: 49.7, right: 8 } },
    narrow: { icon: { x: 8, y: 6, h: 44 }, price: { x: 6, y: 54, h: 36 } },
    // Inside the price pill: the coin's left inset and size (share of the pill height).
    coin: { x: 6.9, size: 0.71 },
    amountStyle: { size: 30, color: '#35150A', bold: true },
    // A chosen card grows a little.
    chosenScale: 1.04,
    bubbleScale: 0.85,
    bubble: { w: 580, h: 159 },
    // Gap between the strip and the bubble, and the arrow bridging it.
    bubbleGap: 24,
    arrow: { w: 54, h: 41 },
    bubbleIcon: { x: 32, y: 25, w: 122, h: 94 },
    bubbleRule: { x: 168, y: 21, w: 3, h: 116 },
    bubbleName: { x: 191, y: 8, w: 372, h: 36 },
    bubbleNameStyle: { size: 30, color: '#49200D', bold: true },
    bubbleText: { x: 192, y: 42, w: 372, h: 56 },
    bubbleTextStyle: { size: 23, color: '#41200F', bold: true },
    bubbleCost: { x: 229, y: 99, w: 154, h: 50 },
    bubbleCoin: { x: 15, y: 7, w: 37, h: 35 },
    bubbleAmount: { x: 54, y: 5, w: 94, h: 38 },
    bubbleAmountStyle: { size: 28, color: '#47200D', bold: true },
    bubbleBuy: { x: 394, y: 99, w: 156, h: 50 },
    bubbleBuyStyle: { size: 30, color: '#FFFCF2', bold: true, outline: '#163E0C', outlineWidth: 1.5 },
    // Space under the strip (or the bubble) before the first row.
    after: 8.4,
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
    nextBuy: { size: 53, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2.5 },
    blazeName: { size: 27, color: '#35150A', bold: true },
    hud: { size: 29, color: '#522306', bold: true },
    rank: { size: 25, color: '#FCF9F9', bold: true, outline: '#8E2515', outlineWidth: 2 },
    news: { size: 27, color: '#532306', bold: true },
    goalTitle: { size: 24, color: '#552306', bold: true },
    goal: { size: 19, color: '#552306', bold: true },
    progress: { size: 17, color: '#F7F5F5', bold: true, outline: '#5B2009', outlineWidth: 2 },
    rowName: { size: 28, color: '#35150A', bold: true },
    rowValue: { size: 30, color: '#4F2005', bold: true },
    rowLevel: { size: 30, color: '#35150A', bold: true },
    effect: { size: 22, color: '#35150A', bold: true },
    buttonTitle: { size: 35, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2 },
    buttonCost: { size: 35, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2 },
    badge: { size: 17, color: '#FAF7F8', bold: true, outline: '#973D0F', outlineWidth: 1.5 },
    rowLocked: { size: 27, color: '#724B38', bold: true },
    button: { size: 32, color: '#532104', bold: true },
    tab: { size: 40, color: '#35150A', bold: true },
    // Smaller than M1's lone "+10" so a run of taps stays readable (audit 3 D1).
    float: { size: 50, color: '#FEE427', bold: true, outline: '#673000', outlineWidth: 4 },
    floatCrit: { size: 64, color: '#FFB300', bold: true, outline: '#673000', outlineWidth: 5 },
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
