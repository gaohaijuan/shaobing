import { PRESTIGE } from '../config/balance';
import { PERKS, PerkBranch, perkDef } from '../config/perks';
import { ROUTES, RouteId } from '../config/routes';
import { formatNumber } from './format';
import { prestigeOwed } from './rules';
import { GameState } from './state';

// What the heritage (传承) panel shows. Pure so it can be tested without the
// engine; the view only lays it out.

export type PerkState = 'owned' | 'buyable' | 'short' | 'locked';

export interface PerkNode {
    id: string;
    name: string;
    desc: string;
    cost: number;
    state: PerkState;
    // For locked perks: the perk that has to be bought first.
    requiresName?: string;
}

export interface PerkColumn {
    branch: PerkBranch;
    title: string;
    perks: PerkNode[];
}

export interface HeritageView {
    points: number;
    claimed: number;
    // Production bonus from all claimed points, now and after prestiging, in %.
    bonusPct: number;
    bonusAfterPct: number;
    gain: number;
    canPrestige: boolean;
    // Lifetime earnings still needed for the next point, and progress toward it.
    nextPointNeed: number;
    nextPointProgress: number;
    keeps: string[];
    resets: string[];
    columns: PerkColumn[];
    // The first start-over keeps the default shop; later ones pick a route.
    choosesRoute: boolean;
    // One line of advice on whether starting over now is worth it.
    advice: string;
}

// A start-over pays off once it at least adds half of what is already
// claimed; the very first one needs a few points to buy a starter perk set.
const FIRST_PRESTIGE_ADVISED = 3;
const WORTHWHILE_SHARE = 0.5;

function advice(gain: number, claimed: number, need: string): string {
    if (gain < 1) return `再赚${need}经营额，就能领到第一点秘方`;
    if (claimed === 0 && gain < FIRST_PRESTIGE_ADVISED) return `建议攒到${FIRST_PRESTIGE_ADVISED}点再传承，开局更快`;
    if (claimed > 0 && gain < claimed * WORTHWHILE_SHARE) return '收获还不多，再经营一会儿更划算';
    return '现在传承很划算！';
}

const BRANCH_TITLES: Record<PerkBranch, string> = { craft: '手艺', industry: '实业', venture: '创业' };
const BRANCHES: readonly PerkBranch[] = ['craft', 'industry', 'venture'];

export const KEEPS = ['秘方点', '秘方', '成就', '生涯成绩'];
export const RESETS = ['金币', '手艺', '设备', '员工'];

function perkState(state: GameState, id: string): PerkNode {
    const def = perkDef(id)!;
    const owned = state.perm.perks.includes(id);
    const unlocked = !def.requires || state.perm.perks.includes(def.requires);
    let s: PerkState = 'owned';
    if (!owned) s = !unlocked ? 'locked' : def.cost <= state.perm.prestigePoints ? 'buyable' : 'short';
    return {
        id, name: def.name, desc: def.desc, cost: def.cost, state: s,
        requiresName: !owned && !unlocked ? perkDef(def.requires!)?.name : undefined,
    };
}

export function heritageView(state: GameState): HeritageView {
    const perm = state.perm;
    const owed = prestigeOwed(perm.lifetimeEarned);
    const gain = Math.max(0, owed - perm.prestigeClaimed);
    const prevAt = Math.pow(owed, 3) * PRESTIGE.divisor;
    const nextAt = Math.pow(owed + 1, 3) * PRESTIGE.divisor;
    const pct = (points: number) => Math.round(points * PRESTIGE.cpsPerPoint * 100);
    return {
        points: perm.prestigePoints,
        claimed: perm.prestigeClaimed,
        bonusPct: pct(perm.prestigeClaimed),
        bonusAfterPct: pct(perm.prestigeClaimed + gain),
        gain,
        canPrestige: gain >= 1,
        nextPointNeed: Math.max(0, nextAt - perm.lifetimeEarned),
        nextPointProgress: Math.min(1, Math.max(0, (perm.lifetimeEarned - prevAt) / (nextAt - prevAt))),
        keeps: KEEPS,
        resets: RESETS,
        columns: BRANCHES.map(branch => ({
            branch,
            title: BRANCH_TITLES[branch],
            perks: PERKS.filter(p => p.branch === branch).map(p => perkState(state, p.id)),
        })),
        choosesRoute: perm.prestigeCount >= 1,
        advice: advice(gain, perm.prestigeClaimed, formatNumber(Math.max(0, nextAt - perm.lifetimeEarned))),
    };
}

export interface RouteOption {
    id: RouteId;
    name: string;
    desc: string;
    card: string;
}

export function routeOptions(): RouteOption[] {
    return ROUTES.map(r => ({ id: r.id, name: r.name, desc: r.desc, card: r.card }));
}
