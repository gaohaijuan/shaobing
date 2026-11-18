import { BuildingTier } from './buildings';

// Per-run business route, chosen when starting over after the first prestige.

export type RouteId = 'takeout' | 'heritage' | 'export';

export interface RouteDef {
    id: RouteId;
    name: string;
    desc: string;
    buildingCostMult: number;
    clickMult: number;
    goldenIntervalMult: number;
    tierMult: Partial<Record<BuildingTier, number>>;
    // Buildings of these tiers become visible from the start of the run.
    revealTiers: BuildingTier[];
}

export const ROUTES: readonly RouteDef[] = [
    { id: 'takeout', name: '外卖路线', desc: '设施便宜15%，点击产量减半', buildingCostMult: 0.85, clickMult: 0.5, goldenIntervalMult: 1, tierMult: {}, revealTiers: [] },
    { id: 'heritage', name: '老字号路线', desc: '前期设施产量×2，金烧饼变少', buildingCostMult: 1, clickMult: 1, goldenIntervalMult: 1.35, tierMult: { early: 2 }, revealTiers: [] },
    { id: 'export', name: '出海路线', desc: '全球设施产量×1.5并提前亮相，前期设施产量×0.75', buildingCostMult: 1, clickMult: 1, goldenIntervalMult: 1, tierMult: { global: 1.5, early: 0.75 }, revealTiers: ['global'] },
];

export function routeDef(id: RouteId | null): RouteDef | undefined {
    return id ? ROUTES.find(r => r.id === id) : undefined;
}
