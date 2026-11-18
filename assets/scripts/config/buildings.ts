// Production buildings. Shared structure: count x baseCps x multipliers.
// tier groups buildings for route modifiers; chapter gates post-tycoon content.

export type BuildingId =
    | 'oven' | 'master' | 'bakery' | 'line' | 'chain'
    | 'factory' | 'delivery' | 'solar' | 'orbital';

export type BuildingTier = 'early' | 'mid' | 'global' | 'space';

export interface BuildingDef {
    id: BuildingId;
    name: string;
    desc: string;
    baseCost: number;
    baseCps: number;
    tier: BuildingTier;
    // Only purchasable after reaching the world-richest rank.
    afterTycoon?: boolean;
}

export const BUILDINGS: readonly BuildingDef[] = [
    { id: 'oven', name: '小烤炉', desc: '一次烤几张，朴素但管用', baseCost: 30, baseCps: 0.2, tier: 'early' },
    { id: 'master', name: '烧饼师傅', desc: '老师傅接手，出饼越来越稳', baseCost: 120, baseCps: 1.2, tier: 'early' },
    { id: 'bakery', name: '双层大烤房', desc: '多个炉门同时工作，烧饼成批出炉', baseCost: 1300, baseCps: 9, tier: 'early' },
    { id: 'line', name: '自动烤饼流水线', desc: '烧饼沿着传送带不断出炉', baseCost: 15000, baseCps: 55, tier: 'mid' },
    { id: 'chain', name: '烧饼连锁店', desc: '城市地图上一家接一家亮起来', baseCost: 180000, baseCps: 320, tier: 'mid' },
    { id: 'factory', name: '中央烧饼工厂', desc: '工厂承担主要生产规模', baseCost: 2.2e6, baseCps: 1900, tier: 'mid' },
    { id: 'delivery', name: '全球早餐配送网', desc: '地球上到处都是烧饼配送标记', baseCost: 3e7, baseCps: 12000, tier: 'global' },
    { id: 'solar', name: '沙漠太阳烤场', desc: '太阳每天上班，就是为了烤饼', baseCost: 4.5e8, baseCps: 80000, tier: 'global' },
    { id: 'orbital', name: '轨道烧饼工厂', desc: '烤炉搬上太空，给地球送早餐', baseCost: 8e9, baseCps: 560000, tier: 'space', afterTycoon: true },
];

export const BUILDING_IDS: readonly BuildingId[] = BUILDINGS.map(b => b.id);

export function buildingDef(id: BuildingId): BuildingDef {
    const def = BUILDINGS.find(b => b.id === id);
    if (!def) throw new Error(`unknown building ${id}`);
    return def;
}
