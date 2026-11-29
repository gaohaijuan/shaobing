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
// A screen taller than the picture reaches: its top `sky.h` design rows,
// from `sky.x` rightwards (left of that some pictures have a tree's leaves:
// stage-steps-slices layout.json), are stretched from the screen's top edge
// down to it, overlapping it by `skyOverlap`.
export const BACKGROUND = { w: 720, h: 1560, mockupOffsetY: 210.4, sky: { x: 120, y: 0, w: 600, h: 2 }, skyOverlap: 1 };

const T = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'top' });
const B = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'bottom' });

// The stall page (redo B, art/approved/stall-page/Q1B_16x9.png, 2026-11-29;
// its spec in art/approved/stall-page/spec.txt): a frame 720 x 1280 mapped
// onto M1's anchors. Top-anchored parts keep their distance under the
// notch / status band, bottom-anchored ones their distance above the home
// indicator band.
export const L3_HEIGHT = 1280;
const HT = (x: number, y: number, w: number, h: number): LayoutRect => T(x, y + MOCKUP.topBandBottom, w, h);
const HB = (x: number, y: number, w: number, h: number): LayoutRect => B(x, y + MOCKUP.bottomBandTop - L3_HEIGHT, w, h);
// The mock-up keeps 81 px of sky for a status bar above the HUD and 21 px
// under the menu; the game keeps `Q.hudGap` above the HUD under the safe
// top, and `Q.menuGap` under the menu above the safe bottom.
const Q = { statusBand: 81, bottomBand: 21, hudGap: 12, menuGap: 9 };
const QT = (x: number, y: number, w: number, h: number): LayoutRect => HT(x, y - Q.statusBand + Q.hudGap, w, h);
const QB = (x: number, y: number, w: number, h: number): LayoutRect => HB(x, y + Q.bottomBand - Q.menuGap, w, h);
// A top-anchored rect given in the mock-up's coordinates (for parts placed
// as the game runs: the round buttons and their rail).
export const stallTop = QT;

// The street scene (config/scene) is still measured on M1; the mock-up shows
// it about this much higher: the cart's wheels and the queue's feet just
// clear of the pizza's far edge.
export const SCENE_LIFT = 19;

// Sprites drawn for the stall page, in the main bundle (measured in
// docs/work-log/stall-page-slices/layout.json, page stall16 and row88).
const A = (name: string) => `ui/stall/${name}`;
export const STALL_ART = {
    plate: A('plate'), boost: A('boost'), news: A('news'), task: A('task'), round: A('round'), rail: A('rail'), timer: A('timer'),
    nameplate: A('nameplate'), menu: A('menu'), menuOn: A('menu_on'), dot: A('dot'), track: A('track'), fill: A('fill'),
    frame: A('frame'), tabOn: A('tab_on'), railRule: A('rail_rule'), chevron: A('chevron'), batch: A('batch'), rowRule: A('row_rule'),
    priceOn: A('price_on'), priceOff: A('price_off'), levelTrack: A('level_track'), levelFill: A('level_fill'),
    coin: A('icon_coin'), crown: A('icon_crown'), gem: A('icon_gem'), gear: A('icon_gear'), bolt: A('icon_bolt'),
    megaphone: A('icon_megaphone'), target: A('icon_target'), daily: A('icon_daily'), pass: A('icon_pass'), festival: A('icon_festival'),
    lock: A('icon_lock'),
};
// The page's colours (spec: deep text, cream, terracotta, working green,
// grey notes, the green behind the frame and the menu).
export const STALL_COLOR = { ink: '#16372B', cream: '#FFF1D6', accent: '#AA4123', good: '#168044', note: '#706357', back: '#104B38' };

// The big pizza on its round wooden board just above the upgrade frame.
// Steam and sparks were measured on M1 round its pizza; they map from M1's
// pizza rect onto this one.
const PIZZA_M1 = { x: 129.6, y: 591.6, w: 443.3333, h: 192 };
const PIZZA = { x: 179, y: 576, w: 362, h: 156.8 };
const P = (x: number, y: number, w: number, h: number): LayoutRect => {
    const kx = PIZZA.w / PIZZA_M1.w;
    const ky = PIZZA.h / PIZZA_M1.h;
    return QB(PIZZA.x + (x - PIZZA_M1.x) * kx, PIZZA.y + (y - PIZZA_M1.y) * ky, w * kx, h * ky);
};
// The tech button (config/tech SKILL_BAR.slot), in mock-up coordinates like
// everything beside the pizza.
export const skillSlot = (r: LocalRect): LayoutRect => QB(r.x, r.y, r.w, r.h);

