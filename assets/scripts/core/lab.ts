import { LAB, RESEARCH, ResearchDef } from '../config/lab';
import { perkEffectsOf, staffSteps } from './rules';
import { GameState } from './state';

// Test kitchen (config/lab): which studies can start, what they cost and
// take, and what the finished ones add. Pure; Game calls these.

// The tool is owned this run: the lab is ready to open (core/featureQueue).
export function labReady(state: GameState): boolean {
    return state.run.levels[LAB.unlockTool] > 0;
}

// Once opened it stays open across restarts (the tool is bought again each
// run, and the button must not go away meanwhile).
export function labUnlocked(state: GameState): boolean {
    return labReady(state) || state.perm.unlocks.opened.lab !== undefined;
}

export type StudyStatus = 'done' | 'active' | 'available' | 'locked';

export function studyStatus(state: GameState, def: ResearchDef): StudyStatus {
    if (state.run.research.includes(def.id)) return 'done';
    if (state.run.study?.id === def.id) return 'active';
    const i = RESEARCH.indexOf(def);
    return i === 0 || state.run.research.includes(RESEARCH[i - 1].id) ? 'available' : 'locked';
}

function share(state: GameState, def: ResearchDef): number {
    return state.perm.recipes.includes(def.id) ? LAB.knownShare : 1;
}

export function studyCost(state: GameState, def: ResearchDef, baseCps: number): number {
    return Math.ceil(baseCps * def.costCpsSec * share(state, def));
}

// Real milliseconds a study takes: shorter for a known recipe and with the
// food scientist.
export function studyMs(state: GameState, def: ResearchDef): number {
    const speed = (1 + staffSteps(state.run.levels.scientist) * LAB.scientistSpeedPerStep)
        * perkEffectsOf(state, 'study').reduce((m, e) => m * e.speed, 1);
    return def.hours * 3_600_000 * share(state, def) / speed;
}

// Gems to finish the study now, or null without one.
export function studyGems(state: GameState, now: number): number | null {
    const st = state.run.study;
    if (!st) return null;
    const left = st.endsAt - now;
    return left <= 0 ? 0 : Math.max(1, Math.ceil(left / 600_000) * LAB.gemsPer10Min);
}

// What the studies done this run add, by kind.
export function researchMods(state: GameState): { global: number; tap: number; staff: number; tools: number; golden: number; offline: number; item: Record<string, number> } {
    const out = { global: 1, tap: 1, staff: 1, tools: 1, golden: 1, offline: 0, item: {} as Record<string, number> };
    for (const def of RESEARCH) {
        if (!state.run.research.includes(def.id)) continue;
        const e = def.effect;
        if (e.kind === 'item') out.item[e.id] = (out.item[e.id] ?? 1) * e.mult;
        else if (e.kind === 'offline') out.offline += e.add;
        else out[e.kind] *= e.mult;
    }
    return out;
}
