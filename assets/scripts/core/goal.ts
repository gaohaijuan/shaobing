import { BUILDINGS, BuildingId } from '../config/buildings';
import { BUILDING_MILESTONES } from '../config/balance';
import { UpgradeDef } from '../config/upgrades';
import { availableUpgrades, buildingCost, isBuildingVisible, upgradeCost } from './rules';
import { GameState } from './state';

// The single "current goal" card on the main screen: always one concrete,
// near-term thing to aim for (design doc 5.3 / 6.1).

export type Goal =
    | { kind: 'upgrade'; upgrade: UpgradeDef; cost: number; text: string; progress: number; label: string; ready: boolean }
    | { kind: 'milestone'; building: BuildingId; have: number; need: number; text: string; progress: number; label: string }
    | { kind: 'unlock'; building: BuildingId; cost: number; text: string; progress: number; label: string };

export function currentGoal(state: GameState): Goal | null {
    const coins = state.run.coins;

    // 1. An unlocked upgrade: the cheapest one, buyable straight from the card.
    const ups = availableUpgrades(state)
        .map(u => ({ u, cost: upgradeCost(state, u) }))
        .sort((a, b) => a.cost - b.cost);
    if (ups.length > 0) {
        const { u, cost } = ups[0];
        return {
            kind: 'upgrade', upgrade: u, cost,
            text: `「${u.name}」${u.desc}`,
            progress: Math.min(1, coins / cost),
            label: coins >= cost ? '点击购买' : `${Math.floor((coins / cost) * 100)}%`,
            ready: coins >= cost,
        };
    }

    // 2. The building closest to its next milestone.
    let best: { id: BuildingId; have: number; need: number } | null = null;
    for (const b of BUILDINGS) {
        const have = state.run.buildings[b.id];
        if (have === 0) continue;
        const need = BUILDING_MILESTONES.find(m => m > have);
        if (need === undefined) continue;
        if (!best || need - have < best.need - best.have) best = { id: b.id, have, need };
    }
    if (best) {
        const name = BUILDINGS.find(b => b.id === best!.id)!.name;
        return {
            kind: 'milestone', building: best.id, have: best.have, need: best.need,
            text: `再买${best.need - best.have}台${name}，产量翻倍`,
            progress: best.have / best.need,
            label: `${best.have}/${best.need}`,
        };
    }

    // 3. The next building not yet owned.
    const next = BUILDINGS.find(b => state.run.buildings[b.id] === 0 && isBuildingVisible(state, b));
    if (next) {
        const cost = buildingCost(state, next.id, 1);
        return {
            kind: 'unlock', building: next.id, cost,
            text: `攒钱买下第一台${next.name}`,
            progress: Math.min(1, coins / cost),
            label: `${Math.floor(Math.min(1, coins / cost) * 100)}%`,
        };
    }
    return null;
}