export const MAIN_LAYOUT = {
    // The HUD: no panel across the top; each item on its own riveted plate
    // over the street's sky, in one row — coins with production under them
    // and the business boost badge at their right; the crown, the title and
    // its progress (opens the collection); the gems (open the shop); the
    // settings.
    coinPill: QT(15, 81, 224, 67),
    iconCoinHud: QT(26.6, 89.7, 51.7, 50.6),
    coinText: QT(82, 86, 84, 34),
    rateText: QT(82, 116, 84, 24),
    boostPill: QT(168, 98, 62, 35.7),
    boostIcon: QT(176.8, 102.6, 18.5, 24.8),
    boostText: QT(195, 100, 32, 30),
    badgeRank: QT(247, 81, 219, 67),
    rankIcon: QT(261.8, 87.8, 50.5, 46.5),
    rankText: QT(315, 86, 144, 30),
    rankTrack: QT(313, 118, 136, 16),
    rankFill: QT(316, 121, 130, 11),
    gemPill: QT(476, 81, 144, 67),
    gemIcon: QT(493.7, 94.7, 46.6, 39.6),
    gemText: QT(542, 92, 72, 44),
    settingsFace: QT(631, 81, 78, 67),
    settingsIcon: QT(644.7, 88.7, 49.5, 51.7),
    // A progress fill is never drawn narrower than its rounded ends.
    fillMin: 16,
    // The task block at the street's top right under the news bar: the
    // target and "Next", the task's name and level, its progress. It only
    // shows the task; a tap leads to its row in the list (producer
    // 2026-11-29: "右上角的任务框里的购买去掉，只显示任务，点击框体也可以切换
    // 到对应的页面位置"), so it is shorter than the mock-up's, which has Buy.
    goalCard: QT(547, 238, 167, 130),
    goalIcon: QT(557, 241, 45, 45),
    goalTitle: QT(602, 243, 104, 38),
    goalText: QT(555, 280, 151, 30),
    goalLevel: QT(555, 306, 151, 24),
    goalTrack: QT(559, 336, 143, 22),
    goalFill: QT(562, 339, 137, 16),
    goalLabel: QT(561, 336, 139, 22),
    // On the Legacy button when starting over is worth it: its top right
    // corner, like the other menu dots.
    legacyDot: QB(0, 1143, 24, 24),

    // The street: the pizza on its board, 火力全开 left of it (glow while
    // ready, base, cooldown track and ring, flame, name plate) and the tech
    // button right of it, all close above the upgrade frame.
    shaobing: QB(PIZZA.x, PIZZA.y, PIZZA.w, PIZZA.h),
    pizzaBoard: QB(163, 563.4, 394, 198.5),
    // The frenzy ring round the pizza: its texture is the pizza's plus room
    // for the glow (725 x 314 against 665 x 288), on the same centre.
    frenzyRing: QB(PIZZA.x - PIZZA.w * (725 / 665 - 1) / 2, PIZZA.y - PIZZA.h * (314 / 288 - 1) / 2, PIZZA.w * 725 / 665, PIZZA.h * 314 / 288),
    steams: [P(236.6, 537.3, 59, 83.3), P(332.5, 574.2, 56.6, 40.1), P(452, 582.9, 42.4, 49.5)],
    sparkLeft: P(110, 615.1, 56.6, 59),
    sparkRight: P(560, 579, 25.2, 40.9),
    blazeGlow: QB(29, 611, 125, 125),
    blazeButton: QB(37, 619, 109, 109),
    blazeRing: QB(43.2, 625.2, 96.6, 96.6),
    blazeFlame: QB(58, 628, 65, 70),
    blazePlate: QB(21, 705, 138, 39),
    blazeLabel: QB(31, 707, 118, 34),

    // The green behind the upgrade frame's lower half and the menu, down to
    // the screen's edge.
    lowerPanel: QB(0, 900, 720, 380),
    lowerTint: STALL_COLOR.back,

    // The upgrade frame is one piece: its green top rail holds the three
    // tabs (the chosen one grows out of the cream content face), the chevron
    // and the buying step above the price column; the rows scroll inside.
    // `list` is the whole frame as the mock-up draws it; `listFrame.inset`
    // is where the rows' viewport sits inside it.
    list: QB(0, 759, 720, 370),
    // Fully open, the frame reaches this far below the news bar (Q2_full).
    listExpandedGap: 12,
    listFrame: { inset: { t: 61, b: 25, l: 15, r: 15 } },
    // The rail's tap strip.
    listHeader: { h: 61 },
    // Rows are 88 high, edge to edge, a rule between them (spec: the same
    // height resting and opened).
    rowHeight: 88,
    rowGap: 0,
    // Producer 2026-11-29: the list rests showing `rest` rows on every
    // screen, everything above it moving to match; a tap on the rail opens
    // it to `mid` rows, a second tap to the whole height under the news bar,
    // a third folds it back.
    listRows: { rest: 3, mid: 6 },
    // Height a screen has beyond the mock-up's frame goes to the street:
    // `share` of it (at most `max`) between the shop row and the pizza, the
    // rest above the shop row (roofs, sky).
    streetGap: { share: 0.15, max: 40 },

    // The bottom menu: five buttons of their own, icons only, evenly
    // spaced along the bottom (no bar behind them).
    tabbar: QB(0, 1138, 720, 121),
    tabs: [0, 1, 2, 3, 4].map(i => {
        const x = 8 + i * 141.6;
        return {
            button: QB(x, 1146, 137.6, 104),
            icon: QB(x + 24, 1158, 89.6, 80),
        };
    }),
};

