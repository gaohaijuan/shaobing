// World branches (content-v4 §2, approved F1): twelve cities opened one at a
// time with coins and real time, kept across restarts. Each gives one bonus
// that grows with its stars (1 when it opens, up to 5 from the daily city
// orders) and unlocks the city's pizza in the collection. Everything at five
// stars comes to under x2 on production, so the main line stays the main line.
import { IngredientKind } from './pantry';
import { t } from './locale';

export interface CityDef {
    id: string;
    name: string;
    // Lifetime sales that make the city available.
    at: number;
    // Real hours the branch takes to build.
    hours: number;
    // Bonus kind and what each star adds (0.02 = +2%).
    kind: IngredientKind;
    perStar: number;
    // Collection kind the branch unlocks, if the city has its own.
    pizza: string | null;
}

const city = (id: string, zh: string, en: string, at: number, hours: number, kind: IngredientKind, perStar: number, pizza: string | null): CityDef =>
    ({ id, name: t(zh, en), at, hours, kind, perStar, pizza });

// Available from City Favorite (gameplay-v3 13: the first branch on day 2-3)
// up to a little before world-richest, about x30 apart. Build hours are four
// times the first draft (N-gate4, chosen by the producer 2026-11-28): all
// twelve take about 21 days one after another, and World's Richest waits
// for them (WORLD.tycoonBranches).
export const CITIES: readonly CityDef[] = [
    city('naples', '那不勒斯', 'Naples', 3e9, 8, 'tap', 0.05, null),
    city('newyork', '纽约', 'New York', 1e11, 12, 'global', 0.02, 'newyork'),
    city('chicago', '芝加哥', 'Chicago', 5e12, 16, 'tools', 0.03, 'chicago'),
    city('detroit', '底特律', 'Detroit', 3e14, 20, 'tools', 0.03, 'detroit'),
    city('saopaulo', '圣保罗', 'São Paulo', 1e16, 24, 'staff', 0.03, 'saopaulo'),
    city('mexico', '墨西哥城', 'Mexico City', 5e17, 32, 'golden', 0.04, 'mexico'),
    city('istanbul', '伊斯坦布尔', 'Istanbul', 3e19, 40, 'offline', 0.02, 'istanbul'),
    city('cairo', '开罗', 'Cairo', 1e21, 48, 'staff', 0.03, 'cairo'),
    city('mumbai', '孟买', 'Mumbai', 5e22, 56, 'global', 0.02, 'mumbai'),
    city('tokyo', '东京', 'Tokyo', 3e24, 64, 'golden', 0.04, 'tokyo'),
    city('seoul', '首尔', 'Seoul', 1e26, 80, 'tap', 0.05, 'seoul'),
    city('sydney', '悉尼', 'Sydney', 5e27, 96, 'global', 0.02, 'sydney'),
];

export const WORLD = {
    // The map opens at this story rank (City Favorite).
    unlockRank: 3,
    // A branch costs this many seconds of production when it starts.
    costCpsSec: 1800,
    // Every build takes this many times its city's hours. Live hours are in
    // CITIES; this stays 1 and is only for pacing experiments.
    // 1.5 (v1.1): with the coin and video speed-ups the normal player still
    // reaches World's Richest on day 28 (docs/work-log/sim-30d/report-1.1.md).
    buildHoursMult: 1.5,
    // World's Richest also waits for this many branches open (0: no gate).
    // All of them (docs/work-log/pacing-compare/report.md, N-gate4).
    tycoonBranches: CITIES.length,
    maxStars: 5,
    // City points for each next star, from 1 star up.
    starCost: [3, 4, 5, 6],
    // Gems speed up the second half of a build only (longterm.md A): the
    // price is per started 10 minutes left.
    speedUpFromShare: 0.5,
    gemsPer10Min: 1,
    // v1.1 (docs/design/branch-speedup.md): coins cut stepHours off the build;
    // the price is minutes of current production, maxMin when just started
    // down to minMin near the end, so it is always within reach.
    // maxShare: coins cut at most this share of a branch's build (the build
    // lasts at least 1 - maxShare of it from its start; videos and gems still
    // finish it). 1 = no limit. 0.7 (docs/work-log/sim-routes/report.md 3,
    // producer left it to Claude 2026-12-03): heavy players bought most of
    // the build time with spare coins and reached World's Richest on day 9;
    // the price alone barely slowed them.
    coinSpeed: { stepHours: 0.05, maxMin: 5, minMin: 1, maxShare: 0.7 },
    // One rewarded video cuts this share of the time left (counts toward ADS.dailyCap).
    adSpeedShare: 0.1,
    // Daily city orders: each done order gives one city point to a branch.
    orders: [
        { kind: 'taps', target: 300 },
        { kind: 'levels', target: 15 },
        { kind: 'drones', target: 2 },
    ] as const,
};

