// The three upgrade lines (docs/design/decisions.md, growth system v1.2):
// the owner's own craft (taps), tools (automatic production) and staff
// (some production plus a signature bonus). Every item is levelled; price per
// level grows by ECONOMY.levelGrowth and output gets breakthrough multipliers.
// Prices and outputs of each line follow one formula (docs/design/economy.md).

export type ToolId = 'oven' | 'doubleOven' | 'mixer' | 'tunnel' | 'line' | 'factory' | 'solar' | 'orbital';
export type StaffId = 'apprentice' | 'master' | 'cashier' | 'pastry' | 'rider' | 'manager' | 'regional' | 'marketing';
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
// so first-level output = first price / first payback. A paybackRatio well
// below the old 3.1 keeps a new item's first level competitive with pushing
// older items, and the steeper level growth makes old items lose value
// faster instead of staying the best buy forever.
export const ECONOMY = {
    levelGrowth: 1.18,
    tool: { firstCost: 50, firstPayback: 250, costRatio: 25, paybackRatio: 2 },
    staff: { firstCost: 200, firstPayback: 400, costRatio: 25, paybackRatio: 2 },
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
    name: '老板手艺',
    desc: '亲手擀面、贴饼、出炉',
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
    { id: 'oven', line: 'tool', name: '小烤炉', desc: '一次烤几张，朴素但管用', tier: 'early' },
    { id: 'doubleOven', line: 'tool', name: '双层烤箱', desc: '上下两层同时出饼', tier: 'early' },
    { id: 'mixer', line: 'tool', name: '自动和面机', desc: '面团再也不用手揉', tier: 'mid' },
    { id: 'tunnel', line: 'tool', name: '隧道烤炉', desc: '烧饼从这头进，那头熟', tier: 'mid' },
    { id: 'line', line: 'tool', name: '烤饼流水线', desc: '烧饼沿着传送带不断出炉', tier: 'mid' },
    { id: 'factory', line: 'tool', name: '智能烧饼工厂', desc: '一座城的早餐都从这里出', tier: 'global' },
    { id: 'solar', line: 'tool', name: '沙漠太阳烤场', desc: '太阳每天上班，就是为了烤饼', tier: 'global' },
    { id: 'orbital', line: 'tool', name: '轨道烤炉', desc: '烤炉搬上太空，给地球送早餐', tier: 'space', afterTycoon: true },
]);

export const STAFF: readonly ItemDef[] = withEconomy([
    { id: 'apprentice', line: 'staff', name: '学徒', desc: '勤快，就是手慢', bonus: { kind: 'tap', per: 0.5 }, bonusText: '点击' },
    { id: 'master', line: 'staff', name: '烧饼师傅', shortName: '师傅', desc: '三十年炉边功夫', bonus: { kind: 'tools', per: 0.5 }, bonusText: '设备' },
    { id: 'cashier', line: 'staff', name: '收银员', desc: '找零快，队伍就短', bonus: { kind: 'all', per: 0.1 }, bonusText: '全店' },
    { id: 'pastry', line: 'staff', name: '面点大师', shortName: '大师', desc: '揉面整形样样精', bonus: { kind: 'tools', per: 0.3 }, bonusText: '设备' },
    { id: 'rider', line: 'staff', name: '外卖骑手', shortName: '骑手', desc: '下单十分钟，饼还烫手', bonus: { kind: 'offline', per: 0.05 }, bonusText: '离线', outMult: 3 },
    { id: 'manager', line: 'staff', name: '店长', desc: '人一多，就得有人管', bonus: { kind: 'staff', per: 0.5 }, bonusText: '员工' },
    { id: 'regional', line: 'staff', name: '区域经理', shortName: '经理', desc: '满城跑，盯着每一台炉', bonus: { kind: 'tools', per: 0.25 }, bonusText: '设备' },
    { id: 'marketing', line: 'staff', name: '营销总监', desc: '让全世界都想吃一口', bonus: { kind: 'golden', per: 0.15 }, bonusText: '金饼', outMult: 3 },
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
    { name: '师徒同炉', staff: 'apprentice', tool: 'oven' },
    { name: '老师傅的炉', staff: 'master', tool: 'doubleOven' },
    { name: '揉面一绝', staff: 'pastry', tool: 'mixer' },
    { name: '柜台连线', staff: 'cashier', tool: 'tunnel' },
    { name: '送达即热', staff: 'rider', tool: 'line' },
    { name: '店长巡线', staff: 'manager', tool: 'factory' },
    { name: '区域调度', staff: 'regional', tool: 'solar' },
];
