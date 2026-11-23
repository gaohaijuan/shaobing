// Test kitchen (content-v4 §3, gameplay-v3 §9, approved K1): opens with the
// central kitchen. One study at a time, real time from half an hour to eight
// hours, paid in coins when it starts; each finished study is a lasting
// upgrade for the run. After a restart the studies are gone, but every one
// done before is a known recipe: a quarter of the time and the price.
import { ItemId } from './items';
import { t } from './locale';

export type ResearchEffect =
    | { kind: 'item'; id: ItemId; mult: number }
    | { kind: 'global' | 'tap' | 'staff' | 'tools' | 'golden'; mult: number }
    // Added to the offline rate.
    | { kind: 'offline'; add: number };

export interface ResearchDef {
    id: string;
    name: string;
    // One short line for the list.
    desc: string;
    hours: number;
    // Coins when it starts: this many seconds of production.
    costCpsSec: number;
    effect: ResearchEffect;
}

const r = (id: string, zh: string, en: string, dzh: string, den: string, hours: number, costCpsSec: number, effect: ResearchEffect): ResearchDef =>
    ({ id, name: t(zh, en), desc: t(dzh, den), hours, costCpsSec, effect });

// In list order: each opens when the one before it is done.
export const RESEARCH: readonly ResearchDef[] = [
    r('frozen_dough', '冷冻面团', 'Frozen Dough', '全部设备 ×1.2', 'All ovens ×1.2', 0.5, 600, { kind: 'tools', mult: 1.2 }),
    r('oven_control', '石窑温控', 'Stone Oven Control', '点击 ×2', 'Taps ×2', 1, 900, { kind: 'tap', mult: 2 }),
    r('cold_chain', '空运冷链', 'Cold Chain', '外卖车队 ×3', 'Delivery fleet ×3', 1, 1200, { kind: 'item', id: 'fleet', mult: 3 }),
    r('herb_blend', '香草配方', 'Herb Blend', '员工 ×1.2', 'Staff ×1.2', 1.5, 1500, { kind: 'staff', mult: 1.2 }),
    r('drone_nav', '无人机导航', 'Drone Navigation', '无人机效果 ×1.2', 'Drone rewards ×1.2', 2, 1800, { kind: 'golden', mult: 1.2 }),
    r('sourdough', '老面酵种', 'Sourdough Starter', '全部产量 ×1.1', 'All sales ×1.1', 2, 2400, { kind: 'global', mult: 1.1 }),
    r('cheese_cave', '芝士熟成窖', 'Cheese Cave', '中央厨房 ×2', 'Central kitchen ×2', 3, 3000, { kind: 'item', id: 'kitchen', mult: 2 }),
    r('smart_orders', '智能接单', 'Smart Orders', '全部产量 ×1.1', 'All sales ×1.1', 3, 3600, { kind: 'global', mult: 1.1 }),
    r('express', '极速外卖', 'Express Delivery', '外卖骑手 ×2', 'Delivery riders ×2', 4, 4200, { kind: 'item', id: 'rider', mult: 2 }),
    r('robot_arms', '机械臂', 'Robot Arms', '披萨工厂 ×2', 'Pizza factory ×2', 4, 4800, { kind: 'item', id: 'factory', mult: 2 }),
    r('vacuum_pack', '真空包装', 'Vacuum Packing', '离线收益 +10%', 'Idle earnings +10%', 5, 5400, { kind: 'offline', add: 0.1 }),
    r('solar_bake', '太阳能烘焙', 'Solar Baking', '太阳烤场 ×2', 'Solar ovens ×2', 5, 6000, { kind: 'item', id: 'solar', mult: 2 }),
    r('flavor_lab', '风味实验', 'Flavor Lab', '点击 ×1.5', 'Taps ×1.5', 6, 6600, { kind: 'tap', mult: 1.5 }),
    r('pizza_ai', '披萨 AI', 'Pizza AI', '全部产量 ×1.15', 'All sales ×1.15', 6, 7200, { kind: 'global', mult: 1.15 }),
    r('space_yeast', '太空酵母', 'Space Yeast', '轨道烤炉 ×2', 'Orbital oven ×2', 8, 7200, { kind: 'item', id: 'orbital', mult: 2 }),
    r('golden_crust', '黄金饼边', 'Golden Crust', '全部产量 ×1.25', 'All sales ×1.25', 8, 7200, { kind: 'global', mult: 1.25 }),
];

export const LAB = {
    // Opens once the central kitchen is owned.
    unlockTool: 'kitchen' as ItemId,
    // A known recipe (done in an earlier run) takes this share of the time
    // and the price.
    knownShare: 0.25,
    // Each step of the food scientist makes studies this much faster.
    scientistSpeedPerStep: 0.05,
    // Gems to finish now, per started 10 minutes left.
    gemsPer10Min: 1,
};

export function researchDef(id: string): ResearchDef | undefined {
    return RESEARCH.find(x => x.id === id);
}
