import { PRESTIGE } from '../config/balance';
import { t } from '../config/locale';
import { PERKS, PerkBranch, perkDef } from '../config/perks';
import { ROUTES, RouteId } from '../config/routes';
import { formatNumber } from './format';
import { prestigeOwed, prestigeWorthwhile, recipeEarned } from './rules';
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


function advice(gain: number, claimed: number, need: string): string {
    if (gain < 1) {
        return claimed === 0
            ? t(`再赚${need}经营额，就能领到第一点秘方`, `Sell ${need} more to earn your first recipe point`)
            : t(`再赚${need}经营额，就能多领一点秘方`, `Sell ${need} more to earn another recipe point`);
    }
    if (prestigeWorthwhile(gain, claimed)) return t('现在传承很划算！', 'Passing on now is a great deal!');
    if (claimed === 0) return t(`建议攒到${PRESTIGE.advisedFirst}点再传承，开局更快`, `Wait for ${PRESTIGE.advisedFirst} points before passing on for a faster start`);
    return t('收获还不多，再经营一会儿更划算', 'Not much to gain yet. Keep going a little longer');
}

const BRANCH_TITLES: Record<PerkBranch, string> = t(
    { craft: '手艺', industry: '实业', venture: '创业' },
    { craft: 'Craft', industry: 'Industry', venture: 'Venture' },
);
const BRANCHES: readonly PerkBranch[] = ['craft', 'industry', 'venture'];

export const KEEPS = t(['秘方点', '秘方', '成就', '生涯成绩'], ['Recipe points', 'Recipes', 'Achievements', 'Career stats']);
export const RESETS = t(['金币', '手艺', '设备', '员工'], ['Coins', 'Craft', 'Ovens', 'Staff']);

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
    const earned = recipeEarned(state);
    const owed = prestigeOwed(earned);
    const gain = Math.max(0, owed - perm.prestigeClaimed);
    const prevAt = Math.pow(owed, 1 / PRESTIGE.exponent) * PRESTIGE.divisor;
    const nextAt = Math.pow(owed + 1, 1 / PRESTIGE.exponent) * PRESTIGE.divisor;
    const pct = (points: number) => Math.round(points * PRESTIGE.cpsPerPoint * 100);
    return {
        points: perm.prestigePoints,
        claimed: perm.prestigeClaimed,
        bonusPct: pct(perm.prestigeClaimed),
        bonusAfterPct: pct(perm.prestigeClaimed + gain),
        gain,
        canPrestige: gain >= 1,
        nextPointNeed: Math.max(0, nextAt - earned),
        nextPointProgress: Math.min(1, Math.max(0, (earned - prevAt) / (nextAt - prevAt))),
        keeps: KEEPS,
        resets: RESETS,
        columns: BRANCHES.map(branch => ({
            branch,
            title: BRANCH_TITLES[branch],
            perks: PERKS.filter(p => p.branch === branch).map(p => perkState(state, p.id)),
        })),
        choosesRoute: perm.prestigeCount >= 1,
        advice: advice(gain, perm.prestigeClaimed, formatNumber(Math.max(0, nextAt - earned))),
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
