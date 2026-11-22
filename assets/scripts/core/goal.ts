import { ITEMS, TAP } from '../config/items';
import { t } from '../config/locale';
import { isItemVisible, levelCost, nextBreakthrough, Target } from './rules';
import { GameState } from './state';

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
