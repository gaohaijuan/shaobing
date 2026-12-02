// Secret ingredients (content-v4 §4, approved I4): a collection that grows a
// little every day and never resets. Each ingredient adds one bonus per
// level; bonuses of a kind add up before they multiply, so stacking one kind
// gives less than it seems. Everything at the top level comes to about x4 on
// production (well under longterm.md's x20 guard rail). No paid random boxes:
// the free daily crate is the only chance, its odds are shown, and gems buy
// named ingredients at a fixed price in the market.
import { t } from './locale';

export type Rarity = 'common' | 'rare' | 'legendary';
export const RARITIES: readonly Rarity[] = ['common', 'rare', 'legendary'];

// What a level adds: all production, taps, staff, every oven, the offline
// rate, or gift drone effects.
export type IngredientKind = 'global' | 'tap' | 'staff' | 'tools' | 'offline' | 'golden';

export interface IngredientDef {
    id: string;
    rarity: Rarity;
    name: string;
    kind: IngredientKind;
    // Added per level (0.03 = +3%).
    per: number;
}

const ing = (id: string, rarity: Rarity, zh: string, en: string, kind: IngredientKind, per: number): IngredientDef =>
    ({ id, rarity, name: t(zh, en), kind, per });

export const INGREDIENTS: readonly IngredientDef[] = [
    ing('basil', 'common', '罗勒', 'Basil', 'tap', 0.03),
    ing('olive_oil', 'common', '橄榄油', 'Olive Oil', 'tools', 0.03),
    ing('oregano', 'common', '牛至', 'Oregano', 'staff', 0.03),
    ing('garlic', 'common', '大蒜', 'Garlic', 'golden', 0.02),
    ing('tomato', 'common', '鲜番茄', 'Fresh Tomato', 'global', 0.01),
    ing('sea_salt', 'common', '海盐', 'Sea Salt', 'tap', 0.03),
    ing('flour', 'common', '00 号面粉', '00 Flour', 'tools', 0.03),
    ing('pepper', 'common', '黑胡椒', 'Black Pepper', 'staff', 0.03),
    ing('onion', 'common', '红洋葱', 'Red Onion', 'offline', 0.01),
    ing('mozzarella', 'rare', '水牛马苏里拉', 'Buffalo Mozzarella', 'staff', 0.04),
    ing('san_marzano', 'rare', '圣马扎诺番茄', 'San Marzano Tomato', 'global', 0.02),
    ing('parmesan', 'rare', '帕玛森芝士', 'Parmesan', 'global', 0.02),
    ing('pesto', 'rare', '青酱', 'Pesto', 'tap', 0.06),
    ing('chili_oil', 'rare', '辣椒油', 'Chili Oil', 'golden', 0.05),
    ing('mushroom', 'rare', '牛肝菌', 'Porcini', 'tools', 0.05),
    ing('truffle', 'legendary', '黑松露', 'Black Truffle', 'global', 0.05),
    ing('saffron', 'legendary', '藏红花', 'Saffron', 'tap', 0.1),
    ing('balsamic', 'legendary', '陈年香醋', 'Aged Balsamic', 'offline', 0.03),
];

export const PANTRY = {
    // Opens after this many restarts (content-v4 §1: after the first).
    unlockRestarts: 1,
    maxLevel: 10,
    // Shards to go from level L to L + 1, for L = 1..9.
    levelCost: [2, 3, 4, 6, 8, 10, 13, 16, 20],
    crate: {
        // Ingredients in the free daily crate, and the odds of each rarity.
        drops: 3,
        weights: { common: 75, rare: 22, legendary: 3 } as Record<Rarity, number>,
        // A legendary at least once in this many daily crates.
        pityDays: 30,
    },
    // Shards a drop gives once the ingredient is owned (the first drop of
    // one unlocks it at level 1 instead).
    shards: { common: 3, rare: 2, legendary: 1 } as Record<Rarity, number>,
    market: {
        offers: 4,
        // Gems per offer and the shards it gives, by rarity.
        price: { common: 10, rare: 30, legendary: 80 } as Record<Rarity, number>,
        shards: { common: 6, rare: 4, legendary: 2 } as Record<Rarity, number>,
    },
};

