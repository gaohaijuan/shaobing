// Food season pass (content-v4 §5, longterm C, approved P5): four-week
// seasons of 30 levels. Season XP comes from the daily tasks and login, the
// weekly chest, city orders and the food festival. Every level has a free
// reward; the premium track ($4.99 or 600 gems a season) adds looks and more
// gems and ingredients, worth at most 1.5x the free track (tools/test).
import { t } from './locale';

export type LookId = 'cart' | 'deco' | 'outfit' | 'oven' | 'pizza' | 'stall';

export type PassReward =
    | { gems: number }
    // Seconds of production, at the rate when claimed.
    | { cpsSec: number }
    // Shards of one ingredient; the first one found unlocks it instead.
    | { ingredient: string; shards: number }
    | { look: LookId };

export const PASS = {
    // Opens with the first restart, like the pantry.
    unlockRestarts: 1,
    seasonDays: 28,
    // Local day number (days since 1970-01-01) the first season starts:
    // Monday 2 November 2026. Seasons follow back to back.
    epochDay: 20759,
    levels: 30,
    xpPerLevel: 100,
    // Season XP for each source.
    xp: { login: 10, task: 15, weekly: 100, order: 10, festivalStage: 60 },
    premiumGems: 600,
    // A look already owned pays this many gems instead: with one season theme
    // so far, season 2 (from 2026-11-30) offers season 1's looks again, which
    // used to give nothing.
    ownedLookGems: 30,
};

// One theme a season, in turn.
export const SEASONS: readonly { id: string; name: string; banner: string }[] = [
    { id: 'italian_summer', name: t('意大利之夏', 'Italian Summer'), banner: 'banner_italian_summer' },
];

const g = (gems: number): PassReward => ({ gems });
const c = (cpsSec: number): PassReward => ({ cpsSec });
const i = (ingredient: string, shards: number): PassReward => ({ ingredient, shards });
const l = (look: LookId): PassReward => ({ look });

// Level 1 to 30.
export const PASS_FREE: readonly PassReward[] = [
    g(10), c(1800), i('basil', 3), g(10), c(3600), i('oregano', 3), g(15), c(3600), i('mozzarella', 2), g(20),
    c(5400), i('garlic', 3), g(15), c(5400), i('pesto', 2), g(20), c(7200), i('sea_salt', 3), g(20), i('truffle', 1),
    c(7200), g(20), i('parmesan', 2), c(10800), g(25), i('flour', 3), c(10800), g(25), i('chili_oil', 2), g(50),
];

export const PASS_PREMIUM: readonly PassReward[] = [
    g(15), i('tomato', 3), c(3600), i('pepper', 3), l('cart'), g(15), i('san_marzano', 2), c(5400), g(20), l('deco'),
    i('olive_oil', 3), g(20), c(7200), i('mushroom', 2), l('outfit'), g(25), i('onion', 3), c(10800), i('saffron', 1), l('oven'),
    g(25), c(10800), i('parmesan', 2), g(30), l('pizza'), c(14400), i('pesto', 2), g(30), i('balsamic', 1), g(100),
];

// Looks from the premium track and the food festival. They are kept for good; dressing the scene in them waits
// for the art (docs/design/content-v4.md §5).
export const LOOKS: Record<LookId, { name: string; icon: string }> = {
    cart: { name: t('夏日披萨车', 'Summer Pizza Truck'), icon: 'reward_cart_skin' },
    deco: { name: t('花箱店面', 'Flower Box Front'), icon: 'reward_shop_deco' },
    outfit: { name: t('夏日厨师服', 'Summer Chef Coat'), icon: 'reward_staff_outfit' },
    oven: { name: t('橄榄枝石窑', 'Olive Wreath Oven'), icon: 'reward_oven' },
    pizza: { name: t('夏日罗勒披萨', 'Summer Basil Pizza'), icon: 'reward_pizza_skin' },
    stall: { name: t('伊斯坦布尔小摊', 'Istanbul Stall'), icon: 'chest_shop' },
};

