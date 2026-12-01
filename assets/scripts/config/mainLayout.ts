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
// top (the coin stands highest, at 79), and `Q.menuGap` under the
// menu above the safe bottom.
const Q = { statusBand: 81, bottomBand: 21, hudGap: 14, menuGap: 9 };
const QT = (x: number, y: number, w: number, h: number): LayoutRect => HT(x, y - Q.statusBand + Q.hudGap, w, h);
const QB = (x: number, y: number, w: number, h: number): LayoutRect => HB(x, y + Q.bottomBand - Q.menuGap, w, h);
// A top-anchored rect given in the mock-up's coordinates (for parts placed
// as the game runs: the round buttons and their rail).
export const stallTop = QT;

// The street scene (config/scene) is still measured on M1; the mock-up shows
// it about this much higher: the cart's wheels and the queue's feet just
// clear of the pizza's far edge.
export const SCENE_LIFT = 19;

// Sprites drawn for the stall page, in the main bundle (V3 polish:
// docs/work-log/stall-polish/layout.json, page stall16; its coordinates are
// the mock-up's own, mapped with QT / QB like Q1B's).
const A = (name: string) => `ui/stall/${name}`;
export const STALL_ART = {
    plate: A('plate'), boost: A('boost'), news: A('news'), task: A('task'), taskHead: A('task_head'), taskArrow: A('task_arrow'),
    round: A('round'), timer: A('timer'), plus: A('plus'), iconTile: A('icon_tile'),
    blazeBase: A('blaze_base'), blazeTrack: A('blaze_track'), blazeRing: A('blaze_ring'),
    nameplate: A('nameplate'), menuButton: A('menu_button'), menuButtonOn: A('menu_button_on'), dot: A('dot'), track: A('track'), fill: A('fill'),
    frame: A('frame'), tabOn: A('tab_on'), railRule: A('rail_rule'), batch: A('batch'), rowRule: A('row_rule'), handleTab: A('handle_tab'), handleSlot: A('handle_slot'), handleArrow: A('handle_arrow'),
    priceOn: A('price_on'), priceOff: A('price_off'), levelTrack: A('level_track'), levelFill: A('level_fill'),
    coin: A('icon_coin'), crown: A('icon_crown'), gem: A('icon_gem'), gear: A('icon_gear'), bolt: A('icon_bolt'),
    megaphone: A('icon_megaphone'), target: A('icon_target'), daily: A('icon_daily'), pass: A('icon_pass'), festival: A('icon_festival'),
    lock: A('icon_lock'),
};
// The page's colours (V3: dark brown text, cream, terracotta, working
// green, warm grey notes, the green behind pages).
export const STALL_COLOR = { ink: '#29180F', cream: '#FFF1D6', accent: '#BB391F', good: '#06821D', note: '#615A52', back: '#104B38' };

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
    // The HUD: no panel across the top; each item on its own soft plate
    // over the street's sky, in one row — coins with production under them
    // and the business boost badge at their right; the crown, the title and
    // its progress (opens the collection); the gems with a plus (open the
    // shop); the settings. The coin and the gem stand out of their plates.
    // The coin and gem plates are 22 wider and 6 taller (downward) than V3's (producer
    // 2026-11-30: "金钱的数字框有点小，里边数字贴边了"); the title badge
    // gives up the width.
    coinPill: QT(22, 93, 244, 60),
    iconCoinHud: QT(5, 79, 77, 77),
    coinText: QT(86, 96, 110, 33),
    rateText: QT(92, 127, 104, 21),
    boostPill: QT(199, 105.5, 59, 35),
    boostIcon: QT(205, 110.5, 16, 22.5),
    boostText: QT(221, 108.5, 34, 28),
    badgeRank: QT(268, 82, 189, 70),
    rankIcon: QT(278.75, 89.7, 50.5, 49.6),
    rankText: QT(333, 89, 114, 32),
    rankTrack: QT(332, 121, 110, 17),
    rankFill: QT(334, 123, 106, 13),
    gemPill: QT(469, 93, 161, 60),
    // The gem about the coin's size, inside its plate's height.
    gemIcon: QT(474, 94, 50, 58),
    gemText: QT(528, 103, 56, 40),
    gemPlus: QT(586, 106, 34, 34),
    settingsFace: QT(633, 85, 77, 67),
    settingsIcon: QT(646.7, 92.7, 49.5, 49.6),
    // A progress fill is never drawn narrower than its rounded ends.
    fillMin: 16,
    // The task block at the street's top right under the news bar: an
    // orange heading with the target and "Next", the task's name and level,
    // its progress, an arrow in the corner. It only shows the task; a tap
    // leads to its row in the list (producer 2026-11-29: "右上角的任务框里的
    // 购买去掉，只显示任务，点击框体也可以切换到对应的页面位置").
    goalCard: QT(537, 232, 174, 151),
    goalHead: QT(539, 233, 170, 42),
    goalIcon: QT(556.9, 227.9, 45.2, 47.3),
    goalTitle: QT(601, 237, 80, 35),
    goalText: QT(545, 276, 162, 30),
    goalLevel: QT(555, 305, 139, 24),
    goalTrack: QT(555, 331, 139, 24),
    goalFill: QT(557, 333.5, 135, 19),
    goalLabel: QT(557, 331, 135, 24),
    // On a menu button: its top right corner.
    legacyDot: QB(0, 1149, 25, 25),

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
    blazeGlow: QB(24.5, 600.5, 134, 134),
    blazeButton: QB(33, 609, 117, 117),
    blazeRing: QB(35, 611, 113, 113),
    blazeFlame: QB(60, 627, 65, 71),
    blazePlate: QB(18, 704, 148, 43),
    blazeLabel: QB(29, 708, 126, 33),

    // The upgrade frame is one piece: its green top rail holds the three
    // tabs (the chosen one grows out of the cream content face), the chevron
    // and the buying step above the price column; the rows scroll inside.
    // `list` is the whole frame as the mock-up draws it; `listFrame.inset`
    // is where the rows' viewport sits inside it.
    list: QB(5, 759, 711, 364),
    // Fully open, the frame reaches this far below the news bar (Q2_full).
    listExpandedGap: 12,
    // The rail is 10 taller than V3's (producer 2026-11-30: the tab row felt
    // cramped); the rows start right under it (the cream strip below the
    // rail was too wide), so resting with three rows the frame is 6 taller
    // than `list` and the street and everything on it sits 6 higher (core/
    // layout mainLifts), the pizza's board staying clear of the frame.
    listFrame: { inset: { t: 69, b: 22, l: 13, r: 15 } },
    // The rail's tap strip.
    listHeader: { h: 69 },
    // Rows are 93 high (V3), edge to edge, a rule between them; the same
    // height resting and opened.
    rowHeight: 93,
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
    // spaced along the bottom (no bar behind them). The icons stand out of
    // their buttons' tops; the open page's button is lit, a little larger
    // and its icon rides `lift` higher.
    tabbar: QB(0, 1138, 720, 121),
    menuLift: 6,
    // Each button's name under it (producer 2026-12-01: "在底部按钮下边放菜单
    // 名"): the plates and icons shrink a little to make room above the
    // screen's bottom.
    tabs: [0, 1, 2, 3, 4].map(i => {
        const cx = 84.5 + i * 138.6;
        return {
            button: QB(cx - 61, 1153, 122, 80),
            buttonOn: QB(cx - 65, 1145, 130, 90),
            icon: QB(cx - 46, 1135, 92, 85),
            label: QB(cx - 69, 1234, 138, 30),
        };
    }),
};

