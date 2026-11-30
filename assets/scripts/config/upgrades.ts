// Upgrade cards (gameplay-v3 §5): one-off purchases that multiply what the
// player already owns, modelled on Cookie Clicker's tiered upgrades, mice,
// kittens, flavour cookies and golden-cookie upgrades
// (docs/reference/cookie-clicker-math.md). Bought cards last for the run.
//
// Pricing follows Cookie Clicker's rule of thumb: when a card unlocks at level
// L, it costs s times the price of that item's next level. Doubling an item
// is worth L levels of output, so the card is L / s times better than one
// more level: an investment at first (L / s < 1), a real choice in the middle,
// and clearly worth saving for later on.
import { t } from './locale';
import { BONDS, ECONOMY, ItemId, STAFF, StaffId, ToolId, TOOLS } from './items';

export type CardTab = 'craft' | 'tools' | 'staff';

// A family ("big tech") groups the tiers of one kind of card: the main screen
// shows one icon per family, and its window sells the tiers one by one.
export type CardFamily = 'peel' | 'drone' | 'legacy' | 'mastery' | 'bond' | 'menu' | 'training' | 'reviews';

export type CardUnlock =
    | { kind: 'level'; id: ItemId; at: number }
    // Sales made by tapping this run.
    | { kind: 'handmade'; at: number }
    // The bond's first tier reached.
    | { kind: 'bond'; tool: ToolId }
    // Achievements ever reached (review stars).
    | { kind: 'stars'; at: number }
    | { kind: 'runEarned'; at: number }
    | { kind: 'drones'; at: number }
    // After the first restart.
    | { kind: 'restarted' };

export type CardEffect =
    | { kind: 'item'; id: ItemId; mult: number }
    // Each tap also earns this share of production per second.
    | { kind: 'tapCps'; share: number }
    // The staff member's signature bonus per step x mult.
    | { kind: 'training'; id: StaffId; mult: number }
    // Both items of the bond x mult.
    | { kind: 'bond'; tool: ToolId; mult: number }
    // All production x (1 + stars x perStar).
    | { kind: 'reviews'; perStar: number }
    | { kind: 'global'; mult: number }
    // Drones come `interval` times as often, stay `visible` times as long and
    // their effects last `duration` times as long.
    | { kind: 'drone'; interval: number; visible: number; duration: number }
    // Adds this share of the recipe points' potential (LEGACY below).
    | { kind: 'legacy'; share: number };

