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
    stars: (n: number) => `★ ${n}`,
    nextReview: (at: number) => t(`集齐 ${at} ★ 解锁下一张好评卡`, `Next review upgrade at ${at} ★`),
    allReviews: t('好评卡已全部解锁', 'Every review upgrade unlocked'),
    bonus: (pct: number) => t(`五星好评：全部产量 +${pct}%`, `Five-Star Reviews: +${pct}% production`),
    noBonus: t('买好评卡，好评星就能加产量', 'Buy review upgrades to turn stars into production'),
    // A tapped badge, shown in the bottom bar.
    detail: (name: string, desc: string, done: boolean) => `${name}: ${desc}${done ? t('（已达成）', ' (done)') : ''}`,
};

// Approved U2 (docs/work-log/v3-slices layout.json U2), in design pixels on
// the 720-wide screen: every achievement as a badge in a scrolling grid of
// four, the review stars on top and what they add at the bottom.
export const ACHIEVEMENTS_PAGE = {
    panel: { x: 20.1, y: 158.8, w: 679.1, h: 1050.6 },
    plate: { x: 122.8, y: 116.4, w: 473.6, h: 85 },
    // Between the plate's laurels.
    title: { x: 262, y: 122, w: 196, h: 72 },
    infoBar: { x: 61.4, y: 219.3, w: 595.7, h: 113.7 },
    bigStar: { x: 83.6, y: 235.4, w: 83, h: 77 },
    infoRule: { x: 264.7, y: 239, w: 3.8, h: 73.5 },
    starCount: { x: 160, y: 240, w: 104, h: 66 },
    nextReview: { x: 280, y: 224, w: 366, h: 46 },
    track: { x: 280.8, y: 272.7, w: 356.6, h: 38.3 },
    fill: { x: 282.3, y: 274.2, w: 353.6, h: 34.5 },
    viewport: { x: 61.4, y: 348.5, w: 583.4, h: 622.8 },
    scrollTrack: { x: 644.3, y: 348.5, w: 15.3, h: 613.6 },
    thumb: { w: 10.7, h: 36.8 },
    // One row of four, then every rowPitch; inside a row, badges every
    // colPitch from `badge`, the lock over a badge not reached yet.
    row: { w: 583.4, h: 149.7 },
    rowPitch: 157.8,
    badge: { x: 15.3, y: 8.4, w: 132.5, h: 127 },
    colPitch: 140.2,
    lock: { x: 43, y: 81, w: 45.5, h: 47.6 },
    // A badge not reached yet is drawn grey (U2), lightly darkened.
    lockedTint: '#D0D0D0',
    bonusBar: { x: 61.4, y: 986, w: 595.7, h: 80.8 },
    bonusStar: { x: 79.8, y: 1009, w: 35.6, h: 34.1 },
    bonusStarPitch: 32.9,
    bonusRule: { x: 251, y: 1003.5, w: 3.1, h: 46 },
    bonusText: { x: 260.1, y: 996, w: 387.2, h: 64 },
    ok: { x: 195.1, y: 1078.5, w: 325.3, h: 93.5 },
    okText: { x: 214, y: 1086, w: 288, h: 72 },
};

export const ACHIEVEMENTS_STYLE = {
    title: { size: 38, color: '#FFF1D9', bold: true, outline: '#3B240E', outlineWidth: 1.5 },
    starCount: { size: 32, color: '#3C2213', bold: true },
    nextReview: { size: 23, color: '#3B2115', bold: true },
    bonus: { size: 22, color: '#402314', bold: true },
    ok: { size: 48, color: '#FFFDF1', bold: true, outline: '#1D5A12', outlineWidth: 2 },
};