export function cityDef(id: string): CityDef | undefined {
    return CITIES.find(c => c.id === id);
}

// Approved F1 (docs/work-log/v4-slices-a layout.json F1), design pixels on
// the 720-wide sheet: the map with every city, the chosen city's card (stars,
// its pizza and bonus, today's orders) and the Speed up and Build buttons.
export const WORLD_PAGE = {
    panel: { x: 10, y: 118, w: 700, h: 1147.3 },
    plate: { x: 84, y: 74.7, w: 550, h: 86.7 },
    title: { x: 150, y: 84, w: 420, h: 68 },
    close: { x: 636, y: 80, w: 66, h: 66 },
    map: { x: 34, y: 165.3, w: 652.7, h: 436 },
    // Marker sizes by status, centred on the city's marker point.
    marker: {
        open: { w: 41, h: 35 },
        available: { w: 41, h: 35 },
        building: { w: 63, h: 63 },
        locked: { w: 29, h: 34 },
    },
    // A city that can be built now, not yet open: its marker faded.
    availableTint: '#C9C2B8',
    chosenScale: 1.25,
    pillText: { x: 4, y: 1, w: -8, h: -4 },
    card: { x: 30, y: 610, w: 663.3, h: 635.3 },
    cityPlate: { x: 190.7, y: 590, w: 336, h: 71.3 },
    // On the strip's face, above its thick lower edge.
    cityName: { x: 231, y: 594, w: 260, h: 52 },
    stars: [226, 280, 334, 390, 442],
    star: { y: 658.7, w: 52, h: 52 },
    perks: { x: 36, y: 714.7, w: 648, h: 146.7 },
    pizza: { x: 56, y: 726, w: 138, h: 124 },
    pizzaName: { x: 198, y: 740, w: 158, h: 94 },
    perkRule: { x: 361.3, y: 730, w: 4.7, h: 112.7 },
    bonusFrame: { x: 380, y: 732, w: 112, h: 112 },
    bonusIcon: { x: 392, y: 744, w: 88, h: 88 },
    bonusName: { x: 499, y: 734, w: 176, h: 57 },
    bonusValue: { x: 503, y: 790, w: 170, h: 53 },
    // Order rows from the first, every orderPitch.
    order: { x: 37.3, y: 872, w: 644.7, h: 80 },
    orderPitch: 88,
    orderIcon: { x: 17.4, y: 2, w: 95.3, h: 76 },
    orderRule: { x: 121.4, y: 8, w: 4, h: 61.3 },
    orderTitle: { x: 137.7, y: 15, w: 180, h: 47 },
    orderValue: { x: 338.7, y: 3, w: 139, h: 36 },
    orderTrack: { x: 320, y: 36.7, w: 305.3, h: 34 },
    orderFill: { x: 322.7, y: 38.7, w: 300, h: 29.3 },
    speed: { x: 40, y: 1142.7, w: 316, h: 85.3 },
    speedText: { x: 58, y: 1157, w: 172, h: 52 },
    speedGem: { x: 228.7, y: 1159.3, w: 54.7, h: 49.3 },
    speedCost: { x: 283, y: 1159, w: 64, h: 49 },
    build: { x: 358.7, y: 1142.7, w: 319.3, h: 85.3 },
    buildText: { x: 380, y: 1157, w: 132, h: 52 },
    buildCoin: { x: 510.7, y: 1161.3, w: 51.3, h: 49.3 },
    buildCost: { x: 564, y: 1159, w: 104, h: 50 },
    // While a branch builds, the build button's place holds two coin
    // speed-up buttons: one step (held: repeats) and up to done. Two lines
    // each: the time cut, then the coin and the price.
    coinStep: { x: 358.7, y: 1142.7, w: 156, h: 85.3 },
    coinMax: { x: 522, y: 1142.7, w: 156, h: 85.3 },
    coinLine: { x: 4, y: 3, w: 148, h: 40 },
    coinIcon: { x: 10, y: 46, w: 34, h: 34 },
    coinCost: { x: 46, y: 44, w: 104, h: 38 },
    // While the chosen branch builds, the left half of the perks block (the
    // pizza and its name) shows the time left, large, over a progress bar
    // (the order rows' track and fill).
    // Kept clear of the block's top rim: at y 726 the 40 px text touched it (1.1 emulator check).
    buildLeft: { x: 50, y: 742, w: 306, h: 52 },
    buildTrack: { x: 56, y: 800, w: 294, h: 34 },
    buildFill: { x: 58.7, y: 802, w: 288.6, h: 30 },
    // A button that cannot be pressed now.
    disabledTint: '#A9A39C',
    // Branches open so far and the World's Richest rule, on the open sea
    // south of Africa (between the São Paulo and Sydney tags), until the
    // player is World's Richest.
    gate: { x: 262, y: 530, w: 226, h: 54 },
    gateText: { x: 270, y: 532, w: 210, h: 50 },
};

