import { LocalRect } from './mainLayout';
import { t } from './locale';

// Heritage (传承) panel, start-over dialog and golden shaobing, measured on
// the approved H3 / R2 / J2 (docs/work-log/heritage-slices/layout.json).
// Rects are design pixels in the 720-wide mock-up, absolute like the source;
// the view moves each sheet as a whole (see SHEET) and offsets these.
// Sprite rects include the textures' transparent margins; text rects are the
// ink boxes padded to the font size so Labels can shrink-fit.

export const HERITAGE_SHEET = {
    // Bounding box of everything on the panel (scroll top to panel bottom).
    panel: { x: 7.9, y: 279.8, w: 703.5, h: 850.5 },
    // H3's gap from the news bar to the scroll, and from the panel to the tab bar.
    gapTop: 2.3,
    gapBottom: 5.5,
    // On screens taller than the mock-up the panel and the tree grow by up
    // to this much and the perk rows spread out, instead of leaving a gap.
    maxStretch: 240,
    // Plate top to dialog bottom. Kept where R2 has it relative to the
    // screen centre, moved only as far as needed to stay inside the safe area.
    dialog: { x: 14.9, y: 330.1, w: 690.1, h: 696.4 },
};

export const HERITAGE_LAYOUT = {
    panel: { x: 7.9, y: 311.3, w: 703.5, h: 819 },
    ribbon: { x: 76.2, y: 286.9, w: 554.9, h: 73.9 },
    ribbonScroll: { x: 103.8, y: 279.8, w: 73.1, h: 83.3 },
    title: { x: 239.5, y: 282.3, w: 241.7, h: 72.8 },
    close: { x: 632.8, y: 286.9, w: 63.7, h: 61.3 },
    pillPoints: { x: 66.8, y: 365.5, w: 204.4, h: 40.1 },
    pointsScroll: { x: 64.5, y: 360, w: 41.7, h: 49.5 },
    points: { x: 110.6, y: 367.6, w: 136.4, h: 33.6 },
    pillBonus: { x: 305, y: 365.5, w: 354.5, h: 40.1 },
    bonus: { x: 323.6, y: 369.7, w: 321.9, h: 29.4 },

    // v1.3 (producer feedback): keep/reset lists moved behind the "?"
    // button, the card shows what the next run gains instead, and the tree
    // gets more room and scrolls.
    cardRestart: { x: 42.5, y: 410.3, w: 634.3, h: 196 },
    help: { x: 612, y: 431, w: 54, h: 46 },
    after: { x: 70, y: 494, w: 580, h: 34 },
    restartTitle: { x: 72.9, y: 423.9, w: 167.1, h: 54.6 },
    restartDivider: { x: 257.8, y: 425.2, w: 3.9, h: 60.5 },
    gain: { x: 281.2, y: 412.7, w: 273.2, h: 32.2 },
    progressTrack: { x: 286.9, y: 440.2, w: 312, h: 28.3 },
    progressFill: { x: 291.6, y: 444.9, w: 302.6, h: 19.6 },
    nextPoint: { x: 318.1, y: 465.9, w: 273.2, h: 28 },
    buttonPrimary: { x: 184.7, y: 536, w: 349.8, h: 59.7 },
    restartAction: { x: 233.2, y: 539.3, w: 254.3, h: 47.6 },

    tree: { x: 28.3, y: 616, w: 664.2, h: 504 },
    treeDividers: [{ x: 259.4, y: 619, w: 3.2, h: 492 }, { x: 460.6, y: 619, w: 3.2, h: 492 }],
    // H1's green chips, centred on H3's columns: craft, industry, venture.
    columns: [
        { chip: { x: 77, y: 622.9, w: 165.8, h: 32.2 }, icon: { x: 95.1, y: 611.9, w: 64.5, h: 51.1 }, title: { x: 156.2, y: 620.1, w: 74.3, h: 37.8 } },
        { chip: { x: 279, y: 622.9, w: 165.1, h: 32.2 }, icon: { x: 296.3, y: 611.9, w: 64.5, h: 51.1 }, title: { x: 359.8, y: 620.5, w: 73.5, h: 37.8 } },
        { chip: { x: 479.5, y: 622.9, w: 166.6, h: 32.2 }, icon: { x: 497.6, y: 611.9, w: 64.5, h: 51.1 }, title: { x: 561, y: 620.5, w: 74.3, h: 37.8 } },
    ],
    // Scrolling viewport for the perk rows, below the column chips.
    treeView: { x: 28.3, y: 662, w: 664.2, h: 450 },
} satisfies Record<string, LocalRect | LocalRect[] | { chip: LocalRect; icon: LocalRect; title: LocalRect }[]>;

