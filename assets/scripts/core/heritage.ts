import { PRESTIGE, RUSH_HOURS } from '../config/balance';
import { ITEMS, TAP } from '../config/items';
import { t } from '../config/locale';
import { PERKS, PerkBranch, perkCost, perkDef, PerkEffect } from '../config/perks';
import { ROUTES, RouteId } from '../config/routes';
import { formatNumber } from './format';
import { branchLevels, perkLevel, perkUnlocked, prestigeOwed, prestigeWorthwhile, recipeEarned } from './rules';
import { GameState } from './state';

// What the heritage (传承) panel shows. Pure so it can be tested without the
// engine; the view only lays it out.

// 'maxed' has every level; 'buyable' and 'short' can take another level,
// with or without the points for it; 'locked' waits for another recipe.
export type PerkState = 'maxed' | 'buyable' | 'short' | 'locked';

export interface PerkNode {
    id: string;
    name: string;
    level: number;
    maxLevel: number;
    // Recipe points for the next level; 0 once maxed.
    cost: number;
    state: PerkState;
    // What the recipe does at its level (empty before level 1), and after
    // the next one (empty once maxed).
    now: string;
    next: string;
    // For locked recipes: the branch's recipe levels needed, and owned now.
    unlockAt?: { need: number; have: number; branch: string };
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

const pct = (x: number) => `${+(x * 100).toFixed(1)}`;
const itemName = (id: string) => ITEMS.find(i => i.id === id)?.name ?? id;
// "A, B and C" / "A、B、C".
function list(names: string[]): string {
    return t(names.join('、'), names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names.join(''));
}

// One line for what a recipe (or dynasty bonus) does at a level.
export function perkEffectText(e: PerkEffect): string {
    switch (e.kind) {
        case 'tap': return t(`点击产量+${pct(e.mult - 1)}%`, `Tap output +${pct(e.mult - 1)}%`);
        case 'global': return t(`全部产量+${pct(e.mult - 1)}%`, `All production +${pct(e.mult - 1)}%`);
        case 'staff': return t(`员工产量+${pct(e.mult - 1)}%`, `Staff output +${pct(e.mult - 1)}%`);
        case 'tools': return t(`全部设备产量+${pct(e.mult - 1)}%`, `All ovens +${pct(e.mult - 1)}%`);
        case 'goldenInterval': return t(`礼物无人机多来${pct(1 / e.mult - 1)}%`, `Gift drones come ${pct(1 / e.mult - 1)}% more often`);
        case 'goldenDuration': return t(`礼物无人机效果延长${pct(e.mult - 1)}%`, `Gift drone effects last ${pct(e.mult - 1)}% longer`);
        case 'tapCps': return t(`每次点击多卖出秒产的${pct(e.share)}%`, `Each tap also sells ${pct(e.share)}% of per-second output`);
        case 'offlineAdd': return e.rate
            ? t(`离线收益+${pct(e.rate)}%`, `Offline earnings +${pct(e.rate)}%`)
            : t(`离线收益上限+${e.capHours ?? 0}小时`, `Offline cap +${e.capHours ?? 0} h`);
        case 'offline': return t(`离线收益上限${e.capHours ?? 0}小时`, `Offline cap ${e.capHours ?? 0} h`);
        case 'levelCost': return t(`所有升级价格-${pct(1 - e.mult)}%`, `All upgrades cost ${pct(1 - e.mult)}% less`);
        case 'keepTapLevel': return t(`传承后保留${pct(e.share)}%手艺等级`, `Keep ${pct(e.share)}% of your Craft level after passing on`);
        case 'startLevels': {
            const names = [...(e.tap ? [TAP.name] : []), ...Object.keys(e.items).map(itemName)];
            const level = e.tap ?? Object.values(e.items)[0] ?? 0;
            return t(`开局${list(names)}直接${level}级`, `Start with ${list(names)} at Lv.${level}`);
        }
        case 'legacySlot': return t(`传承栏位${e.slots}个：重新开张时带上本轮最贵的升级卡`, `${e.slots} legacy slot${e.slots > 1 ? 's' : ''}: your priciest upgrade cards carry on`);
        case 'rush': return t(`午市、晚市产量×${+(RUSH_HOURS.mult + e.add).toFixed(2)}`, `Lunch and dinner rush ×${+(RUSH_HOURS.mult + e.add).toFixed(2)}`);
        case 'study': return t(`研发速度+${pct(e.speed - 1)}%`, `Test kitchen studies ${pct(e.speed - 1)}% faster`);
        case 'worldBonus': return t(`全球分店加成+${pct(e.mult - 1)}%`, `World branch bonuses +${pct(e.mult - 1)}%`);
        case 'pointBonus': return t(`每个秘方点的加成×${e.mult}`, `Each recipe point adds ×${e.mult} as much`);
        case 'startCoinsFrac': return t(`开局带上上一轮经营额的${pct(e.frac)}%`, `Start with ${pct(e.frac)}% of last run's sales`);
    }
}

function perkState(state: GameState, id: string): PerkNode {
    const def = perkDef(id)!;
    const level = perkLevel(state, id);
    const unlocked = perkUnlocked(state, def);
    const maxed = level >= def.maxLevel;
    const cost = maxed ? 0 : perkCost(def, level);
    const s: PerkState = maxed ? 'maxed' : !unlocked ? 'locked' : cost <= state.perm.prestigePoints ? 'buyable' : 'short';
    return {
        id, name: def.name, level, maxLevel: def.maxLevel, cost, state: s,
        now: level > 0 ? perkEffectText(def.at(level)) : '',
        next: maxed ? '' : perkEffectText(def.at(level + 1)),
        unlockAt: !unlocked ? { need: def.unlockLevels ?? 0, have: branchLevels(state, def.branch), branch: BRANCH_TITLES[def.branch] } : undefined,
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