// The world page full screen (docs/design/nav-pages-full.md 2c): the map
// full width at the top of the list, the chosen city's card under it (what
// to do now and the buttons), then today's city orders. Design px in the
// list; map parts keep their F1 spots, scaled from mapFrom to the map's size.
export const WORLD_FULL = {
    map: { w: 688, h: 460 },
    // Where the F1 map sat on the old sheet; CITY_MAP is measured on it.
    mapFrom: { x: 34, y: 165.3, w: 652.7, h: 436 },
    pillStyle: { size: 17, color: '#35150C', bold: true },
    gap: 12,
    cardH: 340,
    card: {
        name: { x: 30, y: 20, w: 360, h: 52 },
        stars: { x: 404, y: 22, size: 48, pitch: 52 },
        pizza: { x: 26, y: 80, w: 118, h: 112 },
        pizzaName: { x: 152, y: 84, w: 196, h: 104 },
        rule: { x: 356, y: 88, w: 4, h: 96 },
        bonusFrame: { x: 372, y: 84, w: 104, h: 104 },
        bonusIcon: { x: 382, y: 94, w: 84, h: 84 },
        bonusName: { x: 484, y: 84, w: 180, h: 48 },
        bonusValue: { x: 484, y: 134, w: 180, h: 52 },
        buildLeft: { x: 26, y: 88, w: 322, h: 48 },
        buildTrack: { x: 34, y: 146, w: 306, h: 28 },
        now: { x: 26, y: 198, w: 636, h: 36 },
        speed: { x: 24, y: 242, w: 316, h: 78 },
        build: { x: 348, y: 242, w: 316, h: 78 },
        coinStep: { x: 348, y: 242, w: 154, h: 78 },
        coinMax: { x: 510, y: 242, w: 154, h: 78 },
        // Inside a button: the words, then an icon and a price beside them.
        text: { x: 12, y: 4, w: 170, h: 70 },
        icon: { x: 186, y: 22, w: 36, h: 36 },
        cost: { x: 224, y: 4, w: 84, h: 70 },
        coinLine: { x: 4, y: 2, w: 146, h: 38 },
        coinIcon: { x: 14, y: 42, w: 30, h: 30 },
        coinCost: { x: 46, y: 38, w: 100, h: 36 },
    },
    sectionGap: 18,
    stripH: 58,
    stripGap: 10,
    noteH: 44,
    rowH: 104,
    rowGap: 10,
    row: {
        icon: { x: 18, y: 14, w: 84, h: 76 },
        title: { x: 126, y: 10, w: 240, h: 84 },
        value: { x: 380, y: 10, w: 284, h: 38 },
        track: { x: 380, y: 56, w: 284, h: 30 },
    },
};