// Perk rows inside the tree viewport: node tops, label under each node.
export const PERK_GRID = { firstTop: 16, pitch: 134, labelGap: 4, labelH: 30 };

export interface PerkSlot {
    link: LocalRect;
    node: LocalRect;
    icon: LocalRect;
    badge: LocalRect;
    label: LocalRect;
}

// One slot per perk, keyed by perk id (config/perks), in H3's grid.
export const PERK_SLOTS: Record<string, PerkSlot> = {
    craft_hands: { link: { x: 156.4, y: 665.8, w: 7.9, h: 19.6 }, node: { x: 112.6, y: 683.8, w: 94.7, h: 74 }, icon: { x: 123.2, y: 683.2, w: 72, h: 72 }, badge: { x: 179.9, y: 677.1, w: 34.7, h: 34 }, label: { x: 75, y: 756.4, w: 170, h: 27 } },
    craft_luck: { link: { x: 156.4, y: 779, w: 7.9, h: 17.3 }, node: { x: 112.2, y: 793.4, w: 94.7, h: 74 }, icon: { x: 124, y: 794.4, w: 72, h: 72 }, badge: { x: 179.9, y: 787.9, w: 34.7, h: 34 }, label: { x: 74.2, y: 862.9, w: 170, h: 27 } },
    craft_long: { link: { x: 156.4, y: 885.1, w: 7.9, h: 18.1 }, node: { x: 112.6, y: 897.2, w: 94.7, h: 74 }, icon: { x: 124.7, y: 899, w: 72, h: 72 }, badge: { x: 179.2, y: 895.2, w: 34.7, h: 34 }, label: { x: 75, y: 964.7, w: 170, h: 27 } },
    craft_zone: { link: { x: 156.4, y: 985.7, w: 7.9, h: 18.9 }, node: { x: 112.6, y: 1000.6, w: 94.7, h: 74 }, icon: { x: 125.1, y: 1002, w: 72, h: 72 }, badge: { x: 179.2, y: 997.4, w: 34.7, h: 34 }, label: { x: 75.3, y: 1069.3, w: 170, h: 27 } },
    ind_stove: { link: { x: 357.6, y: 665.8, w: 7.9, h: 19.6 }, node: { x: 313.8, y: 683.8, w: 94.7, h: 74 }, icon: { x: 325.6, y: 684, w: 72, h: 72 }, badge: { x: 382.7, y: 677.1, w: 34.7, h: 34 }, label: { x: 275.8, y: 756.4, w: 170, h: 27 } },
    ind_night: { link: { x: 357.6, y: 779, w: 7.9, h: 17.3 }, node: { x: 313.8, y: 793.4, w: 94.7, h: 74 }, icon: { x: 326.8, y: 794.4, w: 72, h: 72 }, badge: { x: 383.1, y: 787.9, w: 34.7, h: 34 }, label: { x: 275.8, y: 863.3, w: 170, h: 27 } },
    ind_late: { link: { x: 357.6, y: 885.1, w: 7.9, h: 18.1 }, node: { x: 314.2, y: 897.2, w: 94.7, h: 74 }, icon: { x: 326, y: 898.6, w: 72, h: 72 }, badge: { x: 380.8, y: 895.2, w: 34.7, h: 34 }, label: { x: 276.2, y: 964.7, w: 170, h: 27 } },
    ind_allday: { link: { x: 357.6, y: 985.7, w: 7.9, h: 18.9 }, node: { x: 314.2, y: 1000.6, w: 94.7, h: 74 }, icon: { x: 326, y: 1001.5, w: 72, h: 72 }, badge: { x: 380.8, y: 997.4, w: 34.7, h: 34 }, label: { x: 277, y: 1069.3, w: 170, h: 27 } },
    ven_open: { link: { x: 558.9, y: 665.8, w: 7.9, h: 19.6 }, node: { x: 514.3, y: 683.8, w: 94.7, h: 74 }, icon: { x: 526, y: 684.8, w: 72, h: 72 }, badge: { x: 582.8, y: 677.1, w: 34.7, h: 34 }, label: { x: 479, y: 756.4, w: 170, h: 27 } },
    ven_regulars: { link: { x: 558.9, y: 779, w: 7.9, h: 17.3 }, node: { x: 514.3, y: 793.4, w: 94.7, h: 74 }, icon: { x: 526, y: 799.9, w: 72, h: 72 }, badge: { x: 583.2, y: 787.9, w: 34.7, h: 34 }, label: { x: 479.8, y: 863.3, w: 170, h: 27 } },
    ven_manual: { link: { x: 558.9, y: 885.1, w: 7.9, h: 18.1 }, node: { x: 514.3, y: 897.2, w: 94.7, h: 74 }, icon: { x: 525.2, y: 899, w: 72, h: 72 }, badge: { x: 582.4, y: 895.2, w: 34.7, h: 34 }, label: { x: 478.6, y: 964.7, w: 170, h: 27 } },
    ven_reopen: { link: { x: 558.9, y: 985.7, w: 7.9, h: 18.9 }, node: { x: 514.7, y: 1000.6, w: 94.7, h: 74 }, icon: { x: 526.8, y: 1002.3, w: 72, h: 72 }, badge: { x: 584.7, y: 997.4, w: 34.7, h: 34 }, label: { x: 480.2, y: 1069.3, w: 170, h: 27 } },
};

