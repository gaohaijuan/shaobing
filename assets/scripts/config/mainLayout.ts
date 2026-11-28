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

export const MAIN_LAYOUT = {
    pillCoin: T(24.4, 149.3, 213, 58.2),
    iconCoinHud: T(24.4, 146.2, 64.5, 62.9),
    coinText: T(88.8, 149.3, 135, 58.2),
    pillRate: T(251.5, 149.3, 194.9, 59),
    rateText: T(265, 149.3, 168, 59),
    badgeRank: T(458.3, 143.1, 253.1, 69.2),
    rankText: T(536.9, 143.1, 154.8, 69.2),
    barNews: T(25.2, 218.5, 671.3, 59),
    iconMegaphone: T(51.9, 216.2, 85.7, 58.2),
    newsText: T(158, 223.2, 519.6, 48.7),

    // The stall, equipment, staff and queue are laid out in config/scene.
    // The W2 pizza, lifted 7 px so the list does not cover its crust.
    shaobing: B(129.6, 591.6, 443.3333, 192),
    // The open pizza box under it (approved S1; v3c-slices), replacing the
    // board: the same offset from the pizza as measured.
    pizzaBox: B(75.9, 585, 550.6667, 211.3333),
    steams: [B(236.6, 537.3, 59, 83.3), B(332.5, 574.2, 56.6, 40.1), B(452, 582.9, 42.4, 49.5)],
    sparkLeft: B(110, 615.1, 56.6, 59),
    sparkRight: B(560, 579, 25.2, 40.9),
    gainText: B(539.2, 584.5, 134.4, 73.9),

    // Goal block under the right end of the news bar (producer layout,
    // 2026-11-19: the heat bar is gone and the goal no longer spans the
    // screen, so the upgrade list gets the room).
    goalCard: T(536, 286, 166, 158),
    // Settings, under the news bar on the left (until popup-fx-art places it).
    settingsButton: T(24, 290, 60, 60),
    // B1 hangs the gem pill on the coin pill, where our coin count sits; it
    // moves right of the side buttons instead.
    gemPillShift: { x: -66, y: 137 },
    // Business boost under the settings button, its time left underneath
    // (placeholder look until the B1 art is sliced).
    boostButton: T(24, 362, 60, 60),
    boostLabel: T(0, 422, 108, 28),
    goalIcon: T(544, 290, 46, 44),
    goalTitle: T(590, 293, 104, 38),
    goalText: T(542, 334, 154, 64),
    goalTrack: T(548, 404, 142, 26),
    goalFill: T(549, 406, 140, 22),
    goalLabel: T(548, 402, 142, 30),

    // 火力全开 button on the left corner of the counter (approved A1), its
    // countdown underneath.
    blazeButton: B(12, 632, 96, 96),
    blazeLabel: B(0, 728, 120, 40),

    // Upgrade list viewport, from below the big shaobing to the tab bar;
    // rows are stacked inside it and scroll.
    list: B(11.8, 782, 696.4, 352.8),
    // The list can grow up to this share of the screen height (producer
    // feedback 2026-11-23), inside a frame with a handle on its top edge
    // (approved E1; v3c-slices listPanel). Measured from the list viewport:
    // the frame's outset, the rows' inset, and the handle and chevron.
    listExpandedTop: 0.5,
    listFrame: { outset: { l: 11.8, t: 8, r: 11.8, b: 10 }, inset: { t: 27, b: 8 } },
    listHandle: { w: 116, h: 41, above: 18, chevron: { w: 30, h: 17, below: 1 } },
    rowHeight: 106,
    rowGap: 6,

    tabbar: B(0, 1135.8, 720, 213.8),
    tabs: [
        { button: B(26.7, 1146.8, 170.6, 128.1), icon: B(56.5, 1157.8, 110, 74), text: B(60, 1228, 105, 34) },
        { button: B(202.8, 1149.2, 158, 124.2), icon: B(235, 1157, 93.5, 73.1), text: B(230, 1227, 105, 34) },
        { button: B(363.9, 1149.2, 161.9, 124.2), icon: B(396.5, 1151.5, 103, 88), text: B(393, 1227, 105, 34) },
        { button: B(529, 1149.2, 169, 124.2), icon: B(560.2, 1154.7, 103.4, 71.5), text: B(561, 1227, 105, 34) },
    ],
};

