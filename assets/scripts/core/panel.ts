import { BLAZE, SKILLS, SkillDef } from '../config/craft';
import { BONDS, BOND_TIERS, ItemDef, ItemId, STAFF, TAP, TOOLS } from '../config/items';
import { formatNumber } from './format';
import {
    affordableLevels, blazeRate, blazeSeconds, bondTier, breakthroughCount, holdTapsPerSec, isItemVisible, isSkillVisible, levelCost,
    nextBreakthrough, previewRates, RateContext, skillEffect, staffSteps, Target,
} from './rules';
import { GameState } from './state';

// What each row of the upgrade panels shows (growth system v1.2): current
// efficiency, efficiency after the next level, breakthrough highlight, staff
// bonus and bond status. Pure so it can be tested without the engine.

export type PanelTab = 'craft' | 'tools' | 'staff';

export interface PanelRow {
    target: Target;
    name: string;
    level: number;
    // e.g. "每秒 0.2" / "每次点击 3"
    now: string;
    // e.g. "升级后 0.4" or "突破！0.8（×2）"
    next: string;
    breakthrough: boolean;
    // Third line: staff bonus, next craft breakthrough, or bond status.
    extra: string;
    cost: number;
    affordable: boolean;
    // Skills stop at their top level.
    maxed: boolean;
}

export interface LockedRow {
    // What it unlocks, so the view can show its silhouette.
    target: Target;
    name: string;
    hint: string;
}

export interface Panel {
    rows: PanelRow[];
    locked: LockedRow | null;
}

function bondText(state: GameState, id: ItemId): string {
    const bond = BONDS.find(b => b.staff === id || b.tool === id);
    if (!bond) return '';
    const tier = bondTier(state, bond);
    const partner = bond.staff === id ? bond.tool : bond.staff;
    const partnerDef = [...TOOLS, ...STAFF].find(d => d.id === partner)!;
    const partnerName = partnerDef.shortName ?? partnerDef.name;
    const next = BOND_TIERS[tier];
    // Rows fit about 12 characters per line, so the bond name lives in the
    // detail view; here only the actionable part.
    if (next === undefined) return `羁绊已满×${Math.pow(2, tier)}`;
    // "羁绊：学徒Lv.25×2" before the first tier, "羁绊×2→学徒Lv.100" after.
    if (tier === 0) return `羁绊：${partnerName}Lv.${next}×2`;
    return `羁绊×${Math.pow(2, tier)}→${partnerName}Lv.${next}`;
}

function staffBonusText(def: ItemDef, level: number): string {
    const b = def.bonus!;
    const fmt = (steps: number) => {
        if (b.kind === 'offline') return `+${Math.round(b.per * steps * 100)}%`;
        return `×${(1 + b.per * steps).toFixed(2).replace(/\.?0+$/, '')}`;
    };
    const steps = staffSteps(level);
    const after = staffSteps(level + 1);
    if (after > steps) return `${def.bonusText}${steps > 0 ? fmt(steps) : ''}→${fmt(after)}`;
    const next = nextBreakthrough(level);
    return `${def.bonusText}${fmt(steps)} Lv.${next.level}再升`;
}

function nextText(before: number, after: number, level: number): { text: string; breakthrough: boolean } {
    const nb = nextBreakthrough(level);
    if (nb.level === level + 1) return { text: `突破！${formatNumber(after)}×${nb.mult}`, breakthrough: true };
    // Large numbers often round to the same display ("1076万 -> 1076万"),
    // which reads as "upgrading does nothing"; show the gain instead.
    if (formatNumber(after) === formatNumber(before)) return { text: `升级后 +${formatNumber(after - before)}`, breakthrough: false };
    return { text: `升级后 ${formatNumber(after)}`, breakthrough: false };
}

// "now -> next" wording per skill, in the 12-character column.
function skillTexts(def: SkillDef, value: number, next: number): { now: string; next: string } {
    const pct = (v: number) => `${+(v * 100).toFixed(2)}%`;
    const num = (v: number) => `${+v.toPrecision(3)}`;
    switch (def.id) {
        case 'double': return { now: `双饼几率 ${pct(value)}`, next: `升级后 ${pct(next)}` };
        case 'blaze': return { now: '', next: '' };
        case 'shout': return { now: `点击加秒产 ${pct(value)}`, next: `升级后 ${pct(next)}` };
        case 'crit': return { now: `十倍几率 ${pct(value)}`, next: `升级后 ${pct(next)}` };
        case 'combo': return { now: `连击上限 ${value}段`, next: `升级后 ${next}段` };
        case 'helper': return { now: `每秒代点 ${value}次`, next: `升级后 ${next}次` };
        case 'lucky': return { now: `引金饼 ${pct(value)}`, next: `升级后 ${pct(next)}` };
        case 'aroma': return { now: `每点续爆发${num(value)}秒`, next: `升级后 ${num(next)}秒` };
        case 'burst': return { now: `满连每段${num(value)}秒产`, next: `升级后 ${num(next)}秒产` };
    }
}

