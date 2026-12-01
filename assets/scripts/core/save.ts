import { SKILLS } from '../config/craft';
import { ITEMS } from '../config/items';
import { INGREDIENTS, PANTRY } from '../config/pantry';
import { cityDef, WORLD } from '../config/world';
import { researchDef } from '../config/lab';
import { LookId, LOOKS, PASS } from '../config/pass';
import { FESTIVAL_STAGES, FESTIVALS } from '../config/festival';
import { dynastyPerkDef } from '../config/dynasty';
import { perkDef } from '../config/perks';
import { GOLDEN } from '../config/balance';
import { ROUTES } from '../config/routes';
import { cardDef } from '../config/upgrades';
import { SHAOBING_KINDS } from '../config/collection';
import { DAILY_TASKS, GEM_SHOP, LOGIN_REWARDS, TaskKind } from '../config/shop';
import { BUFF_KINDS, GameState, newGame, SAVE_VERSION, UnlockState } from './state';
import { FeatureId, UNLOCK } from '../config/featureQueue';
import { migrateUnlocks } from './featureQueue';

// Serialization with defensive loading: a corrupted or partial save must
// never crash the game or produce NaN balances.

// Recipe levels, each clamped to its recipe's top level. Saves from before
// levels (2026-11-25) listed the recipes owned: each comes back at level 1.
function perkLevelsOf(perm: Record<string, unknown>): Record<string, number> {
    const out: Record<string, number> = {};
    const levels = perm.perkLevels;
    if (levels && typeof levels === 'object') {
        for (const [id, v] of Object.entries(levels as Record<string, unknown>)) {
            const def = perkDef(id);
            const n = typeof v === 'number' && isFinite(v) ? Math.floor(v) : 0;
            if (def && n > 0) out[id] = Math.min(n, def.maxLevel);
        }
        return out;
    }
    for (const id of strArray(perm.perks)) if (perkDef(id)) out[id] = 1;
    return out;
}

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
    s.run.research = strArray(run.research).filter(id => researchDef(id) !== undefined);
    const st = run.study;
    if (st && researchDef(st.id) && !s.run.research.includes(st.id) && typeof st.endsAt === 'number') {
        s.run.study = { id: st.id, startedAt: num(st.startedAt, st.endsAt), endsAt: st.endsAt };
    }

    s.perm.lifetimeEarned = Math.max(num(perm.lifetimeEarned, 0), s.run.earned);
    s.perm.lifetimeClicks = num(perm.lifetimeClicks, 0);
    s.perm.prestigeClaimed = Math.floor(num(perm.prestigeClaimed, 0));
    s.perm.prestigePoints = Math.floor(num(perm.prestigePoints, 0));
    s.perm.prestigeCount = Math.floor(num(perm.prestigeCount, 0));
    s.perm.perkLevels = perkLevelsOf(perm);
    s.perm.achievements = strArray(perm.achievements);
    // Kinds that no longer exist (the shaobing and first pizza sets) drop
    // out; earning unlocks the current ones again by lifetime sales.
    const known = new Set(SHAOBING_KINDS.map(k => k.id));
    const collection = strArray(perm.collection).filter(id => known.has(id));
    if (collection.length > 0) s.perm.collection = collection;
    if (typeof perm.skin === 'string' && known.has(perm.skin)) s.perm.skin = perm.skin;
    s.perm.tycoonAt = typeof perm.tycoonAt === 'number' ? perm.tycoonAt : null;
    s.perm.lastRunEarned = num(perm.lastRunEarned, 0);
    s.perm.dronesCaught = Math.floor(num(perm.dronesCaught, 0));
    s.perm.maxDay = Math.floor(num(perm.maxDay, 0));
    s.perm.bonusStars = Math.floor(num(perm.bonusStars, 0));
    const pantry = perm.pantry ?? {};
    const isIngredient = (id: string) => INGREDIENTS.some(i => i.id === id);
    for (const [id, v] of Object.entries(pantry.levels ?? {})) {
        if (isIngredient(id)) s.perm.pantry.levels[id] = Math.min(PANTRY.maxLevel, Math.max(1, Math.floor(num(v, 1))));
    }
    for (const [id, v] of Object.entries(pantry.shards ?? {})) {
        if (isIngredient(id) && s.perm.pantry.levels[id]) s.perm.pantry.shards[id] = Math.max(0, Math.floor(num(v, 0)));
    }
    s.perm.pantry.crateDay = num(pantry.crateDay, -1);
    s.perm.pantry.sinceLegendary = Math.max(0, Math.floor(num(pantry.sinceLegendary, 0)));
    s.perm.pantry.marketDay = num(pantry.marketDay, -1);
    s.perm.pantry.offers = strArray(pantry.offers).filter(isIngredient);
    s.perm.pantry.bought = strArray(pantry.bought).filter(isIngredient);
    const world = perm.world ?? {};
    for (const [id, v] of Object.entries(world.built ?? {}) as [string, any][]) {
        if (!cityDef(id) || !v) continue;
        s.perm.world.built[id] = {
            stars: Math.min(WORLD.maxStars, Math.max(1, Math.floor(num(v.stars, 1)))),
            points: Math.max(0, Math.floor(num(v.points, 0))),
        };
    }
    const b = world.building;
    if (b && cityDef(b.city) && !(b.city in s.perm.world.built) && typeof b.endsAt === 'number') {
        s.perm.world.building = { city: b.city, startedAt: num(b.startedAt, b.endsAt), endsAt: b.endsAt };
    }
    s.perm.world.ordersDay = num(world.ordersDay, -1);
    s.perm.recipes = strArray(perm.recipes).filter(id => researchDef(id) !== undefined);
    s.perm.world.claimed = (Array.isArray(world.claimed) ? world.claimed : []).filter((i: unknown) => typeof i === 'number');
    const pass = perm.pass ?? {};
    const levels = (v: unknown) => (Array.isArray(v) ? v : []).filter((n: unknown) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= PASS.levels);
    s.perm.pass = {
        season: Math.floor(num(pass.season, -1)),
        xp: Math.max(0, Math.floor(num(pass.xp, 0))),
        premium: pass.premium === true,
        free: levels(pass.free),
        paid: levels(pass.paid),
    };
    s.perm.looks = strArray(perm.looks).filter((id): id is LookId => id in LOOKS);
    s.perm.avatar = Math.max(0, Math.floor(num(perm.avatar, 0)));
    const dyn = perm.dynasty ?? {};
    s.perm.dynasty = {
        medals: Math.max(0, Math.floor(num(dyn.medals, 0))),
        count: Math.max(0, Math.floor(num(dyn.count, 0))),
        earned: Math.max(0, num(dyn.earned, 0)),
        perks: strArray(dyn.perks).filter(id => dynastyPerkDef(id) !== undefined),
    };
    const f = perm.festival ?? {};
    const stalls = Math.max(...FESTIVALS.map(x => x.stalls.length));
    s.perm.festival = {
        id: Math.floor(num(f.id, -1)),
        coins: Math.max(0, num(f.coins, 0)),
        earned: Math.max(0, num(f.earned, 0)),
        levels: (Array.isArray(f.levels) ? f.levels : []).slice(0, stalls).map((v: unknown) => Math.max(0, Math.floor(num(v, 0)))),
        stages: Math.min(FESTIVAL_STAGES.length, Math.max(0, Math.floor(num(f.stages, 0)))),
        lastAt: num(f.lastAt, 0),
        warps: Math.max(0, Math.floor(num(f.warps, 0))),
    };
    s.perm.gems = Math.floor(num(perm.gems, 0));
    s.perm.licences = Math.min(GEM_SHOP.licences.length, Math.floor(num(perm.licences, 0)));
    s.perm.vip = perm.vip === true;
    s.perm.starter = perm.starter === true;

    if (Array.isArray(data.buffs)) {
        s.buffs = data.buffs.filter((b: any) =>
            b && BUFF_KINDS.includes(b.kind) && typeof b.mult === 'number' && typeof b.endsAt === 'number'
            && (b.kind !== 'itemBoost' || ITEMS.some(i => i.id === b.item)));
    }
    s.goldenNextAt = num(data.goldenNextAt, s.goldenNextAt);
    s.choiceInSec = num(data.choiceInSec, s.choiceInSec);
    s.blaze.readyAt = num(data.blaze?.readyAt, 0);
    s.blaze.trialReadyAt = num(data.blaze?.trialReadyAt, 0);
    s.boostUntil = num(data.boostUntil, 0);
    s.ads = { day: Math.floor(num(data.ads?.day, 0)), count: Math.floor(num(data.ads?.count, 0)) };
    const d = data.daily ?? {};
    const day = typeof d.day === 'number' && isFinite(d.day) ? Math.floor(d.day) : -1;
    s.daily = {
        day,
        loginDay: typeof d.loginDay === 'number' && isFinite(d.loginDay) ? Math.floor(d.loginDay) : -1,
        loginIndex: Math.floor(num(d.loginIndex, 0)) % LOGIN_REWARDS.length,
        counts: { ...s.daily.counts },
        earnTarget: num(d.earnTarget, 0),
        claimed: strArray(d.claimed).filter((k): k is TaskKind => DAILY_TASKS.some(t => t.kind === k)),
        weekDays: Math.floor(num(d.weekDays, 0)),
        warps: Math.floor(num(d.warps, 0)),
    };
    for (const k of Object.keys(s.daily.counts) as TaskKind[]) s.daily.counts[k] = num(d.counts?.[k], 0);
    // A save from the future (clock moved back) must not create negative gaps
    // later, but it also must not grant time: clamp to now.
    s.lastActiveAt = Math.min(num(data.lastActiveAt, now), now);
    // Last, as it reads the rest (a save from before the queue).
    s.perm.unlocks = unlocksOf(perm.unlocks, s);
    return s;
}

