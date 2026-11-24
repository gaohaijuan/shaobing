import { describe, expect, it } from 'vitest';
import { FESTIVAL, FESTIVAL_STAGES, FESTIVALS } from '../../assets/scripts/config/festival';
import { LOOKS, PASS } from '../../assets/scripts/config/pass';
import { ingredientDef } from '../../assets/scripts/config/pantry';
import { Game } from '../../assets/scripts/core/game';
import { festivalDaysLeft, festivalOn, festivalRate, stallCost } from '../../assets/scripts/core/festival';
import { deserialize, serialize } from '../../assets/scripts/core/save';

const DAY = 86_400_000;
const HOUR = 3_600_000;
// The first festival's Friday, 8 in the morning.
const FRIDAY = FESTIVAL.epochDay + FESTIVAL.firstDay;
const T0 = FRIDAY * DAY + 8 * HOUR;

function game(): Game {
    const g = new Game({ now: T0, hourOf: () => 10, dayOf: t => Math.floor(t / DAY) });
    g.state.run.levels.oven = 20;
    g.state.perm.prestigeCount = 1;
    return g;
}

// Checks in `perDay` times a waking day from `fromDay` (0 = Friday), a few
// minutes each, buying the best rate for the price; festival coins at the end.
function play(perDay: number, fromDay = 0): number {
    const g = game();
    const at: number[] = [];
    for (let d = fromDay; d < FESTIVAL.days; d++) {
        for (let k = 0; k < perDay; k++) {
            const start = T0 + d * DAY + (k * 15 * HOUR) / perDay;
            for (let i = 0; i < 10; i++) at.push(start + i * 30_000);
        }
    }
    for (const t of at) {
        const f = g.festivalState(t)!;
        for (;;) {
            const stalls = FESTIVALS[0].stalls;
            let best = -1;
            let value = 0;
            stalls.forEach((s, i) => {
                const cost = stallCost(g.state, i);
                if (cost <= f.coins && s.rate / cost > value) {
                    value = s.rate / cost;
                    best = i;
                }
            });
            if (best < 0 || !g.upgradeStall(t, best)) break;
        }
    }
    // The last minute of Sunday.
    return g.festivalState(T0 + FESTIVAL.days * DAY - 8 * HOUR - 60_000)!.earned;
}

describe('food festival', () => {
    it('runs Friday to Sunday every other week', () => {
        expect(festivalOn(FRIDAY - 1)).toBe(false);
        expect(festivalOn(FRIDAY)).toBe(true);
        expect(festivalOn(FRIDAY + 2)).toBe(true);
        expect(festivalOn(FRIDAY + 3)).toBe(false);
        expect(festivalOn(FRIDAY + 7)).toBe(false);
        expect(festivalOn(FRIDAY + FESTIVAL.everyDays)).toBe(true);
        expect(festivalDaysLeft(FRIDAY)).toBe(3);
        expect(festivalDaysLeft(FRIDAY + 2)).toBe(1);
    });

    it('opens after the first restart, with the pizza stand running', () => {
        const g = game();
        g.state.perm.prestigeCount = 0;
        expect(g.festivalState(T0)).toBeNull();
        g.state.perm.prestigeCount = 1;
        const f = g.festivalState(T0)!;
        expect(f.coins).toBe(FESTIVAL.startCoins);
        expect(g.drainEvents().some(e => e.type === 'festivalStarted')).toBe(true);
        expect(festivalRate(g.state)).toBe(FESTIVALS[0].stalls[0].rate);
        expect(g.festivalState(T0 + DAY * 3)).toBeNull();
    });

    it('makes festival coins while away, and stalls get faster', () => {
        const g = game();
        g.festivalState(T0);
        g.settleOffline(T0 + 100_000);
        expect(g.state.perm.festival.coins).toBeCloseTo(FESTIVAL.startCoins + 100 * FESTIVALS[0].stalls[0].rate);
        const cost = stallCost(g.state, 0);
        expect(g.upgradeStall(T0 + 100_000, 0)).toBe(true);
        expect(g.state.perm.festival.levels[0]).toBe(2);
        expect(stallCost(g.state, 0)).toBeGreaterThan(cost);
        expect(g.upgradeStall(T0 + 100_000, 3)).toBe(false);
    });

    it('pays each stage once, with season XP', () => {
        const g = game();
        g.festivalState(T0);
        const gems = g.state.perm.gems;
        g.state.perm.festival.levels = [1, 0, 0, 1e6];
        g.festivalState(T0 + 3_600_000);
        expect(g.state.perm.festival.stages).toBe(FESTIVAL_STAGES.length);
        const paid = FESTIVAL_STAGES.flatMap(s => s.rewards).reduce((a, r) => a + ('gems' in r ? r.gems : 0), 0);
        expect(g.state.perm.gems).toBe(gems + paid);
        expect(g.state.perm.looks).toContain('stall');
        expect(g.state.perm.pass.xp).toBe(PASS.xp.festivalStage * FESTIVAL_STAGES.length);
        expect(g.drainEvents().filter(e => e.type === 'festivalStage')).toHaveLength(FESTIVAL_STAGES.length);
        for (const r of FESTIVAL_STAGES.flatMap(s => s.rewards)) {
            if ('ingredient' in r) expect(ingredientDef(r.ingredient)).toBeDefined();
            if ('look' in r) expect(LOOKS[r.look]).toBeDefined();
        }
    });

    it('lets gems skip an hour a few times a festival', () => {
        const g = game();
        g.festivalState(T0);
        g.state.perm.gems = 1000;
        const coins = g.buyFestivalWarp(T0);
        expect(coins).toBe(FESTIVALS[0].stalls[0].rate * FESTIVAL.warp.sec);
        for (let i = 1; i < FESTIVAL.warp.perFestival; i++) g.buyFestivalWarp(T0);
        expect(g.buyFestivalWarp(T0)).toBe(0);
        expect(g.state.perm.gems).toBe(1000 - FESTIVAL.warp.gems * FESTIVAL.warp.perFestival);
    });

    it('gives a twice-a-day player every stage and a once-a-day one most', () => {
        const top = FESTIVAL_STAGES[FESTIVAL_STAGES.length - 1].at;
        expect(play(2)).toBeGreaterThanOrEqual(top);
        expect(play(1)).toBeGreaterThanOrEqual(FESTIVAL_STAGES[FESTIVAL_STAGES.length - 2].at);
        // Joining on Saturday still reaches four stages.
        expect(play(4, 1)).toBeGreaterThanOrEqual(FESTIVAL_STAGES[3].at);
    });

    it('starts over for the next festival, and is saved', () => {
        const g = game();
        g.festivalState(T0);
        g.upgradeStall(T0, 0);
        const loaded = deserialize(serialize(g.state), T0)!;
        expect(loaded.perm.festival).toEqual(g.state.perm.festival);
        const next = g.festivalState(T0 + FESTIVAL.everyDays * DAY)!;
        expect(next.levels).toEqual([1, 0, 0, 0]);
        expect(next.coins).toBe(FESTIVAL.startCoins);
    });
});