// Positions inside one upgrade row, relative to its top-left corner (rows
// are 683 wide, V3): the picture on its tile | the name, the effect now ->
// next and a grey note | the level with a thin bar | the price button (a
// coin and the price only; "突破" on its corner when the next level breaks
// through).
export const ROW_LAYOUT = {
    // The picture stands on a soft tile, a little out of its top.
    iconTile: { x: 19, y: 9, w: 98, h: 79 },
    icon: { x: 23, y: 6, w: 90, h: 82 },
    name: { x: 137, y: 4, w: 182, h: 34 },
    effect: { x: 137, y: 36, w: 182, h: 23 },
    note: { x: 137, y: 58, w: 182, h: 25 },
    // Thin rules either side of the level column.
    columnRules: [{ x: 321, y: 14, w: 2, h: 65 }, { x: 477, y: 14, w: 2, h: 65 }],
    level: { x: 337, y: 5, w: 140, h: 32 },
    levelTrack: { x: 337, y: 38, w: 126, h: 14 },
    levelFill: { x: 338, y: 40, w: 124, h: 10 },
    rule: { x: 10, y: -1, w: 664, h: 2 },
    // The price column, centred under the buying step (x 600 on the page).
    button: { x: 491, y: 18, w: 182, h: 57 },
    // A maxed-out button shows its word alone, centred.
    buttonTitleMaxed: { x: 8, y: 0, w: 166, h: 57 },
    buttonCoin: { x: 22, y: 9.5, w: 38, h: 38 },
    buttonCost: { x: 66, y: 4, w: 104, h: 49 },
    buttonLock: { x: 24, y: 12.5, w: 28, h: 32 },
    buttonLocked: { x: 58, y: 0, w: 116, h: 57 },
    badge: { x: 619, y: 2, w: 56, h: 30 },
    lockedIcon: { x: 23, y: 6, w: 90, h: 82 },
    lockedHint: { x: 137, y: 38, w: 340, h: 46 },
} satisfies Record<string, LocalRect | LocalRect[]>;

