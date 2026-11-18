// Main screen layout, measured on the approved mock-up M1
// (docs/work-log/main-screen-slices/layout.json) in design pixels: 720 wide,
// y grows downward from M1's top edge.
//
// anchor 'top': follows the top safe inset (HUD and news bar).
// anchor 'bottom': follows the bottom safe inset (everything else, including
// the background, so the scene stays aligned with the counter and panels).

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

    stallCart: B(54.2, 279, 294, 227.9),
    ovenSmall: B(365.5, 366.3, 145.4, 128.9),
    shaobing: B(37.7, 506.2, 619.4, 269.6),
    steams: [B(236.6, 444.9, 59, 83.3), B(332.5, 481.8, 56.6, 40.1), B(452, 490.5, 42.4, 49.5)],
    sparkLeft: B(70, 522.7, 56.6, 59),
    sparkRight: B(674.4, 486.6, 25.2, 40.9),
    gainText: B(539.2, 492.1, 134.4, 73.9),
    heatCaption: B(319.1, 738.9, 81.7, 36.9),
    heatTrack: B(45.6, 776.6, 628.8, 52.7),
    heatPointer: B(340.3, 805.7, 40.1, 34.6),

    cardGoal: B(11.8, 843.4, 696.4, 105.3),
    iconTarget: B(49.5, 842.6, 92.8, 89.6),
    goalText: B(158, 850.5, 506.2, 51.9),
    // G2 puts the "Lv.8/10" label at the track's right end.
    goalLabel: B(554.9, 905.5, 103, 30.7),
    progressTrack: B(140.7, 905.5, 529, 31.4),
    progressFill: B(140.7, 906.3, 529, 28.3),

    // Facility list viewport; rows are stacked inside it and scroll.
    list: B(11.8, 955, 696.4, 179),
    rowHeight: 82,
    rowGap: 2,

    tabbar: B(0, 1135.8, 720, 213.8),
    tabs: [
        { button: B(26.7, 1146.8, 170.6, 128.1), icon: B(56.5, 1157.8, 110, 74), text: B(60, 1228, 105, 34) },
        { button: B(202.8, 1149.2, 158, 124.2), icon: B(235, 1157, 93.5, 73.1), text: B(230, 1227, 105, 34) },
        { button: B(363.9, 1149.2, 161.9, 124.2), icon: B(396.5, 1151.5, 103, 88), text: B(393, 1227, 105, 34) },
        { button: B(529, 1149.2, 169, 124.2), icon: B(566.7, 1154.7, 90.4, 71.5), text: B(561, 1227, 105, 34) },
    ],
};

// Positions inside one upgrade row, relative to the row's top-left corner
// (row x = 11.8 and y = 956.6 in M1). Rows follow the approved G2: icon |
// name over level (left-aligned) | efficiency now -> next | button with the
// price inside, and a "突破" badge when the next level breaks through.
export const ROW_LAYOUT = {
    // Measured on G2 (docs/work-log/growth-slices/layout.json).
    icon: { x: 35.2, y: -1.1, w: 100, h: 80 },
    name: { x: 156.4, y: 9, w: 120, h: 36 },
    level: { x: 158.8, y: 42, w: 115, h: 30 },
    divider1: { x: 279, y: 14.9, w: 4.7, h: 51.1 },
    // G2 text starts at 309.7; the column runs to the button (12 characters).
    effect: { x: 302, y: 2, w: 228, h: 78 },
    button: { x: 530.6, y: 9.4, w: 153.3, h: 64.5 },
    buttonTitle: { x: 0, y: 3, w: 153.3, h: 32 },
    buttonCoin: { x: 47.9, y: 35.4, w: 26, h: 24.4 },
    buttonCost: { x: 76, y: 33, w: 74, h: 28 },
    badge: { x: 640.1, y: -5.9, w: 58, h: 34 },
    lockedIcon: { x: 53.4, y: 0.8, w: 71.5, h: 81 },
    lockedHint: { x: 304.2, y: 14.2, w: 364.7, h: 57.4 },
} satisfies Record<string, LocalRect>;

// Text styles sampled from M1 (layout.json "texts").
export const TEXT_STYLE = {
    hud: { size: 29, color: '#522306', bold: true },
    rank: { size: 25, color: '#FCF9F9', bold: true, outline: '#8E2515', outlineWidth: 2 },
    news: { size: 27, color: '#532306', bold: true },
    heatCaption: { size: 33, color: '#582505', bold: true, outline: '#FFF0DB', outlineWidth: 2 },
    goal: { size: 32, color: '#552306', bold: true },
    progress: { size: 23, color: '#F7F5F5', bold: true, outline: '#5B2009', outlineWidth: 2 },
    rowName: { size: 27, color: '#562107', bold: true },
    rowValue: { size: 30, color: '#4F2005', bold: true },
    rowLevel: { size: 24, color: '#4E2207', bold: true },
    effect: { size: 19, color: '#522108', bold: true },
    buttonTitle: { size: 28, color: '#F7F7F6', bold: true, outline: '#163E0C', outlineWidth: 1.5 },
    buttonCost: { size: 23, color: '#F8F8F7', bold: true, outline: '#0E3F09', outlineWidth: 1.5 },
    badge: { size: 17, color: '#FAF7F8', bold: true, outline: '#973D0F', outlineWidth: 1.5 },
    rowLocked: { size: 27, color: '#724B38', bold: true },
    button: { size: 32, color: '#532104', bold: true },
    tab: { size: 30, color: '#552705', bold: true },
    float: { size: 60, color: '#FEE427', bold: true, outline: '#673000', outlineWidth: 4 },
    floatCrit: { size: 76, color: '#FFB300', bold: true, outline: '#673000', outlineWidth: 5 },
};

// Where the art's three heat colours meet, as fractions of the track sprite.
// The logic zones (config/balance HEAT) are mapped onto these so the pointer
// is inside the gold band exactly when taps crit.
export const HEAT_TRACK_BANDS = { goldStart: 0.31625, goldEnd: 0.68375 };

// Bottom tabs (growth system v1.2, approved G2).
export const TABS = ['手艺', '设备', '员工', '传承'] as const;
export const TAB_ICONS = ['ui/tab_craft', 'ui/icon_oven_small', 'ui/tab_staff', 'ui/tab_heritage'] as const;

// Colours for highlighted parts of the efficiency text.
export const EFFECT_COLORS = { next: '#08990A', breakthrough: '#E0561B', extra: '#8C4F30' };