// Each city on the F1 map: where its marker stands, its name tag, and the
// gold leader line and point where the art has one.
export const CITY_MAP: Record<string, { marker: { x: number; y: number }; pill: { x: number; y: number; w: number; h: number }; leader?: { x: number; y: number; w: number; h: number }; point?: { x: number; y: number; w: number; h: number } }> = {
    naples: { marker: { x: 349.7, y: 278.0 }, pill: { x: 310.7, y: 233.3, w: 81.3, h: 29.3 }, leader: { x: 352.0, y: 282.7, w: 10.0, h: 32.0 }, point: { x: 354.0, y: 306.7, w: 12.0, h: 12.0 } },
    newyork: { marker: { x: 227.0, y: 313.4 }, pill: { x: 194.7, y: 270.0, w: 100.0, h: 30.0 }, leader: { x: 190.0, y: 294.0, w: 27.3, h: 31.3 }, point: { x: 185.3, y: 317.3, w: 12.0, h: 12.0 } },
    chicago: { marker: { x: 105.7, y: 284.0 }, pill: { x: 52.0, y: 245.3, w: 86.7, h: 29.3 }, leader: { x: 116.0, y: 270.0, w: 25.3, h: 35.3 }, point: { x: 133.3, y: 297.3, w: 12.0, h: 12.0 } },
    detroit: { marker: { x: 159.0, y: 260.1 }, pill: { x: 130.0, y: 214.7, w: 80.7, h: 31.3 }, leader: { x: 145.3, y: 269.3, w: 14.7, h: 32.7 }, point: { x: 140.0, y: 294.0, w: 12.0, h: 12.0 } },
    saopaulo: { marker: { x: 213.0, y: 498.7 }, pill: { x: 230.7, y: 466.0, w: 105.3, h: 30.0 }, leader: { x: 228.0, y: 490.7, w: 25.3, h: 32.0 }, point: { x: 222.7, y: 514.7, w: 12.0, h: 12.0 } },
    mexico: { marker: { x: 113.7, y: 398.4 }, pill: { x: 38.7, y: 358.7, w: 119.3, h: 31.3 }, leader: { x: 82.0, y: 384.0, w: 18.0, h: 36.0 }, point: { x: 92.0, y: 412.0, w: 12.0, h: 12.0 } },
    istanbul: { marker: { x: 443.0, y: 297.0 }, pill: { x: 410.0, y: 254.0, w: 88.7, h: 30.0 }, leader: { x: 406.0, y: 278.7, w: 27.3, h: 37.3 }, point: { x: 401.3, y: 308.0, w: 12.0, h: 12.0 } },
    cairo: { marker: { x: 385.1, y: 385.9 }, pill: { x: 305.3, y: 358.7, w: 68.7, h: 31.3 }, leader: { x: 386.0, y: 350.7, w: 11.3, h: 32.0 }, point: { x: 389.3, y: 346.0, w: 12.0, h: 12.0 } },
    mumbai: { marker: { x: 510.4, y: 391.0 }, pill: { x: 469.3, y: 350.7, w: 88.7, h: 31.3 }, leader: { x: 474.7, y: 377.3, w: 20.0, h: 30.7 }, point: { x: 470.0, y: 400.0, w: 12.0, h: 12.0 } },
    tokyo: { marker: { x: 604.6, y: 328.7 }, pill: { x: 610.7, y: 269.3, w: 76.0, h: 30.7 } },
    seoul: { marker: { x: 568.4, y: 265.9 }, pill: { x: 537.3, y: 221.3, w: 69.3, h: 29.3 }, leader: { x: 566.7, y: 276.0, w: 10.7, h: 28.0 }, point: { x: 569.3, y: 296.0, w: 12.0, h: 12.0 } },
    sydney: { marker: { x: 641.6, y: 521.0 }, pill: { x: 545.3, y: 496.0, w: 84.7, h: 30.0 }, leader: { x: 606.0, y: 520.0, w: 22.0, h: 26.7 }, point: { x: 620.0, y: 538.7, w: 12.0, h: 12.0 } },
};

export const WORLD_STYLE = {
    title: { size: 44, color: '#FFF3D8', bold: true, outline: '#1E4A1A', outlineWidth: 2 },
    pill: { size: 16, color: '#35150C', bold: true },
    // On the kit section strip: its white with the dark green shadow.
    cityName: { size: 40, color: '#FFFFFF', bold: true, shadow: '#08735F', shadowOffset: { x: 0, y: -2 } },
    pizzaName: { size: 30, color: '#35150C', bold: true },
    bonusName: { size: 24, color: '#35150C', bold: true },
    bonusValue: { size: 42, color: '#078019', bold: true },
    // The building branch's time left (as large as the bonus value).
    buildLeft: { size: 40, color: '#35150C', bold: true },
    // Coin speed-up buttons: not smaller than the panel's body text (24).
    coinLine: { size: 26, color: '#FFF6E3', bold: true, outline: '#1D5A12', outlineWidth: 2 },
    orderTitle: { size: 24, color: '#35150C', bold: true },
    orderValue: { size: 24, color: '#35150C', bold: true },
    claim: { size: 24, color: '#078019', bold: true },
    gate: { size: 19, color: '#35150C', bold: true },
    button: { size: 32, color: '#FFF6E3', bold: true, outline: '#1D5A12', outlineWidth: 2 },
};

// Coin speed-up buttons (docs/design/branch-speedup.md 4): holding the
// single step repeats it after holdDelaySec, then every holdRepeatSec; the
// time left counts down to its new value over tickSec after a purchase.
export const WORLD_SPEED_UI = { holdDelaySec: 0.4, holdRepeatSec: 0.15, tickSec: 0.4 };

