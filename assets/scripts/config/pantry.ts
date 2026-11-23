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
