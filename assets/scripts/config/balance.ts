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

export const GOLDEN = {
    firstSpawnSec: 200,
    minIntervalSec: 90,
    maxIntervalSec: 210,
    visibleSec: 12,
    effects: {
        frenzy: { weight: 45, mult: 5, durationSec: 30 },
        livestream: { weight: 15, clickMult: 20, durationSec: 15 },
        bulkOrder: { weight: 40, coinsFrac: 0.15, cpsSeconds: 900, flat: 13 },
    },
};

export const MORNING_RUSH = {
    startHour: 6,
    endHour: 9,
    mult: 2,
};

export const OFFLINE = {
    baseRate: 0.5,
    baseCapHours: 4,
};

export const PRESTIGE = {
    // Total points owed for a lifetime of sales: floor((lifetime / divisor) ^ exponent).
    divisor: 1.5e9,
    exponent: 0.5,
    // The heritage panel calls a restart worth it from this many points on
    // the first time, then once it adds this share of the points claimed.
    advisedFirst: 3,
    worthwhileShare: 0.5,
    // Every point ever claimed adds this much global production, spent or not.
    cpsPerPoint: 0.1,
};

// Story rank ladder, by lifetime earnings. The last entry is the world-richest
// goal and must never move once players can reach it.
export const RANKS: readonly { name: string; at: number }[] = [
    { name: t('路边小摊', 'Street Cart'), at: 0 },
    { name: t('街区披萨王', 'Neighborhood Pizza King'), at: 5e3 },
    { name: t('主街大老板', 'Main Street Boss'), at: 5e5 },
    { name: t('连锁餐饮大亨', 'Restaurant Chain Mogul'), at: 5e7 },
    { name: t('全球食品巨头', 'Global Food Giant'), at: 5e10 },
    { name: t('世界首富', "World's Richest"), at: 3e12 },
];
export const TYCOON_AT = 3e12;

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
