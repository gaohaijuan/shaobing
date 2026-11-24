import { FESTIVAL, FestivalDef, FESTIVALS } from '../config/festival';
import { GameState } from './state';

// Weekend food festival (config/festival): when one is on, its stalls'
// prices and production. Pure; Game calls these.

export function festivalUnlocked(state: GameState): boolean {
    return state.perm.prestigeCount >= FESTIVAL.unlockRestarts;
}

// Day within the festival fortnight `day` falls in (0 = its Monday).
function fortnightDay(day: number): number {
    const n = FESTIVAL.everyDays;
    return (((day - FESTIVAL.epochDay) % n) + n) % n;
}

export function festivalOn(day: number): boolean {
    const k = fortnightDay(day);
    return k >= FESTIVAL.firstDay && k < FESTIVAL.firstDay + FESTIVAL.days;
}

// Festival number of the fortnight `day` is in.
export function festivalOf(day: number): number {
    return Math.floor((day - FESTIVAL.epochDay) / FESTIVAL.everyDays);
}

// Days the festival still runs, counting `day` itself (0 when it is off).
export function festivalDaysLeft(day: number): number {
    return festivalOn(day) ? FESTIVAL.firstDay + FESTIVAL.days - fortnightDay(day) : 0;
}

export function festivalDef(id: number): FestivalDef {
    const n = FESTIVALS.length;
    return FESTIVALS[((id % n) + n) % n];
}

// Price of a stall's next level.
export function stallCost(state: GameState, index: number): number {
    const f = state.perm.festival;
    const def = festivalDef(f.id).stalls[index];
    return Math.ceil(def.cost * FESTIVAL.growth ** (f.levels[index] ?? 0));
}

// Festival coins a second from every stall.
export function festivalRate(state: GameState): number {
    const f = state.perm.festival;
    return festivalDef(f.id).stalls.reduce((sum, s, i) => sum + s.rate * (f.levels[i] ?? 0), 0);
}
