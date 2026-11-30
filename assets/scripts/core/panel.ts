import { BLAZE, SKILLS, SkillDef } from '../config/craft';
import { BONDS, BOND_TIERS, ItemDef, ItemId, STAFF, TAP, TOOLS } from '../config/items';
import { t } from '../config/locale';
import { CardDef, CardEffect, CardFamily, CARDS, FAMILIES } from '../config/upgrades';
import { availableCards, cardOwned } from './cards';
import { formatDuration, formatGain, formatNumber } from './format';
import {
    blazeRate, blazeSeconds, bondTier, breakthroughCount, BuyMode, buyQty, computeRates, holdTapsPerSec, isItemVisible, isSkillVisible, levelCost,
    breakthroughProgress, nextBreakthrough, previewCard, previewRates, RateContext, skillEffect, staffSteps, Target,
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
    // First line: the value now, then (in green, after an arrow) the value
    // after the next level, e.g. "84.4/sec" -> "87.2"; empty when maxed.
    now: string;
    next: string;
    breakthrough: boolean;
    // Second line: staff bonus, next craft breakthrough, bond status or the
    // skill's description.
    extra: string;
    // Levels one press buys in the chosen buying step, what they cost
    // together, and whether the coins cover all of them.
    qty: number;
    cost: number;
    affordable: boolean;
    // Skills stop at their top level.
    maxed: boolean;
    // The bar beside the level, 0..1: toward the top level for a skill,
    // from the last breakthrough to the next for everything else.
    progress: number;
}

export interface LockedRow {
    // What it unlocks, so the view can show its silhouette.
    target: Target;
    name: string;
    hint: string;
}

// An upgrade card on offer (gameplay-v3 §5), sold in its family's window.
export interface PanelCard {
    id: string;
    icon: string;
    // Which of U1's frames (config/slices CARD_FRAME) by kind of card.
    kind: CardEffect['kind'];
    name: string;
    // What it does, the extra income it brings, and how soon it pays back.
    desc: string;
    gain: string;
    payback: string;
    cost: number;
    affordable: boolean;
}

// In the order things are unlocked (producer feedback 2026-11-29: newest
// first read as upside down), with the next item to unlock last. The upgrade
// cards left the panels for the skill bar (techFamilies below).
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
    const mult = Math.pow(2, tier);
    if (next === undefined) return t(`羁绊已满×${mult}`, `Bond maxed ×${mult}`);
    // "Bond: Trainee Lv.25 ×2" before the first tier, "Bond ×2 → Trainee Lv.100" after.
    if (tier === 0) return t(`羁绊：${partnerName}Lv.${next}×2`, `Bond: ${partnerName} ${next}×2`);
    return t(`羁绊×${mult}→${partnerName}Lv.${next}`, `Bond×${mult}→${partnerName} ${next}`);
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
    return t(`${def.bonusText}${fmt(steps)} Lv.${next.level}再升`, `${def.bonusText} ${fmt(steps)} ↑Lv.${next.level}`);
}

// The value after the levels one press buys, for after the arrow.
function nextText(before: number, after: number, level: number, qty = 1): { text: string; breakthrough: boolean } {
    const nb = nextBreakthrough(level);
    // A breakthrough shows in orange; the row's badge says what it is.
    if (nb.level <= level + qty) return { text: formatNumber(after), breakthrough: true };
    // Large numbers often round to the same display ("10.7M -> 10.7M"),
    // which reads as "upgrading does nothing"; show the gain instead.
    if (formatNumber(after) === formatNumber(before)) return { text: `+${formatNumber(after - before)}`, breakthrough: false };
    return { text: formatNumber(after), breakthrough: false };
}

// "now -> next" wording per skill, in the 12-character column.
function skillTexts(def: SkillDef, value: number, next: number): { now: string; next: string } {
    const pct = (v: number) => `${+(v * 100).toFixed(2)}%`;
    const num = (v: number) => `${+v.toPrecision(3)}`;
    const pair = (now: string, nextText: string) => ({ now, next: nextText });
    switch (def.id) {
        case 'double': return pair(t(`双饼几率 ${pct(value)}`, `Double ${pct(value)}`), pct(next));
        case 'blaze': return { now: '', next: '' };
        case 'shout': return pair(t(`点击加秒产 ${pct(value)}`, `+${pct(value)} cps`), pct(next));
        case 'crit': return pair(t(`十倍几率 ${pct(value)}`, `×10 ${pct(value)}`), pct(next));
        case 'combo': return pair(t(`连击上限 ${value}段`, `Combo cap ${value}`), t(`${next}段`, `${next}`));
        case 'helper': return pair(t(`每秒代点 ${value}次`, `${value} taps/s`), t(`${next}次`, `${next}/s`));
        case 'lucky': return pair(t(`引金饼 ${pct(value)}`, `Lure ${pct(value)}`), pct(next));
        case 'aroma': return pair(t(`每点续爆发${num(value)}秒`, `+${num(value)}s/tap`), t(`${num(next)}秒`, `${num(next)}s`));
        case 'burst': return pair(t(`满连每段${num(value)}秒产`, `${num(value)}s cps`), t(`${num(next)}秒产`, `${num(next)}s`));
    }
}

