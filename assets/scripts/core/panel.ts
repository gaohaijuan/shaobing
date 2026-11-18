import { BONDS, BOND_TIERS, ItemDef, ItemId, STAFF, TAP, TOOLS } from '../config/items';
import { formatNumber } from './format';
import {
    affordableLevels, bondTier, breakthroughCount, isItemVisible, levelCost, nextBreakthrough, previewRates,
    RateContext, staffSteps, Target,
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
}

export interface LockedRow {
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
        if (b.kind === 'crit') return `+${(b.per * steps).toFixed(1)}`;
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
    if (nb.level === level + 1) return { text: `突破！${formatNumber(after)}（×${nb.mult}）`, breakthrough: true };
    // Large numbers often round to the same display ("1076万 -> 1076万"),
    // which reads as "upgrading does nothing"; show the gain instead.
    if (formatNumber(after) === formatNumber(before)) return { text: `升级后 +${formatNumber(after - before)}`, breakthrough: false };
    return { text: `升级后 ${formatNumber(after)}`, breakthrough: false };
}

export function buildPanel(state: GameState, ctx: RateContext, tab: PanelTab, now: { click: number; perItem: Record<ItemId, number> }): Panel {
    if (tab === 'craft') {
        const level = state.run.tapLevel;
        const after = previewRates(state, ctx, 'tap', 1).click;
        const n = nextText(now.click, after, level);
        const nb = nextBreakthrough(level);
        const share = TAP.cpsShareAt.find(s => s.level > level);
        const extra = share && share.level <= nb.level + 25
            ? `Lv.${share.level}：点击加${Math.round(share.share * 100)}%秒产`
            : `下次突破Lv.${nb.level} ×${nb.mult}`;
        const cost = levelCost(state, 'tap', 1);
        return {
            rows: [{
                target: 'tap', name: TAP.name, level,
                now: `每次点击 ${formatNumber(now.click)}`, next: n.text, breakthrough: n.breakthrough,
                extra, cost, affordable: cost <= state.run.coins,
            }],
            locked: null,
        };
    }

    const line = tab === 'tools' ? TOOLS : STAFF;
    const rows: PanelRow[] = [];
    let locked: LockedRow | null = null;
    for (const def of line) {
        if (!isItemVisible(state, def)) {
            if (!locked && !(def.afterTycoon && state.perm.tycoonAt === null)) {
                const prev = line[line.indexOf(def) - 1];
                locked = { name: '？？？', hint: prev ? `${prev.name}升到Lv.1后出现` : '即将出现' };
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
            extra, cost, affordable: affordableLevels(state, def.id, 1) > 0,
        });
    }
    return { rows, locked };
}

// Breakthroughs passed when going from one level to another, for celebration.
export function breakthroughsCrossed(from: number, to: number): number {
    return breakthroughCount(to) - breakthroughCount(from);
}