// 火力全开: duration and rate now; the next level's duration, or its rate
// breakthrough.
function blazeTexts(level: number): { now: string; next: string; breakthrough: boolean } {
    const now = level > 0 ? `连点${blazeSeconds(level)}秒 ${blazeRate(level)}次/秒` : `连点 ${blazeRate(1)}次/秒`;
    const up = blazeRate(level + 1) > blazeRate(level) && level > 0;
    if (up) return { now, next: `突破！${blazeRate(level + 1)}次/秒`, breakthrough: true };
    return { now, next: `${level > 0 ? '升级后' : '学会后'} ${blazeSeconds(level + 1)}秒`, breakthrough: false };
}

// Craft's third line: the next production share, else the hold rate the
// next breakthrough brings, else the next breakthrough.
function craftExtra(state: GameState): string {
    const level = state.run.tapLevel;
    const nb = nextBreakthrough(level);
    const share = TAP.cpsShareAt.find(s => s.level > level);
    if (share && share.level <= nb.level + 25) return `Lv.${share.level}：点击加${Math.round(share.share * 100)}%秒产`;
    const hold = holdTapsPerSec(state);
    const next = holdTapsPerSec({ ...state, run: { ...state.run, tapLevel: nb.level } });
    if (next > hold) return `Lv.${nb.level}长按${+next.toFixed(1)}下/秒`;
    return `下次突破Lv.${nb.level} ×${nb.mult}`;
}

function craftPanel(state: GameState, ctx: RateContext, click: number): Panel {
    const level = state.run.tapLevel;
    const after = previewRates(state, ctx, 'tap', 1).click;
    const n = nextText(click, after, level);
    const extra = craftExtra(state);
    const cost = levelCost(state, 'tap', 1);
    const rows: PanelRow[] = [{
        target: 'tap', name: TAP.name, level,
        now: `每次点击 ${formatNumber(click)}`, next: n.text, breakthrough: n.breakthrough,
        extra, cost, affordable: cost <= state.run.coins, maxed: false,
    }];
    let locked: LockedRow | null = null;
    for (const def of SKILLS) {
        if (!isSkillVisible(state, def)) {
            locked = locked ?? { target: def.id, name: def.name, hint: `${TAP.name}升到Lv.${def.unlockAt}后学会` };
            continue;
        }
        const lv = state.run.skills[def.id];
        const maxed = lv >= def.maxLevel;
        const t = def.id === 'blaze' ? blazeTexts(lv) : { ...skillTexts(def, skillEffect(state, def.id), skillEffect(state, def.id, 1)), breakthrough: false };
        const skillCost = levelCost(state, def.id, 1);
        rows.push({
            target: def.id, name: def.name, level: lv,
            now: t.now, next: maxed ? '已满级' : lv === 0 ? t.next.replace('升级后', '学会后') : t.next,
            breakthrough: t.breakthrough && !maxed, extra: def.id === 'blaze' ? `冷却${BLAZE.cooldownSec / 60}分钟 可看视频试用` : def.desc,
            cost: skillCost, affordable: !maxed && skillCost <= state.run.coins, maxed,
        });
    }
    return { rows, locked };
}

export function buildPanel(state: GameState, ctx: RateContext, tab: PanelTab, now: { click: number; perItem: Record<ItemId, number> }): Panel {
    if (tab === 'craft') return craftPanel(state, ctx, now.click);

    const line = tab === 'tools' ? TOOLS : STAFF;
    const rows: PanelRow[] = [];
    let locked: LockedRow | null = null;
    for (const def of line) {
        if (!isItemVisible(state, def)) {
            if (!locked && !(def.afterTycoon && state.perm.tycoonAt === null)) {
                const prev = line[line.indexOf(def) - 1];
                locked = { target: def.id, name: '？？？', hint: prev ? `${prev.name}升到Lv.1后出现` : '即将出现' };
            }
            continue;
        }
        const level = state.run.levels[def.id];
        const after = previewRates(state, ctx, def.id, 1).perItem[def.id];
        const n = level === 0 ? { text: `获得后 ${formatNumber(after)}`, breakthrough: false } : nextText(now.perItem[def.id], after, level);
        const extra = def.line === 'staff' ? staffBonusText(def, level) : bondText(state, def.id);
        const cost = levelCost(state, def.id, 1);
        rows.push({
            target: def.id, name: def.name, level,
            now: `每秒 ${formatNumber(now.perItem[def.id])}`, next: n.text, breakthrough: n.breakthrough,
            extra, cost, affordable: affordableLevels(state, def.id, 1) > 0, maxed: false,
        });
    }
    return { rows, locked };
}

// Breakthroughs passed when going from one level to another, for celebration.
export function breakthroughsCrossed(from: number, to: number): number {
    return breakthroughCount(to) - breakthroughCount(from);
}
