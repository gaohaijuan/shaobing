// Dynasty (content-v4 §7, longterm F, approved D3): after World's Richest,
// founding a dynasty trades every recipe point and the whole recipe tree for
// dynasty medals, and starts the shop over. Medals buy eight bonuses that
// are kept for good, a row at a time. Recipe points then come back from the
// sales made after the founding.
import { PerkEffect } from './perks';
import { t } from './locale';

export const DYNASTY = {
    // Medals for the recipe points claimed this dynasty (a normal player has
    // about 2.9M at World's Richest, tools/sim), the first one soon after:
    // floor((points / divisor) ^ exponent).
    divisor: 3e6,
    exponent: 0.5,
};

export interface DynastyPerkDef {
    id: string;
    name: string;
    desc: string;
    // Medals.
    cost: number;
    // Rows open in order: one bonus owned in a row opens the next.
    row: number;
    effect: PerkEffect;
}

const d = (id: string, row: number, cost: number, zh: string, en: string, dzh: string, den: string, effect: PerkEffect): DynastyPerkDef =>
    ({ id, row, cost, name: t(zh, en), desc: t(dzh, den), effect });

// In D3's order, left then right on each row.
export const DYNASTY_PERKS: readonly DynastyPerkDef[] = [
    d('crown', 0, 1, '王冠', 'Crown', '全部产量×2', 'All production ×2', { kind: 'global', mult: 2 }),
    d('castle', 0, 1, '王朝城堡', 'Dynasty Castle', '开局中央厨房、披萨工厂、店长直接10级', 'Start with Central Kitchen, Pizza Factory and Store Manager at Lv.10', { kind: 'startLevels', items: { kitchen: 10, factory: 10, manager: 10 } }),
    d('golden_key', 1, 2, '金钥匙', 'Golden Key', '每个秘方点的加成×1.5', 'Each recipe point adds ×1.5 as much', { kind: 'pointBonus', mult: 1.5 }),
    d('globe', 1, 2, '寰宇版图', 'World Map', '全球分店加成×1.5', 'World branch bonuses ×1.5', { kind: 'worldBonus', mult: 1.5 }),
    d('golden_peel', 2, 3, '黄金披萨铲', 'Golden Peel', '点击产量×10', 'Tap output ×10', { kind: 'tap', mult: 10 }),
    d('golden_truck', 2, 3, '飞驰餐车', 'Flying Truck', '礼物无人机×1.5常来', 'Gift drones come ×1.5 as often', { kind: 'goldenInterval', mult: 0.67 }),
    d('golden_toque', 3, 4, '金厨师帽', 'Golden Toque', '离线收益上限48小时', 'Offline cap 48 h', { kind: 'offline', capHours: 48 }),
    d('golden_oven', 3, 5, '黄金烤炉', 'Golden Oven', '全部产量×5', 'All production ×5', { kind: 'global', mult: 5 }),
];

export function dynastyPerkDef(id: string): DynastyPerkDef | undefined {
    return DYNASTY_PERKS.find(p => p.id === id);
}

// Approved D3 (docs/work-log/v4-slices-b layout.json D3), design pixels on
// the 720-wide sheet.
export const DYNASTY_PAGE = {
    // Ends 40 under the last tiles: the bottom Close went for the kit close button.
    panel: { x: 20.7, y: 101, w: 679.4, h: 1049.1 },
    clasps: [{ x: 17.6, y: 229.5, w: 32.9, h: 31.4 }, { x: 16.8, y: 1072.7, w: 33.7, h: 30.6 }, { x: 670.3, y: 1072.7, w: 32.1, h: 30.6 }],
    plate: { x: 133.9, y: 47.4, w: 453, h: 96.4 },
    title: { x: 230, y: 63.5, w: 260, h: 54.3 },
    medalsCard: { x: 58.2, y: 169.9, w: 604.5, h: 141.6 },
    medal: { x: 95.6, y: 173.7, w: 111.7, h: 128.5 },
    medalsDivider: { x: 234.1, y: 187.5, w: 4.6, h: 101.8 },
    medalsLabel: { x: 257.1, y: 206.6, w: 314.5, h: 45.1 },
    medalCount: { x: 560, y: 190.5, w: 90, h: 75 },
    // What founding now would give, under the label.
    medalsNext: { x: 257.1, y: 252, w: 390, h: 36 },
    actionCard: { x: 58.2, y: 326, w: 604.5, h: 143.8 },
    actionDivider: { x: 249.4, y: 342.8, w: 4.6, h: 105.6 },
    description: { x: 76, y: 341.3, w: 168, h: 106.4 },
    found: { x: 264.7, y: 352, w: 337.4, h: 86.5 },
    foundLabel: { x: 293.1, y: 371.9, w: 283.9, h: 41.3 },
    help: { x: 599.9, y: 329, w: 53.6, h: 52.8 },
    helpLabel: { x: 614.4, y: 334.4, w: 26, h: 36.7 },
    links: [
        { x: 335.1, y: 554.7, w: 47.4, h: 15.3 }, { x: 350.4, y: 567, w: 15.3, h: 150 },
        { x: 335.1, y: 713.1, w: 47.4, h: 15.3 }, { x: 350.4, y: 725.4, w: 15.3, h: 149.2 },
        { x: 335.1, y: 870.7, w: 47.4, h: 15.3 }, { x: 350.4, y: 883, w: 15.3, h: 149.2 },
        { x: 335.1, y: 1028.4, w: 47.4, h: 15.3 },
    ],
    // Tiles by row and column; inside a tile, from its top-left.
    columns: [83.4, 379.5],
    rows: [488.2, 648.8, 808, 964.1],
    tile: { w: 254.4, h: 146 },
    priceBadge: { x: 58.9, y: 97.1, w: 133.1, h: 49.7 },
    priceMedal: { x: 82.6, y: 100.2, w: 35.2, h: 40.6 },
    price: { x: 120, y: 102.5, w: 60, h: 37.5 },
    // An owned bonus: a tick instead of the price; a row not open yet: a
    // lock in the tile's top-right corner and the tile darkened.
    check: { x: 103, y: 96, w: 50, h: 50 },
    // The kit lock badge at the tile's top right (2026-12-01, like the other locked rows).
    lock: { x: 198, y: 8, w: 48, h: 48 },
    // Locked tiles lose their colour and darken on the cream card (KIT_LOCK).
    lockedTint: '#9C958E',
    disabledTint: '#A9A39C',
};