// Positions inside one upgrade row, relative to its top-left corner (rows
// are 690 wide): the picture | the name, the effect now -> next and a grey
// note on one left edge, the level with a thin bar beside the name | the
// price button (a coin and the price only; "突破" on its corner when the
// next level breaks through).
export const ROW_LAYOUT = {
    icon: { x: 20, y: 5, w: 97.5, h: 78 },
    name: { x: 140, y: 2, w: 178, h: 31 },
    level: { x: 320, y: 1, w: 164, h: 26 },
    levelTrack: { x: 320, y: 26, w: 124, h: 12 },
    levelFill: { x: 322, y: 28, w: 120, h: 8 },
    effect: { x: 140, y: 37, w: 344, h: 26 },
    note: { x: 140, y: 62, w: 344, h: 23 },
    rule: { x: 10, y: -1, w: 669, h: 2 },
    // The price column, centred under the buying step (x 594 on the page).
    button: { x: 491, y: 14, w: 176, h: 60 },
    // A maxed-out button shows its word alone, centred.
    buttonTitleMaxed: { x: 8, y: 0, w: 160, h: 60 },
    buttonCoin: { x: 17, y: 12, w: 36, h: 36 },
    buttonCost: { x: 58, y: 6, w: 108, h: 48 },
    buttonLock: { x: 22, y: 14, w: 28, h: 32 },
    buttonLocked: { x: 54, y: 0, w: 112, h: 60 },
    badge: { x: 613, y: 0, w: 56, h: 30 },
    lockedIcon: { x: 20, y: 5, w: 97.5, h: 78 },
    lockedHint: { x: 140, y: 38, w: 344, h: 44 },
} satisfies Record<string, LocalRect>;

// Under the HUD: the news bar. It always shows a line: a toast or the
// tutorial step while they last, else the news. The street starts under it.
export const NEWS_LAYOUT = {
    bar: QT(15, 161, 692, 54),
    icon: QT(46.6, 161.9, 77.7, 49.2),
    text: QT(138, 163, 536, 50),
    style: { size: 26, color: STALL_COLOR.ink, bold: true },
    // The menu's pages start this far under the bar and end this far above
    // the menu (their frames' clasps reach past their boxes).
    pageGap: 2,
    pageGapBottom: 14,
};

// Round buttons on a dark rail at the street's top left, top first: daily,
// the pass once it is open, the food festival while one is on (its time
// left on a small plate under it). Top-anchored, under the news bar. The
// rail is as long as what it holds. Parts are relative to a button.
export const ROUND_LAYOUT = {
    rail: { x: 7, y: 218, w: 112, padTop: 23, padBottom: 33 },
    x: 18, y: 241, size: 88, gap: 5,
    icon: { x: 14, y: 13, w: 60, h: 60 },
    dot: { x: 63, y: -1, w: 23, h: 23 },
    // The festival's time left sits over its button's lower edge (producer
    // 2026-11-29: "美食节的倒计时要压在美食节的图标下沿").
    timer: { x: -1, y: 66, w: 91, h: 34 },
    time: { x: 4, y: 69, w: 81, h: 28 },
    timeStyle: { size: 20, color: STALL_COLOR.ink, bold: true },
};

// The bottom menu: the stall (the main screen), then the systems that open
// as pages between the news bar and the menu, then Legacy. Locked systems
// show dimmed and say how they open.
export const MENU = [
    { id: 'stall', label: t('经营', 'Stall'), icon: A('icon_stall') },
    { id: 'lab', label: t('研发', 'Lab'), icon: A('icon_flask') },
    { id: 'pantry', label: t('配料', 'Pantry'), icon: A('icon_pantry') },
    { id: 'world', label: t('全球', 'World'), icon: A('icon_globe') },
    { id: 'legacy', label: t('传承', 'Legacy'), icon: A('icon_scroll') },
] as const;
export type MenuId = (typeof MENU)[number]['id'];
// The buttons are the first version's (M1) tab buttons: cream, and lit
// green for the open page; a locked system's button and icon are dimmed.
export const MENU_STYLE = { off: 'ui/tab_button', on: 'ui/tab_button_selected', lockedTint: '#A39C93' };

