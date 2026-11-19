// The owner's craft line (手艺): besides the craft level itself (config/items
// TAP), skills unlock at craft levels and are levelled separately. They give
// tapping its variety: lucky double taps, a share of shop production per tap,
// rhythm combos, an apprentice who taps while you rest, and taps that call the
// golden shaobing. Reset with the run like every other level.

export type SkillId = 'double' | 'shout' | 'combo' | 'helper' | 'lucky';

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
    { id: 'double', name: '一铲双饼', desc: '运气好一铲出两张', unlockAt: 10, baseCost: 300, growth: 1.3, maxLevel: 20, per: 0.025 },
    // Each tap also earns this share of per-second production.
    { id: 'shout', name: '招牌吆喝', desc: '每次点击多卖份秒产', unlockAt: 25, baseCost: 5000, growth: 1.3, maxLevel: 20, per: 0.005 },
    // Rhythm taps build a combo; this many more combo steps per level.
    { id: 'combo', name: '手速连击', desc: '连着快点越点越值', unlockAt: 50, baseCost: 1.5e5, growth: 1.32, maxLevel: 20, per: 2 },
    // Taps per second the apprentice makes while the game is open.
    { id: 'helper', name: '学徒代点', desc: '你歇着学徒替你点', unlockAt: 75, baseCost: 3e6, growth: 1.32, maxLevel: 20, per: 0.5 },
    // Chance per tap to call the golden shaobing early.
    { id: 'lucky', name: '金手指', desc: '点着点着金饼就来', unlockAt: 100, baseCost: 8e7, growth: 1.4, maxLevel: 10, per: 0.0006 },
];

export const COMBO = {
    // Taps closer together than this keep the combo going.
    windowMs: 650,
    // Each combo step adds this much to the tap's value.
    perStep: 0.05,
};

// Icons until the craft skills get their own art (existing approved sprites).
export const SKILL_ICON: Record<SkillId, string> = {
    double: 'perks/craft_hands',
    shout: 'ui/icon_megaphone',
    combo: 'perks/craft_zone',
    helper: 'icons/apprentice',
    lucky: 'perks/craft_long',
};

const BY_ID = new Map(SKILLS.map(s => [s.id, s]));
export function skillDef(id: SkillId): SkillDef {
    return BY_ID.get(id)!;
}

export function isSkillId(id: string): id is SkillId {
    return BY_ID.has(id as SkillId);
}
