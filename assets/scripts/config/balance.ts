// Every tunable number outside of building and upgrade tables lives here.
// Values are prototype targets checked by tools/sim; see docs/design/decisions.md.

export const COST_GROWTH = 1.15;
// Selling a building refunds nothing in v1; there is no sell action.

export const CLICK = {
    base: 1,
};

// Heat (火候): tapping raises heat, idling cools it. Taps inside the golden
// zone crit; overheating burns the next taps until the cooldown ends.
// Tuned so ~2 taps/s held in the golden zone (≈6 taps of value per second)
// beats spamming, which burns about every 4 s (≈4 per second).
export const HEAT = {
    perTap: 0.1,
    decayPerSec: 0.2,
    goldenMin: 0.55,
    goldenMax: 0.82,
    burnAt: 0.95,
    critMult: 3,
    burntMult: 0,
    burntSeconds: 3,
    resetAfterBurn: 0.4,
    // Long-press holds heat at the lower edge of the golden zone without crits.
    holdTapsPerSec: 3,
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
    // Total points owed for a lifetime of sales: floor(cbrt(lifetime / divisor)).
    divisor: 2e6,
    // Every point ever claimed adds this much global production, spent or not.
    cpsPerPoint: 0.03,
};

// Story rank ladder, by lifetime earnings. The last entry is the world-richest
// goal and must never move once players can reach it.
export const RANKS: readonly { name: string; at: number }[] = [
    { name: '路边小摊', at: 0 },
    { name: '隔壁烧饼王', at: 5e3 },
    { name: '早餐街大老板', at: 5e5 },
    { name: '连锁餐饮大亨', at: 5e7 },
    { name: '全球食品巨头', at: 5e10 },
    { name: '世界首富', at: 3e12 },
];
export const TYCOON_AT = 3e12;

export const BUILDING_MILESTONES = [10, 25, 50, 100, 150, 200];
export const MILESTONE_COST_FACTOR = 3;
