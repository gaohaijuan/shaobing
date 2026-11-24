// Weekend food festival (content-v4 §6, longterm D, approved W1): every
// other week, Friday to Sunday, in one of the branch cities (open to every
// player from the first restart, branch or not). Four stalls of its own make
// festival coins on their own, also while away; buying levels makes them
// faster. Festival coins earned pass five stages, each a reward and season
// XP. A player who checks in twice a day reaches all five (tools/test);
// gems only skip time.
import { PassReward } from './pass';
import { t } from './locale';

export const FESTIVAL = {
    unlockRestarts: 1,
    // Local day number of a Monday that starts a festival fortnight (9
    // November 2026): the festival runs from its Friday to its Sunday.
    epochDay: 20766,
    everyDays: 14,
    firstDay: 4,
    days: 3,
    // Festival coins a festival starts with, the pizza stand already open.
    startCoins: 50,
    // Each level of a stall costs this much more than the one before.
    growth: 1.15,
    // Gems for an hour of festival production, a few times a festival.
    warp: { gems: 20, sec: 3600, perFestival: 3 },
};

export interface StallDef {
    id: string;
    name: string;
    // Festival coins a second for each level.
    rate: number;
    // Price of level 1.
    cost: number;
}

export interface FestivalDef {
    city: string;
    banner: string;
    stalls: readonly StallDef[];
}

const stall = (id: string, zh: string, en: string, rate: number, cost: number): StallDef => ({ id, name: t(zh, en), rate, cost });

// One a festival, in turn; each needs its banner and stall art.
export const FESTIVALS: readonly FestivalDef[] = [
    {
        city: 'istanbul',
        banner: 'banner_istanbul',
        stalls: [
            stall('pizza', '披萨摊', 'Pizza Stand', 1, 10),
            stall('simit', '芝麻圈推车', 'Simit Cart', 8, 300),
            stall('potato', '烤土豆吧', 'Potato Bar', 60, 8000),
            stall('baklava', '果仁蜜饼铺', 'Baklava Booth', 400, 200000),
        ],
    },
];

// Festival coins earned (spent or not) that reach each stage, and its rewards.
export const FESTIVAL_STAGES: readonly { at: number; icon: string; rewards: readonly PassReward[] }[] = [
    { at: 1e5, icon: 'chest_flour', rewards: [{ ingredient: 'flour', shards: 3 }] },
    { at: 1e7, icon: 'chest_gems', rewards: [{ gems: 20 }] },
    { at: 1e8, icon: 'chest_produce', rewards: [{ ingredient: 'san_marzano', shards: 2 }] },
    { at: 6e8, icon: 'chest_gems', rewards: [{ gems: 40 }] },
    { at: 3e9, icon: 'chest_shop', rewards: [{ gems: 50 }, { look: 'stall' }] },
];

// Approved W1 (docs/work-log/v4-slices-b layout.json W1), design pixels on
// the 720-wide sheet: city banner and time left, festival coins, the four
// stall rows and the stage track.
export const FESTIVAL_PAGE = {
    panel: { x: 9.9, y: 65.8, w: 700.1, h: 1197.5 },
    banner: { x: 33.7, y: 110.2, w: 653.4, h: 166.8 },
    content: { x: 31.4, y: 259.4, w: 658, h: 971.7 },
    plate: { x: 84.9, y: 49, w: 549.4, h: 75 },
    // Inside the plate's laurels.
    title: { x: 182, y: 58, w: 356, h: 48 },
    close: { x: 640, y: 54, w: 62, h: 62 },
    clasps: [{ x: 5.4, y: 187.5, w: 32.1, h: 32.9 }, { x: 682.5, y: 187.5, w: 32.1, h: 32.9 }],
    countdownPlate: { x: 234.9, y: 215, w: 251, h: 65 },
    alarm: { x: 273.2, y: 224.2, w: 41.3, h: 45.1 },
    countdown: { x: 320, y: 227.2, w: 150, h: 37.5 },
    coinCard: { x: 36.7, y: 280.8, w: 645.8, h: 107.1 },
    currencyIcon: { x: 93.3, y: 286.9, w: 94.9, h: 92.6 },
    currencyName: { x: 207.4, y: 292.3, w: 225, h: 31.4 },
    balance: { x: 206.6, y: 324.4, w: 225, h: 45.1 },
    incomeDivider: { x: 443, y: 298.4, w: 4.6, h: 71.2 },
    income: { x: 460, y: 292, w: 205, h: 38 },
    // An hour of production for gems, under the income.
    warp: { x: 466, y: 333, w: 194, h: 48 },
    warpText: { x: 480, y: 337, w: 80, h: 40 },
    warpGem: { x: 566, y: 342, w: 34, h: 28 },
    warpCost: { x: 600, y: 337, w: 50, h: 40 },
    // Stall rows from the top of each; inside a row, from its top.
    rows: [401.7, 564.7, 723.8, 883.7],
    row: { x: 36.7, w: 645.8, h: 153 },
    art: { x: 50, y: -6, w: 208, h: 156 },
    divider: { x: 264.7, y: 18.4, w: 4.6, h: 117.8 },
    name: { x: 283.9, y: 15.3, w: 181.3, h: 33.7 },
    levelBadge: { x: 284.6, y: 53.6, w: 82.6, h: 36.7 },
    level: { x: 290, y: 57.4, w: 72, h: 28.3 },
    income2: { x: 284.6, y: 94.9, w: 180, h: 36 },
    button: { x: 470.6, y: 24.5, w: 198.9, h: 105.6 },
    buttonText: { x: 492, y: 33.7, w: 156, h: 36.7 },
    coin: { x: 503.5, y: 72.7, w: 46.7, h: 44.4 },
    cost: { x: 554.7, y: 73.5, w: 100, h: 39 },
    milestones: { x: 36.7, y: 1052.8, w: 645.8, h: 176 },
    track: { x: 91.1, y: 1176, w: 537.1, h: 32.9 },
    fill: { x: 106.4, y: 1182.1, w: 505.8, h: 23 },
    chests: [58.9, 184.4, 309.9, 436.1, 561.6],
    chest: { y: 1067.4, w: 100.2, h: 105.6 },
    nodes: [107.1, 233.4, 359.6, 485.1, 610.6],
    node: { y: 1176.8, w: 29.8, h: 31.4 },
    // A reached stage's chest stands open.
    disabledTint: '#A9A39C',
};