function unlocksOf(raw: any, s: GameState): UnlockState {
    if (!raw || typeof raw !== 'object') return migrateUnlocks(s);
    const ids = (k: string) => UNLOCK.order.includes(k as FeatureId);
    const opened: UnlockState['opened'] = {};
    if (raw.opened && typeof raw.opened === 'object') {
        for (const [k, v] of Object.entries(raw.opened as Record<string, unknown>)) {
            if (ids(k) && typeof v === 'number' && isFinite(v)) opened[k as FeatureId] = v;
        }
    }
    return {
        playSec: Math.max(0, num(raw.playSec, 0)),
        opened,
        seen: strArray(raw.seen).filter((k): k is FeatureId => ids(k) && opened[k as FeatureId] !== undefined),
    };
}

// Where the save lives on the device, and its safety copies (audit P2 34: a
// save that failed to read started a new game, autosaved over it 5 seconds
// later and was gone).
export const SAVE_KEYS = { save: 'shaobing.save', backup: 'shaobing.save.backup', unreadable: 'shaobing.save.unreadable' };

// Reads the save. A good one is copied to the backup first; one that cannot
// be read is kept aside untouched and the backup is tried. null: start a new
// game (nothing readable was found).
export function recoverSave(store: { load(key: string): string | null; save(key: string, value: string): void }, now: number): GameState | null {
    const raw = store.load(SAVE_KEYS.save);
    const state = deserialize(raw, now);
    if (state) {
        store.save(SAVE_KEYS.backup, raw!);
        return state;
    }
    if (raw) store.save(SAVE_KEYS.unreadable, raw);
    return deserialize(store.load(SAVE_KEYS.backup), now);
}
