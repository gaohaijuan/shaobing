import { ItemId } from './items';

// Permanent upgrades bought with recipe points (秘方点). Branches are
// preferences, not exclusive classes: every perk can eventually be owned.

export type PerkBranch = 'craft' | 'industry' | 'venture';

export type PerkEffect =
    | { kind: 'tap'; mult: number }
    | { kind: 'goldenInterval'; mult: number }
    | { kind: 'goldenDuration'; mult: number }
    | { kind: 'heatZone'; widen: number; critAdd: number }
    | { kind: 'global'; mult: number }
    | { kind: 'offline'; rate?: number; capHours?: number }
    | { kind: 'startLevels'; tap?: number; items: Partial<Record<ItemId, number>> }
    | { kind: 'levelCost'; mult: number }
    | { kind: 'keepTapLevel'; share: number }
    | { kind: 'startCoinsFrac'; frac: number };

export interface PerkDef {
    id: string;
    branch: PerkBranch;
    name: string;
    desc: string;
    cost: number;
    requires?: string;
    effect: PerkEffect;
}

export const PERKS: readonly PerkDef[] = [
    { id: 'craft_hands', branch: 'craft', name: '巧手', desc: '点击产量翻倍', cost: 1, effect: { kind: 'tap', mult: 2 } },
    { id: 'craft_luck', branch: 'craft', name: '福星高照', desc: '金烧饼出现得更频繁', cost: 3, requires: 'craft_hands', effect: { kind: 'goldenInterval', mult: 0.85 } },
    { id: 'craft_long', branch: 'craft', name: '好运连连', desc: '金烧饼效果持续时间×1.5', cost: 8, requires: 'craft_luck', effect: { kind: 'goldenDuration', mult: 1.5 } },
    { id: 'craft_zone', branch: 'craft', name: '火候大师', desc: '金黄区变宽，暴击倍率+1', cost: 15, requires: 'craft_hands', effect: { kind: 'heatZone', widen: 0.08, critAdd: 1 } },

    { id: 'ind_stove', branch: 'industry', name: '祖传炉灶', desc: '全部产量+25%', cost: 2, effect: { kind: 'global', mult: 1.25 } },
    { id: 'ind_night', branch: 'industry', name: '夜班师傅', desc: '离线收益提高到75%', cost: 3, effect: { kind: 'offline', rate: 0.75 } },
    { id: 'ind_late', branch: 'industry', name: '通宵营业', desc: '离线收益上限延长到8小时', cost: 8, requires: 'ind_night', effect: { kind: 'offline', capHours: 8 } },
    { id: 'ind_allday', branch: 'industry', name: '全天候出饼', desc: '离线收益100%，上限12小时', cost: 25, requires: 'ind_late', effect: { kind: 'offline', rate: 1, capHours: 12 } },

    { id: 'ven_open', branch: 'venture', name: '开张大吉', desc: '开局手艺10级、小烤炉10级、学徒5级', cost: 1, effect: { kind: 'startLevels', tap: 10, items: { oven: 10, apprentice: 5 } } },
    { id: 'ven_regulars', branch: 'venture', name: '老客户', desc: '所有升级价格-7%', cost: 4, effect: { kind: 'levelCost', mult: 0.93 } },
    { id: 'ven_manual', branch: 'venture', name: '传家手册', desc: '传承后保留一半手艺等级', cost: 10, requires: 'ven_open', effect: { kind: 'keepTapLevel', share: 0.5 } },
    { id: 'ven_reopen', branch: 'venture', name: '老店新开', desc: '开局获得上一轮经营额的1%作为本钱', cost: 20, requires: 'ven_regulars', effect: { kind: 'startCoinsFrac', frac: 0.01 } },
];

const BY_ID = new Map(PERKS.map(p => [p.id, p]));
export function perkDef(id: string): PerkDef | undefined {
    return BY_ID.get(id);
}
