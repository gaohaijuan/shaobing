import { PASS, PASS_FREE, PASS_PREMIUM, PassReward, SEASONS } from '../config/pass';
import { GameState } from './state';

// Food season pass (config/pass): which season a day is in, the level XP
// makes and what can be claimed. Pure; Game calls these.

export type PassTrack = 'free' | 'premium';

export function passUnlocked(state: GameState): boolean {
    return state.perm.prestigeCount >= PASS.unlockRestarts;
}

export function seasonOf(day: number): number {
    return Math.floor((day - PASS.epochDay) / PASS.seasonDays);
}

export function seasonDef(season: number): (typeof SEASONS)[number] {
    const n = SEASONS.length;
    return SEASONS[((season % n) + n) % n];
}

// Days left in the season `day` is in, counting `day` itself.
export function seasonDaysLeft(day: number): number {
    return PASS.epochDay + (seasonOf(day) + 1) * PASS.seasonDays - day;
}

// XP that reaches the top level; more does not count.
export const PASS_MAX_XP = (PASS.levels - 1) * PASS.xpPerLevel;

// Level 1 to PASS.levels; level 1's rewards are there from the start.
export function passLevel(state: GameState): number {
    return Math.min(PASS.levels, 1 + Math.floor(state.perm.pass.xp / PASS.xpPerLevel));
}

export function passReward(track: PassTrack, level: number): PassReward {
    return (track === 'free' ? PASS_FREE : PASS_PREMIUM)[level - 1];
}

export function passClaimed(state: GameState, track: PassTrack, level: number): boolean {
    const p = state.perm.pass;
    return (track === 'free' ? p.free : p.paid).includes(level);
}

export function canClaimPass(state: GameState, track: PassTrack, level: number): boolean {
    if (!passUnlocked(state) || level < 1 || level > passLevel(state) || passClaimed(state, track, level)) return false;
    return track === 'free' || state.perm.pass.premium;
}

// Rewards ready to claim on both tracks.
export function passClaimable(state: GameState): number {
    let n = 0;
    for (let level = 1; level <= passLevel(state); level++) {
        if (canClaimPass(state, 'free', level)) n++;
        if (canClaimPass(state, 'premium', level)) n++;
    }
    return n;
}