export interface CardDef {
    id: string;
    tab: CardTab;
    family: CardFamily;
    name: string;
    // What it does, one short line for the row.
    desc: string;
    price: number;
    unlock: CardUnlock;
    effect: CardEffect;
    // Row icon: an item id or a category (config/slices CARD_ICON).
    icon: string;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const g = ECONOMY.levelGrowth;

// Tool mastery: x2 at each of these levels, priced at `save` x the next level.
export const MASTERY = [
    { at: 5, save: 20 }, { at: 25, save: 16 }, { at: 50, save: 25 }, { at: 100, save: 33 }, { at: 150, save: 38 },
    { at: 200, save: 40 }, { at: 300, save: 50 }, { at: 400, save: 60 }, { at: 500, save: 80 }, { at: 700, save: 100 },
];
// Staff training: the signature bonus x1.5 at each of these levels.
export const TRAINING = [{ at: 25, save: 20 }, { at: 100, save: 33 }, { at: 250, save: 40 }];
// Bond recipe: both items x1.5 once the bond's first tier is reached.
export const BOND_RECIPE = { mult: 1.5, save: 20 };
// Peels (Cookie Clicker's mice): +1% of production per tap each, unlocked by
// tapping sales of first x step^k and priced at `price` x that threshold.
export const PEELS = { count: 10, first: 1e3, step: 100, priceOfThreshold: 50, share: 0.01 };
// Customer reviews (kittens): stars are achievements reached.
export const REVIEWS = [
    { stars: 10, perStar: 0.004, price: 1e5 }, { stars: 25, perStar: 0.005, price: 1e8 }, { stars: 45, perStar: 0.006, price: 1e11 },
    { stars: 70, perStar: 0.007, price: 1e14 }, { stars: 100, perStar: 0.008, price: 1e17 }, { stars: 130, perStar: 0.008, price: 1e20 },
];
// Signature menu (flavour cookies): small global boosts, unlocked once the run
// has earned 1/20 of the price.
export const MENU_UNLOCK_SHARE = 1 / 20;
// Drone upgrades after catching this many drones.
export const DRONE_CARDS = [
    { at: 7, price: 7.77e5, interval: 1 / 0.75, visible: 1.5, duration: 1 },
    { at: 27, price: 7.77e8, interval: 1 / 0.75, visible: 1.5, duration: 1 },
    { at: 77, price: 7.77e11, interval: 1, visible: 1, duration: 1.5 },
];
// Recipe points work at `base` of their potential after a restart; each
// family-recipe card adds its share (Cookie Clicker's heavenly chip secret).
export const LEGACY = { base: 0.5, cards: [{ price: 100, share: 0.15 }, { price: 1e4, share: 0.15 }, { price: 1e6, share: 0.2 }] };

const MENU: { zh: string; en: string; pct: number }[] = [
    { zh: '蒜香面包结', en: 'Garlic Knots', pct: 2 }, { zh: '意式烤馅饼', en: 'Calzone', pct: 2 },
    { zh: '芝士夹心饼边', en: 'Stuffed Crust', pct: 3 }, { zh: '披萨卷', en: 'Pizza Rolls', pct: 3 },
    { zh: '甜品披萨', en: 'Dessert Pizza', pct: 4 }, { zh: '松露油', en: 'Truffle Oil', pct: 4 },
    { zh: '布拉塔奶酪', en: 'Burrata', pct: 5 }, { zh: '柴火菜单', en: 'Wood-Fired Menu', pct: 5 },
    { zh: '无麸质饼底', en: 'Gluten-Free Crust', pct: 5 }, { zh: '植物芝士', en: 'Plant-Based Cheese', pct: 5 },
    { zh: '辣味蜂蜜', en: 'Hot Honey', pct: 5 }, { zh: '金箔饼边', en: 'Gold-Leaf Crust', pct: 5 },
];
const MASTERY_MULT = 2;
const TRAINING_MULT = 1.5;
const MENU_FIRST_PRICE = 1e4;
const MENU_STEP = 10;

function build(): CardDef[] {
    const out: CardDef[] = [];
    for (const d of TOOLS) {
        MASTERY.forEach((m, i) => out.push({
            id: `mastery_${d.id}_${i + 1}`, tab: 'tools', family: 'mastery', icon: d.id,
            // 狗腿子 2026-12-01: the machine in the title, the multiplier under it.
            name: t(`${d.name}专精 ${ROMAN[i]}`, `${d.name} Mastery ${ROMAN[i]}`),
            desc: t(`产量 ×${MASTERY_MULT}`, `Output ×${MASTERY_MULT}`),
            price: Math.ceil(d.baseCost * Math.pow(g, m.at) * m.save),
            unlock: { kind: 'level', id: d.id, at: m.at },
            effect: { kind: 'item', id: d.id, mult: MASTERY_MULT },
        }));
    }
    for (const d of STAFF) {
        TRAINING.forEach((m, i) => out.push({
            id: `training_${d.id}_${i + 1}`, tab: 'staff', family: 'training', icon: d.id,
            name: t(`${d.shortName ?? d.name}培训 ${ROMAN[i]}`, `${d.shortName ?? d.name} Training ${ROMAN[i]}`),
            desc: t(`加成 ×${TRAINING_MULT}`, `Bonus ×${TRAINING_MULT}`),
            price: Math.ceil(d.baseCost * Math.pow(g, m.at) * m.save),
            unlock: { kind: 'level', id: d.id, at: m.at },
            effect: { kind: 'training', id: d.id as StaffId, mult: TRAINING_MULT },
        }));
    }
    for (const b of BONDS) {
        const tool = TOOLS.find(x => x.id === b.tool)!;
        const staff = STAFF.find(x => x.id === b.staff)!;
        out.push({
            id: `bond_${b.tool}`, tab: 'tools', family: 'bond', icon: 'recipe',
            name: b.name,
            desc: t(`${tool.name}、${staff.shortName ?? staff.name} ×${BOND_RECIPE.mult}`, `${tool.name} & ${staff.shortName ?? staff.name} ×${BOND_RECIPE.mult}`),
            price: Math.ceil((tool.baseCost + staff.baseCost) * Math.pow(g, 25) * BOND_RECIPE.save),
            unlock: { kind: 'bond', tool: b.tool },
            effect: { kind: 'bond', tool: b.tool, mult: BOND_RECIPE.mult },
        });
    }
    for (let k = 0; k < PEELS.count; k++) {
        const at = PEELS.first * Math.pow(PEELS.step, k);
        out.push({
            id: `peel_${k + 1}`, tab: 'craft', family: 'peel', icon: 'peel',
            name: t(`披萨铲 ${ROMAN[k]}`, `Peel ${ROMAN[k]}`),
            desc: t(`点击加秒产 ${PEELS.share * 100}%`, `Taps +${PEELS.share * 100}% cps`),
            price: at * PEELS.priceOfThreshold,
            unlock: { kind: 'handmade', at },
            effect: { kind: 'tapCps', share: PEELS.share },
        });
    }
    REVIEWS.forEach((r, i) => out.push({
        id: `reviews_${i + 1}`, tab: 'staff', family: 'reviews', icon: 'stars',
        name: t(`顾客好评 ${ROMAN[i]}`, `Reviews ${ROMAN[i]}`),
        desc: t(`每颗星 +${+(r.perStar * 100).toFixed(1)}%`, `+${+(r.perStar * 100).toFixed(1)}% per star`),
        price: r.price,
        unlock: { kind: 'stars', at: r.stars },
        effect: { kind: 'reviews', perStar: r.perStar },
    }));
    MENU.forEach((m, i) => {
        const price = MENU_FIRST_PRICE * Math.pow(MENU_STEP, i);
        out.push({
            id: `menu_${i + 1}`, tab: 'tools', family: 'menu', icon: 'menu',
            name: t(m.zh, m.en),
            desc: t(`全部产量 +${m.pct}%`, `All production +${m.pct}%`),
            price,
            unlock: { kind: 'runEarned', at: price * MENU_UNLOCK_SHARE },
            effect: { kind: 'global', mult: 1 + m.pct / 100 },
        });
    });
    DRONE_CARDS.forEach((d, i) => out.push({
        id: `drone_${i + 1}`, tab: 'craft', family: 'drone', icon: 'drone',
        name: t(['航线优化', '快递加急', '超长续航'][i], ['Better Routes', 'Express Lane', 'Long Battery'][i]),
        desc: d.duration > 1
            ? t(`无人机效果 ×${d.duration}`, `Drone effects ×${d.duration}`)
            : t('无人机更常来、停更久', 'Drones come more, stay longer'),
        price: d.price,
        unlock: { kind: 'drones', at: d.at },
        effect: { kind: 'drone', interval: d.interval, visible: d.visible, duration: d.duration },
    }));
    LEGACY.cards.forEach((c, i) => out.push({
        id: `legacy_${i + 1}`, tab: 'craft', family: 'legacy', icon: 'legacy',
        name: t(`祖传菜谱 ${ROMAN[i]}`, `Family Recipe ${ROMAN[i]}`),
        desc: t(`秘方加成 +${c.share * 100}%`, `Recipe bonus +${c.share * 100}%`),
        price: c.price,
        unlock: { kind: 'restarted' },
        effect: { kind: 'legacy', share: c.share },
    }));
    return out;
}

export const CARDS: readonly CardDef[] = build();
const BY_ID = new Map(CARDS.map(c => [c.id, c]));
export function cardDef(id: string): CardDef | undefined {
    return BY_ID.get(id);
}

// The families in the order their icons and sections are listed, with the
// icon of each (config/slices CARD_ICON).
export const FAMILIES: readonly { id: CardFamily; name: string; icon: string }[] = [
    { id: 'peel', name: t('披萨铲', 'Peels'), icon: 'peel' },
    { id: 'mastery', name: t('设备专精', 'Oven Mastery'), icon: 'research' },
    { id: 'menu', name: t('招牌菜单', 'Signature Menu'), icon: 'menu' },
    { id: 'bond', name: t('搭档菜谱', 'Team Recipes'), icon: 'recipe' },
    { id: 'training', name: t('员工培训', 'Staff Training'), icon: 'training' },
    { id: 'reviews', name: t('顾客好评', 'Reviews'), icon: 'stars' },
    { id: 'drone', name: t('无人机改装', 'Drone Upgrades'), icon: 'drone' },
    { id: 'legacy', name: t('祖传菜谱', 'Family Recipes'), icon: 'legacy' },
];