// 火力全开: duration and rate now; the next level's duration, or its rate
// breakthrough.
function blazeTexts(level: number): { now: string; next: string; breakthrough: boolean } {
    const now = level > 0
        ? t(`连点${blazeSeconds(level)}秒 ${blazeRate(level)}次/秒`, `${blazeSeconds(level)}s ×${blazeRate(level)}/s`)
        : t('连点 0秒', 'Auto 0s');
    const up = blazeRate(level + 1) > blazeRate(level) && level > 0;
    if (up) return { now, next: t(`${blazeRate(level + 1)}次/秒`, `×${blazeRate(level + 1)}/s`), breakthrough: true };
    return { now, next: t(`${blazeSeconds(level + 1)}秒`, `${blazeSeconds(level + 1)}s`), breakthrough: false };
}

// Craft's third line: the next production share, else the hold rate the
// next breakthrough brings, else the next breakthrough.
function craftExtra(state: GameState): string {
    const level = state.run.tapLevel;
    const nb = nextBreakthrough(level);
    const share = TAP.cpsShareAt.find(s => s.level > level);
    if (share && share.level <= nb.level + 25) {
        const pct = Math.round(share.share * 100);
        return t(`Lv.${share.level}：点击加${pct}%秒产`, `Lv.${share.level}: tap +${pct}% cps`);
    }
    const hold = holdTapsPerSec(state);
    const next = holdTapsPerSec({ ...state, run: { ...state.run, tapLevel: nb.level } });
    if (next > hold) return t(`Lv.${nb.level}长按${+next.toFixed(1)}下/秒`, `Lv.${nb.level}: hold ${+next.toFixed(1)}/s`);
    return t(`下次突破Lv.${nb.level} ×${nb.mult}`, `Break Lv.${nb.level} ×${nb.mult}`);
}

function craftPanel(state: GameState, ctx: RateContext, click: number, mode: BuyMode): Panel {
    const level = state.run.tapLevel;
    const qty = buyQty(state, 'tap', mode);
    const after = previewRates(state, ctx, 'tap', qty).click;
    const n = nextText(click, after, level, qty);
    const extra = craftExtra(state);
    const cost = levelCost(state, 'tap', qty);
    const rows: PanelRow[] = [{
        target: 'tap', name: TAP.name, level,
        now: t(`点击 ${formatNumber(click)}`, `${formatNumber(click)}/tap`), next: n.text, breakthrough: n.breakthrough,
        extra, qty, cost, affordable: cost <= state.run.coins, maxed: false, progress: breakthroughProgress(level),
    }];
    let locked: LockedRow | null = null;
    for (const def of SKILLS) {
        if (!isSkillVisible(state, def)) {
            locked = locked ?? { target: def.id, name: def.name, hint: t(`${TAP.name}升到Lv.${def.unlockAt}后学会`, `Learn at ${TAP.name} Lv.${def.unlockAt}`) };
            continue;
        }
        const lv = state.run.skills[def.id];
        const maxed = lv >= def.maxLevel;
        // Skills learn one level at a time unless the step asks for more.
        const skillQty = maxed ? 1 : buyQty(state, def.id, mode);
        const texts = def.id === 'blaze' ? blazeTexts(lv) : { ...skillTexts(def, skillEffect(state, def.id), skillEffect(state, def.id, skillQty)), breakthrough: false };
        const skillCost = maxed ? Infinity : levelCost(state, def.id, skillQty);
        rows.push({
            target: def.id, name: def.name, level: lv,
            now: texts.now, next: maxed ? '' : texts.next,
            breakthrough: texts.breakthrough && !maxed,
            extra: def.id === 'blaze' ? t(`冷却${BLAZE.cooldownSec / 60}分钟 可看视频试用`, `Cooldown ${BLAZE.cooldownSec / 60} min`) : def.desc,
            qty: skillQty, cost: skillCost, affordable: !maxed && skillCost <= state.run.coins, maxed, progress: lv / def.maxLevel,
        });
    }
    return { rows, locked };
}