// Approved P5 (docs/work-log/v4-slices-b layout.json P5), design pixels on
// the 720-wide sheet: season banner and days left, level and XP, the two
// reward rows five levels a page, and the premium button.
export const PASS_PAGE = {
    panel: { x: 7.3, y: 120.7, w: 704, h: 1143.3 },
    plate: { x: 88.7, y: 76.7, w: 542.7, h: 98.7 },
    title: { x: 191.3, y: 94.9, w: 342, h: 56.6 },
    close: { x: 636, y: 80, w: 66, h: 66 },
    banner: { x: 35.3, y: 188, w: 650, h: 243.3 },
    seasonName: { x: 211.2, y: 212.7, w: 297.6, h: 48.2 },
    countdownPlate: { x: 256, y: 283.3, w: 192.7, h: 51.3 },
    countdownClock: { x: 257.3, y: 270.7, w: 56.7, h: 64.7 },
    remainingDays: { x: 318, y: 293.1, w: 120, h: 29.8 },
    track: { x: 224, y: 457.3, w: 426.7, h: 70.7 },
    fill: { x: 236.7, y: 467.3, w: 401.3, h: 50 },
    // The kit's mint level badge (2026-12-01), round, on the old badge's centre.
    levelBadge: { x: 91.3, y: 426.7, w: 120, h: 120 },
    level: { x: 108.7, y: 459.9, w: 92.6, h: 52 },
    xp: { x: 300, y: 475.2, w: 274, h: 31.4 },
    rewardArea: { x: 32.7, y: 556, w: 656, h: 458.7 },
    rewardRail: { x: 135.3, y: 606.7, w: 550, h: 378 },
    levelLine: { x: 139.3, y: 604, w: 539.3, h: 14 },
    freeTag: { x: 32, y: 672.7, w: 114.7, h: 59.3 },
    premiumTag: { x: 32, y: 813.3, w: 114.7, h: 68 },
    freeTitle: { x: 40, y: 682.5, w: 100, h: 35.2 },
    premiumTitle: { x: 38, y: 826.4, w: 104, h: 41.3 },
    // Five columns a page; inside a column, from its left edge.
    columns: [146.9, 254.8, 360.4, 466.7, 573.9],
    column: { w: 102 },
    freeCell: { y: 647.3, h: 117.8 },
    premiumCell: { y: 778.2, h: 187.5 },
    freeIcon: { x: 15, y: 662, w: 72, h: 72 },
    premiumIcon: { x: 4, y: 796, w: 94, h: 110 },
    freeAmount: { x: 2, y: 730, w: 98, h: 30 },
    premiumAmount: { x: 2, y: 884, w: 98, h: 30 },
    lock: { x: 36, y: 918.9, w: 30.6, h: 36.7 },
    // Claimed: a tick over the dimmed reward.
    check: { x: 60, y: 652, w: 38, h: 38 },
    premiumCheck: { x: 60, y: 783, w: 38, h: 38 },
    claimedTint: '#9A948C',
    // Reached and not yet claimed.
    dot: { x: 80, y: 650, w: 22, h: 22 },
    premiumDot: { x: 80, y: 781, w: 22, h: 22 },
    selected: { x: -3.8, y: 641.2, w: 109.4, h: 327.5 },
    token: { x: 23.7, y: 582.3, w: 55.1, h: 56.6 },
    tokenCurrent: { x: 17.6, y: 579.2, w: 65, h: 62.7 },
    tokenText: { x: 21, y: 589.2, w: 60, h: 39.8 },
    perPage: 5,
    dotsCentre: 359.3,
    pageDot: { y: 1000, w: 19.1, h: 19.9, pitch: 34 },
    pageLeft: { x: 205.1, y: 987, w: 35.2, h: 43.6 },
    pageRight: { x: 478.2, y: 987, w: 35.2, h: 43.6 },
    // 优化稿 16 (UI round 4): the button 24 wider and 20 lower, closer to the
    // frame's foot; the gem line under it follows.
    premiumButton: { x: 50.7, y: 1069.8, w: 616.2, h: 117.1 },
    price: { x: 113.2, y: 1095.8, w: 492, h: 55.9 },
    alternate: { x: 200, y: 1189.9, w: 320, h: 39.8 },
    // A drag this far (design px) turns the page.
    swipe: 60,
    disabledTint: '#A9A39C',
};