export const RARITY_NAME: Record<Rarity, string> = {
    common: t('普通', 'Common'),
    rare: t('稀有', 'Rare'),
    legendary: t('传奇', 'Legendary'),
};

// What a bonus kind is called on its own (the world map's bonus line).
export const INGREDIENT_KIND_NAME: Record<IngredientKind, string> = {
    global: t('全部产量', 'Sales'),
    tap: t('点击', 'Taps'),
    staff: t('员工', 'Staff'),
    tools: t('全部设备', 'Ovens'),
    offline: t('离线收益', 'Idle earnings'),
    golden: t('无人机效果', 'Drone rewards'),
};

export const INGREDIENT_KIND_TEXT: Record<IngredientKind, (pct: string) => string> = {
    global: pct => t(`全部产量 +${pct}`, `Sales +${pct}`),
    tap: pct => t(`点击 +${pct}`, `Taps +${pct}`),
    staff: pct => t(`员工 +${pct}`, `Staff +${pct}`),
    tools: pct => t(`全部设备 +${pct}`, `Ovens +${pct}`),
    offline: pct => t(`离线收益 +${pct}`, `Idle +${pct}`),
    golden: pct => t(`无人机效果 +${pct}`, `Drones +${pct}`),
};

export function ingredientDef(id: string): IngredientDef | undefined {
    return INGREDIENTS.find(i => i.id === id);
}

// Approved I4 (docs/work-log/v4-slices-a layout.json I4), design pixels on
// the 720-wide sheet: the daily crate on top, the ingredients by rarity in a
// scrolling list of two columns, the market at the bottom.
export const PANTRY_PAGE = {
    panel: { x: 10, y: 126.7, w: 700, h: 1133.3 },
    clasps: [{ x: 10, y: 257.3, w: 32, h: 25.3 }, { x: 674, y: 257.3, w: 32, h: 25.3 }],
    plate: { x: 130, y: 76, w: 462, h: 96 },
    title: { x: 230, y: 84, w: 260, h: 68 },
    close: { x: 628, y: 84, w: 66, h: 66 },
    cratePanel: { x: 50.7, y: 185.3, w: 619.3, h: 189.3 },
    crate: { x: 69.3, y: 182, w: 224, h: 186 },
    crateRule: { x: 305.3, y: 208, w: 4.7, h: 137.3 },
    crateTitle: { x: 320, y: 194, w: 336, h: 52 },
    crateOpen: { x: 357.3, y: 249.3, w: 258.7, h: 66.7 },
    crateOpenText: { x: 365, y: 252, w: 243, h: 60 },
    pity: { x: 316, y: 316, w: 342, h: 36 },
    // The scrolling list of ingredients, and inside it each rarity's
    // ribbon over its band of cards.
    viewport: { x: 40, y: 378, w: 640, h: 634 },
    ribbon: { x: 200, w: 240, h: 48 },
    // Rarity strips from the kit (2026-12-01): mint for common and the market,
    // blue for rare, gold for legendary.
    ribbonSprite: { common: 'ui/kit/section_strip', rare: 'ui/kit/strip_blue', legendary: 'ui/kit/strip_gold', market: 'ui/kit/section_strip' } as Record<string, string>,
    bandX: 6,
    bandW: 628.7,
    // Ribbon top to band top, band top to the first card, last card to
    // band bottom, band bottom to the next ribbon.
    ribbonToBand: 18.6,
    bandToCard: 30.7,
    cardToBandEnd: 13.3,
    bandToRibbon: 6,
    card: { w: 300, h: 139 },
    columns: [14.7, 325.3],
    rowPitch: 149,
    // Inside a card.
    icon: { x: 5.3, y: 4, w: 127.3, h: 128.7 },
    // Not found yet: the picture as a dark silhouette, a lock on it.
    lockedTint: '#3A2A22',
    lock: { x: 84, y: 84, w: 40, h: 42 },
    rule: { x: 132, y: 14.7, w: 3.3, h: 107.3 },
    name: { x: 145.3, y: 4, w: 150, h: 36 },
    levelPill: { x: 146.6, y: 42, w: 61.3, h: 24 },
    level: { x: 146.6, y: 43, w: 61.3, h: 22 },
    bonus: { x: 149.3, y: 66, w: 146, h: 26 },
    track: { x: 142.6, y: 96.7, w: 146, h: 28.7 },
    fill: { x: 145.3, y: 98.7, w: 140.7, h: 24.7 },
    shards: { x: 145.3, y: 98, w: 140.7, h: 26 },
    marketPanel: { x: 45.3, y: 1036, w: 630.7, h: 198.7 },
    marketRibbon: { x: 225.3, y: 1014, w: 268, h: 48 },
    marketTitle: { x: 236, y: 1014, w: 246, h: 42 },
    offers: [54.7, 209.3, 362, 517.3],
    offerY: 1062.7,
    offer: { w: 148, h: 158.7 },
    offerIcon: { x: 14, y: 2, w: 120, h: 106 },
    offerPrice: { x: 6, y: 105.3, w: 135.3, h: 45.3 },
    offerGem: { x: 38.6, y: 112, w: 35.3, h: 32 },
    offerCost: { x: 74, y: 110, w: 56, h: 34 },
    // How many shards the offer gives, on the icon's lower right (audit P1:
    // the cards showed neither what nor how many).
    offerQty: { x: 78, y: 70, w: 64, h: 32 },
    // Bought today.
    soldTint: '#A9A39C',
};

