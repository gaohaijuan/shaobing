import { describe, expect, it } from 'vitest';
import { LAB } from '../../assets/scripts/config/lab';
import { RANKS } from '../../assets/scripts/config/balance';
import { WORLD } from '../../assets/scripts/config/world';
import { UNLOCK } from '../../assets/scripts/config/featureQueue';
import { Game } from '../../assets/scripts/core/game';
import { labUnlocked } from '../../assets/scripts/core/lab';
import { deserialize, serialize } from '../../assets/scripts/core/save';
import { advanceUnlocks, featureOpen, featureToShow, queueFree } from '../../assets/scripts/core/featureQueue';

const T0 = 1_000_000;
const DAY = 24 * 3600 * 1000;
const calm = { restartWorthwhile: false, festivalOn: false };

function game(): Game {
    return new Game({ now: T0, rng: { next: () => 0.5 }, hourOf: () => 10, dayOf: t => Math.floor(t / DAY) });
}

// Plays `sec` seconds in one-second ticks (the queue counts play time only).
function play(g: Game, sec: number): void {
    for (let i = 0; i < sec; i++) advanceUnlocks(g.state, 1, () => calm);
}

describe('unlock queue (docs/design/unlock-pacing.md)', () => {
    it('opens a ready system at once when nothing opened before', () => {
        const g = game();
        expect(featureOpen(g.state, 'lab')).toBe(false);
        g.state.run.levels[LAB.unlockTool] = 1;
        play(g, 1);
        expect(featureOpen(g.state, 'lab')).toBe(true);
        expect(featureToShow(g.state)).toBe('lab');
    });

    it('never opens two at once: the next waits the gap and for the first to be seen', () => {
        const g = game();
        g.state.run.levels[LAB.unlockTool] = 1;
        g.state.perm.lifetimeEarned = RANKS[WORLD.unlockRank].at;
        play(g, 1);
        expect(featureOpen(g.state, 'lab')).toBe(true);
        expect(featureOpen(g.state, 'world')).toBe(false);
        // The gap passed but the lab was never looked at.
        play(g, UNLOCK.gapSec);
        expect(featureOpen(g.state, 'world')).toBe(false);
        expect(g.seeFeature('lab')).toBe(true);
        expect(g.seeFeature('lab')).toBe(false);
        play(g, 1);
        expect(featureOpen(g.state, 'world')).toBe(true);
        expect(featureToShow(g.state)).toBe('world');
    });

    it('a page never opened holds the rest back only up to unseenWaitSec', () => {
        const g = game();
        g.state.run.levels[LAB.unlockTool] = 1;
        g.state.perm.lifetimeEarned = RANKS[WORLD.unlockRank].at;
        play(g, 1);
        play(g, UNLOCK.unseenWaitSec - 2);
        expect(featureOpen(g.state, 'world')).toBe(false);
        play(g, 2);
        expect(featureOpen(g.state, 'world')).toBe(true);
    });

    it('the first restart readies pantry and pass together, but they open one by one', () => {
        const g = game();
        g.state.perm.prestigeCount = 1;
        play(g, 1);
        // Legacy (a restart done) comes first in the order.
        expect(featureOpen(g.state, 'legacy')).toBe(true);
        g.seeFeature('legacy');
        play(g, UNLOCK.gapSec);
        expect(featureOpen(g.state, 'pantry')).toBe(true);
        expect(featureOpen(g.state, 'pass')).toBe(false);
        g.seeFeature('pantry');
        play(g, UNLOCK.gapSec);
        expect(featureOpen(g.state, 'pass')).toBe(true);
        // The festival waits for one to be on.
        g.seeFeature('pass');
        play(g, UNLOCK.gapSec * 3);
        expect(featureOpen(g.state, 'festival')).toBe(false);
    });

    it('Game.tick counts only the time open (capped steps), not time away', () => {
        const g = game();
        g.tick(T0 + 1000);
        g.tick(T0 + 1000 + 8 * 3600 * 1000);
        expect(g.state.perm.unlocks.playSec).toBeLessThanOrEqual(11);
    });

    it('the lab stays open after a restart, before its tool is bought again', () => {
        const g = game();
        g.state.run.levels[LAB.unlockTool] = 1;
        play(g, 1);
        g.state.run.levels[LAB.unlockTool] = 0;
        expect(labUnlocked(g.state)).toBe(true);
    });

    it('keeps the queue in the save; an old save keeps what it had, intros counted as seen', () => {
        const g = game();
        g.state.run.levels[LAB.unlockTool] = 1;
        play(g, 5);
        const back = deserialize(serialize(g.state), T0)!;
        expect(back.perm.unlocks.opened.lab).toBe(1);
        expect(back.perm.unlocks.playSec).toBe(5);
        expect(back.perm.unlocks.seen).toEqual([]);

        const old = JSON.parse(serialize(game().state));
        delete old.perm.unlocks;
        old.perm.prestigeCount = 2;
        old.perm.lifetimeEarned = RANKS[WORLD.unlockRank].at;
        const migrated = deserialize(JSON.stringify(old), T0)!;
        for (const id of ['world', 'legacy', 'pantry', 'pass', 'festival'] as const) {
            expect(migrated.perm.unlocks.opened[id]).toBeDefined();
            expect(migrated.perm.unlocks.seen).toContain(id);
        }
        expect(migrated.perm.unlocks.opened.lab).toBeUndefined();
        expect(queueFree(migrated.perm.unlocks)).toBe(true);
    });
});