// A card with what it would add right now and how soon it pays back.
function cardInfo(state: GameState, ctx: RateContext, before: { baseCps: number; click: number }, def: CardDef): PanelCard {
    const after = previewCard(state, ctx, def.id);
    const cps = after.baseCps - before.baseCps;
    const click = after.click - before.click;
    let gain = '';
    let payback = '';
    if (cps > 0) {
        gain = t(`每秒 +${formatGain(cps)}`, `+${formatGain(cps)}/sec`);
        const sec = def.price / cps;
        payback = sec < 1 ? t('立即回本', 'pays back now') : t(`约${formatDuration(sec)}回本`, `${formatDuration(sec)} payback`);
    } else if (click > 0) {
        gain = t(`每次点击 +${formatGain(click)}`, `Per tap +${formatGain(click)}`);
    }
    return {
        id: def.id, icon: def.icon, kind: def.effect.kind, name: def.name, desc: def.desc, gain, payback,
        cost: def.price, affordable: def.price <= state.run.coins,
    };
}

// A family of upgrade cards with something on offer: its cards cheapest
// first, and how many of the family the player owns.
export interface TechFamily {
    id: CardFamily;
    name: string;
    icon: string;
    cards: PanelCard[];
    owned: number;
    total: number;
    // The cheapest card on offer and whether the coins cover it.
    cost: number;
    affordable: boolean;
}

// Families with cards on offer, for the skill bar: the ones the player can
// buy from first, then the cheapest; ties keep the FAMILIES order.
export function techFamilies(state: GameState, ctx: RateContext): TechFamily[] {
    const offers = availableCards(state);
    if (offers.length === 0) return [];
    const before = computeRates(state, ctx);
    const out: TechFamily[] = [];
    for (const f of FAMILIES) {
        const cards = offers.filter(c => c.family === f.id).map(def => cardInfo(state, ctx, before, def));
        if (cards.length === 0) continue;
        const all = CARDS.filter(c => c.family === f.id);
        out.push({
            id: f.id, name: f.name, icon: f.icon, cards,
            owned: all.filter(c => cardOwned(state, c.id)).length, total: all.length,
            cost: cards[0].cost, affordable: cards[0].affordable,
        });
    }
    return out.sort((a, b) => Number(b.affordable) - Number(a.affordable) || a.cost - b.cost);
}

// Rows at their top level go to the end, before the next item to unlock
// (producer 2026-11-29: "满级的技能建议置底"); the rest keep their order.
function maxedLast(p: Panel): Panel {
    return { ...p, rows: [...p.rows.filter(r => !r.maxed), ...p.rows.filter(r => r.maxed)] };
}

export function buildPanel(state: GameState, ctx: RateContext, tab: PanelTab, now: { click: number; perItem: Record<ItemId, number> }, mode: BuyMode = 'one'): Panel {
    if (tab === 'craft') return maxedLast(craftPanel(state, ctx, now.click, mode));

    const line = tab === 'tools' ? TOOLS : STAFF;
    const rows: PanelRow[] = [];
    let locked: LockedRow | null = null;
    for (const def of line) {
        if (!isItemVisible(state, def)) {
            if (!locked && !(def.afterTycoon && state.perm.tycoonAt === null)) {
                const prev = line[line.indexOf(def) - 1];
                locked = { target: def.id, name: t('？？？', '???'), hint: prev ? t(`${prev.name}升到Lv.1后出现`, `Appears after ${prev.name} Lv.1`) : t('继续经营即可解锁', 'Keep growing to unlock') };
            }
            continue;
        }
        const level = state.run.levels[def.id];
        const qty = buyQty(state, def.id, mode);
        const after = previewRates(state, ctx, def.id, qty).perItem[def.id];
        const n = level === 0 && qty === 1 ? { text: formatNumber(after), breakthrough: false } : nextText(now.perItem[def.id], after, level, qty);
        const extra = def.line === 'staff' ? staffBonusText(def, level) : bondText(state, def.id);
        const cost = levelCost(state, def.id, qty);
        rows.push({
            target: def.id, name: def.name, level,
            now: t(`每秒 ${formatNumber(now.perItem[def.id])}`, `${formatNumber(now.perItem[def.id])}/s`), next: n.text, breakthrough: n.breakthrough,
            extra, qty, cost, affordable: cost <= state.run.coins, maxed: false, progress: breakthroughProgress(level),
        });
    }
    return { rows, locked };
}

// Breakthroughs passed when going from one level to another, for celebration.
export function breakthroughsCrossed(from: number, to: number): number {
    return breakthroughCount(to) - breakthroughCount(from);
}
