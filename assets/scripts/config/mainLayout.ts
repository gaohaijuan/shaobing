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
// tabs. Rects are in L3's own frame (720 x 1280, no reserved bands) and
// mapped onto M1's anchors: HT follows the top inset, HB the bottom one.
// PROVISIONAL: read off the mock-up by Claude until main-redo-slices
// measures it (docs/work-log/main-redo-slices/layout.json).
export const L3_HEIGHT = 1280;
const HT = (x: number, y: number, w: number, h: number): LayoutRect => T(x, y + MOCKUP.topBandBottom, w, h);
const HB = (x: number, y: number, w: number, h: number): LayoutRect => B(x, y + MOCKUP.bottomBandTop - L3_HEIGHT, w, h);

// The street scene (config/scene) is still measured on M1; L3 shows it this
// much higher, its upper floors under the HUD and the entry bar.
export const SCENE_LIFT = 172;

// The pizza, its box, steam and sparks were measured on M1 round the box;
// L3 draws the box smaller and further right (beside 火力全开), so they map
// from M1's box onto L3's.
const BOX_M1 = { x: 75.9, y: 585, w: 550.6667, h: 211.3333 };
const BOX_L3 = { x: 186, y: 378, w: 473.6 };
const P = (x: number, y: number, w: number, h: number): LayoutRect => {
    const k = BOX_L3.w / BOX_M1.w;
    return HB(BOX_L3.x + (x - BOX_M1.x) * k, BOX_L3.y + (y - BOX_M1.y) * k, w * k, h * k);
};

export const MAIN_LAYOUT = {
    // HUD band: coins, production and the business boost on the left, the
    // title with its progress in the middle, shop / daily / settings tiles.
    hudPanel: HT(6, 4, 708, 118),
    iconCoinHud: HT(17, 11, 54, 54),
    coinText: HT(74, 10, 122, 40),
    pillRate: HT(50, 46, 148, 30),
    rateText: HT(58, 46, 132, 30),
    boostPill: HT(34, 80, 164, 32),
    boostIcon: HT(36, 79, 30, 33),
    boostText: HT(66, 80, 128, 32),
    crown: HT(258, 6, 60, 34),
    rankText: HT(210, 42, 156, 36),
    rankTrack: HT(216, 84, 142, 18),
    rankFill: HT(217, 85, 140, 16),
    shopTile: HT(373, 12, 114, 102),
    shopGem: HT(381, 21, 34, 30),
    shopGems: HT(414, 17, 68, 38),
    shopLabel: HT(380, 62, 100, 40),
    dailyTile: HT(494, 12, 104, 102),
    dailyIcon: HT(518, 18, 56, 48),
    dailyLabel: HT(500, 66, 92, 38),
    dailyDot: HT(570, 4, 26, 26),
    settingsTile: HT(605, 14, 100, 100),
    settingsIcon: HT(623, 32, 64, 64),

    // The street: lifted M1 scene, the pizza in its box, 火力全开 on the left.
    shaobing: P(129.6, 591.6, 443.3333, 192),
    pizzaBox: P(75.9, 585, 550.6667, 211.3333),
    steams: [P(236.6, 537.3, 59, 83.3), P(332.5, 574.2, 56.6, 40.1), P(452, 582.9, 42.4, 49.5)],
    sparkLeft: P(110, 615.1, 56.6, 59),
    sparkRight: P(560, 579, 25.2, 40.9),
    blazeButton: HB(22, 362, 140, 136),
    blazeLabel: HB(16, 488, 152, 40),

    // The "next" bar (the goal, its progress, one-tap Buy) over the cream
    // panel that holds the cards and rows down to the tabs.
    lowerPanel: HB(0, 532, 720, 640),
    nextBar: HB(6, 540, 708, 86),
    nextText: HB(22, 548, 292, 70),
    nextTrack: HB(318, 563, 204, 40),
    nextFill: HB(320, 565, 200, 36),
    nextLabel: HB(318, 561, 204, 44),
    nextBuy: HB(538, 543, 168, 80),

    // Upgrade list viewport, from under the "next" bar to the tab bar; the
    // card strip and the rows scroll inside it.
    list: HB(8, 640, 704, 487),
    // The handle grows the list (producer feedback 2026-11-23) up to this far
    // below the entry bar, over the street and the "next" bar: L3's list
    // already starts at half the screen.
    listExpandedGap: 8,
    listFrame: { outset: { l: 4, t: 6, r: 4, b: 4 }, inset: { t: 4, b: 2 } },
    listHandle: { w: 96, h: 34, above: 14, chevron: { w: 26, h: 15, below: 1 } },
    rowHeight: 88,
    rowGap: 5,
    // Tall screens: up to this many extra rows of height go to the list
    // (lifting everything above it); the rest goes to the street.
    tallListRows: 2,

    tabbar: B(0, 1135.8, 720, 213.8),
    tabs: [
        { button: B(26.7, 1146.8, 170.6, 128.1), icon: B(56.5, 1157.8, 110, 74), text: B(60, 1228, 105, 34) },
        { button: B(202.8, 1149.2, 158, 124.2), icon: B(235, 1157, 93.5, 73.1), text: B(230, 1227, 105, 34) },
        { button: B(363.9, 1149.2, 161.9, 124.2), icon: B(396.5, 1151.5, 103, 88), text: B(393, 1227, 105, 34) },
        { button: B(529, 1149.2, 169, 124.2), icon: B(560.2, 1154.7, 103.4, 71.5), text: B(561, 1227, 105, 34) },
    ],
};