// The festival button beside the left column while a festival is on
// (approved M2 entry_festival), its time left under it: classic screens
// have no room under the column itself.
export const FESTIVAL_BUTTON = {
    button: { x: 100, y: 352, w: 70, h: 70 },
    pill: { x: 94, y: 420, w: 82, h: 24 },
    label: { x: 90, y: 419, w: 90, h: 26 },
    labelStyle: { size: 14, color: '#411C0C', bold: true },
};

export const FESTIVAL_STYLE = {
    title: { size: 38, color: '#FFF6DD', bold: true, outline: '#391800', outlineWidth: 2 },
    countdown: { size: 34, color: '#391909', bold: true },
    currencyName: { size: 28, color: '#391909', bold: true },
    balance: { size: 44, color: '#391909', bold: true },
    income: { size: 32, color: '#391909', bold: true },
    warp: { size: 26, color: '#FFFAE7', bold: true, outline: '#1D5A12', outlineWidth: 2 },
    name: { size: 30, color: '#391909', bold: true },
    level: { size: 24, color: '#391909', bold: true },
    rowIncome: { size: 28, color: '#391909', bold: true },
    button: { size: 30, color: '#FFFAE7', bold: true, outline: '#391800', outlineWidth: 2 },
    cost: { size: 34, color: '#FFFAE7', bold: true, outline: '#391800', outlineWidth: 2 },
};

export const FESTIVAL_TEXT = {
    title: (city: string) => t(`美食节 · ${city}`, `Food Festival · ${city}`),
    coins: t('美食节金币', 'Festival Coins'),
    perSec: (amount: string) => t(`${amount}/秒`, `${amount}/sec`),
    level: (n: number) => t(`${n}级`, `Lv.${n}`),
    upgrade: t('升级', 'Upgrade'),
    open: t('开张', 'Open'),
    warp: t('+1小时', '+1h'),
    warpsLeft: (n: number) => t(`本届还能加速 ${n} 次`, `${n} time skips left this festival`),
    noWarps: t('本届美食节的加速用完了', 'No time skips left this festival'),
    noGems: (gems: number) => t(`要 ${gems} 钻石，钻石不够。`, `This costs ${gems} gems. Not enough.`),
    noCoins: t('美食节金币不够', 'Not enough festival coins'),
    warped: (amount: string) => t(`时间跳过 1 小时：+${amount} 美食节金币`, `Skipped an hour: +${amount} festival coins`),
    started: (city: string) => t(`${city}美食节开幕了！点左上的美食节按钮去摆摊。`, `The ${city} food festival is on! Tap the festival button to run your stalls.`),
    stage: (n: number) => t(`美食节第 ${n} 阶段达成！`, `Festival stage ${n} reached!`),
    stageAt: (n: number, amount: string) => t(`第 ${n} 阶段：赚到 ${amount} 美食节金币`, `Stage ${n}: earn ${amount} festival coins`),
};

export const FESTIVAL_BUNDLE = 'events';

export const FESTIVAL_FRAMES: readonly string[] = [
    ...FESTIVALS.map(f => f.banner), ...FESTIVALS.flatMap(f => f.stalls.map(s => `stall_${s.id}`)),
    'clock_festival', 'coin_festival', 'row_stall', 'button_stall', 'bar_stage_track', 'bar_stage_fill', 'node_milestone',
    'chest_flour', 'chest_gems', 'chest_produce', 'chest_shop', 'chest_open', 'chest_closed',
];