// Under the HUD: the news bar. It always shows a line: a toast or the
// tutorial step while they last, else the news. The street starts under it.
// The new-player guide (producer 2026-11-30: "进来没有游戏指引"): a cartoon
// hand moves onto what to tap, presses it with a ring of light, lifts and
// does it again. Sizes in design px, measured from the keyed parts
// (tools/art/key_parts.py); `tip` is the fingertip inside each picture.
export const GUIDE_HAND = {
    // One picture, back of the hand up and the finger straight (producer
    // 2026-11-30); the press is a small squash toward the fingertip.
    up: 'ui/guide/hand_up',
    ring: 'ui/guide/tap_ring',
    upRect: { w: 112, h: 128, tip: { x: 5.3, y: 4.7 } },
    pressScale: 0.9,
    ringSize: { w: 88, h: 90 },
    // Where it waits before each press: down and to the right of the point
    // (to the left when the point is near the right edge, the hand mirrored).
    away: { x: 26, y: 30 },
    mirrorFromX: 560,
    // A point this close to the screen's bottom (the bottom menu): the hand
    // turns upside down and presses from above, so it is not cut off.
    flipBottom: 220,
    moveSec: 0.35, holdSec: 0.2, pauseSec: 0.45,
    ringSec: 0.5, ringFrom: 0.45, ringTo: 1.2,
};

export const NEWS_LAYOUT = {
    // A see-through bar (its alpha is in the picture).
    bar: QT(31, 165, 677, 51),
    icon: QT(16.5, 156.7, 88, 58.6),
    text: QT(113, 168, 580, 43),
    style: { size: 28, color: STALL_COLOR.ink, bold: true, display: true },
    // The menu's pages start this far under the bar and end this far above
    // the menu (their frames' clasps reach past their boxes).
    pageGap: 2,
    pageGapBottom: 14,
};

// Round buttons at the street's top left, top first, each standing on its
// own (no rail behind them): daily, the pass once it is open, the food
// festival while one is on (its time left on a small plate pressed on its
// lower edge). Top-anchored, under the news bar. Parts are relative to a
// button.
export const ROUND_LAYOUT = {
    // The gap leaves room for the name plates under the buttons.
    x: 16, y: 241, size: 96, gap: 24,
    icon: { x: 10, y: 12, w: 76, h: 64 },
    dot: { x: 65, y: -2, w: 25, h: 25 },
    // The festival's time left sits over its button's lower edge (producer
    // 2026-11-29: "美食节的倒计时要压在美食节的图标下沿").
    timer: { x: 1, y: 78, w: 96, h: 35 },
    time: { x: 5, y: 79, w: 86, h: 32 },
    timeStyle: { size: 20, color: STALL_COLOR.ink, bold: true, display: true },
    // The daily and pass buttons say what they are on the same plate
    // (producer 2026-11-30: the daily icon alone was not clear).
    nameStyle: { size: 20, color: STALL_COLOR.ink, bold: true, display: true },
};

// The bottom menu, left to right. The stall (the main screen) is always in
// the middle (producer 2026-11-30: "最核心的页面都在正中间"), from the first
// launch on; each system's button appears in its own place when it unlocks
// (core/layout menuShown), so nothing moves as more open.
export const MENU = [
    { id: 'lab', label: t('研发', 'Lab'), icon: A('icon_flask') },
    { id: 'pantry', label: t('配料', 'Pantry'), icon: A('icon_pantry') },
    { id: 'stall', label: t('经营', 'Stall'), icon: A('icon_stall') },
    { id: 'world', label: t('全球', 'World'), icon: A('icon_globe') },
    { id: 'legacy', label: t('传承', 'Legacy'), icon: A('icon_scroll') },
] as const;
export type MenuId = (typeof MENU)[number]['id'];
// Cream buttons, the open page's lit green (stall-soft); a locked system's
// button and icon are dimmed.
export const MENU_STYLE = {
    off: A('menu_button'), on: A('menu_button_on'), lockedTint: '#A39C93',
    // The names under the buttons: white on the street, the open page's in
    // the lit button's cream.
    label: { size: 24, color: '#FFFFFF', bold: true, display: true, outline: '#5A2E12', outlineWidth: 2 },
    labelOn: { size: 24, color: '#FFF6DC', bold: true, display: true, outline: '#0B3324', outlineWidth: 2 },
};

