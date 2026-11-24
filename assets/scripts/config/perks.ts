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
    | { kind: 'startCoinsFrac'; frac: number }
    // One more upgrade card carried into every new run (content-v4 §7).
    | { kind: 'legacySlot' }
    // Dynasty bonuses (config/dynasty): each recipe point's production share,
    // and every world branch's bonus.
    | { kind: 'pointBonus'; mult: number }
    | { kind: 'worldBonus'; mult: number };

export interface PerkDef {
    id: string;
    branch: PerkBranch;
    name: string;
    desc: string;
    cost: number;
    requires?: string;
    effect: PerkEffect;
    // Node art when it is not perk_tile_<id> (a stand-in until its own tile
    // is drawn).
    tile?: string;
}

export const PERKS: readonly PerkDef[] = [
    { id: 'craft_hands', branch: 'craft', name: t('巧手', 'Nimble Hands'), desc: t('点击产量×3', 'Tap output ×3'), cost: 5, effect: { kind: 'tap', mult: 3 } },
    { id: 'craft_luck', branch: 'craft', name: t('福星高照', 'Lucky Star'), desc: t('礼物无人机出现频率×1.4', 'Gift drones come ×1.4 as often'), cost: 15, requires: 'craft_hands', effect: { kind: 'goldenInterval', mult: 0.7 } },
    { id: 'craft_long', branch: 'craft', name: t('好运连连', 'Lucky Streak'), desc: t('礼物无人机效果持续时间×2', 'Gift drone effects last ×2'), cost: 40, requires: 'craft_luck', effect: { kind: 'goldenDuration', mult: 2 } },
    { id: 'craft_zone', branch: 'craft', name: t('火候大师', 'Oven Master'), desc: t('每次点击额外卖出秒产的5%', 'Each tap also sells 5% of per-second output'), cost: 75, requires: 'craft_hands', effect: { kind: 'tapCps', share: 0.05 } },
    { id: 'craft_toss', branch: 'craft', name: t('翻饼绝技', 'Pizza Toss'), desc: t('点击产量×2', 'Tap output ×2'), cost: 20000, requires: 'craft_zone', effect: { kind: 'tap', mult: 2 } },
    { id: 'craft_regular', branch: 'craft', name: t('无人机常客', 'Drone Regulars'), desc: t('礼物无人机再×1.1常来', 'Gift drones come ×1.1 as often again'), cost: 100000, requires: 'craft_long', effect: { kind: 'goldenInterval', mult: 0.9 } },
    { id: 'craft_signature', branch: 'craft', name: t('招牌手艺', 'Signature Card'), desc: t('传承栏位+1：重新开张时带上本轮最贵的升级卡', '+1 legacy slot: your priciest upgrade card carries on'), cost: 300000, requires: 'craft_zone', effect: { kind: 'legacySlot' } },
    { id: 'craft_heat', branch: 'craft', name: t('炉火纯青', 'Perfect Heat'), desc: t('每次点击再多卖出秒产的2%', 'Each tap sells another 2% of per-second output'), cost: 300000, requires: 'craft_toss', effect: { kind: 'tapCps', share: 0.02 } },

    { id: 'ind_stove', branch: 'industry', name: t('祖传炉灶', 'Heirloom Oven'), desc: t('全部产量×1.5', 'All production ×1.5'), cost: 10, effect: { kind: 'global', mult: 1.5 } },
    { id: 'ind_night', branch: 'industry', name: t('夜班师傅', 'Night Shift'), desc: t('离线收益提高到75%', 'Offline earnings raised to 75%'), cost: 15, effect: { kind: 'offline', rate: 0.75 } },
    { id: 'ind_late', branch: 'industry', name: t('通宵营业', 'Open All Night'), desc: t('离线收益上限延长到16小时', 'Offline cap extended to 16 h'), cost: 40, requires: 'ind_night', effect: { kind: 'offline', capHours: 16 } },
    { id: 'ind_allday', branch: 'industry', name: t('全天候出炉', 'Around the Clock'), desc: t('离线收益100%，上限24小时', 'Offline earnings 100%, cap 24 h'), cost: 125, requires: 'ind_late', effect: { kind: 'offline', rate: 1, capHours: 24 } },
    { id: 'ind_franchise', branch: 'industry', name: t('连锁经营', 'Franchising'), desc: t('全部产量×1.25', 'All production ×1.25'), cost: 50000, requires: 'ind_stove', effect: { kind: 'global', mult: 1.25 } },
    { id: 'ind_bulk', branch: 'industry', name: t('批量采购', 'Bulk Buying'), desc: t('所有升级价格再-5%', 'All upgrades cost another 5% less'), cost: 200000, requires: 'ind_franchise', effect: { kind: 'levelCost', mult: 0.95 } },
    { id: 'ind_treasure', branch: 'industry', name: t('镇店之宝', 'House Treasure'), desc: t('传承栏位+1：再带上一张最贵的升级卡', '+1 legacy slot: one more priciest card carries on'), cost: 1000000, requires: 'ind_allday', effect: { kind: 'legacySlot' } },
    { id: 'ind_empire', branch: 'industry', name: t('餐饮帝国', 'Food Empire'), desc: t('全部产量×1.5', 'All production ×1.5'), cost: 1000000, requires: 'ind_bulk', effect: { kind: 'global', mult: 1.5 } },

    { id: 'ven_open', branch: 'venture', name: t('开张大吉', 'Grand Opening'), desc: t('开局手艺、小披萨炉、学徒直接25级', 'Start with Craft, Countertop Oven and Trainee at Lv.25'), cost: 5, effect: { kind: 'startLevels', tap: 25, items: { oven: 25, apprentice: 25 } } },
    { id: 'ven_regulars', branch: 'venture', name: t('老客户', 'Regulars'), desc: t('所有升级价格-15%', 'All upgrades cost 15% less'), cost: 20, effect: { kind: 'levelCost', mult: 0.85 } },
    { id: 'ven_manual', branch: 'venture', name: t('传家手册', 'Family Handbook'), desc: t('传承后保留一半手艺等级', 'Keep half your Craft level after passing on'), cost: 50, requires: 'ven_open', effect: { kind: 'keepTapLevel', share: 0.5 } },
    // A fixed head start, like Cookie Clicker's starter kit: carrying over a
    // share of the last run compounds once restarts come quickly.
    { id: 'ven_reopen', branch: 'venture', name: t('老店新开', 'Fresh Start'), desc: t('开局双层烤箱、和面机、披萨师傅直接25级', 'Start with Double-Deck Oven, Dough Mixer and Pizza Chef at Lv.25'), cost: 100, requires: 'ven_regulars', effect: { kind: 'startLevels', items: { doubleOven: 25, mixer: 25, master: 25 } } },
    { id: 'ven_chain', branch: 'venture', name: t('连锁开张', 'Chain Opening'), desc: t('开局石窑烤炉、传送带烤炉、收银员直接25级', 'Start with Stone Hearth Oven, Conveyor Oven and Cashier at Lv.25'), cost: 30000, requires: 'ven_reopen', effect: { kind: 'startLevels', items: { stoneOven: 25, tunnel: 25, cashier: 25 } } },
    { id: 'ven_mentor', branch: 'venture', name: t('师徒相传', "Master's Notes"), desc: t('传承后保留四分之三手艺等级', 'Keep 3/4 of your Craft level after passing on'), cost: 100000, requires: 'ven_manual', effect: { kind: 'keepTapLevel', share: 0.75 } },
    { id: 'ven_wholesale', branch: 'venture', name: t('批发渠道', 'Wholesale Deal'), desc: t('开局披萨流水线、外卖车队、面团大师直接25级', 'Start with Pizza Line, Delivery Fleet and Dough Master at Lv.25'), cost: 400000, requires: 'ven_chain', effect: { kind: 'startLevels', items: { line: 25, fleet: 25, pastry: 25 } } },
    { id: 'ven_menu', branch: 'venture', name: t('祖传菜单', 'Heritage Menu'), desc: t('传承栏位+1：再带上一张最贵的升级卡', '+1 legacy slot: one more priciest card carries on'), cost: 2000000, requires: 'ven_mentor', effect: { kind: 'legacySlot' } },
];

const BY_ID = new Map(PERKS.map(p => [p.id, p]));
export function perkDef(id: string): PerkDef | undefined {
    return BY_ID.get(id);
}
