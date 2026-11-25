import { t } from './locale';
import { ItemId } from './items';

// Recipes (秘方), bought with recipe points. Branches are preferences, not
// exclusive classes: every recipe can eventually be owned. Producer
// feedback 2026-11-25: more recipes, each levelled up many times, every
// level costing a fixed multiple of the last (docs/design/content-v4.md §13).

export type PerkBranch = 'craft' | 'industry' | 'venture';

export type PerkEffect =
    | { kind: 'tap'; mult: number }
    | { kind: 'goldenInterval'; mult: number }
    | { kind: 'goldenDuration'; mult: number }
    | { kind: 'tapCps'; share: number }
    | { kind: 'global'; mult: number }
    // Staff output, and every oven's output.
    | { kind: 'staff'; mult: number }
    | { kind: 'tools'; mult: number }
    // The highest rate and cap win (dynasty bonuses set the cap).
    | { kind: 'offline'; rate?: number; capHours?: number }
    // Added on top: offline share in points of 1, cap in hours.
    | { kind: 'offlineAdd'; rate?: number; capHours?: number }
    | { kind: 'startLevels'; tap?: number; items: Partial<Record<ItemId, number>> }
    | { kind: 'levelCost'; mult: number }
    | { kind: 'keepTapLevel'; share: number }
    | { kind: 'startCoinsFrac'; frac: number }
    // Upgrade cards carried into every new run (content-v4 §7).
    | { kind: 'legacySlot'; slots: number }
    // Added to the lunch and dinner rush multiplier.
    | { kind: 'rush'; add: number }
    // Test kitchen studies run this many times as fast.
    | { kind: 'study'; speed: number }
    // Dynasty bonuses (config/dynasty): each recipe point's production share,
    // and every world branch's bonus.
    | { kind: 'pointBonus'; mult: number }
    | { kind: 'worldBonus'; mult: number };

export interface PerkDef {
    id: string;
    branch: PerkBranch;
    name: string;
    // Recipe points for level 1; every further level costs `growth` times
    // the one before.
    cost: number;
    growth: number;
    maxLevel: number;
    // Opens once this recipe has a level.
    requires?: string;
    // The effect at a level from 1 to maxLevel.
    at: (level: number) => PerkEffect;
    // Node art when it is not perk_tile_<id> (a stand-in until its own tile
    // is drawn).
    tile?: string;
}

type Mult = 'tap' | 'global' | 'staff' | 'tools' | 'goldenDuration' | 'worldBonus';
// +step per level, e.g. plus('tap', 1) is "tap output +100% per level".
const plus = (kind: Mult, step: number) => (n: number): PerkEffect => ({ kind, mult: 1 + step * n });
// Gift drones come step x n more often: the wait between them shrinks.
const oftener = (step: number) => (n: number): PerkEffect => ({ kind: 'goldenInterval', mult: 1 / (1 + step * n) });
const cheaper = (step: number) => (n: number): PerkEffect => ({ kind: 'levelCost', mult: 1 - step * n });
// Level `per x n` from the start of every run.
const start = (per: number, items: ItemId[], tap = false) => (n: number): PerkEffect =>
    ({ kind: 'startLevels', tap: tap ? per * n : undefined, items: Object.fromEntries(items.map(id => [id, per * n])) });

const p = (id: string, branch: PerkBranch, zh: string, en: string, cost: number, growth: number, maxLevel: number,
    at: (n: number) => PerkEffect, requires?: string, tile?: string): PerkDef =>
    ({ id, branch, name: t(zh, en), cost, growth, maxLevel, at, requires, tile });

