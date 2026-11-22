import { t } from './locale';
import { ItemId, STAFF, ToolTier, TOOLS } from './items';

// Achievements are permanent. The first eight are the story set shown on the
// achievements page; the rest are generated milestones (gameplay-v3 §7). Every
// achievement reached is one review star, which the review cards turn into
// production (config/upgrades REVIEWS).

export type AchievementCheck =
    | { kind: 'lifetimeEarned'; at: number }
    | { kind: 'lifetimeClicks'; at: number }
    | { kind: 'baseCps'; at: number }
    | { kind: 'toolTier'; tier: ToolTier }
    | { kind: 'prestigeCount'; at: number }
    | { kind: 'tycoon' }
    | { kind: 'itemLevel'; id: ItemId; at: number }
    | { kind: 'dronesCaught'; at: number }
    | { kind: 'collection'; at: number };

export interface AchievementDef {
    id: string;
    name: string;
    desc: string;
    check: AchievementCheck;
}

export const STORY_ACHIEVEMENTS: readonly AchievementDef[] = [
    { id: 'firstSale', name: t('今天的午饭钱', "Today's Lunch Money"), desc: t('卖出第一张披萨', 'Sell your first pizza'), check: { kind: 'lifetimeEarned', at: 1 } },
    { id: 'clicks', name: t('铲子还没热', 'Peel Still Cold'), desc: t('亲手卖出 100 次', 'Sell 100 by hand'), check: { kind: 'lifetimeClicks', at: 100 } },
    { id: 'firstAuto', name: t('老板终于坐下了', 'The Boss Sits Down'), desc: t('第一次有了自动收入', 'Earn automatic income for the first time'), check: { kind: 'baseCps', at: 1e-9 } },
    { id: 'autoCps', name: t('隔壁已经闻到了', 'The Neighbors Can Smell It'), desc: t('自动产量达到每秒 1000', 'Reach 1,000 automatic per second'), check: { kind: 'baseCps', at: 1000 } },
    { id: 'lifetime', name: t('我真的只卖披萨', 'I Really Just Sell Pizza'), desc: t('生涯经营额达到 1 亿', 'Reach 100M career sales'), check: { kind: 'lifetimeEarned', at: 1e8 } },
    { id: 'global', name: t('这披萨有点全球化', 'Pizza Goes Global'), desc: t('拥有一台全球级设备', 'Own a global-tier oven'), check: { kind: 'toolTier', tier: 'global' } },
    { id: 'heritage', name: t('祖传的是方法', 'The Recipe Is the Legacy'), desc: t('完成第一次传承', 'Pass on your legacy once'), check: { kind: 'prestigeCount', at: 1 } },
    { id: 'tycoon', name: t('财经记者不敢相信', 'Finance Reporters in Disbelief'), desc: t('成为世界首富', "Become the world's richest"), check: { kind: 'tycoon' } },
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const LEVEL_TITLES = [t('入门', 'Starter'), t('熟手', 'Pro'), t('大师', 'Master'), t('传奇', 'Legend')];
export const MILESTONES = {
    toolLevels: [1, 50, 150, 300],
    staffLevels: [1, 50, 150],
    // Lifetime sales, with their display names (config has no number formatter).
    sales: [
        { at: 1e3, zh: '1千', en: '1K' }, { at: 1e6, zh: '100万', en: '1M' }, { at: 1e9, zh: '10亿', en: '1B' },
        { at: 1e12, zh: '1万亿', en: '1T' }, { at: 1e15, zh: '1000万亿', en: '1aa' }, { at: 1e18, zh: '100京', en: '1ab' },
        { at: 1e21, zh: '10垓', en: '1ac' }, { at: 1e24, zh: '1秭', en: '1ad' }, { at: 1e27, zh: '1000秭', en: '1ae' },
        { at: 1e30, zh: '100穰', en: '1af' },
    ],
    taps: [1e3, 1e4, 1e5],
    drones: [1, 7, 27, 77, 277],
    restarts: [5, 15, 40],
    pizzas: [4, 7],
};

function milestones(): AchievementDef[] {
    const out: AchievementDef[] = [];
    const M = MILESTONES;
    for (const d of TOOLS) {
        M.toolLevels.forEach((at, i) => out.push({
            id: `lv_${d.id}_${at}`, name: `${d.name} ${LEVEL_TITLES[i]}`,
            desc: t(`${d.name}升到 Lv.${at}`, `${d.name} to Lv.${at}`), check: { kind: 'itemLevel', id: d.id, at },
        }));
    }
    for (const d of STAFF) {
        M.staffLevels.forEach((at, i) => out.push({
            id: `lv_${d.id}_${at}`, name: `${d.name} ${LEVEL_TITLES[i]}`,
            desc: t(`${d.name}升到 Lv.${at}`, `${d.name} to Lv.${at}`), check: { kind: 'itemLevel', id: d.id, at },
        }));
    }
    M.sales.forEach((s, i) => out.push({
        id: `sold_${i + 1}`, name: t(`生意兴隆 ${ROMAN[i]}`, `Booming Business ${ROMAN[i]}`),
        desc: t(`生涯经营额达到 ${s.zh}`, `Reach ${s.en} career sales`), check: { kind: 'lifetimeEarned', at: s.at },
    }));
    M.taps.forEach((at, i) => out.push({
        id: `taps_${i + 1}`, name: t(`手不停 ${ROMAN[i]}`, `Busy Hands ${ROMAN[i]}`),
        desc: t(`亲手卖出 ${at} 次`, `Sell ${at.toLocaleString('en-US')} by hand`), check: { kind: 'lifetimeClicks', at },
    }));
    M.drones.forEach((at, i) => out.push({
        id: `drones_${i + 1}`, name: t(`空中快递 ${ROMAN[i]}`, `Drone Spotter ${ROMAN[i]}`),
        desc: t(`点中 ${at} 架礼物无人机`, `Catch ${at} gift drone${at > 1 ? 's' : ''}`), check: { kind: 'dronesCaught', at },
    }));
    M.restarts.forEach((at, i) => out.push({
        id: `restarts_${i + 1}`, name: t(`老字号 ${ROMAN[i]}`, `Old Hand ${ROMAN[i]}`),
        desc: t(`完成 ${at} 次传承`, `Pass on your legacy ${at} times`), check: { kind: 'prestigeCount', at },
    }));
    M.pizzas.forEach((at, i) => out.push({
        id: `pizzas_${i + 1}`, name: t(`披萨收藏家 ${ROMAN[i]}`, `Pizza Collector ${ROMAN[i]}`),
        desc: t(`图鉴收集 ${at} 款披萨`, `Collect ${at} pizzas`), check: { kind: 'collection', at },
    }));
    return out;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [...STORY_ACHIEVEMENTS, ...milestones()];

// Achievement list, opened from the collection dialog (placeholder look until
// popup-fx-art is approved). Mock-up coordinates in the R2 dialog body.
export const ACHIEVEMENT_LIST_TEXT = {
    title: t('成就', 'Achievements'),
    progress: (stars: number, total: number) => t(`好评星 ${stars}/${total}`, `Review stars ${stars}/${total}`),
    open: t('成就', 'Achievements'),
    ok: t('知道了', 'OK'),
};

export const ACHIEVEMENT_LIST_LAYOUT = {
    progress: { x: 45, y: 448, w: 630, h: 34 },
    // First row; the rest follow every rowStep.
    row: { x: 45, y: 488, w: 630, h: 62 },
    rowStep: 68,
    // Inside a row, relative to its top-left.
    badge: { x: 14, y: 9, w: 44, h: 44 },
    name: { x: 72, y: 4, w: 540, h: 30 },
    desc: { x: 72, y: 34, w: 540, h: 24 },
    bodyHeight: 590,
    // Not reached yet: a greyed card with readable grey text.
    lockedCard: '#CFC7BF',
    lockedText: '#8C7B6B',
};

export const ACHIEVEMENT_LIST_STYLE = {
    progress: { size: 24, color: '#552306', bold: true },
    name: { size: 23, color: '#552306', bold: true },
    desc: { size: 18, color: '#7A5A3A', bold: true },
};