// The upgrade frame's rail, relative to its top-left corner: the three tabs
// (equal widths; the chosen one on the cream tab that joins the content
// face, a little wider than its tap area for its flared feet), a rule, the
// chevron's tap area (its texture points up), a rule, and the buying step
// centred on the price column.
export const SEG_LAYOUT = {
    first: { x: 14, y: 5, w: 146, h: 56 },
    gap: 0,
    // The cream tab, relative to the chosen tab's tap area: its flared
    // shoulders reach past it, its foot sits in the content face.
    tab: { x: -13, y: 3, w: 172, h: 55 },
    // A rule after each tab (hidden beside the chosen one), and a short
    // one at the rail's right end as the mock-up has.
    rule: { x: 0, y: 12, w: 3, h: 35 },
    rulesAt: [657],
    chevron: { x: 479, y: 16, w: 38, h: 25 },
    on: { size: 31, color: STALL_COLOR.accent, bold: true },
    off: { size: 27, color: STALL_COLOR.cream, bold: true },
};

// Text styles (spec.txt: sizes 36/28/26/22/20/18 by rank; deep green ink
// on cream, cream on green).
export const TEXT_STYLE = {
    coin: { size: 32, color: STALL_COLOR.ink, bold: true },
    rate: { size: 21, color: STALL_COLOR.ink, bold: true },
    // The production line while a frenzy runs.
    rateFrenzy: '#D9480F',
    boost: { size: 20, color: '#FFFFFF', bold: true, outline: '#7A1F0A', outlineWidth: 1 },
    rank: { size: 24, color: STALL_COLOR.ink, bold: true },
    tileValue: { size: 34, color: STALL_COLOR.ink, bold: true },
    blazeName: { size: 25, color: STALL_COLOR.ink, bold: true },
    buyMode: { size: 26, color: STALL_COLOR.ink, bold: true },
    goalTitle: { size: 22, color: STALL_COLOR.ink, bold: true },
    goal: { size: 25, color: STALL_COLOR.accent, bold: true },
    goalLevel: { size: 21, color: STALL_COLOR.ink, bold: true },
    progress: { size: 17, color: '#FFFFFF', bold: true, outline: '#0B3324', outlineWidth: 1.5 },
    rowName: { size: 28, color: STALL_COLOR.ink, bold: true },
    rowLevel: { size: 22, color: STALL_COLOR.ink, bold: true },
    effect: { size: 22, color: STALL_COLOR.ink, bold: true },
    note: { size: 19, color: STALL_COLOR.note, bold: true },
    buttonTitle: { size: 28, color: '#FFF6DC', bold: true, outline: '#0B3324', outlineWidth: 1.5 },
    buttonCost: { size: 28, color: '#FFF6DC', bold: true, outline: '#0B3324', outlineWidth: 1.5 },
    badge: { size: 17, color: '#FAF7F8', bold: true, outline: '#973D0F', outlineWidth: 1.5 },
    rowLocked: { size: 20, color: STALL_COLOR.note, bold: true },
    // Smaller than M1's lone "+10" so a run of taps stays readable (audit 3 D1).
    float: { size: 44, color: '#FEE427', bold: true, outline: '#673000', outlineWidth: 4 },
    floatDouble: { size: 50, color: '#FFFFFF', bold: true, outline: '#C2410C', outlineWidth: 4 },
    // A lucky tap: red-orange on white, with its multiplier on a line above.
    floatCrit: { size: 84, color: '#FF3D12', bold: true, outline: '#FFFFFF', outlineWidth: 6 },
    floatTag: { size: 28, color: '#FFFFFF', bold: true, outline: '#673000', outlineWidth: 3 },
    floatCritTag: { size: 40, color: '#FFE23A', bold: true, outline: '#8A1500', outlineWidth: 4 },
};

// The coin and the price in a button are centred together: estimated glyph
// widths (share of the font size, bold with outline) and the coin's gap.
export const ROW_COST = { digit: 0.64, letter: 0.7, dot: 0.32, cjk: 1.02, gap: 4 };

// Buttons that cannot be pressed yet (shop items locked or owned).
export const DISABLED_TINT = '#A9A39C';

// The upgrade list's three pages, switched on its rail.
export const TABS = [t('手艺', 'Craft'), t('设备', 'Ovens'), t('员工', 'Staff')] as const;

// Locked rows show the next item's own icon multiplied to a dark silhouette.
export const LOCKED_TINT = '#3A2A22';

// Colours for highlighted parts of the efficiency text.
export const EFFECT_COLORS = { next: STALL_COLOR.good, breakthrough: '#E0561B', extra: STALL_COLOR.note };