// In tree order: each branch is one scrolling list, top to bottom.
export const PERKS: readonly PerkDef[] = [
    p('craft_hands', 'craft', '巧手', 'Nimble Hands', 5, 2, 25, plus('tap', 1)),
    p('craft_luck', 'craft', '福星高照', 'Lucky Star', 15, 2.5, 10, oftener(0.08), 'craft_hands'),
    p('craft_long', 'craft', '好运连连', 'Lucky Streak', 40, 2.5, 10, plus('goldenDuration', 0.15), 'craft_luck'),
    p('craft_zone', 'craft', '火候大师', 'Oven Master', 75, 2.5, 10, n => ({ kind: 'tapCps', share: 0.01 * n }), 'craft_hands'),
    p('craft_rush', 'craft', '午市高手', 'Rush Hour Pro', 300, 2.5, 10, n => ({ kind: 'rush', add: 0.2 * n }), 'craft_zone', 'craft_regular'),
    p('craft_toss', 'craft', '翻饼绝技', 'Pizza Toss', 2e4, 2, 25, plus('tap', 3), 'craft_zone'),
    p('craft_regular', 'craft', '无人机常客', 'Drone Regulars', 1e5, 3, 5, oftener(0.05), 'craft_long'),
    p('craft_signature', 'craft', '招牌手艺', 'Signature Card', 3e5, 5, 2, n => ({ kind: 'legacySlot', slots: n }), 'craft_toss'),
    p('craft_heat', 'craft', '炉火纯青', 'Perfect Heat', 3e5, 3, 10, n => ({ kind: 'tapCps', share: 0.005 * n }), 'craft_toss'),
    p('craft_crowd', 'craft', '排队神话', 'Legendary Line', 5e5, 2.5, 10, n => ({ kind: 'rush', add: 0.5 * n }), 'craft_rush', 'craft_long'),
    p('craft_spin', 'craft', '飞饼表演', 'Showtime Spin', 1.5e6, 2, 25, plus('tap', 10), 'craft_heat', 'craft_toss'),
    p('craft_star', 'craft', '金牌主厨', 'Star Chef', 3e6, 2, 25, plus('global', 0.1), 'craft_spin', 'craft_hands'),

    p('ind_stove', 'industry', '祖传炉灶', 'Heirloom Oven', 10, 2, 25, plus('global', 0.1)),
    p('ind_night', 'industry', '夜班师傅', 'Night Shift', 15, 2.5, 10, n => ({ kind: 'offlineAdd', rate: 0.05 * n })),
    p('ind_late', 'industry', '通宵营业', 'Open All Night', 40, 2.5, 6, n => ({ kind: 'offlineAdd', capHours: 2 * n }), 'ind_night'),
    p('ind_tools', 'industry', '精工烤炉', 'Fine Ovens', 60, 2, 25, plus('tools', 0.25), 'ind_stove', 'ind_stove'),
    p('ind_allday', 'industry', '全天候出炉', 'Around the Clock', 125, 3, 4, n => ({ kind: 'offlineAdd', capHours: 3 * n }), 'ind_late'),
    p('ind_study', 'industry', '研发经费', 'Research Grant', 2000, 2.5, 10, n => ({ kind: 'study', speed: 1 + 0.1 * n }), 'ind_tools', 'ind_bulk'),
    p('ind_franchise', 'industry', '连锁经营', 'Franchising', 5e4, 2, 25, plus('global', 0.25), 'ind_stove'),
    p('ind_bulk', 'industry', '批量采购', 'Bulk Buying', 2e5, 2.5, 10, cheaper(0.02), 'ind_franchise'),
    p('ind_treasure', 'industry', '镇店之宝', 'House Treasure', 1e6, 5, 2, n => ({ kind: 'legacySlot', slots: n }), 'ind_allday'),
    p('ind_empire', 'industry', '餐饮帝国', 'Food Empire', 1e6, 2, 25, plus('global', 0.5), 'ind_bulk'),
    p('ind_bakery', 'industry', '中央烤厂', 'Mega Bakery', 2e6, 2, 25, plus('tools', 2), 'ind_empire', 'ind_franchise'),
    p('ind_globe', 'industry', '环球物流', 'Global Logistics', 3e6, 2.5, 10, plus('worldBonus', 0.1), 'ind_empire', 'ind_empire'),

    p('ven_open', 'venture', '开张大吉', 'Grand Opening', 5, 2, 10, start(10, ['oven', 'apprentice'], true)),
    p('ven_regulars', 'venture', '老客户', 'Regulars', 20, 2.5, 10, cheaper(0.03)),
    p('ven_manual', 'venture', '传家手册', 'Family Handbook', 50, 2.5, 9, n => ({ kind: 'keepTapLevel', share: 0.1 * n }), 'ven_open'),
    p('ven_staff', 'venture', '员工培训', 'Staff Training', 60, 2, 25, plus('staff', 0.25), 'ven_regulars', 'ven_mentor'),
    p('ven_reopen', 'venture', '老店新开', 'Fresh Start', 100, 2, 10, start(10, ['doubleOven', 'mixer', 'master']), 'ven_regulars'),
    p('ven_chain', 'venture', '连锁开张', 'Chain Opening', 3e4, 2, 10, start(10, ['stoneOven', 'tunnel', 'cashier']), 'ven_reopen'),
    p('ven_mentor', 'venture', '师徒相传', "Master's Notes", 1e5, 2, 25, plus('staff', 1), 'ven_manual'),
    p('ven_wholesale', 'venture', '批发渠道', 'Wholesale Deal', 4e5, 2, 10, start(10, ['line', 'fleet', 'pastry']), 'ven_chain'),
    p('ven_menu', 'venture', '祖传菜单', 'Heritage Menu', 2e6, 5, 2, n => ({ kind: 'legacySlot', slots: n }), 'ven_mentor'),
    p('ven_kitchen', 'venture', '中央厨房', 'Kitchen Head Start', 2e6, 2, 10, start(10, ['kitchen', 'factory', 'manager']), 'ven_wholesale', 'ven_wholesale'),
    p('ven_hire', 'venture', '人才市场', 'Job Fair', 3e6, 2, 25, plus('staff', 5), 'ven_mentor', 'ven_open'),
    p('ven_brand', 'venture', '品牌授权', 'Licensing', 5e6, 2, 25, plus('global', 0.25), 'ven_kitchen', 'ven_chain'),
];

const BY_ID = new Map(PERKS.map(def => [def.id, def]));
export function perkDef(id: string): PerkDef | undefined {
    return BY_ID.get(id);
}

// Every recipe's price times this (pacing comparison, content-v4 §13).
export const PERK_PRICE = { mult: 1 };

// Recipe points for the level after `level`: whole points, and three
// significant figures once they run large.
export function perkCost(def: PerkDef, level: number): number {
    const raw = def.cost * PERK_PRICE.mult * Math.pow(def.growth, level);
    if (raw < 1000) return Math.round(raw);
    const step = Math.pow(10, Math.floor(Math.log10(raw)) - 2);
    return Math.round(raw / step) * step;
}
