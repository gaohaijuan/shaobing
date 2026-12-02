// Store screenshots v2 (狗腿子 2026-12-01: Play rejects marketing art, so the
// shots must be real game screens). Builds one plausible save per scene and
// prints them as JSON; shoot.py writes them into localStorage before the game
// loads. Numbers are hand-set to look like a real player at that stage.
import { Game } from '../../assets/scripts/core/game';
import { serialize } from '../../assets/scripts/core/save';
import { ITEMS } from '../../assets/scripts/config/items';
import { SHAOBING_KINDS } from '../../assets/scripts/config/collection';
import { CITIES } from '../../assets/scripts/config/world';
import type { GameState } from '../../assets/scripts/core/state';

const now = Date.now();
const DAY = 86_400_000;
type Lv = Record<string, number>;

function make(levels: Lv, o: { coins: number; earned: number; tap: number; clicks: number; prestige?: number; tycoon?: boolean; kinds?: number; gems?: number }): GameState {
    const s = new Game({ now }).state;
    for (const d of ITEMS) s.run.levels[d.id] = levels[d.id] ?? 0;
    s.run.coins = o.coins;
    s.run.earned = o.earned;
    s.run.tapLevel = o.tap;
    s.run.clicks = o.clicks;
    s.perm.lifetimeClicks = o.clicks;
    s.perm.lifetimeEarned = o.earned;
    s.perm.prestigeCount = o.prestige ?? 0;
    s.perm.tycoonAt = o.tycoon ? now - DAY : null;
    s.perm.gems = o.gems ?? 40;
    // Past World's Richest the news asks for the missing world branches: open them all.
    if (o.tycoon) for (const c of CITIES) s.perm.world.built[c.id] = { stars: 3, points: 0 };
    if (o.kinds) s.perm.collection = SHAOBING_KINDS.slice(0, o.kinds).map(k => k.id);
    // No surprise popups while shooting: golden pizza and choice events later.
    s.goldenNextAt = now + DAY;
    s.choiceInSec = 86_400;
    return s;
}

const tools = ITEMS.filter(d => d.line === 'tool').map(d => d.id);
const staff = ITEMS.filter(d => d.line === 'staff').map(d => d.id);
const upTo = (list: string[], last: string, top: number, step: number): Lv => {
    const k = list.indexOf(last); const r: Lv = {};
    list.slice(0, k + 1).forEach((id, i) => { r[id] = Math.max(1, top - i * step); });
    return r;
};

const saves = {
    stall: make({ oven: 6, doubleOven: 2, apprentice: 3 }, { coins: 1_840, earned: 3_900, tap: 8, clicks: 260 }),
    shop: make({ ...upTo(tools, 'stoneOven', 24, 6), ...upTo(staff, 'cashier', 18, 6) }, { coins: 312_000, earned: 420_000, tap: 28, clicks: 2_400 }),
    flagship: make({ ...upTo(tools, 'kitchen', 60, 7), ...upTo(staff, 'manager', 52, 8) }, { coins: 8.6e11, earned: 2.4e12, tap: 70, clicks: 9_800, prestige: 1, kinds: 8 }),
    space: make({ ...upTo(tools, 'orbital', 120, 8), ...upTo(staff, 'astronaut', 110, 8) }, { coins: 7.3e30, earned: 9.1e30, tap: 140, clicks: 31_000, prestige: 3, tycoon: true, kinds: 16, gems: 260 }),
    collection: make({ ...upTo(tools, 'fleet', 45, 6), ...upTo(staff, 'rider', 40, 7) }, { coins: 5.2e9, earned: 9.0e9, tap: 55, clicks: 6_100, prestige: 1, kinds: 11 }),
};
console.log(JSON.stringify(Object.fromEntries(Object.entries(saves).map(([k, v]) => [k, serialize(v)]))));
