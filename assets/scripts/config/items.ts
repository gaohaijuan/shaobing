// The three upgrade lines (docs/design/decisions.md, growth system v1.2):
// the owner's own craft (taps), tools (automatic production) and staff
// (some production plus a signature bonus). Every item is levelled; price per
// level grows by ECONOMY.levelGrowth and output gets breakthrough multipliers.
// Prices and outputs of each line follow one formula (docs/design/economy.md).

import { t } from './locale';
export type ToolId =
    | 'oven' | 'doubleOven' | 'mixer' | 'stoneOven' | 'tunnel' | 'line' | 'fleet' | 'kitchen'
    | 'factory' | 'farm' | 'airship' | 'solar' | 'orbital' | 'moon' | 'mars' | 'portal';
export type StaffId =
    | 'apprentice' | 'master' | 'cashier' | 'pastry' | 'rider' | 'manager' | 'regional' | 'marketing' | 'scientist' | 'astronaut';
export type ItemId = ToolId | StaffId;
export type Line = 'tool' | 'staff';

// Route modifiers target tool tiers.
export type ToolTier = 'early' | 'mid' | 'global' | 'space';

// Each step adds `per` to the multiplier (1 + per x steps). Additive on
// purpose: compounding several staff bonuses made the economy explode.
export type StaffBonus =
    | { kind: 'tap'; per: number }
    | { kind: 'tools'; per: number; targets?: ToolId[] }
    | { kind: 'staff'; per: number }
    | { kind: 'all'; per: number }
    | { kind: 'offline'; per: number }
    | { kind: 'golden'; per: number };

export interface ItemDef {
    id: ItemId;
    line: Line;
    name: string;
    desc: string;
    baseCost: number;
    // Output per second at level 1, before any multiplier.
    baseOut: number;
    tier?: ToolTier;
    // Staff only: applied once per breakthrough reached.
    bonus?: StaffBonus;
    // Labels shown in the row's 12-character efficiency column: at most two
    // characters for the bonus, and a short name for bond hints.
    bonusText?: string;
    shortName?: string;
    // Only available after reaching the world-richest rank.
    afterTycoon?: boolean;
    // Extra output for staff whose bonus earns nothing while playing
    // (offline earnings, golden shaobing), so they are still worth hiring.
    outMult?: number;
}

// Item k of a line (k = 0, 1, ...):
//   first price   = firstCost x costRatio^k
//   first payback = firstPayback x paybackRatio^k   (price / output at level 1)
// so first-level output = first price / first payback. Gameplay v3 (after
// Cookie Clicker, docs/reference/cookie-clicker-math.md): 16 tools whose
// first payback grows from minutes to weeks, so the late game is pushed by
// upgrade cards (config/upgrades) rather than by more levels. Staff are fewer
// and spread over the same span.
// 2026-11-30 (producer: a new machine bought far less than an old one, the
// second scene felt stuck): each tool's first payback grows 2.4x per tier
// instead of 2.8x, and each level costs 20 % more instead of 18 %, so the
// old machines get dear sooner. 2.0 would close the gap further but leaves
// the first restart too weak (second run 15 -> 13 min); with 2.4 and the
// first restart at 20 points it is 16 -> 8 and World's Richest is day 36.
export const ECONOMY = {
    levelGrowth: 1.2,
    tool: { firstCost: 50, firstPayback: 250, costRatio: 15, paybackRatio: 2.4 },
    staff: { firstCost: 200, firstPayback: 400, costRatio: 60, paybackRatio: 3.2 },
};

// Breakthrough points: reaching a level multiplies output by `mult`. Levels
// past the table repeat the 25 / 100 / 500 / 1000 pattern (see breakthroughs()).
export const BREAKTHROUGH = {
    first: { level: 10, mult: 2 },
    every25: 1.6,
    every100: 2,
    every500: 5,
    every1000: 10,
};

export const TAP = {
    name: t('老板手艺', 'Your Craft'),
    desc: t('亲手擀面、抛饼、出炉', 'Stretch, top and bake by hand'),
    // Level 1 is free; level 2 costs baseCost. Craft gets its own, steeper
    // growth so tapping does not outgrow automatic production for good.
    baseCost: 10,
    growth: 1.15,
    basePerLevel: 1,
    // Craft breakthroughs also unlock "each tap adds this share of
    // per-second production", cumulative.
    cpsShareAt: [
        { level: 25, share: 0.01 },
        { level: 50, share: 0.01 },
        { level: 100, share: 0.02 },
        { level: 200, share: 0.03 },
        { level: 500, share: 0.05 },
    ],
};

// Price and output come from ECONOMY (applyEconomy below).
type ItemSpec = Omit<ItemDef, 'baseCost' | 'baseOut'>;
const withEconomy = (specs: ItemSpec[]): ItemDef[] => specs.map(d => ({ ...d, baseCost: 0, baseOut: 0 }));