// Start-over dialog (R2). Route cards are listed in config/routes order.
export const DIALOG_LAYOUT = {
    panel: { x: 14.9, y: 369.4, w: 690.1, h: 657.1 },
    plate: { x: 160.3, y: 330.1, w: 398.5, h: 106.1 },
    title: { x: 229.3, y: 336.3, w: 263.7, h: 86.8 },
    instructions: { x: 45, y: 445.8, w: 630, h: 46.2 },
    // Shown instead of the route cards on the first start-over.
    body: { x: 60, y: 540, w: 600, h: 260 },
    cards: [
        { card: { x: 40.1, y: 510.9, w: 211.4, h: 347.4 }, icon: { x: 58.2, y: 541.5, w: 180, h: 156 }, pill: { x: 53.5, y: 715.3, w: 184.7, h: 54.2 }, name: { x: 59.5, y: 717.7, w: 172.6, h: 46.2 }, effect: { x: 43.8, y: 786.4, w: 205.4, h: 25.2 } },
        { card: { x: 254.3, y: 510.9, w: 211.4, h: 347.4 }, icon: { x: 263.2, y: 532.5, w: 196, h: 170 }, pill: { x: 269.6, y: 715.3, w: 182.4, h: 54.2 }, name: { x: 273.3, y: 717.7, w: 175.7, h: 46.2 }, effect: { x: 258, y: 786.4, w: 205.4, h: 25.2 } },
        { card: { x: 469.3, y: 510.9, w: 211.4, h: 347.4 }, icon: { x: 485, y: 541.4, w: 180, h: 156 }, pill: { x: 482.6, y: 715.3, w: 184.7, h: 54.2 }, name: { x: 488.2, y: 717.7, w: 173.6, h: 46.2 }, effect: { x: 473.3, y: 786.4, w: 205.4, h: 25.2 } },
    ],
    // Selected-card corner tick, relative to the card's top-left.
    cornerCheck: { x: 135.2, y: -5.5, w: 76.2, h: 52.7 },
    cancelButton: { x: 61.3, y: 885.1, w: 271.2, h: 93.5 },
    cancel: { x: 124.8, y: 896.3, w: 146.6, h: 61.6 },
    confirmButton: { x: 365.5, y: 885.1, w: 295.6, h: 93.5 },
    confirm: { x: 421.1, y: 896.6, w: 192.2, h: 60.2 },
};

