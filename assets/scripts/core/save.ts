import { BUILDING_IDS } from '../config/buildings';
import { GOLDEN } from '../config/balance';
import { ROUTES } from '../config/routes';
import { GameState, newGame, SAVE_VERSION } from './state';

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
    if (data.version > SAVE_VERSION) return null;

    const s = newGame(now, now + GOLDEN.firstSpawnSec * 1000);
    const run = data.run ?? {};
    const perm = data.perm ?? {};

    s.run.coins = num(run.coins, 0);
    s.run.earned = num(run.earned, 0);
    s.run.clicks = num(run.clicks, 0);
    for (const id of BUILDING_IDS) s.run.buildings[id] = Math.floor(num(run.buildings?.[id], 0));
    s.run.upgrades = strArray(run.upgrades);
    s.run.route = ROUTES.some(r => r.id === run.route) ? run.route : null;
    s.run.startedAt = num(run.startedAt, now);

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

    if (Array.isArray(data.buffs)) {
        s.buffs = data.buffs.filter((b: any) =>
            b && (b.kind === 'frenzy' || b.kind === 'livestream') && typeof b.mult === 'number' && typeof b.endsAt === 'number');
    }
    s.goldenNextAt = num(data.goldenNextAt, s.goldenNextAt);
    // A save from the future (clock moved back) must not create negative gaps
    // later, but it also must not grant time: clamp to now.
    s.lastActiveAt = Math.min(num(data.lastActiveAt, now), now);
    return s;
}