// The medal button on the legacy page (H4 sheet pixels), right of its title.
// Left of the kit close button at the rail's right end (2026-12-01).
export const DYNASTY_BUTTON = { x: 511, y: 44, w: 96, h: 110 };

export const DYNASTY_STYLE = {
    title: { size: 54, color: '#FFF6DD', bold: true, outline: '#391800', outlineWidth: 2 },
    medalsLabel: { size: 40, color: '#391909', bold: true },
    medalCount: { size: 76, color: '#391909', bold: true },
    medalsNext: { size: 24, color: '#7A3E1C', bold: true },
    description: { size: 24, color: '#391909', bold: true },
    found: { size: 36, color: '#FFFAE7', bold: true, outline: '#391800', outlineWidth: 2 },
    help: { size: 34, color: '#391909', bold: true },
    price: { size: 34, color: '#391909', bold: true },
    close: { size: 50, color: '#FFFAE7', bold: true, outline: '#391800', outlineWidth: 2 },
};

// "1 dynasty medals" showed on a founding worth one medal (UI round 6, 45).
const medals = (n: number): string => `${n} dynasty ${n === 1 ? 'medal' : 'medals'}`;

export const DYNASTY_TEXT = {
    title: t('王朝', 'Dynasty'),
    medals: t('王朝勋章', 'Dynasty Medals'),
    next: (n: number) => t(`现在建立王朝可得 ${n} 枚勋章`, `Found now for ${n} ${n === 1 ? 'medal' : 'medals'}`),
    notYet: (points: string) => t(`秘方点累计 ${points} 时可得第一枚勋章`, `First medal at ${points} recipe points`),
    description: t('重置秘方点与秘方树，换永久加成。', 'Reset recipe points for permanent bonuses.'),
    found: t('建立王朝', 'Found a Dynasty'),
    help: t('?', '?'),
    close: t('关闭', 'Close'),
    helpText: t(
        '建立王朝：秘方点、秘方树和本轮店铺全部重来，按本王朝累计的秘方点换王朝勋章。勋章买的加成永久保留，一行买一项就开放下一行。图鉴、成就、分店、配料和钻石都不受影响。',
        // Broken by hand at 28 characters or fewer: the body holds about 29 at
        // size 33, and the engine's own wrap split "with" mid-word here (UI
        // rounds 4 and 6, mock-up 46).
        'Founding a dynasty starts\nyour recipe points, recipe\ntree and shop over, and pays\ndynasty medals for this\ndynasty\'s recipe points.\nBonuses bought with medals\nlast forever; one owned in a\nrow opens the next row.\nCollection, achievements,\nbranches, ingredients and\ngems stay.',
    ),
    confirm: (n: number) => t(`建立王朝？秘方点和秘方树会清空，店铺重新开张，得到 ${n} 枚王朝勋章。`, `Found a dynasty? Recipe points and the recipe tree are cleared and the shop starts over, for ${medals(n)}.`),
    yes: t('建立', 'Found'),
    no: t('再想想', 'Not yet'),
    founded: (n: number) => t(`王朝建立了！获得 ${n} 枚王朝勋章。`, `Your dynasty is founded! ${medals(n)}.`),
    bought: (name: string) => t(`王朝加成：${name}`, `Dynasty bonus: ${name}`),
    short: (n: number) => t(`还差 ${n} 枚勋章`, `${n} more ${n === 1 ? 'medal' : 'medals'} needed`),
    lockedRow: t('先买上一行的一项', 'Buy one in the row above first'),
    owned: t('已拥有', 'Owned'),
    unlocked: t('王朝开放了！在传承页右上角进入。', 'Dynasty is open! Find it at the top right of the Legacy page.'),
};

export const DYNASTY_BUNDLE = 'dynasty';

export const DYNASTY_FRAMES: readonly string[] = [
    'panel_dynasty', 'plate_dynasty', 'card_medals', 'icon_medal', 'button_dynasty', 'link_gold', 'badge_price', 'button_close',
    ...DYNASTY_PERKS.map(p => `dynasty_${p.id}`),
];
