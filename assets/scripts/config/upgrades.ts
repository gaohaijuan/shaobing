import { BUILDINGS, BuildingId } from './buildings';
import { BUILDING_MILESTONES, COST_GROWTH, MILESTONE_COST_FACTOR } from './balance';

export type UpgradeEffect =
    | { kind: 'building'; target: BuildingId; mult: number }
    | { kind: 'click'; mult: number }
    // Each tap also yields this fraction of current production per second.
    | { kind: 'clickCps'; frac: number }
    | { kind: 'global'; mult: number }
    // target production x (1 + perSource x count of source)
    | { kind: 'synergy'; source: BuildingId; target: BuildingId; perSource: number }
    | { kind: 'upgradeCost'; mult: number };

export type UpgradeUnlock =
    | { kind: 'count'; building: BuildingId; count: number; also?: { building: BuildingId; count: number } }
    | { kind: 'earned'; amount: number };

export interface UpgradeDef {
    id: string;
    name: string;
    desc: string;
    cost: number;
    unlock: UpgradeUnlock;
    effect: UpgradeEffect;
}

const MILESTONE_NAMES: Record<BuildingId, string[]> = {
    oven: ['多炉同烤', '自动翻面技术', '恒温炉膛', '炉火纯青', '百炉齐开', '炉神附体'],
    master: ['老师傅标准化手册', '师徒结对', '一人看三炉', '闭眼擀面', '宗师出山', '烧饼武林盟主'],
    bakery: ['双门对开', '上下火联动', '分区控温', '烤房夜班制', '蒸汽回收', '烤房集群'],
    line: ['传送带提速', '机械臂刷酱', '全线联动', '无人车间', '灯火通明', '流水线之海'],
    chain: ['统一门头', '中央厨房配送', '会员积分卡', '早餐地图', '一城百店', '开遍全国'],
    factory: ['产线扩建', '智能排产', '三班倒', '超级面团库', '工厂之城', '产能爆表'],
    delivery: ['全球统一早餐时间', '跨洋保温箱', '无人机送饼', '早餐不打烊', '时差轮班', '全球热乎'],
    solar: ['聚光镜阵列', '沙丘烤盘', '正午加班', '日光直供', '追日支架', '太阳合伙人'],
    orbital: ['零重力擀面', '轨道投送舱', '卫星烤炉', '太空芝麻', '近地早餐环', '星际出饼'],
};

// Owning N of a building unlocks a x2 upgrade priced at a few buildings' worth,
// so "buy two more ovens, then double them" is always a near-term goal.
function milestoneUpgrades(): UpgradeDef[] {
    const list: UpgradeDef[] = [];
    for (const b of BUILDINGS) {
        BUILDING_MILESTONES.forEach((count, i) => {
            list.push({
                id: `${b.id}_m${count}`,
                name: MILESTONE_NAMES[b.id][i],
                desc: `${b.name}产量翻倍`,
                cost: Math.round(b.baseCost * Math.pow(COST_GROWTH, count) * MILESTONE_COST_FACTOR),
                unlock: { kind: 'count', building: b.id, count },
                effect: { kind: 'building', target: b.id, mult: 2 },
            });
        });
    }
    return list;
}

const SPECIAL_UPGRADES: UpgradeDef[] = [
    { id: 'click_1', name: '熟能生巧', desc: '点击产量翻倍', cost: 100, unlock: { kind: 'earned', amount: 50 }, effect: { kind: 'click', mult: 2 } },
    { id: 'click_2', name: '一铲十饼', desc: '点击产量×5', cost: 6000, unlock: { kind: 'earned', amount: 3000 }, effect: { kind: 'click', mult: 5 } },
    { id: 'click_3', name: '手感如风', desc: '每次点击额外获得每秒产量的1%', cost: 6e4, unlock: { kind: 'earned', amount: 3e4 }, effect: { kind: 'clickCps', frac: 0.01 } },
    { id: 'click_4', name: '人饼合一', desc: '每次点击额外获得每秒产量的2%', cost: 6e6, unlock: { kind: 'earned', amount: 3e6 }, effect: { kind: 'clickCps', frac: 0.02 } },
    { id: 'click_5', name: '铲出残影', desc: '每次点击额外获得每秒产量的3%', cost: 6e8, unlock: { kind: 'earned', amount: 3e8 }, effect: { kind: 'clickCps', frac: 0.03 } },
    { id: 'click_6', name: '一铲定乾坤', desc: '每次点击额外获得每秒产量的4%', cost: 6e10, unlock: { kind: 'earned', amount: 3e10 }, effect: { kind: 'clickCps', frac: 0.04 } },

    { id: 'global_1', name: '祖传酥皮配方', desc: '全店产量+10%', cost: 5e4, unlock: { kind: 'earned', amount: 2e4 }, effect: { kind: 'global', mult: 1.1 } },
    { id: 'global_2', name: '秘制酱料', desc: '全店产量+15%', cost: 5e6, unlock: { kind: 'earned', amount: 2e6 }, effect: { kind: 'global', mult: 1.15 } },
    { id: 'global_3', name: '百年老面', desc: '全店产量+20%', cost: 5e8, unlock: { kind: 'earned', amount: 2e8 }, effect: { kind: 'global', mult: 1.2 } },
    { id: 'global_4', name: '首富的早餐', desc: '全店产量+25%', cost: 5e11, unlock: { kind: 'earned', amount: 2e11 }, effect: { kind: 'global', mult: 1.25 } },

    { id: 'sesame', name: '芝麻精确投放', desc: '之后所有升级价格-10%', cost: 2e5, unlock: { kind: 'earned', amount: 1e5 }, effect: { kind: 'upgradeCost', mult: 0.9 } },

    { id: 'syn_master_oven', name: '师徒传帮带', desc: '每位烧饼师傅让小烤炉产量+2%', cost: 3000, unlock: { kind: 'count', building: 'master', count: 5, also: { building: 'oven', count: 10 } }, effect: { kind: 'synergy', source: 'master', target: 'oven', perSource: 0.02 } },
    { id: 'syn_chain_factory', name: '连锁供货协议', desc: '每家连锁店让中央工厂产量+1%', cost: 8e6, unlock: { kind: 'count', building: 'chain', count: 15, also: { building: 'factory', count: 1 } }, effect: { kind: 'synergy', source: 'chain', target: 'factory', perSource: 0.01 } },
    { id: 'syn_factory_bakery', name: '工厂技术反哺', desc: '每座中央工厂让双层大烤房产量+5%', cost: 6e7, unlock: { kind: 'count', building: 'factory', count: 10 }, effect: { kind: 'synergy', source: 'factory', target: 'bakery', perSource: 0.05 } },
];

export const UPGRADES: readonly UpgradeDef[] = [...SPECIAL_UPGRADES, ...milestoneUpgrades()];

const BY_ID = new Map(UPGRADES.map(u => [u.id, u]));
export function upgradeDef(id: string): UpgradeDef | undefined {
    return BY_ID.get(id);
}
