import { t } from './locale';

// The skill tiles right of the pizza and the window they open (producer
// feedback 2026-11-29: the card strip pinned on top of the upgrade list took
// a row's worth of space and showed one family three times). One tile per
// family of upgrade cards with something on offer; a tile opens the family's
// window, where its cards are bought one by one. Design pixels, measured on
// the approved home stage and S3A (docs/work-log/home-stage-final-slices).

export const SKILL_BAR = {
    // One round button right of the pizza, level with 火力全开 on its left,
    // in mock-up coordinates (config/mainLayout skillSlot; stall page redo
    // B). Producer 2026-11-29: a single button that opens every upgrade
    // card on offer.
    slot: { x: 570, y: 612, w: 113, h: 113 },
    // Its name plate over its lower edge, like 火力全开's (relative to it).
    plate: { x: -10, y: 92, w: 136, h: 43 },
    plateText: { x: 5, y: 96, w: 107, h: 33 },
    tile: 'ui/stall/round',
    plateSprite: 'ui/stall/nameplate',
    // Inside: the picture of the family to buy from next, the coin and its
    // cheapest price under it, and the red dot when coins cover one.
    icon: { x: 33, y: 7, w: 48, h: 53 },
    coin: { x: 19, y: 61, w: 27, h: 27 },
    price: { x: 48, y: 60, w: 52, h: 29 },
    dot: { x: 81, y: 0, w: 25, h: 25 },
    priceStyle: { size: 24, color: '#29180F', bold: true, display: true },
    // The price when the coins do not cover it yet.
    priceDim: '#8A7460',
};

export const TECH_WINDOW = {
    w: 630.5,
    // The heading plate and the close button stand this far above the panel.
    panelTop: 40,
    plate: { x: 88, y: 10.9, w: 447.6, h: 78 },
    title: { x: 169.8, y: 24.7, w: 286.9, h: 48.2 },

    // One family: how many of it the player owns, under the plate.
    owned: { x: 185.9, y: 96.6, w: 251, h: 40.6 },
    // The scrolling list inside the panel, and the room under it.
    // yNoOwned: the full list (no owned plate), just under the kit rail (ends at 95.9).
    list: { x: 32.9, y: 148.6, yNoOwned: 104, w: 567 },
    bottom: 36,
    // At most this many rows show without scrolling.
    maxRows: 4.4,
    // A family's heading line, shown when the window lists several: the kit
    // section strip (公共组件, 2026-11-30) across the list, the words on its
    // face (above its thick lower edge).
    section: { h: 66, strip: { y: 4, h: 56 }, name: { x: 36, y: 10, w: 320, h: 36 }, owned: { x: 360, y: 10, w: 171, h: 36 } },
    row: { h: 127.8, pitch: 137 },
    tile: { x: 15.3, y: 11.5, w: 136.2, h: 107.1 },
    icon: { x: 28.3, y: 17.6, w: 110, h: 95 },
    rule: { x: 163, y: 16.9, w: 3.8, h: 91.8 },
    name: { x: 180.6, y: 9.2, w: 222, h: 35.2 },
    text: { x: 180.6, y: 43, w: 222, h: 78 },
    // The Buy button with the price under its title.
    buy: { x: 407, y: 13, w: 148.4, h: 102.5 },
    buyTitle: { x: 8, y: 5.4, w: 132.4, h: 42.8 },
    buyCoin: { x: 17.6, y: 51.3, w: 41.3, h: 38.3 },
    buyCost: { x: 62, y: 47.5, w: 78, h: 43.6 },
};

export const TECH_STYLE = {
    title: { size: 38, color: '#FFFFFF', bold: true, outline: '#184A10', outlineWidth: 3 },
    owned: { size: 26, color: '#4A2410', bold: true },
    name: { size: 28, color: '#35150A', bold: true },
    // Three short lines: what it does, what it adds now, how soon it pays back.
    text: { size: 20, color: '#7A3E1C', bold: true },
    buyTitle: { size: 34, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2 },
    buyCost: { size: 32, color: '#FFFFFF', bold: true, outline: '#22120A', outlineWidth: 2 },
};

export const TECH_TEXT = t({
    title: '科技',
    tile: '科技',
    owned: (n: number, total: number) => `已拥有 ${n}/${total}`,
    noCoins: (price: string) => `金币不够，还差一点（需要 ${price}）。`,
    bought: (name: string) => `已买下：${name}`,
}, {
    title: 'Upgrades',
    tile: 'Tech',
    owned: (n: number, total: number) => `Owned ${n}/${total}`,
    noCoins: (price: string) => `Not enough coins (${price} needed).`,
    bought: (name: string) => `Bought: ${name}`,
});

// The upgrade list's header: the whole strip opens the list or folds it.
export const LIST_HEADER_TEXT = t({ expand: '展开', collapse: '收起' }, { expand: 'Expand', collapse: 'Collapse' });

// The buying step on the right of the list's header strip (core/rules
// BUY_MODES): one press of a row's button buys this many levels.
export const BUY_MODE_TEXT = t(
    { one: '×1', ten: '×10', next: '到突破', max: '最大' },
    { one: '×1', ten: '×10', next: 'Next', max: 'Max' },
);
// A cream pill on the frame's rail, centred on the price column (x from the
// frame's left edge; V3).
export const BUY_MODE_BUTTON = { sprite: 'ui/stall/batch', w: 104, h: 44, x: 543, y: 20 };
export const BUY_MODE_KEY = 'pizza.buyMode';
