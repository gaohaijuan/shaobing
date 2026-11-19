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
    { id: 'firstSale', name: '今天的早饭钱', desc: '卖出第一个烧饼', check: { kind: 'lifetimeEarned', at: 1 } },
    { id: 'clicks', name: '铲子还没热', desc: '亲手卖出 100 次', check: { kind: 'lifetimeClicks', at: 100 } },
    { id: 'firstAuto', name: '老板终于坐下了', desc: '第一次有了自动收入', check: { kind: 'baseCps', at: 1e-9 } },
    { id: 'autoCps', name: '隔壁已经闻到了', desc: '自动产量达到每秒 1000', check: { kind: 'baseCps', at: 1000 } },
    { id: 'lifetime', name: '我真的只卖烧饼', desc: '生涯经营额达到 1 亿', check: { kind: 'lifetimeEarned', at: 1e8 } },
    { id: 'global', name: '这饼有点全球化', desc: '拥有一台全球级设备', check: { kind: 'toolTier', tier: 'global' } },
    { id: 'heritage', name: '祖传的是方法', desc: '完成第一次传承', check: { kind: 'prestigeCount', at: 1 } },
    { id: 'tycoon', name: '财经记者不敢相信', desc: '成为世界首富', check: { kind: 'tycoon' } },
];
