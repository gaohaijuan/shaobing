import { ToolTier } from './items';

// Per-run business route, chosen when starting over after the first prestige.

export type RouteId = 'takeout' | 'heritage' | 'export';

export interface RouteDef {
    id: RouteId;
    name: string;
    desc: string;
    // One line on the route card (R2).
    card: string;
    levelCostMult: number;
    tapMult: number;
    staffMult: number;
    goldenIntervalMult: number;
    tierMult: Partial<Record<ToolTier, number>>;
    // Tools of these tiers are listed from the start of the run.
    revealTiers: ToolTier[];
}

export const ROUTES: readonly RouteDef[] = [
    { id: 'takeout', name: '外卖路线', desc: '升级便宜15%，点击产量减半', card: '升级便宜15% · 点击减半', levelCostMult: 0.85, tapMult: 0.5, staffMult: 1, goldenIntervalMult: 1, tierMult: {}, revealTiers: [] },
    { id: 'heritage', name: '老字号路线', desc: '员工产量×2，金烧饼变少', card: '员工产量×2 · 金烧饼变少', levelCostMult: 1, tapMult: 1, staffMult: 2, goldenIntervalMult: 1.35, tierMult: {}, revealTiers: [] },
    { id: 'export', name: '出海路线', desc: '全球设备产量×1.5并提前亮相，前期设备产量×0.75', card: '全球设备×1.5 · 前期设备×0.75', levelCostMult: 1, tapMult: 1, staffMult: 1, goldenIntervalMult: 1, tierMult: { global: 1.5, early: 0.75 }, revealTiers: ['global'] },
];

export function routeDef(id: RouteId | null): RouteDef | undefined {
    return id ? ROUTES.find(r => r.id === id) : undefined;
}