// The upgrade frame's rail, relative to its top-left corner: the three tabs
// (equal widths; the chosen one on the cream tab that joins the content
// face, a little wider than its tap area for its flared feet), a rule, the
// chevron's tap area (its texture points up), a rule, and the buying step
// centred on the price column.
export const SEG_LAYOUT = {
    // Tap areas; the button drawn inside each, level with the buying step.
    // Grown with the taller rail and standing on its lower edge (producer
    // 2026-11-30: "按钮没有同比放大…贴底", then "下边还有空隙"): the
    // buttons reach down to the cream face, the chosen one joining it.
    first: { x: 21, y: 7, w: 136, h: 58 },
    gap: 8,
    button: { x: 0, y: 11, w: 136, h: 47 },
    onSprite: A('batch'),
    offSprite: A('handle_slot'),
    // A small tab rising out of the frame's top edge with the white arrow
    // on it (list-handle B), left of the buying step so the two are not
    // mistaken for each other (producer 2026-11-29: "建议把那个凸起往左放，
    // 和X1避开重叠，不然容易点错"); the arrow's texture points up and turns
    // over when fully open.
    chevron: { x: 453, y: -9, w: 90, h: 30, arrow: { x: 480, y: -2.5, w: 36, h: 19 } },
    on: { size: 32, color: STALL_COLOR.accent, bold: true, display: true },
    off: { size: 30, color: '#FFFFFF', bold: true, display: true, shadow: '#235246', shadowOffset: { x: 0, y: -2 } },
};

// Text styles (V3 measurements: dark brown on cream, white on green and
// orange). `display` ones are set in the display font (config/slices
// DISPLAY_FONT) where the language uses it.
export const TEXT_STYLE = {
    coin: { size: 32, color: STALL_COLOR.ink, bold: true, display: true },
    rate: { size: 20, color: '#50453B', bold: true, display: true },
    // The production line while a frenzy runs.
    rateFrenzy: '#D9480F',
    boost: { size: 20, color: '#FFFFFF', bold: true, display: true, outline: '#7A1F0A', outlineWidth: 1 },
    rank: { size: 23, color: STALL_COLOR.ink, bold: true, display: true },
    tileValue: { size: 32, color: STALL_COLOR.ink, bold: true, display: true },
    blazeName: { size: 25, color: STALL_COLOR.ink, bold: true, display: true },
    buyMode: { size: 30, color: STALL_COLOR.ink, bold: true, display: true },
    goalTitle: { size: 28, color: '#FFFFFF', bold: true, display: true, outline: '#B4471B', outlineWidth: 1 },
    goal: { size: 25, color: STALL_COLOR.ink, bold: true, display: true },
    goalLevel: { size: 21, color: STALL_COLOR.ink, bold: true, display: true },
    progress: { size: 19, color: '#FFFFFF', bold: true, display: true, outline: '#0B3324', outlineWidth: 1.5 },
    rowName: { size: 29, color: STALL_COLOR.ink, bold: true, display: true },
    rowLevel: { size: 26, color: STALL_COLOR.ink, bold: true, display: true },
    effect: { size: 20, color: STALL_COLOR.ink, bold: true },
    note: { size: 20, color: STALL_COLOR.note, bold: true },
    buttonTitle: { size: 30, color: '#FFF6DC', bold: true, display: true, outline: '#0B3324', outlineWidth: 1.5 },
    buttonCost: { size: 33, color: '#FFFFFF', bold: true, display: true, outline: '#0B3324', outlineWidth: 1.5 },
    badge: { size: 17, color: '#FAF7F8', bold: true, outline: '#973D0F', outlineWidth: 1.5 },
    rowLocked: { size: 20, color: STALL_COLOR.note, bold: true },
    // Smaller than M1's lone "+10" so a run of taps stays readable (audit 3 D1).
    float: { size: 44, color: '#FEE427', bold: true, display: true, outline: '#673000', outlineWidth: 4 },
    floatDouble: { size: 50, color: '#FFFFFF', bold: true, display: true, outline: '#C2410C', outlineWidth: 4 },
    // A lucky tap: red-orange on white, with its multiplier on a line above.
    floatCrit: { size: 84, color: '#FF3D12', bold: true, display: true, outline: '#FFFFFF', outlineWidth: 6 },
    floatTag: { size: 28, color: '#FFFFFF', bold: true, display: true, outline: '#673000', outlineWidth: 3 },
    floatCritTag: { size: 40, color: '#FFE23A', bold: true, display: true, outline: '#8A1500', outlineWidth: 4 },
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
