// The owner's craft line (手艺): besides the craft level itself (config/items
// TAP), skills unlock at craft levels and are levelled separately. They give
// tapping its variety: lucky double and ten-fold taps, an active burst of
// automatic taps, a share of shop production per tap, rhythm combos that pay
// out when full, an apprentice who taps while you rest, taps that call the
// golden shaobing or keep its frenzy going. Reset with the run like every
// other level.

import { t } from './locale';
export type SkillId = 'double' | 'blaze' | 'shout' | 'crit' | 'combo' | 'helper' | 'lucky' | 'aroma' | 'burst';

export interface SkillDef {
    id: SkillId;
    name: string;
    desc: string;
    // Craft level that reveals the skill.
    unlockAt: number;
    baseCost: number;
    growth: number;
    maxLevel: number;
    // Effect gained per skill level, in the unit noted on each skill below.
    per: number;
}

export const SKILLS: readonly SkillDef[] = [
    // Chance per tap that the tap pays twice.
    { id: 'double', name: t('一铲双饼', 'Double Peel'), desc: t('运气好一铲出两张', 'Lucky 2-for-1 peel'), unlockAt: 10, baseCost: 300, growth: 1.3, maxLevel: 20, per: 0.025 },
    // Active: automatic taps for a while, then a cooldown (BLAZE below). Each
    // level adds `per` seconds; rate breakthroughs at BLAZE.rates.
    { id: 'blaze', name: t('火力全开', 'Full Blast'), desc: t('点按钮自动连点一阵', 'Auto-tap burst'), unlockAt: 15, baseCost: 1000, growth: 1.3, maxLevel: 20, per: 1.5 },
    // Each tap also earns this share of per-second production.
    { id: 'shout', name: t('招牌吆喝', 'Street Call'), desc: t('每次点击多卖份秒产', 'Taps sell cps too'), unlockAt: 25, baseCost: 5000, growth: 1.3, maxLevel: 20, per: 0.005 },
    // Chance per tap that the tap pays CRIT.mult times.
    { id: 'crit', name: t('金牌一铲', 'Golden Peel'), desc: t('偶尔一铲顶十铲', 'Sometimes ×10 taps'), unlockAt: 35, baseCost: 2e4, growth: 1.3, maxLevel: 20, per: 0.0025 },
    // Rhythm taps build a combo; this many more combo steps per level.
    { id: 'combo', name: t('手速连击', 'Quick Combo'), desc: t('连着快点越点越值', 'Fast taps add up'), unlockAt: 50, baseCost: 1.5e5, growth: 1.32, maxLevel: 20, per: 2 },
    // Taps per second the apprentice makes while the game is open.
    { id: 'helper', name: t('学徒代点', 'Trainee Taps'), desc: t('学徒在旁边替你点', 'Trainee taps too'), unlockAt: 75, baseCost: 3e6, growth: 1.32, maxLevel: 20, per: 0.5 },
    // Chance per tap to call the golden shaobing early.
    { id: 'lucky', name: t('金手指', 'Golden Touch'), desc: t('点着点着无人机就来', 'Taps call drones'), unlockAt: 100, baseCost: 8e7, growth: 1.4, maxLevel: 10, per: 0.0006 },
    // During a golden frenzy or a livestream, each tap adds this many seconds
    // to it (at most AROMA.maxExtendSec per buff).
    { id: 'aroma', name: t('饼香四溢', 'Sweet Aroma'), desc: t('爆发时点击能续时间', 'Taps extend frenzy'), unlockAt: 125, baseCost: 4e9, growth: 1.4, maxLevel: 10, per: 0.005 },
    // When a combo fills up it pays this many seconds of production per combo
    // step, then starts again.
    { id: 'burst', name: t('一气呵成', 'In One Breath'), desc: t('连击打满爆一大笔', 'Full combo pays big'), unlockAt: 150, baseCost: 1.5e11, growth: 1.4, maxLevel: 20, per: 0.00625 },
];

// 火力全开: lasts baseSec at level 1 plus SkillDef.per per further level.
// Its tap rate rises at the listed skill levels (breakthroughs). Watching a
// video starts it at the top level for trialSec, at most every trialCooldownSec.
export const BLAZE = {
    baseSec: 15,
    cooldownSec: 180,
    rates: [
        { level: 1, tapsPerSec: 5 },
        { level: 5, tapsPerSec: 6 },
        { level: 10, tapsPerSec: 7.5 },
        { level: 15, tapsPerSec: 9 },
        { level: 20, tapsPerSec: 10 },
    ],
    // 30 s, about a Lv.10 cast (producer 2026-11-30: a 5-minute trial at the
    // top rate cleared the whole street stall in under 3 minutes, and the
    // shop that follows felt stuck by comparison).
    trialSec: 30,
    trialCooldownSec: 1800,
};

export const CRIT = { mult: 10 };

export const AROMA = { maxExtendSec: 30 };

export const COMBO = {
    // Taps closer together than this keep the combo going.
    windowMs: 650,
    // Each combo step adds this much to the tap's value.
    perStep: 0.05,
};

// Icons until the craft skills get their own art (existing approved sprites).
export const SKILL_ICON: Record<SkillId, string> = {
    double: 'craft/skill_double',
    blaze: 'craft/skill_blaze',
    shout: 'craft/skill_shout',
    crit: 'craft/skill_crit',
    combo: 'craft/skill_combo',
    helper: 'craft/skill_helper',
    lucky: 'craft/skill_lucky',
    aroma: 'craft/skill_aroma',
    burst: 'craft/skill_burst',
};

// 火力全开 button, one picture per state (approved A1); not learned yet
// looks like cooling down.
export const BLAZE_BUTTON = { ready: 'craft/blaze_ready', running: 'craft/blaze_running', cooldown: 'craft/blaze_cooldown' };

const BY_ID = new Map(SKILLS.map(s => [s.id, s]));
export function skillDef(id: SkillId): SkillDef {
    return BY_ID.get(id)!;
}

export function isSkillId(id: string): id is SkillId {
    return BY_ID.has(id as SkillId);
}