// Positions inside one upgrade row, relative to the row's top-left corner
// (row x = 11.8 and y = 956.6 in M1). Rows follow the approved G2: icon |
// name over level (left-aligned) | efficiency now -> next | button with the
// price inside, and a "突破" badge when the next level breaks through.
export const ROW_LAYOUT = {
    // G2's row structure, grown to 106 tall so each part has room.
    icon: { x: 20, y: 9, w: 110, h: 88 },
    name: { x: 142, y: 14, w: 148, h: 40 },
    level: { x: 144, y: 56, w: 146, h: 34 },
    divider1: { x: 294, y: 20, w: 4.7, h: 66 },
    // 12 characters at 20 px.
    effect: { x: 306, y: 6, w: 240, h: 94 },
    button: { x: 550, y: 15, w: 138, h: 76 },
    buttonTitle: { x: 0, y: 4, w: 138, h: 36 },
    // A maxed-out button shows its title alone, centred.
    buttonTitleMaxed: { x: 0, y: 2, w: 138, h: 68 },
    buttonCoin: { x: 18, y: 42, w: 28, h: 26 },
    buttonCost: { x: 48, y: 40, w: 86, h: 30 },
    badge: { x: 636, y: 0, w: 58, h: 34 },
    lockedIcon: { x: 20, y: 9, w: 110, h: 88 },
    lockedHint: { x: 306, y: 20, w: 370, h: 66 },
} satisfies Record<string, LocalRect>;

// The entry column under the goal block (approved M2, docs/work-log/
// v4-slices-a layout.json M2): round buttons with a label under each, shown
// as each system unlocks, one under the other from the goal block down;
// they close up on short screens to stay above the upgrade list.
export const ENTRY_LAYOUT = {
    x: 626,
    button: { w: 80, h: 80 },
    tag: { x: 0.7, y: 60, w: 78.7, h: 30 },
    label: { x: 6, y: 62, w: 68, h: 25 },
    labelStyle: { size: 16, color: '#35150C', bold: true },
    dot: { x: 56, y: 0, w: 24, h: 24 },
    // Below the goal block, then every pitch (at most).
    gap: 10,
    pitch: 94,
    // Room kept above the upgrade list.
    bottomGap: 6,
};

// Upgrade card strip at the top of the list (approved U1). Parts are in U1's
// design pixels relative to the strip (or the bubble) and drawn scaled, so the
// strip and two rows fit the collapsed list: tapping a card opens its bubble
// under the strip, with the Buy button (docs/work-log/v3-slices layout.json U1).
export const CARD_STRIP = {
    scale: 0.7,
    // The strip texture's height in U1; it stretches across the list.
    h: 258,
    title: { y: 6, w: 351, h: 55 },
    titleStyle: { size: 44, color: '#552009', bold: true },
    cardTop: 71,
    card: { w: 142, h: 170 },
    cardGap: 9,
    // Inside a card: the picture, then the price pill along the bottom.
    icon: { x: 17, y: 34, w: 108, h: 80 },
    price: { x: 12, y: 119, w: 118, h: 40 },
    coin: { x: 8, y: 6, w: 28, h: 28 },
    amount: { x: 36, y: 3, w: 78, h: 34 },
    amountStyle: { size: 26, color: '#49200D', bold: true },
    // A chosen card grows a little.
    chosenScale: 1.06,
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

// Text styles sampled from M1 (layout.json "texts").
export const TEXT_STYLE = {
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