export const PANTRY_STYLE = {
    title: { size: 50, color: '#FFF3D8', bold: true, outline: '#1E4A1A', outlineWidth: 2 },
    crateTitle: { size: 32, color: '#35150C', bold: true },
    open: { size: 36, color: '#FFF6E2', bold: true, outline: '#1D5A12', outlineWidth: 2 },
    pity: { size: 19, color: '#35150C', bold: true },
    ribbon: { size: 28, color: '#FFF6E3', bold: true, outline: '#3B240E', outlineWidth: 1.5 },
    name: { size: 21, color: '#35150C', bold: true },
    level: { size: 16, color: '#FFF8DE', bold: true },
    bonus: { size: 18, color: '#35150C', bold: true },
    shards: { size: 16, color: '#FFF7E5', bold: true, outline: '#2C5A16', outlineWidth: 1.5 },
    cost: { size: 24, color: '#FFFBE9', bold: true, outline: '#1D5A12', outlineWidth: 1.5 },
    qty: { size: 24, color: '#FFFBE9', bold: true, outline: '#3B240E', outlineWidth: 2 },
};

export const PANTRY_TEXT = {
    title: t('秘制配料', 'Pantry'),
    crate: t('每日免费配料箱', 'Daily Free Crate'),
    open: t('打开', 'Open'),
    opened: t('明天再来', 'Come back tomorrow'),
    pity: (days: number) => t(`${days} 天内必出传奇`, `Legendary guaranteed in ${days} days`),
    odds: (c: number, r: number, l: number) => t(`配料箱概率：普通 ${c}% · 稀有 ${r}% · 传奇 ${l}%`, `Crate odds: Common ${c}% · Rare ${r}% · Legendary ${l}%`),
    market: t('每日市场', 'Daily Market'),
    level: (n: number) => `Lv.${n}`,
    maxed: t('满级', 'MAX'),
    drops: (list: string) => t(`配料箱：${list}`, `From the crate: ${list}`),
    dropNew: (name: string) => t(`${name}（新）`, `${name} (new)`),
    dropShards: (name: string, n: number) => `${name} +${n}`,
    upgraded: (name: string, level: number) => t(`${name} 升到 Lv.${level}！`, `${name} reached Lv.${level}!`),
    needShards: (name: string, n: number) => t(`${name} 还差 ${n} 个碎片升级`, `${n} more ${name} shards to level up`),
    notFound: (name: string) => t(`${name}：每日配料箱和市场里能找到`, `${name}: find it in the daily crate or the market`),
    bought: (name: string) => t(`买到了 ${name}！`, `Bought ${name}!`),
    soldOut: t('今天已经买过了', 'Already bought today'),
    noGems: t('钻石不够', 'Not enough gems'),
    // The entry button's label (approved M2).
    entry: t('配料', 'Pantry'),
    unlocked: t('秘制配料开放了！每天可以免费开一次配料箱。', 'The Pantry is open! Open a free crate of ingredients every day.'),
    // Full page (nav-pages-full.md 2b).
    ready: t('今天的免费箱子还没开', 'Today\'s free crate is waiting'),
    tomorrow: t('今天已经开过了，明天再来', 'Opened today. Come back tomorrow'),
    hint: t('配料加成永久保留；碎片攒够，点格子升级', 'Bonuses last for good; tap an ingredient to level up'),
    find: t('开箱或市场获得', 'From crates or the market'),
    oddsShort: (c: number, r: number, l: number) => t(`普通 ${c}% · 稀有 ${r}% · 传奇 ${l}%`, `Common ${c}% · Rare ${r}% · Legendary ${l}%`),
    shardsQty: (n: number) => t(`碎片 ×${n}`, `Shards ×${n}`),
};

