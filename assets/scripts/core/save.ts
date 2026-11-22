import { SKILLS } from '../config/craft';
import { ITEMS } from '../config/items';
import { GOLDEN } from '../config/balance';
import { ROUTES } from '../config/routes';
import { cardDef } from '../config/upgrades';
import { BUFF_KINDS, GameState, newGame, SAVE_VERSION } from './state';

// Serialization with defensive loading: a corrupted or partial save must
// never crash the game or produce NaN balances.

export function serialize(state: GameState): string {
    return JSON.stringify(state);
}

function num(v: unknown, fallback: number): number {
    return typeof v === 'number' && isFinite(v) && v >= 0 ? v : fallback;
}

function strArray(v: unknown): string[] {
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

export function deserialize(raw: string | null | undefined, now: number): GameState | null {
    if (!raw) return null;
    let data: any;
    try {
        data = JSON.parse(raw);
    } catch {
        return null;
    }
    if (!data || typeof data !== 'object' || typeof data.version !== 'number') return null;
    // Version 1 used building counts from before growth system v1.2; it was
    // only ever a prototype, so those saves start fresh instead of migrating.
    if (data.version !== SAVE_VERSION) return null;

    const s = newGame(now, now + GOLDEN.firstSpawnSec * 1000);
    const run = data.run ?? {};
    const perm = data.perm ?? {};

    s.run.coins = num(run.coins, 0);
    s.run.earned = num(run.earned, 0);
    s.run.clicks = num(run.clicks, 0);
    s.run.tapLevel = Math.max(1, Math.floor(num(run.tapLevel, 1)));
    for (const item of ITEMS) s.run.levels[item.id] = Math.floor(num(run.levels?.[item.id], 0));
    for (const sk of SKILLS) s.run.skills[sk.id] = Math.min(sk.maxLevel, Math.floor(num(run.skills?.[sk.id], 0)));
    s.run.route = ROUTES.some(r => r.id === run.route) ? run.route : null;
    s.run.startedAt = num(run.startedAt, now);
    s.run.cards = strArray(run.cards).filter(id => cardDef(id) !== undefined);
    s.run.handmade = num(run.handmade, 0);

    s.perm.lifetimeEarned = Math.max(num(perm.lifetimeEarned, 0), s.run.earned);
    s.perm.lifetimeClicks = num(perm.lifetimeClicks, 0);
    s.perm.prestigeClaimed = Math.floor(num(perm.prestigeClaimed, 0));
    s.perm.prestigePoints = Math.floor(num(perm.prestigePoints, 0));
    s.perm.prestigeCount = Math.floor(num(perm.prestigeCount, 0));
    s.perm.perks = strArray(perm.perks);
    s.perm.achievements = strArray(perm.achievements);
    const collection = strArray(perm.collection);
    if (collection.length > 0) s.perm.collection = collection;
    if (typeof perm.skin === 'string') s.perm.skin = perm.skin;
    s.perm.tycoonAt = typeof perm.tycoonAt === 'number' ? perm.tycoonAt : null;
    s.perm.lastRunEarned = num(perm.lastRunEarned, 0);
    s.perm.dronesCaught = Math.floor(num(perm.dronesCaught, 0));

    if (Array.isArray(data.buffs)) {
        s.buffs = data.buffs.filter((b: any) =>
            b && BUFF_KINDS.includes(b.kind) && typeof b.mult === 'number' && typeof b.endsAt === 'number');
    }
    s.goldenNextAt = num(data.goldenNextAt, s.goldenNextAt);
    s.choiceInSec = num(data.choiceInSec, s.choiceInSec);
    s.blaze.readyAt = num(data.blaze?.readyAt, 0);
    s.blaze.trialReadyAt = num(data.blaze?.trialReadyAt, 0);
    // A save from the future (clock moved back) must not create negative gaps
    // later, but it also must not grant time: clamp to now.
    s.lastActiveAt = Math.min(num(data.lastActiveAt, now), now);
    return s;
}
