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
    // Drones start in the middle game: once a tool of this tier is owned (or
    // after a restart), the first comes firstSpawnSec later (producer
    // 2026-11-30: a big drone payout at a new game's first minutes broke the
    // balance).
    unlockTier: 'mid' as const,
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
    // 12 h covers a night or a working day, so a player who checks in morning
    // and evening is not cut off (content-v4 §10: the light player's World's
    // Richest moved from day 81 to day 60; the normal player stays at 37).
    baseCapHours: 12,
    // The welcome back shows after this long away (audit P1: at a minute it
    // popped up after every app switch).
    reportMinSec: 300,
};

export const PRESTIGE = {
    // Total points owed for a lifetime of sales: floor((lifetime / divisor) ^ exponent).
    // Cookie Clicker takes a cube root; ours is a fourth root (doubling the
    // points takes 16x the sales) because daily earnings here respond to the
    // points' bonus with an elasticity above 3 (tools/sim), which a cube root
    // turns into a runaway.
    // 7e5 (v1.1, 2026-12-01): first heritage at 40–60 online minutes for the
    // normal player (5 seeds 40–60, median 48; docs/work-log/sim-30d/report-1.1.md).
    divisor: 7e5,
    exponent: 1 / 4,
    // The heritage panel calls a restart worth it from this many points on
    // the first time, then once it adds this share of the points claimed.
    // 20 (2026-11-30, with the faster tool tiers): 15 points buy only two
    // recipe levels, too few for the second run to feel faster.
    advisedFirst: 20,
    worthwhileShare: 0.25,
    // Every point ever claimed adds this much global production, spent or not,
    // at the share unlocked this run (config/upgrades LEGACY). Lowered from
    // 0.03 (producer, 2026-11-25): more of the power comes from recipes.
    cpsPerPoint: 0.01,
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
    { name: t('连锁餐饮大亨', 'Chain Mogul'), at: 2e12 },
    { name: t('全国品牌', 'National Brand'), at: 3e16 },
    { name: t('全球食品巨头', 'Global Food Giant'), at: 1e27 },
    { name: t('世界首富', "World's Richest"), at: 4e30 },
];
export const TYCOON_AT = 4e30;

// Reaching world-richest: a permanent production bonus players can feel.
export const TYCOON_REWARD = { globalMult: 1.5 };

// Choice events (抉择事件): an occasional news story the player must answer.
// Timers count online play only; the first one waits for a little progress.
export const CHOICE = {
    firstSec: 600,
    minIntervalSec: 900,
    maxIntervalSec: 1800,
    minRank: 1,
    // 网红探店: pay the hosting fee; when the video is out, usually a big rush.
    influencer: { feeCpsSec: 60, shootSec: 30, successChance: 0.8, rushMult: 7, rushSec: 45 },
    // 竞争对手挖师傅: pay to keep the staff, or let them go for a while.
    poach: { keepCostCpsSec: 120, cutMult: 0.5, cutSec: 300, refundCpsSec: 30 },
    // 美食评论家到访 (content-v4 §8): host them for a review star and a
    // rush, from this rank on.
    // Each event nets a player a few minutes of production at most, so with
    // one every 15-30 minutes online they add about a tenth, not a leap.
    critic: { minRank: 2, feeCpsSec: 120, stars: 1, mult: 2, sec: 300 },
    // 雨天外卖暴增: riders sell more either way, more with extra hands.
    rain: { feeCpsSec: 60, acceptMult: 3, declineMult: 1.5, sec: 300 },
    // 大赛之夜: stock up for a short big rush, or a longer small one.
    gamenight: { feeCpsSec: 90, accept: { mult: 5, sec: 60 }, decline: { mult: 1.5, sec: 120 } },
    // 街头美食节: a stall at the fair pays back this many seconds of production.
    streetfest: { feeCpsSec: 120, rewardCpsSec: 300 },
};

// Achievements are checked at most this often while playing.
export const ACHIEVEMENT_CHECK_SEC = 1;