// The full-screen page (docs/design/nav-pages-full.md): the free daily
// crate on the hero card, the ingredients by rarity three to a row, the
// day's market. Design px; hero parts relative to the card, tile parts to
// the tile.
export const PANTRY_FULL = {
    heroH: 236,
    hero: {
        crate: { x: 30, y: 34, w: 168, h: 168 },
        kicker: { x: 218, y: 22, w: 446, h: 34 },
        name: { x: 218, y: 56, w: 446, h: 46 },
        pity: { x: 218, y: 104, w: 446, h: 34 },
        odds: { x: 218, y: 140, w: 270, h: 60 },
        button: { x: 496, y: 136, w: 170, h: 78 },
    },
    // A line at the top of the list: how levelling works.
    hintH: 44,
    stripH: 58,
    stripGap: 10,
    tile: { w: 216, h: 226 },
    tileGap: { x: 20, y: 14 },
    sectionGap: 18,
    tileParts: {
        icon: { x: 40, y: 16, w: 136, h: 124 },
        lock: { x: 160, y: 12, w: 44, h: 44 },
        name: { x: 10, y: 150, w: 196, h: 30 },
        info: { x: 10, y: 178, w: 196, h: 24 },
        track: { x: 24, y: 204, w: 168, h: 14 },
        shards: { x: 24, y: 198, w: 168, h: 26 },
        // Market offers: the shard count and the gem price on a chip.
        qty: { x: 10, y: 150, w: 196, h: 30 },
        price: { x: 28, y: 180, w: 160, h: 40 },
        priceIcon: { x: 6, y: 5, w: 30, h: 30 },
        priceText: { x: 40, y: 2, w: 112, h: 36 },
    },
    lockedTint: '#9A938C',
    soldTint: '#B8B2AA',
    stripSprite: { common: 'ui/kit/section_strip', rare: 'ui/kit/strip_blue', legendary: 'ui/kit/strip_gold', market: 'ui/kit/section_strip' } as Record<string, string>,
};

export const PANTRY_BUNDLE = 'pantry';

// The pantry's own sprites, loaded from its bundle on first open.
export const PANTRY_FRAMES: readonly string[] = [
    'crate', 'bar_locked', 'level_pill', 'market_card',
    'frame_common', 'frame_rare', 'frame_legendary', 'ribbon_common', 'ribbon_rare', 'ribbon_legendary', 'ribbon_market',
    ...INGREDIENTS.map(i => `ing_${i.id}`),
];
