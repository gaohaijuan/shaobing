import { t } from './locale';
import { ToolTier } from './items';

// First achievement set (gameplay.md 8.1). Achievements are permanent; rewards
// for reaching a number of them are still to be designed.

export type AchievementCheck =
    | { kind: 'lifetimeEarned'; at: number }
    | { kind: 'lifetimeClicks'; at: number }
    | { kind: 'baseCps'; at: number }
    | { kind: 'toolTier'; tier: ToolTier }
    | { kind: 'prestigeCount'; at: number }
    | { kind: 'tycoon' };

export interface AchievementDef {
    id: string;
    name: string;
    desc: string;
    check: AchievementCheck;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
    { id: 'firstSale', name: t('今天的午饭钱', "Today's Lunch Money"), desc: t('卖出第一张披萨', 'Sell your first pizza'), check: { kind: 'lifetimeEarned', at: 1 } },
    { id: 'clicks', name: t('铲子还没热', 'Peel Still Cold'), desc: t('亲手卖出 100 次', 'Sell 100 by hand'), check: { kind: 'lifetimeClicks', at: 100 } },
    { id: 'firstAuto', name: t('老板终于坐下了', 'The Boss Sits Down'), desc: t('第一次有了自动收入', 'Earn automatic income for the first time'), check: { kind: 'baseCps', at: 1e-9 } },
    { id: 'autoCps', name: t('隔壁已经闻到了', 'The Neighbors Can Smell It'), desc: t('自动产量达到每秒 1000', 'Reach 1,000 automatic per second'), check: { kind: 'baseCps', at: 1000 } },
    { id: 'lifetime', name: t('我真的只卖披萨', 'I Really Just Sell Pizza'), desc: t('生涯经营额达到 1 亿', 'Reach 100M career sales'), check: { kind: 'lifetimeEarned', at: 1e8 } },
    { id: 'global', name: t('这披萨有点全球化', 'Pizza Goes Global'), desc: t('拥有一台全球级设备', 'Own a global-tier oven'), check: { kind: 'toolTier', tier: 'global' } },
    { id: 'heritage', name: t('祖传的是方法', 'The Recipe Is the Legacy'), desc: t('完成第一次传承', 'Pass on your legacy once'), check: { kind: 'prestigeCount', at: 1 } },
    { id: 'tycoon', name: t('财经记者不敢相信', 'Finance Reporters in Disbelief'), desc: t('成为世界首富', "Become the world's richest"), check: { kind: 'tycoon' } },
];

// Achievement list, opened from the collection dialog (placeholder look until
// popup-fx-art is approved). Mock-up coordinates in the R2 dialog body.
export const ACHIEVEMENT_LIST_TEXT = {
    title: t('成就', 'Achievements'),
    progress: (done: number, total: number) => `已达成 ${done}/${total}`,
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
