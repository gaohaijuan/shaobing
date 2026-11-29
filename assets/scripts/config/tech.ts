import { t } from './locale';

// The skill bar beside 火力全开 and the window it opens (producer feedback
// 2026-11-29: the card strip pinned on top of the upgrade list took a row's
// worth of space and showed one family three times). One tile per family of
// upgrade cards with something on offer; a tile opens the family's window,
// where its cards are bought one by one. Design pixels.

export const SKILL_BAR = {
    // Tiles in a column between 火力全开 and the pizza box, top first, as
    // L3 mock-up coordinates (config/mainLayout maps them like 火力全开).
    slots: [{ x: 176, y: 354, w: 84, h: 84 }, { x: 176, y: 440, w: 84, h: 84 }],
    tile: 'ui/tile_button',
    // Inside a tile: the family's picture, the cheapest price under it and
    // the red dot when the coins cover it.
    icon: { x: 10, y: 5, w: 64, h: 48 },
    price: { x: 5, y: 52, w: 74, h: 26 },
    dot: { x: 64, y: -6, w: 26, h: 27.5 },
    priceStyle: { size: 23, color: '#35150A', bold: true },
    // The price when the coins do not cover it yet.
    priceDim: '#8A7460',
    priceReady: '#1F7A12',
    // With more families than tiles, the last tile opens them all.
    moreIcon: 'research',
};

export const TECH_WINDOW = {
    w: 664,
    // The heading plate sits half over the panel's top edge.
    plate: { x: 122, y: 0, w: 420, h: 86 },
    title: { x: 152, y: 13, w: 360, h: 56 },
    panelTop: 44,
    close: { x: 596, y: 34, w: 64, h: 60 },
    // The scrolling list inside the panel, and the room under it.
    list: { x: 26, y: 112, w: 612 },
    bottom: 34,
    // At most this many rows show without scrolling.
    maxRows: 5.5,
    // A family's heading line, shown when the window lists several.
    section: { h: 46, name: { x: 10, y: 4, w: 400, h: 38 }, owned: { x: 412, y: 4, w: 190, h: 38 } },
    row: { h: 96, pitch: 100 },
    icon: { x: 6, y: 8, w: 100, h: 80 },
    rule: { x: 112, y: 12, w: 3, h: 72 },
    name: { x: 124, y: 5, w: 296, h: 38 },
    text: { x: 124, y: 43, w: 296, h: 50 },
    // The Buy button with the price under its title (the list rows' button).
    buttonRight: 4,
};

export const TECH_STYLE = {
    title: { size: 38, color: '#FFFFFF', bold: true, outline: '#184A10', outlineWidth: 3 },
    section: { size: 28, color: '#4A2410', bold: true },
    owned: { size: 24, color: '#7A5A3C', bold: true },
    name: { size: 28, color: '#35150A', bold: true },
    text: { size: 21, color: '#41200F', bold: true },
};

export const TECH_TEXT = t({
    title: '科技',
    owned: (n: number, total: number) => `已拥有 ${n}/${total}`,
    more: (n: number) => `+${n}`,
    noCoins: (price: string) => `金币不够，还差一点（需要 ${price}）。`,
    bought: (name: string) => `已买下：${name}`,
}, {
    title: 'Upgrades',
    owned: (n: number, total: number) => `Owned ${n}/${total}`,
    more: (n: number) => `+${n}`,
    noCoins: (price: string) => `Not enough coins (${price} needed).`,
    bought: (name: string) => `Bought: ${name}`,
});

// The upgrade list's header: the whole strip opens the list or folds it.
export const LIST_HEADER_TEXT = t({ expand: '展开', collapse: '收起' }, { expand: 'Expand', collapse: 'Collapse' });
