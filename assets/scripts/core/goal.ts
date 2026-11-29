import { ITEMS, TAP } from '../config/items';
import { t } from '../config/locale';
import { isItemVisible, levelCost, nextBreakthrough, Target } from './rules';
import { GameState } from './state';
import { tutorialStep } from './tutorial';

// The single "current goal" card on the main screen: the cheapest upcoming
// breakthrough, so there is always one concrete, near-term thing to aim for.

export interface Goal {
    target: Target;
    name: string;
    level: number;
    atLevel: number;
    mult: number;
    // Coins needed to reach the breakthrough from the current level.
    cost: number;
    text: string;
    // Level progress toward the breakthrough, 0..1.
    progress: number;
    label: string;
}

export function currentGoal(state: GameState): Goal | null {
    const candidates: Goal[] = [];
    const add = (target: Target, name: string, level: number) => {
        const next = nextBreakthrough(level);
        const cost = levelCost(state, target, next.level - level);
        const verb = target === 'tap' ? t('点击产量', 'tap output') : t('产量', 'output');
        candidates.push({
            target, name, level, atLevel: next.level, mult: next.mult, cost,
            text: t(`${name}升到Lv.${next.level}突破：${verb}×${next.mult}`, `${name} Lv.${next.level} breakthrough: ${verb} ×${next.mult}`),
            progress: level / next.level,
            label: `Lv.${level}/${next.level}`,
        });
    };
    add('tap', TAP.name, state.run.tapLevel);
    for (const def of ITEMS) {
        const level = state.run.levels[def.id];
        if (level > 0 && isItemVisible(state, def)) add(def.id, def.name, level);
    }
    candidates.sort((a, b) => a.cost - b.cost);
    return candidates[0] ?? null;
}

// What the task block at the top right shows (producer 2026-11-29: it only
// says what to do and, tapped, leads to that row; buying happens in the
// list): the first-session guide's step while it has something to buy, else
// the cheapest breakthrough.
export interface Task {
    target: Target;
    name: string;
    // The level to reach, and how far along.
    atLevel: number;
    progress: number;
    label: string;
}

export function currentTask(state: GameState): Task | null {
    const step = tutorialStep(state);
    if (step && step.kind !== 'tap') {
        const target = step.target;
        const level = target === 'tap' ? state.run.tapLevel : state.run.levels[target as keyof typeof state.run.levels] ?? 0;
        const name = target === 'tap' ? TAP.name : ITEMS.find(d => d.id === target)?.name ?? '';
        return { target, name, atLevel: level + 1, progress: level / (level + 1), label: `Lv.${level}/${level + 1}` };
    }
    const g = currentGoal(state);
    return g && { target: g.target, name: g.name, atLevel: g.atLevel, progress: g.progress, label: g.label };
}