// Every text dialog shares the kit frame (art/kit.json dialog_frame, the
// approved dialog-family A: cream card, mint title rail; producer
// 2026-11-30 chose it over the old green-gold R2 frame). The body keeps R2's
// top (445.8) so content placed in absolute coordinates stays put; it is
// 528 wide now (the frame is 600). The body area takes the height its
// content needs; the buttons and the frame's bottom follow.
export const DIALOG_FRAME = {
    // 优化稿 24-26/30/39/42 (2026-12-02): the frame 8 wider, buttons bigger.
    left: 56,
    top: 335.8,
    width: 608,
    body: { x: 96, y: 445.8, w: 528 },
    bodyToButtons: 24,
    buttonHeight: 84,
    bottomMargin: 34,
    // One button centred; two side by side (secondary, primary).
    // 优化稿 42 draws the single button 352 wide, 51–57 about 300–337 (UI
    // rounds 4–5): one width for all, between the two.
    singleButton: { x: 192, w: 336 },
    pair: [{ x: 88, w: 260 }, { x: 372, w: 260 }],
    centreOffset: 3.5,
    // Body heights of the text-only dialogs, sized for their copy at 528 wide.
    // Text bodies about 15% taller with the 33 body size (2026-12-02).
    bodyHeights: { offline: 230, influencer: 265, poach: 370, tycoon: 550, settings: 440, perk: 380, help: 550, intro: 320, blaze: 275, age: 320, legal: 570, confirm: 124, reset: 300, found: 190 },
};

// The kit frame's parts and words (art/kit.json). The title sits in the
// mint rail (texture rows 19-124 of 705, the frame's top 83 design px).
export const KIT_DIALOG = {
    frame: 'ui/kit/dialog_frame',
    primary: 'ui/stall/price_on',
    secondary: 'ui/stall/batch',
    danger: 'ui/kit/btn_danger',
    title: { x: 40, y: 14, w: 528, h: 64 },
    // 优化稿: rail titles about a quarter bigger than before (40).
    titleStyle: { size: 48, color: '#FFFFFF', bold: true, display: true, shadow: '#08735F', shadowOffset: { x: 0, y: -3 } },
    text: {
        primary: { size: 38, color: '#FFFFFF', bold: true, display: true, outline: '#0B3324', outlineWidth: 1.5 },
        secondary: { size: 36, color: '#29180F', bold: true, display: true },
        danger: { size: 38, color: '#FFFFFF', bold: true, display: true, outline: '#8A2A0A', outlineWidth: 1.5 },
    },
};

// Settings dialog: one toggle button per row in the body area.
// Legacy page (approved H4): the cost on a perk badge, an owned perk's
// word, and the gold links between perks.
export const LEGACY_STYLE = { cost: '#4A2108', owned: '#2E7D32', link: '#E2A83A' };

export const SETTINGS_LAYOUT = {
    // 优化稿 24 (UI round 8): rows about 374 wide.
    row: { x: 173, y: 455, w: 374, h: 93.5 },
    rowStep: 108,
};

// The age question (release-ui-art S2) and the privacy and help list (S1A
// page two, 授权 Claude 选定 2026-11-29): rows in the body area.
export const AGE_LAYOUT = {
    intro: { x: 110, y: 432, w: 500, h: 76 },
    row: { x: 115, y: 516, w: 490, h: 70 },
    rowStep: 78,
    // A picked answer has the green-edged row; OK stays grey until one is.
    rowSprite: 'popups/age_row',
    rowPicked: 'popups/age_row_picked',
    confirmOff: 'popups/age_confirm_off',
    confirmOn: 'popups/age_confirm_on',
    // Without the popups' art: plain buttons, a picked one tinted.
    pickedTint: '#9BE07A',
    introStyle: { size: 24, color: '#512003', bold: true, textFont: true },
};
// The delete-save row's words.
// 优化稿 25: the delete-save row in a clear red.
export const LEGAL_STYLE = { danger: '#D7261B' };
export const LEGAL_LAYOUT = {
    // Kit row cards (art/kit.json row_card) across the 528-wide body.
    row: { x: 96, y: 446, w: 528, h: 70 },
    rowStep: 78,
    rowSprite: 'ui/stall/plate',
    // Inside a row: the icon, the rule, the name, the arrow.
    icon: { x: 16, y: 8, w: 54, h: 54 },
    rule: { x: 84, y: 12, w: 3, h: 46 },
    text: { x: 98, y: 6, w: 370, h: 58 },
    arrow: { x: 494, y: 21, w: 19, h: 29 },
    textStyle: { size: 32, color: '#35150C', bold: true, textFont: true },
    version: { x: 160, y: 0, w: 400, h: 40 },
    versionStyle: { size: 32, color: '#35150C', bold: true, textFont: true },
    // Room under the rows for the version line.
    bottom: 56,
};

// The Legacy page (N3): the frame ends this far under the perk tree, whose
// viewport fills the page area's height but keeps at least `minTree`.
export const LEGACY_PAGE_FIT = { underTree: 30, minTree: 240 };