export const WORLD_TEXT = {
    title: t('全球分店', 'World Branches'),
    entry: t('全球', 'World'),
    unlocked: t('全球分店开放了！去世界地图上开第一家分店吧。', 'World Branches are open! Open your first branch on the map.'),
    build: t('开店', 'Build'),
    speed: t('加速', 'Speed up'),
    open: t('已开业', 'Open'),
    building: (left: string) => t(`还剩 ${left}`, `${left} left`),
    busy: t('一次只能建一家分店', 'One branch builds at a time'),
    lockedAt: (amount: string) => t(`身价${amount}开放`, `Opens at ${amount}`),
    perStar: (bonus: string) => t(`${bonus}（每颗星）`, `${bonus} per star`),
    started: (city: string, left: string) => t(`${city}分店开工了，${left}后开业。`, `Building in ${city}. Opens in ${left}.`),
    opened: (city: string) => t(`${city}分店开业了！`, `Your ${city} branch is open!`),
    noCoins: (cost: string) => t(`开店要 ${cost} 金币，钱不够。`, `A branch costs ${cost} coins. Not enough.`),
    noGems: t('钻石不够', 'Not enough gems'),
    speedLater: t('建到一半以后才能用钻石加速', 'Gems can speed up the second half of a build'),
    // Video speed-up price tag on the left button: the share it cuts.
    adSpeed: (pct: number) => `-${pct}%`,
    // Coin speed-up buttons: what each cuts (the price shows beside the coin).
    // Top line of the coin buttons: the time cut, or the time to done.
    coinCut: (cut: string) => t(`-${cut}`, `-${cut}`),
    coinAll: (left: string) => t(left, left),
    noCoinsSpeed: (cost: string) => t(`加速要 ${cost} 金币，钱不够。`, `Speeding up costs ${cost} coins. Not enough.`),
    // Coins have cut all they may (WORLD.coinSpeed.maxShare): the buttons' line, and the tap's toast.
    coinCapped: t('金币已加速到顶', 'Coin limit reached'),
    coinCappedToast: t('金币只能加速到这里，看视频或用钻石继续加速', 'Coins can speed it up no further. Watch a video or use gems.'),
    orders: { taps: t('点披萨', 'Tap pizzas'), levels: t('升级', 'Buy upgrades'), drones: t('接无人机', 'Catch drones') } as Record<'taps' | 'levels' | 'drones', string>,
    claim: t('领取', 'Claim'),
    claimed: t('已领', 'Done'),
    pickOpen: t('先在地图上选一家已开业的分店', 'Pick an open branch on the map first'),
    maxStars: t('这家分店已经五星了', 'This branch already has five stars'),
    point: (city: string) => t(`${city}分店 +1 城市点数`, `${city} branch +1 city point`),
    star: (city: string, stars: number) => t(`${city}分店升到 ${stars} 星！`, `${city} branch reached ${stars} stars!`),
    // The map's gate note, two lines.
    gate: (open: number, all: number) => t(`分店已开 ${open}/${all}\n全部开张才能登顶世界首富`, `Branches open: ${open}/${all}\nOpen all for World's Richest`),
    // The city card's line saying what to do now (nav-pages-full.md 2b).
    nowLocked: (amount: string) => t(`身价到 ${amount} 就能在这里开分店`, `Reach ${amount} in sales to build here`),
    nowBuild: t('在这里开分店：加成永久保留，重开也不丢', 'Build here: the bonus lasts, even after a restart'),
    nowBusy: t('另一家分店在建，一次只能建一家', 'Another branch is building; one at a time'),
    nowBuilding: t('建造中，可以用视频、金币或钻石加速', 'Building: speed it up with a video, coins or gems'),
    nowStars: t('完成下面的城市订单，给分店升星', 'Finish the city orders below to add stars'),
    nowMax: t('五星分店，加成已满', 'Five stars: this branch is maxed'),
    ordersHead: t('今日城市订单', "Today's city orders"),
    ordersNote: t('每单 +1 城市点，攒够升一星', 'Each gives a city point toward a star'),
    // Header chip: branches open.
    chip: (open: number, all: number) => `${open}/${all}`,
    // News when the sales are there but branches are not.
    waiting: (left: number) => t(`身价够当世界首富了！还差 ${left} 家全球分店开张。`, `Rich enough for World's Richest! Open ${left} more world ${left === 1 ? 'branch' : 'branches'} first.`),
};

export const WORLD_BUNDLE = 'world';

export const WORLD_FRAMES: readonly string[] = [
    'map_world', 'marker_open', 'marker_building', 'marker_locked', 'pill_city', 'plate_city', 'pin_city', 'leader_city',
    'star_on', 'star_off', 'laurel_left', 'laurel_right', 'frame_bonus', 'frame_pizza', 'frame_task', 'bonus_drone',
    'order_tap', 'order_upgrade', 'order_drone',
];
