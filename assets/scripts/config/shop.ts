// Gems, the shop, the daily login and daily tasks (monetization.md 3,
// longterm.md 2C and 3; approved G1 / T1). Gems buy time, an extra chance,
// looks or the season pass, never exclusive power; the business licences are
// the one permanent boost, small and expensive, and counted in tools/sim.

export const GEM_SHOP = {
    // Instant production: seconds of steady production per second; at most
    // warpsPerDay of them each local day.
    warps: [
        { id: 'warp4', gems: 40, seconds: 4 * 3600 },
        { id: 'warp24', gems: 180, seconds: 24 * 3600 },
    ],
    warpsPerDay: 2,
    blazeRefillGems: 10,
    // Permanent all-production boosts, kept across restarts.
    licences: [{ gems: 500, mult: 1.2 }, { gems: 1500, mult: 1.2 }, { gems: 4500, mult: 1.2 }],
};

// Store products. Prices live in the store consoles; these are the ids the
// game asks for and what each grants. The browser play package simulates
// purchases (Platform) so they can be tried.
export const PRODUCTS = {
    vip: { id: 'pizza.vip', gems: 200 },
    starter: { id: 'pizza.starter', gems: 300, licences: 1 },
    // The season pass premium track (config/pass), once a season.
    pass: { id: 'pizza.pass' },
    gemPacks: [
        { id: 'pizza.gems.80', gems: 80 },
        { id: 'pizza.gems.500', gems: 500 },
        { id: 'pizza.gems.1100', gems: 1100 },
        { id: 'pizza.gems.2400', gems: 2400 },
        { id: 'pizza.gems.6500', gems: 6500 },
    ],
    // Shown in the browser only; the stores show local prices.
    displayPrice: {
        'pizza.vip': '$6.99', 'pizza.starter': '$2.99', 'pizza.pass': '$4.99', 'pizza.gems.80': '$0.99', 'pizza.gems.500': '$4.99',
        'pizza.gems.1100': '$9.99', 'pizza.gems.2400': '$19.99', 'pizza.gems.6500': '$49.99',
    } as Record<string, string>,
};

// Seven-day login calendar: one claim per local day, advancing a day per
// claim (missing a day does not reset it), then starting over. Matches the
// T1 icons: pizza, coins, gift, gem, pizza, coins, chest.
export type DailyReward = { gems?: number; cpsSec?: number };
export const LOGIN_REWARDS: readonly DailyReward[] = [
    { cpsSec: 1800 }, { cpsSec: 3600 }, { gems: 10, cpsSec: 7200 }, { gems: 20 }, { cpsSec: 7200 }, { cpsSec: 10800 }, { gems: 50, cpsSec: 14400 },
];

// Store purchases are simulated in the browser play package until the
// native billing integration (monetization.md 4).
// 首版不带内购（大总管 2026-11-30 批，代主人）：enabled 为 false 时，商店里的付费包、VIP、新手礼包、
// 恢复购买整块不显示，季票高级档只能用钻石解锁，任何购买请求一律失败——原生包里也不会走浏览器模拟。
// 接好 Play 结算、商品在后台建好后再打开。
export const IAP = { enabled: false, simulateInBrowser: true, simulatedMs: 800 };

// With IAP off, the shop page drops these elements (ids by prefix) and its
// panel ends just under the licences (G1 page: last licence card bottom
// 686.67 + 40 margin); a bottom edge, so it holds whatever frame is used.
export const SHOP_NO_IAP = {
    hidden: ['card_vip', 'icon_vip', 'vip', 'card_starter', 'icon_starter', 'starter', 'gemPack', 'button_restore', 'restoreLabel'],
    panelId: 'panel_shop',
    panelBottom: 726.67,
};

// Daily tasks, the same five each day; each pays `gems` once done.
export type TaskKind = 'taps' | 'levels' | 'drones' | 'cards' | 'earned';
export const DAILY_TASKS: readonly { kind: TaskKind; target: number; gems: number }[] = [
    { kind: 'taps', target: 500, gems: 10 },
    { kind: 'levels', target: 20, gems: 10 },
    { kind: 'drones', target: 3, gems: 10 },
    { kind: 'cards', target: 2, gems: 10 },
    // Earn this many seconds of the production per second the day began with.
    { kind: 'earned', target: 1800, gems: 10 },
];
// Days with at least this many tasks claimed fill the weekly chest.
export const WEEKLY = { tasksPerDay: 3, days: 7, gems: 100 };
// Smallest earning target, for a brand-new shop.
export const EARN_TASK_MIN = 1000;
