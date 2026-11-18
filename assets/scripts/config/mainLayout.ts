// Main screen layout, measured on the approved mock-up M1 and expressed in
// design pixels (720 wide; M1 is 916 px wide, so 1 design px = 916/720 px).
// y grows downward from M1's top edge. Placeholder values are Claude's own
// estimates until main-screen-slices delivers layout.json.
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

export const MOCKUP = {
    height: 1350,
    // Bottom of the reserved notch/capsule band in M1.
    topBandBottom: 144,
    // Top of the reserved home-indicator band in M1.
    bottomBandTop: 1289,
};

// Background image in design pixels; its lower MOCKUP.height part lines up
// with M1, the extra height above is sky for tall screens.
export const BACKGROUND = { w: 720, h: 1560, mockupOffsetY: 1560 - 1350 };

const T = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'top' });
const B = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'bottom' });

export const MAIN_LAYOUT = {
    pillCoin: T(27, 149, 209, 59),
    iconCoinHud: T(24, 146, 64, 64),
    pillRate: T(252, 151, 192, 55),
    badgeRank: T(460, 147, 248, 61),
    barNews: T(27, 222, 665, 54),
    iconMegaphone: T(50, 219, 80, 58),

    stallCart: B(55, 279, 292, 224),
    ovenSmall: B(366, 369, 145, 122),
    shaobing: B(43, 503, 613, 240),
    floatOrigin: B(609, 527, 0, 0),
    heatCaption: B(320, 738, 80, 36),
    heatTrack: B(47, 782, 625, 39),
    heatPointer: B(342, 806, 38, 30),

    cardGoal: B(12, 845, 695, 102),
    iconTarget: B(48, 851, 92, 90),
    goalText: B(150, 856, 520, 40),
    progressTrack: B(141, 906, 523, 28),

    // Facility list viewport; rows are stacked inside it and scroll.
    list: B(12, 957, 695, 167),
    rowHeight: 80,
    rowGap: 4,

    tabbar: B(0, 1137, 720, 152),
    tabs: [B(28, 1150, 168, 125), B(204, 1150, 152, 125), B(366, 1150, 152, 125), B(528, 1150, 166, 125)],
};

// Positions inside one facility row, relative to the row's top-left corner.
export const ROW_LAYOUT = {
    icon: { x: 30, y: 2, w: 100, h: 76 },
    name: { x: 145, y: 0, w: 140, h: 80 },
    divider1: { x: 290, y: 18, w: 3, h: 44 },
    count: { x: 300, y: 0, w: 70, h: 80 },
    divider2: { x: 375, y: 18, w: 3, h: 44 },
    coin: { x: 390, y: 22, w: 38, h: 38 },
    price: { x: 432, y: 0, w: 110, h: 80 },
    button: { x: 534, y: 12, w: 146, h: 56 },
    lockedHint: { x: 300, y: 0, w: 380, h: 80 },
};

// Text styles; colours are sampled from M1 and refined by layout.json.
export const TEXT_STYLE = {
    hud: { size: 30, color: '#5A3416', bold: true },
    rank: { size: 28, color: '#FFFFFF', bold: true, outline: '#B3261E', outlineWidth: 2 },
    news: { size: 26, color: '#5A3416', bold: true },
    heatCaption: { size: 30, color: '#4A2A10', bold: true },
    goal: { size: 30, color: '#4A2A10', bold: true },
    progress: { size: 20, color: '#FFFFFF', bold: true, outline: '#8A4A00', outlineWidth: 2 },
    rowName: { size: 28, color: '#4A2A10', bold: true },
    rowValue: { size: 30, color: '#4A2A10', bold: true },
    rowLocked: { size: 26, color: '#7A6A5A', bold: true },
    button: { size: 30, color: '#FFFFFF', bold: true, outline: '#1E7A2E', outlineWidth: 2 },
    tab: { size: 28, color: '#4A2A10', bold: true },
    float: { size: 44, color: '#FFD84A', bold: true, outline: '#8A4A00', outlineWidth: 3 },
    floatCrit: { size: 56, color: '#FFB300', bold: true, outline: '#8A2A00', outlineWidth: 4 },
};

// Where the art's three heat colours meet, as fractions of the track length.
// The logic zones (config/balance HEAT) are mapped onto these so the pointer
// is inside the gold band exactly when taps crit.
export const HEAT_TRACK_BANDS = { goldStart: 0.32, goldEnd: 0.69 };

export const TABS = ['设施', '升级', '图鉴', '传承'] as const;