export const TOOLS: readonly ItemDef[] = withEconomy([
    { id: 'oven', line: 'tool', name: t('小披萨炉', 'Countertop Oven'), desc: t('一次烤一张，朴素但管用', 'One pizza at a time. Simple, but it works'), tier: 'early' },
    { id: 'doubleOven', line: 'tool', name: t('双层烤箱', 'Double-Deck Oven'), desc: t('上下两层同时出炉', 'Two decks baking at once'), tier: 'early' },
    { id: 'mixer', line: 'tool', name: t('自动和面机', 'Dough Mixer'), desc: t('面团再也不用手揉', 'No more kneading by hand'), tier: 'mid' },
    { id: 'stoneOven', line: 'tool', name: t('石窑烤炉', 'Stone Hearth Oven'), desc: t('砖砌圆顶，九十秒出一张', 'A brick dome. Ninety seconds a pizza'), tier: 'mid' },
    { id: 'tunnel', line: 'tool', name: t('传送带烤炉', 'Conveyor Oven'), desc: t('生饼从这头进，那头熟', 'Raw in one end, baked out the other'), tier: 'mid' },
    { id: 'line', line: 'tool', name: t('披萨流水线', 'Pizza Line'), desc: t('披萨沿着传送带不断出炉', 'Pizzas roll off the belt nonstop'), tier: 'mid' },
    { id: 'fleet', line: 'tool', name: t('外卖车队', 'Delivery Fleet'), desc: t('一整队电动车，满城送披萨', 'A whole fleet of scooters across town'), tier: 'mid' },
    { id: 'kitchen', line: 'tool', name: t('中央厨房', 'Central Kitchen'), desc: t('所有分店的面团都从这里出', 'Dough for every branch starts here'), tier: 'mid' },
    { id: 'factory', line: 'tool', name: t('智能披萨工厂', 'Smart Pizza Factory'), desc: t('一座城的午饭都从这里出', 'Lunch for a whole city comes from here'), tier: 'global' },
    { id: 'farm', line: 'tool', name: t('芝士番茄农场', 'Cheese & Tomato Farm'), desc: t('自己养牛种番茄，原料不求人', 'Our own cows, our own tomatoes'), tier: 'global' },
    { id: 'airship', line: 'tool', name: t('披萨飞艇', 'Pizza Airship'), desc: t('飘过大洋，一路热乎', 'Across the ocean, still warm'), tier: 'global' },
    { id: 'solar', line: 'tool', name: t('沙漠太阳烤场', 'Desert Solar Ovens'), desc: t('太阳每天上班，就是为了烤披萨', 'The sun clocks in daily just to bake pizza'), tier: 'global' },
    { id: 'orbital', line: 'tool', name: t('轨道烤炉', 'Orbital Oven'), desc: t('烤炉搬上太空，给地球送午饭', 'An oven in orbit, delivering lunch to Earth'), tier: 'space', afterTycoon: true },
    { id: 'moon', line: 'tool', name: t('月球烤场', 'Moon Bakery'), desc: t('低重力，饼皮特别蓬松', 'Low gravity, extra fluffy crust'), tier: 'space', afterTycoon: true },
    { id: 'mars', line: 'tool', name: t('火星披萨穹顶', 'Mars Pizza Dome'), desc: t('红色星球上的第一家披萨店', 'The first pizzeria on the red planet'), tier: 'space', afterTycoon: true },
    { id: 'portal', line: 'tool', name: t('星门外卖', 'Star Gate Delivery'), desc: t('穿过星门，银河哪里都能送', 'Through the gate, anywhere in the galaxy'), tier: 'space', afterTycoon: true },
]);

