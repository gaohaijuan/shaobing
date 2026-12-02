import { ANALYTICS, EVENT, TrackParams } from '../config/analytics';
import { STAGES } from '../config/scene';
import { GameEvent } from './game';
import { GameState } from './state';
import { tutorialDone, TutorialStep } from './tutorial';

// What the rules' own events mean for analytics. The view reports player
// actions (pages opened, purchases, ads) itself; this maps the things that
// happen inside the rules so no call site forgets them.

export interface Tracked {
    name: string;
    params: TrackParams;
}

export function trackedEvent(e: GameEvent, state: GameState): Tracked | null {
    const perm = state.perm;
    switch (e.type) {
        case 'rankUp':
            return e.rank >= ANALYTICS.minRank ? { name: EVENT.rankUp, params: { rank: e.rank, restarts: perm.prestigeCount } } : null;
        case 'tycoon':
            return { name: EVENT.worldRichest, params: { restarts: perm.prestigeCount, branches: Object.keys(perm.world.built).length } };
        case 'tycoonWaiting':
            return { name: EVENT.tycoonWaiting, params: { branches_left: e.branchesLeft, restarts: perm.prestigeCount } };
        case 'gems':
            return e.delta > 0
                ? { name: EVENT.earnCurrency, params: { virtual_currency_name: 'gems', value: e.delta, source: e.reason } }
                : { name: EVENT.spendCurrency, params: { virtual_currency_name: 'gems', value: -e.delta, item_name: e.reason } };
        case 'branchOpened':
            return { name: EVENT.branchOpen, params: { city: e.city, branches: Object.keys(perm.world.built).length } };
        case 'studyDone':
            return { name: EVENT.studyDone, params: { id: e.id } };
        case 'achievement':
            return { name: EVENT.achievement, params: { id: e.id } };
        case 'choice':
            return { name: EVENT.choiceShown, params: { id: e.choice } };
        default:
            return null;
    }
}

// GA4's tutorial events for a funnel step just reported: a new game's first
// step begins the tutorial (and its first level, the stall); done completes
// it.
export function tutorialEvents(progress: string | null, state: GameState): Tracked[] {
    if (progress === 'tap' && state.perm.lifetimeClicks === 0 && state.perm.prestigeCount === 0) {
        return [{ name: EVENT.tutorialBegin, params: {} }, { name: EVENT.levelStart, params: { level_name: STAGES[0].id, restarts: 0 } }];
    }
    if (progress === 'done') return [{ name: EVENT.tutorialComplete, params: {} }];
    return [];
}

// Back from offline with a payout: seconds paid, whether the cap cut it,
// and the payout in minutes of production (the 8-hour target in
// docs/work-log/sim-30d/report.md).
export function offlineReturnEvent(r: { seconds: number; coins: number; capped: boolean }, baseCps: number): Tracked {
    return { name: EVENT.offlineReturn, params: { away_sec: Math.round(r.seconds), capped: r.capped ? '1' : '0', cps_min: baseCps > 0 ? Math.round(r.coins / baseCps / 60) : 0 } };
}

// The level events when the business moves from stage `before` to `after`
// (null: the screen has just started, nothing moved).
export function stageEvents(before: string | null, after: string, restarts: number): Tracked[] {
    if (before === null || before === after) return [];
    return [
        { name: EVENT.levelEnd, params: { level_name: before, success: '1', restarts } },
        { name: EVENT.levelStart, params: { level_name: after, restarts } },
    ];
}

// The funnel step to report when the tutorial moves on: its kind, or 'done'
// once the last step is behind (null: nothing new to say).
export function tutorialProgress(before: TutorialStep | null, after: TutorialStep | null, state: GameState): string | null {
    const a = before?.kind ?? null;
    const b = after?.kind ?? null;
    if (a === b) return null;
    if (b !== null) return b;
    // No step left: done only once the player owns staff or ovens, not in
    // the pauses between steps while coins are short.
    return tutorialDone(state) ? 'done' : null;
}