// Behind a page (Lab, Pantry, World, Legacy from the bottom menu): the cream
// of the panel under the upgrade list, filling the page area.
export const PAGE_BACK = { sprite: 'ui/card_row', tint: '#FFEDC6' };

// The confirm button reuses H3's button_primary scaled up as a whole, so its
// rounded caps grow with it (R2 is 93.5 tall, H3's button 59.7).
export const DIALOG_CONFIRM_SCALE = 93.5 / 59.7;

export const HERITAGE_TEXT_STYLE = {
    title: { size: 52, color: '#FDF280', bold: true, outline: '#A53506', outlineWidth: 2.2 },
    points: { size: 24, color: '#521E05', bold: true },
    bonus: { size: 21, color: '#4D1B0A', bold: true },
    restartTitle: { size: 39, color: '#512004', bold: true },
    gain: { size: 23, color: '#491C0A', bold: true },
    nextPoint: { size: 20, color: '#441D0F', bold: true },
    after: { size: 24, color: '#4A1D0C', bold: true },
    help: { size: 32, color: '#FFFFFF', bold: true, outline: '#0C750B', outlineWidth: 2 },
    action: { size: 34, color: '#FEF4D1', bold: true, outline: '#A4340B', outlineWidth: 1.8 },
    column: { size: 27, color: '#511F05', bold: true },
    perk: { size: 20, color: '#28160C', bold: true },
    dialogTitle: { size: 62, color: '#FDF5EA', bold: true, outline: '#993008', outlineWidth: 2.7 },
    instructions: { size: 33, color: '#522004', bold: true },
    // 优化稿: dialog words in the text font, darker (UI round 8: about 30 px
    // Fira Sans Bold, #3A1608, in the mock-ups).
    body: { size: 31, color: '#3A1608', bold: true, textFont: true },
    // Rows of the basic settings (优化稿 24).
    row: { size: 40, color: '#35150C', bold: true, textFont: true },
    routeName: { size: 33, color: '#531F04', bold: true },
    routeEffect: { size: 18, color: '#521F04', bold: true },
    cancel: { size: 44, color: '#512003', bold: true },
    confirm: { size: 43, color: '#FDF5EE', bold: true, outline: '#B62A0B', outlineWidth: 2 },
};

// Highlighted runs inside the panel's text (layout.json "runs").
export const HERITAGE_COLORS = { bonus: '#0A6D12', gain: '#078D03', need: '#FD5403', bodyReset: '#E22418', bodyKeep: '#0C750B' };

export const HERITAGE_SPRITES = {
    // A plain opaque white tinted black (UI restore 2026-12-02): panel_dialog
    // is mostly see-through, so the old dim barely darkened the screen.
    dim: 'ui/white',
    panel: 'ui/panel_heritage',
    ribbon: 'ui/ribbon_title',
    scroll: 'ui/icon_scroll',
    close: 'ui/button_close',
    pillPoints: 'ui/pill_points',
    pillBonus: 'ui/pill_bonus',
    cardRestart: 'ui/card_restart',
    divider: 'ui/divider',
    boxKeep: 'ui/box_keep',
    boxReset: 'ui/box_reset',
    buttonPrimary: 'ui/button_primary',
    buttonSecondary: 'ui/button_secondary',
    tree: 'ui/panel_tree',
    chip: 'ui/chip_column',
    columnIcons: ['ui/header_craft', 'ui/header_industry', 'ui/header_venture'],
    link: 'ui/tree_link',
    dialog: 'ui/panel_dialog',
    plate: 'ui/plate_title',
    card: 'ui/card_route',
    cardSelected: 'ui/card_route_selected',
    pillRouteName: 'ui/pill_route_name',
    cornerCheck: 'ui/badge_corner_check',
} as const;

// Node frame and corner badge per perk state; 'short' (unlocked, not enough
// points) shows the plain frame without a badge.
export const PERK_STATE_SPRITES = {
    owned: { node: 'ui/node_owned', badge: 'ui/badge_check' },
    buyable: { node: 'ui/node_buyable', badge: 'ui/badge_plus' },
    short: { node: 'ui/node_locked', badge: null },
    locked: { node: 'ui/node_locked', badge: 'ui/badge_lock' },
} as const;