// Positions inside one upgrade row, relative to the row's top-left corner.
// L3 rows are 88 tall so four fit the collapsed list: icon | name over level
// | efficiency now -> next (two lines) | button with the price inside, and a
// "突破" badge when the next level breaks through. PROVISIONAL (see above).
export const ROW_LAYOUT = {
    icon: { x: 12, y: 8, w: 86, h: 72 },
    name: { x: 104, y: 9, w: 172, h: 38 },
    level: { x: 106, y: 46, w: 170, h: 32 },
    divider1: { x: 280, y: 14, w: 4, h: 60 },
    effect: { x: 292, y: 4, w: 236, h: 80 },
    button: { x: 532, y: 6, w: 164, h: 76 },
    buttonTitle: { x: 0, y: 4, w: 164, h: 34 },
    // A maxed-out button shows its title alone, centred.
    buttonTitleMaxed: { x: 0, y: 2, w: 164, h: 72 },
    buttonCoin: { x: 24, y: 40, w: 28, h: 26 },
    buttonCost: { x: 54, y: 38, w: 104, h: 30 },
    badge: { x: 640, y: 0, w: 58, h: 34 },
    lockedIcon: { x: 12, y: 8, w: 86, h: 72 },
    lockedHint: { x: 292, y: 14, w: 400, h: 60 },
} satisfies Record<string, LocalRect>;

// The entry bar under the HUD (L3): one pill per system, World / Lab /
// Pantry / Pass, plus the food festival while one is on. Locked systems show
// dimmed and say how they open. Pill parts are relative to the pill.
export const ENTRY_LAYOUT = {
    bar: HT(6, 128, 708, 96),
    row: { x: 12, y: 137 + MOCKUP.topBandBottom, w: 696, h: 78, gap: 8 },
    icon: { x: 6, y: 7, w: 64, h: 64 },
    label: { x: 70, y: 12, w: 90, h: 54 },
    labelStyle: { size: 24, color: '#35150C', bold: true },
    // The festival pill's countdown under its name.
    timeStyle: { size: 18, color: '#7A3A12', bold: true },
    dot: { x: -30, y: -8, w: 28, h: 28 },
    lockedTint: '#9C958E',
    lockedText: '#5E5650',
};

// Upgrade cards in one row at the top of the list (L3): a cream slot per
// card, its picture and price; wide slots put the price beside the picture,
// narrow ones under it. Tapping a card opens its bubble under the row with
// the Buy button (bubble parts in U1's design pixels, drawn scaled).
export const CARD_STRIP = {
    h: 86,
    slot: { top: 3, h: 80, gap: 8 },
    // Slots at least this wide put the price beside the picture.
    wideFrom: 190,
    wide: { icon: { x: 8, y: 8, w: 84, h: 64 }, price: { x: 96, y: 20, h: 40, right: 8 } },
    narrow: { icon: { x: 8, y: 4, h: 40 }, price: { x: 6, y: 46, h: 30 } },
    // Inside the price pill.
    coin: { x: 6, size: 0.72 },
    amountStyle: { size: 24, color: '#49200D', bold: true },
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
    after: 8,
};

// Text styles sampled from M1 (layout.json "texts"); the L3 HUD, entry bar
// and "next" bar ones are PROVISIONAL (see MAIN_LAYOUT).
export const TEXT_STYLE = {
    coin: { size: 36, color: '#3A1A08', bold: true },
    rate: { size: 22, color: '#1F4A12', bold: true },
    boost: { size: 20, color: '#FFFFFF', bold: true, outline: '#8D1A09', outlineWidth: 1.5 },
    rankName: { size: 24, color: '#3A1A08', bold: true },
    tileLabel: { size: 22, color: '#4A2410', bold: true },
    tileValue: { size: 24, color: '#3A1A08', bold: true },
    next: { size: 23, color: '#3A1A08', bold: true },
    nextProgress: { size: 20, color: '#FFFFFF', bold: true, outline: '#1F5A10', outlineWidth: 2 },
    nextBuy: { size: 34, color: '#FFFFFF', bold: true, outline: '#163E0C', outlineWidth: 2 },
    hud: { size: 29, color: '#522306', bold: true },
    rank: { size: 25, color: '#FCF9F9', bold: true, outline: '#8E2515', outlineWidth: 2 },
    news: { size: 27, color: '#532306', bold: true },
    goalTitle: { size: 24, color: '#552306', bold: true },
    goal: { size: 19, color: '#552306', bold: true },
    progress: { size: 17, color: '#F7F5F5', bold: true, outline: '#5B2009', outlineWidth: 2 },
    rowName: { size: 29, color: '#562107', bold: true },
    rowValue: { size: 30, color: '#4F2005', bold: true },
    rowLevel: { size: 25, color: '#4E2207', bold: true },
    effect: { size: 20, color: '#522108', bold: true },
    buttonTitle: { size: 29, color: '#F7F7F6', bold: true, outline: '#163E0C', outlineWidth: 1.5 },
    buttonCost: { size: 24, color: '#F8F8F7', bold: true, outline: '#0E3F09', outlineWidth: 1.5 },
    badge: { size: 17, color: '#FAF7F8', bold: true, outline: '#973D0F', outlineWidth: 1.5 },
    rowLocked: { size: 27, color: '#724B38', bold: true },
    button: { size: 32, color: '#532104', bold: true },
    tab: { size: 30, color: '#552705', bold: true },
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
