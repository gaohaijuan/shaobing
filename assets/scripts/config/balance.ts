// Every tunable number outside the item tables (config/items.ts) lives here.
// Values are prototype targets checked by tools/sim; see docs/design/decisions.md.

// Long-press: steady taps without lifting the finger.
import { t } from './locale';
export const HOLD = {
    // Holding the shaobing taps this often, faster with every craft
    // breakthrough (producer feedback 2026-11-20: 3 per second was too fast).
    baseTapsPerSec: 1,
    perBreakthrough: 0.2,
    maxTapsPerSec: 3,
};

// The gift drone (monetization.md 1, gameplay-v3 8.1): rarer and weightier
// than the old golden shaobing, timed like Cookie Clicker's golden cookie.
// After minIntervalSec it becomes ever more likely, and it always comes by
// maxIntervalSec: the share x of the window waited follows
// P(x) = 1 - exp(-bunching x^6), so most drones come early in the window.
export const GOLDEN = {
    firstSpawnSec: 180,
    minIntervalSec: 240,
    maxIntervalSec: 600,
    bunching: 377,
    visibleSec: 13,
    effects: {
        frenzy: { weight: 45, mult: 7, durationSec: 60 },
        livestream: { weight: 15, clickMult: 30, durationSec: 13 },
        bulkOrder: { weight: 40, coinsFrac: 0.15, cpsSeconds: 900, flat: 13 },
    },
};

// Lunch and dinner rush by the player's local clock (hours, fractional).
export const RUSH_HOURS = {
    windows: [{ start: 11.5, end: 13.5 }, { start: 18, end: 20 }],
    mult: 2,
};

export const OFFLINE = {
    baseRate: 0.5,
    baseCapHours: 4,
};

export const PRESTIGE = {
    // Total points owed for a lifetime of sales: floor((lifetime / divisor) ^ exponent).
    // Cookie Clicker takes a cube root; ours is a fourth root (doubling the
    // points takes 16x the sales) because daily earnings here respond to the
    // points' bonus with an elasticity above 3 (tools/sim), which a cube root
    // turns into a runaway.
    divisor: 1.33e5,
    exponent: 1 / 4,
    // The heritage panel calls a restart worth it from this many points on
    // the first time, then once it adds this share of the points claimed.
    advisedFirst: 15,
    worthwhileShare: 0.25,
    // Every point ever claimed adds this much global production, spent or not,
    // at the share unlocked this run (config/upgrades LEGACY).
    cpsPerPoint: 0.03,
};

// Story rank ladder, by lifetime earnings. The last entry is the world-richest
// goal and must never move once players can reach it. Placed on the normal
// player's curve from tools/sim (gameplay-v3 §13): minutes, day 2, day 7,
// day 14, day 25, then world-richest around day 37.
export const RANKS: readonly { name: string; at: number }[] = [
    { name: t('路边小摊', 'Street Cart'), at: 0 },
    { name: t('街区披萨王', 'Local Pizza King'), at: 5e3 },
    { name: t('主街大老板', 'Main Street Boss'), at: 5e5 },
    { name: t('城市人气王', 'City Favorite'), at: 3e9 },
    { name: t('连锁餐饮大亨', 'Chain Mogul'), at: 5e12 },
    { name: t('全国品牌', 'National Brand'), at: 5e19 },
    { name: t('全球食品巨头', 'Global Food Giant'), at: 5e28 },
    { name: t('世界首富', "World's Richest"), at: 1.5e31 },
];
export const TYCOON_AT = 1.5e31;

// Reaching world-richest: a permanent production bonus players can feel.
export const TYCOON_REWARD = { globalMult: 1.5 };

// Choice events (抉择事件): an occasional news story the player must answer.
// Timers count online play only; the first one waits for a little progress.
export const CHOICE = {
    firstSec: 600,
    minIntervalSec: 600,
    maxIntervalSec: 1200,
    minRank: 1,
    // 网红探店: pay the hosting fee; when the video is out, usually a big rush.
    influencer: { feeCpsSec: 60, shootSec: 30, successChance: 0.8, rushMult: 7, rushSec: 45 },
    // 竞争对手挖师傅: pay to keep the staff, or let them go for a while.
    poach: { keepCostCpsSec: 120, cutMult: 0.5, cutSec: 300, refundCpsSec: 30 },
};

// Achievements are checked at most this often while playing.
export const ACHIEVEMENT_CHECK_SEC = 1;