export const STAFF: readonly ItemDef[] = withEconomy([
    { id: 'apprentice', line: 'staff', name: t('学徒', 'Trainee'), desc: t('勤快，就是手慢', 'Eager, just a bit slow'), bonus: { kind: 'tap', per: 0.5 }, bonusText: t('点击', 'Taps') },
    { id: 'master', line: 'staff', name: t('披萨师傅', 'Pizza Chef'), shortName: t('师傅', 'Chef'), desc: t('三十年炉边功夫', 'Thirty years at the oven'), bonus: { kind: 'tools', per: 0.5 }, bonusText: t('设备', 'Ovens') },
    { id: 'cashier', line: 'staff', name: t('收银员', 'Cashier'), desc: t('找零快，队伍就短', 'Fast change, short lines'), bonus: { kind: 'all', per: 0.1 }, bonusText: t('全店', 'All') },
    { id: 'pastry', line: 'staff', name: t('面团大师', 'Dough Master'), shortName: t('大师', 'Master'), desc: t('揉面抛饼样样精', 'Kneads, stretches, tosses'), bonus: { kind: 'tools', per: 0.3 }, bonusText: t('设备', 'Ovens') },
    { id: 'rider', line: 'staff', name: t('外卖骑手', 'Delivery Rider'), shortName: t('骑手', 'Rider'), desc: t('下单十分钟，披萨还烫手', 'Ten minutes and still piping hot'), bonus: { kind: 'offline', per: 0.05 }, bonusText: t('离线', 'Idle'), outMult: 3 },
    { id: 'manager', line: 'staff', name: t('店长', 'Store Manager'), shortName: t('店长', 'Manager'), desc: t('人一多，就得有人管', 'More people, more managing'), bonus: { kind: 'staff', per: 0.5 }, bonusText: t('员工', 'Staff') },
    { id: 'regional', line: 'staff', name: t('区域经理', 'Regional Manager'), shortName: t('经理', 'Region'), desc: t('满城跑，盯着每一台炉', 'Runs the city, watches every oven'), bonus: { kind: 'tools', per: 0.25 }, bonusText: t('设备', 'Ovens') },
    { id: 'marketing', line: 'staff', name: t('营销总监', 'Marketing Director'), shortName: t('总监', 'Promo'), desc: t('让全世界都想吃一口', 'Makes the whole world want a bite'), bonus: { kind: 'golden', per: 0.15 }, bonusText: t('无人机', 'Drone'), outMult: 3 },
    // Until the test kitchen exists (gameplay-v3 §9) the scientist boosts
    // the factory-era machines.
    { id: 'scientist', line: 'staff', name: t('美食研究员', 'Food Scientist'), shortName: t('研究员', 'Lab'), desc: t('番茄酱也能做实验', 'Even ketchup is an experiment'), bonus: { kind: 'tools', per: 0.3, targets: ['factory', 'farm', 'airship', 'solar'] }, bonusText: t('工厂', 'Plant') },
    { id: 'astronaut', line: 'staff', name: t('太空主厨', 'Astronaut Chef'), shortName: t('主厨', 'Astro'), desc: t('失重状态下也能抛饼', 'Tosses dough in zero gravity'), bonus: { kind: 'tools', per: 0.5, targets: ['orbital', 'moon', 'mars', 'portal'] }, bonusText: t('太空', 'Space'), afterTycoon: true },
]);

export const ITEMS: readonly ItemDef[] = [...TOOLS, ...STAFF];

// Writes each item's baseCost and baseOut from ECONOMY. Runs on load; the
// balance tools call it again after changing ECONOMY.
export function applyEconomy(): void {
    for (const [line, f] of [[TOOLS, ECONOMY.tool], [STAFF, ECONOMY.staff]] as const) {
        line.forEach((d, k) => {
            const def = d as { baseCost: number; baseOut: number };
            def.baseCost = f.firstCost * Math.pow(f.costRatio, k);
            def.baseOut = def.baseCost / (f.firstPayback * Math.pow(f.paybackRatio, k)) * (d.outMult ?? 1);
        });
    }
}
applyEconomy();
export const TOOL_IDS: readonly ToolId[] = TOOLS.map(t => t.id as ToolId);
export const STAFF_IDS: readonly StaffId[] = STAFF.map(s => s.id as StaffId);

const BY_ID = new Map(ITEMS.map(i => [i.id, i]));
export function itemDef(id: ItemId): ItemDef {
    const d = BY_ID.get(id);
    if (!d) throw new Error(`unknown item ${id}`);
    return d;
}

// Staff x tool pairs. Each tier needs both at the level; every tier doubles
// both outputs.
export interface BondDef {
    name: string;
    staff: StaffId;
    tool: ToolId;
}

export const BOND_TIERS: readonly number[] = [25, 100, 500];
export const BOND_MULT = 2;

export const BONDS: readonly BondDef[] = [
    { name: t('师徒同炉', 'Side by Side'), staff: 'apprentice', tool: 'oven' },
    { name: t('老师傅的炉', "The Chef's Oven"), staff: 'master', tool: 'doubleOven' },
    { name: t('揉面一绝', 'Dough Wizard'), staff: 'pastry', tool: 'mixer' },
    { name: t('柜台连线', 'Counter Link'), staff: 'cashier', tool: 'tunnel' },
    { name: t('送达即热', 'Hot on Arrival'), staff: 'rider', tool: 'fleet' },
    { name: t('店长巡厨', 'Kitchen Rounds'), staff: 'manager', tool: 'kitchen' },
    { name: t('区域调度', 'Regional Dispatch'), staff: 'regional', tool: 'factory' },
    { name: t('全球营销', 'Global Campaign'), staff: 'marketing', tool: 'airship' },
    { name: t('农场实验室', 'Farm Lab'), staff: 'scientist', tool: 'farm' },
    { name: t('月面厨房', 'Moon Kitchen'), staff: 'astronaut', tool: 'moon' },
];