// Dim behind the panel and the dialog (a black-tinted dialog sprite, sized
// past the screen edges so its rounded corners never show).
// A recipe's detail dialog: its tile on top (优化稿 43: bigger, 100→132
// tall), the words under it.
export const PERK_DETAIL = { iconTop: 6, iconH: 132, bodyTop: 150 };

// Checkered cloth over a frame's top-left corner (优化稿 20/26, Codex art
// 2026-12-02): its place from the frame's top-left, in design pixels.
export const CORNER_CLOTH = {
    red: { sprite: 'popups/deco_cloth_red', x: -14, y: -10, w: 108, h: 100 },
    green: { sprite: 'popups/deco_cloth_green', x: -14, y: -8, w: 100, h: 84 },
};

// Behind a popup (优化稿 21/33: the game still readable behind; 27: the age
// question near black, it cannot be skipped).
export const DIM = { opacity: 40, age: 215, overscan: 160 };

// Golden shaobing (J2): body size, and the halo spinning and breathing behind it.
export const GOLDEN_FX = {
    body: { w: 123, h: 87 },
    halo: 200,
    // Kept this far from the screen sides so the halo stays visible, and left
    // of the goal block under the news bar.
    sideMargin: 40,
    maxCentreX: 430,
    haloSpinSec: 6,
    haloPulseSec: 0.9,
    haloPulseMin: 0.9,
    haloPulseMax: 1.08,
    bobSec: 1.1,
    bobPx: 6,
    // J2's two sparkles (fx/spark), relative to the halo's top-left; they
    // twinkle in turn.
    sparks: [{ x: 140, y: 38, w: 34, h: 36 }, { x: 34, y: 120, w: 24, h: 26 }],
    sparkSec: 0.7,
    sparkGapSec: 0.5,
};

// The legacy page full screen (docs/design/nav-pages-full.md 2b, 2c): a tight
// hero card (what starting over gives now, the button, and the loop drawn as
// four steps), the three branch tabs, then the recipe tree taking the rest
// (more than half the page with the tabs). Design px in the page area.
export const LEGACY_FULL = {
    heroH: 246,
    hero: {
        kicker: { x: 28, y: 14, w: 440, h: 32 },
        icon: { x: 28, y: 50, w: 56, h: 60 },
        gain: { x: 94, y: 44, w: 370, h: 70 },
        bonus: { x: 28, y: 114, w: 440, h: 34 },
        track: { x: 28, y: 156, w: 250, h: 24 },
        next: { x: 288, y: 150, w: 186, h: 36 },
        help: { x: 614, y: 12, w: 54, h: 54 },
        start: { x: 480, y: 70, w: 188, h: 92 },
        // The loop: a dark plate with four steps and arrows between them.
        loop: { x: 16, y: 192, w: 656, h: 44 },
        step: { w: 146, arrow: 22 },
    },
    // Recipe points chip's dynasty medal, left of the chip in the header.
    dynasty: { x: 410, y: 8, w: 68, h: 78 },
    tabsH: 78,
    tab: { y: 12, w: 200, h: 54, gap: 10 },
    treeGap: 8,
    rowH: 124,
    rowGap: 14,
    row: {
        icon: { x: 18, y: 17, w: 104, h: 90 },
        name: { x: 136, y: 8, w: 350, h: 40 },
        effect: { x: 136, y: 48, w: 350, h: 34 },
        level: { x: 136, y: 84, w: 350, h: 30 },
        price: { x: 500, y: 28, w: 168, h: 68 },
        priceIcon: { x: 14, y: 12, w: 44, h: 44 },
        priceText: { x: 58, y: 4, w: 102, h: 60 },
        // From one row's icon down to the next.
        link: { x: 59, y: 118, w: 22, h: 26 },
    },
    loopStyle: { size: 20, color: '#FFF6E2', bold: true },
    gainStyle: { size: 50, color: '#391909', bold: true, display: true },
};

export const LEGACY_TEXT = {
    kicker: t('现在重新开张能得', 'Start over now and get'),
    gain: (n: string) => t(`+${n} 秘方点`, `+${n} recipe pts`),
    bonus: (now: number, after: number) => t(`全部产量 +${now}% → +${after}%`, `All production +${now}% → +${after}%`),
    loop: [t('重新开张', 'Start over'), t('得秘方点', 'Get points'), t('点秘方', 'Buy recipes'), t('下一轮更快', 'Next run faster')],
};