export const PASS_STYLE = {
    title: { size: 50, color: '#FFF6DD', bold: true, outline: '#391800', outlineWidth: 2 },
    seasonName: { size: 38, color: '#391909', bold: true },
    days: { size: 28, color: '#391909', bold: true },
    level: { size: 44, color: '#FFFAE7', bold: true, outline: '#391800', outlineWidth: 2 },
    xp: { size: 28, color: '#FFFAE7', bold: true, outline: '#391800', outlineWidth: 2 },
    track: { size: 30, color: '#391909', bold: true },
    token: { size: 32, color: '#391909', bold: true },
    amount: { size: 22, color: '#FFFAE7', bold: true, outline: '#391800', outlineWidth: 2 },
    price: { size: 44, color: '#FFFAE7', bold: true, outline: '#391800', outlineWidth: 2 },
    alternate: { size: 30, color: '#391909', bold: true },
};

export const PASS_TEXT = {
    title: t('美食季票', 'Season Pass'),
    entry: t('季票', 'Pass'),
    unlocked: t('美食季票开放了！做每日任务攒季票经验，每升一级都有奖励。', 'The Season Pass is open! Daily tasks earn season XP, and every level has a reward.'),
    free: t('免费', 'Free'),
    premium: t('高级', 'Premium'),
    days: (n: number) => t(`${n} 天`, n === 1 ? '1 day' : `${n} days`),
    level: (n: number) => t(`${n}级`, `Lv.${n}`),
    xp: (have: number, need: number) => t(`${have}/${need} 经验`, `${have}/${need} XP`),
    max: t('已满级', 'Max level'),
    unlock: (price: string) => t(`解锁高级档 ${price}`, `Unlock Premium ${price}`),
    orGems: (gems: number) => t(`或 ${gems} 钻石`, `or ${gems} gems`),
    unlockGems: (gems: number) => t(`${gems} 钻石解锁高级档`, `Unlock Premium: ${gems} gems`),
    owned: t('高级档已解锁', 'Premium unlocked'),
    needLevel: (n: number) => t(`季票升到 ${n} 级可领`, `Reach Lv.${n} to claim`),
    needPremium: t('解锁高级档后可领', 'Unlock Premium to claim'),
    noGems: (gems: number) => t(`高级档要 ${gems} 钻石，钻石不够。`, `Premium costs ${gems} gems. Not enough.`),
    bought: t('高级档解锁了！高级奖励可以领取了。', 'Premium unlocked! Premium rewards are ready to claim.'),
    gotGems: (n: number) => t(`获得 ${n} 钻石`, `Got ${n} gems`),
    gotCoins: (amount: string) => t(`获得 ${amount} 金币`, `Got ${amount} coins`),
    gotIngredient: (name: string, n: number) => t(`获得 ${name} ×${n}`, `Got ${name} ×${n}`),
    newIngredient: (name: string) => t(`新配料：${name}！`, `New ingredient: ${name}!`),
    gotLook: (name: string) => t(`获得外观：${name}`, `New look: ${name}`),
    ownedLook: (name: string, gems: number) => t(`已有外观「${name}」，换成 ${gems} 钻石`, `Already own ${name}: ${gems} gems instead`),
    levelUp: (n: number) => t(`季票升到 ${n} 级，有奖励可以领！`, `Season Pass Lv.${n}! A reward is ready.`),
    newSeason: (name: string) => t(`新的一季开始了：${name}`, `A new season begins: ${name}`),
};

export const PASS_BUNDLE = 'events';

export const PASS_FRAMES: readonly string[] = [
    ...SEASONS.map(s => s.banner), 'clock_season', 'bar_xp_track', 'bar_xp_fill', 'badge_level', 'link_level',
    'tag_free', 'tag_premium', 'cell_free', 'cell_premium', 'lock_premium', 'frame_current', 'token_level',
    'dot_page_on', 'dot_page_off', 'arrow_page', ...Object.values(LOOKS).map(x => x.icon),
];
