import { t } from './locale';
import { ItemId } from './items';

// Permanent upgrades bought with recipe points (秘方点). Branches are
// preferences, not exclusive classes: every perk can eventually be owned.

export type PerkBranch = 'craft' | 'industry' | 'venture';

export type PerkEffect =
    | { kind: 'tap'; mult: number }
    | { kind: 'goldenInterval'; mult: number }
    | { kind: 'goldenDuration'; mult: number }
    | { kind: 'tapCps'; share: number }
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
    { id: 'craft_hands', branch: 'craft', name: t('巧手', 'Nimble Hands'), desc: t('点击产量×3', 'Tap output ×3'), cost: 5, effect: { kind: 'tap', mult: 3 } },
    { id: 'craft_luck', branch: 'craft', name: t('福星高照', 'Lucky Star'), desc: t('礼物无人机出现频率×1.4', 'Gift drones come ×1.4 as often'), cost: 15, requires: 'craft_hands', effect: { kind: 'goldenInterval', mult: 0.7 } },
    { id: 'craft_long', branch: 'craft', name: t('好运连连', 'Lucky Streak'), desc: t('礼物无人机效果持续时间×2', 'Gift drone effects last ×2'), cost: 40, requires: 'craft_luck', effect: { kind: 'goldenDuration', mult: 2 } },
    { id: 'craft_zone', branch: 'craft', name: t('火候大师', 'Oven Master'), desc: t('每次点击额外卖出秒产的5%', 'Each tap also sells 5% of per-second output'), cost: 75, requires: 'craft_hands', effect: { kind: 'tapCps', share: 0.05 } },

    { id: 'ind_stove', branch: 'industry', name: t('祖传炉灶', 'Heirloom Oven'), desc: t('全部产量×1.5', 'All production ×1.5'), cost: 10, effect: { kind: 'global', mult: 1.5 } },
    { id: 'ind_night', branch: 'industry', name: t('夜班师傅', 'Night Shift'), desc: t('离线收益提高到75%', 'Offline earnings raised to 75%'), cost: 15, effect: { kind: 'offline', rate: 0.75 } },
    { id: 'ind_late', branch: 'industry', name: t('通宵营业', 'Open All Night'), desc: t('离线收益上限延长到8小时', 'Offline cap extended to 8 h'), cost: 40, requires: 'ind_night', effect: { kind: 'offline', capHours: 8 } },
    { id: 'ind_allday', branch: 'industry', name: t('全天候出炉', 'Around the Clock'), desc: t('离线收益100%，上限12小时', 'Offline earnings 100%, cap 12 h'), cost: 125, requires: 'ind_late', effect: { kind: 'offline', rate: 1, capHours: 12 } },

    { id: 'ven_open', branch: 'venture', name: t('开张大吉', 'Grand Opening'), desc: t('开局手艺、小披萨炉、学徒直接25级', 'Start with Craft, Countertop Oven and Trainee at Lv.25'), cost: 5, effect: { kind: 'startLevels', tap: 25, items: { oven: 25, apprentice: 25 } } },
    { id: 'ven_regulars', branch: 'venture', name: t('老客户', 'Regulars'), desc: t('所有升级价格-15%', 'All upgrades cost 15% less'), cost: 20, effect: { kind: 'levelCost', mult: 0.85 } },
    { id: 'ven_manual', branch: 'venture', name: t('传家手册', 'Family Handbook'), desc: t('传承后保留一半手艺等级', 'Keep half your Craft level after passing on'), cost: 50, requires: 'ven_open', effect: { kind: 'keepTapLevel', share: 0.5 } },
    // A fixed head start, like Cookie Clicker's starter kit: carrying over a
    // share of the last run compounds once restarts come quickly.
    { id: 'ven_reopen', branch: 'venture', name: t('老店新开', 'Fresh Start'), desc: t('开局双层烤箱、和面机、披萨师傅直接25级', 'Start with Double-Deck Oven, Dough Mixer and Pizza Chef at Lv.25'), cost: 100, requires: 'ven_regulars', effect: { kind: 'startLevels', items: { doubleOven: 25, mixer: 25, master: 25 } } },
];

const BY_ID = new Map(PERKS.map(p => [p.id, p]));
export function perkDef(id: string): PerkDef | undefined {
    return BY_ID.get(id);
}
