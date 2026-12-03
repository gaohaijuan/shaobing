// Test kitchen (content-v4 §3, gameplay-v3 §9, approved K1): opens with the
// central kitchen. One study at a time, real time from half an hour to eight
// hours, paid in coins when it starts; each finished study is a lasting
// upgrade for the run. After a restart the studies are gone, but every one
// done before is a known recipe: a quarter of the time and the price.
import { ItemId } from './items';
import { t } from './locale';

export type ResearchEffect =
    | { kind: 'item'; id: ItemId; mult: number }
    | { kind: 'global' | 'tap' | 'staff' | 'tools' | 'golden'; mult: number }
    // Added to the offline rate.
    | { kind: 'offline'; add: number };

export interface ResearchDef {
    id: string;
    name: string;
    // One short line for the list.
    desc: string;
    hours: number;
    // Coins when it starts: this many seconds of production.
    costCpsSec: number;
    effect: ResearchEffect;
}

const r = (id: string, zh: string, en: string, dzh: string, den: string, hours: number, costCpsSec: number, effect: ResearchEffect): ResearchDef =>
    ({ id, name: t(zh, en), desc: t(dzh, den), hours, costCpsSec, effect });

// In list order: each opens when the one before it is done.
export const RESEARCH: readonly ResearchDef[] = [
    r('frozen_dough', '冷冻面团', 'Frozen Dough', '全部设备 ×1.2', 'All ovens ×1.2', 0.5, 600, { kind: 'tools', mult: 1.2 }),
    r('oven_control', '石窑温控', 'Stone Oven Control', '点击 ×2', 'Taps ×2', 1, 900, { kind: 'tap', mult: 2 }),
    r('cold_chain', '空运冷链', 'Cold Chain', '外卖车队 ×3', 'Delivery fleet ×3', 1, 1200, { kind: 'item', id: 'fleet', mult: 3 }),
    r('herb_blend', '香草配方', 'Herb Blend', '员工 ×1.2', 'Staff ×1.2', 1.5, 1500, { kind: 'staff', mult: 1.2 }),
    r('drone_nav', '无人机导航', 'Drone Navigation', '无人机效果 ×1.2', 'Drone rewards ×1.2', 2, 1800, { kind: 'golden', mult: 1.2 }),
    r('sourdough', '老面酵种', 'Sourdough Starter', '全部产量 ×1.1', 'All sales ×1.1', 2, 2400, { kind: 'global', mult: 1.1 }),
    r('cheese_cave', '芝士熟成窖', 'Cheese Cave', '中央厨房 ×2', 'Central kitchen ×2', 3, 3000, { kind: 'item', id: 'kitchen', mult: 2 }),
    r('smart_orders', '智能接单', 'Smart Orders', '全部产量 ×1.1', 'All sales ×1.1', 3, 3600, { kind: 'global', mult: 1.1 }),
    r('express', '极速外卖', 'Express Delivery', '外卖骑手 ×2', 'Delivery riders ×2', 4, 4200, { kind: 'item', id: 'rider', mult: 2 }),
    r('robot_arms', '机械臂', 'Robot Arms', '披萨工厂 ×2', 'Pizza factory ×2', 4, 4800, { kind: 'item', id: 'factory', mult: 2 }),
    r('vacuum_pack', '真空包装', 'Vacuum Packing', '离线收益 +10%', 'Idle earnings +10%', 5, 5400, { kind: 'offline', add: 0.1 }),
    r('solar_bake', '太阳能烘焙', 'Solar Baking', '太阳烤场 ×2', 'Solar ovens ×2', 5, 6000, { kind: 'item', id: 'solar', mult: 2 }),
    r('flavor_lab', '风味实验', 'Flavor Lab', '点击 ×1.5', 'Taps ×1.5', 6, 6600, { kind: 'tap', mult: 1.5 }),
    r('pizza_ai', '披萨 AI', 'Pizza AI', '全部产量 ×1.15', 'All sales ×1.15', 6, 7200, { kind: 'global', mult: 1.15 }),
    r('space_yeast', '太空酵母', 'Space Yeast', '轨道烤炉 ×2', 'Orbital oven ×2', 8, 7200, { kind: 'item', id: 'orbital', mult: 2 }),
    r('golden_crust', '黄金饼边', 'Golden Crust', '全部产量 ×1.25', 'All sales ×1.25', 8, 7200, { kind: 'global', mult: 1.25 }),
];

export const LAB = {
    // Ready once the delivery fleet is owned (about 27 minutes in for a
    // normal player; the queue opens it after World, about 35 minutes). The
    // central kitchen came only after the first restart; the pizza line (17
    // minutes) brought the first restart under 40 minutes (docs/design/
    // unlock-pacing.md).
    unlockTool: 'fleet' as ItemId,
    // A known recipe (done in an earlier run) takes this share of the time
    // and the price.
    knownShare: 0.25,
    // Each step of the food scientist makes studies this much faster.
    scientistSpeedPerStep: 0.05,
    // Gems to finish now, per started 10 minutes left.
    gemsPer10Min: 1,
};

export function researchDef(id: string): ResearchDef | undefined {
    return RESEARCH.find(x => x.id === id);
}

// Approved K1 (docs/work-log/v4-slices-b layout.json K1), design pixels on
// the 720-wide sheet: the study under way (or the next one) on top, every
// study in a scrolling list below, Close at the bottom.
export const LAB_PAGE = {
    panel: { x: 18.7, y: 104, w: 684.7, h: 1158 },
    clasps: [{ x: 14.7, y: 232, w: 32.7, h: 28 }, { x: 14, y: 1072.7, w: 33.3, h: 30 }, { x: 674, y: 1072.7, w: 32, h: 30 }],
    plate: { x: 117.3, y: 47.3, w: 488, h: 99.3 },
    title: { x: 190, y: 66, w: 340, h: 60 },
    current: { x: 52.7, y: 170, w: 614.7, h: 308.7 },
    currentIcon: { x: 68, y: 195.3, w: 170.7, h: 169.3 },
    currentRule: { x: 258.7, y: 198, w: 5.3, h: 152.7 },
    currentName: { x: 280, y: 192, w: 372, h: 54 },
    currentEffect: { x: 282, y: 250, w: 370, h: 38 },
    currentTrack: { x: 277.3, y: 296, w: 368, h: 40 },
    currentFill: { x: 278.7, y: 298.7, w: 365.3, h: 33.3 },
    timePill: { x: 70.7, y: 380, w: 219.3, h: 63.3 },
    clock: { x: 92.7, y: 387.3, w: 46, h: 46.7 },
    duration: { x: 146, y: 388, w: 138, h: 42 },
    action: { x: 302, y: 368, w: 351.3, h: 84 },
    actionText: { x: 322, y: 382, w: 190, h: 48 },
    actionIcon: { x: 518.7, y: 386, w: 49.3, h: 42.7 },
    actionCost: { x: 570, y: 386, w: 76, h: 42 },
    viewport: { x: 52, y: 497.3, w: 602, h: 640 },
    scrollTrack: { x: 655.3, y: 492.7, w: 20, h: 634.7 },
    thumb: { w: 18.7, h: 57.3 },
    // Rows from the top of the list, every rowPitch; inside a row.
    row: { w: 602, h: 166 },
    rowPitch: 176,
    icon: { x: 15.3, y: 14, w: 154, h: 138.7 },
    rule: { x: 180, y: 18.7, w: 3.3, h: 128 },
    name: { x: 195.9, y: 12, w: 340, h: 40 },
    effect: { x: 196.7, y: 54, w: 340, h: 36 },
    // A locked study's requirement stops short of the lock.
    lockedEffect: { x: 196.7, y: 54, w: 292, h: 36 },
    rowTimePill: { x: 190.7, y: 98.7, w: 105.3, h: 47.3 },
    rowClock: { x: 203.3, y: 102.7, w: 36, h: 36.7 },
    rowTime: { x: 240, y: 104, w: 52, h: 34 },
    rowCoinPill: { x: 298, y: 98.7, w: 136, h: 46.7 },
    rowCoin: { x: 311.3, y: 102.7, w: 40, h: 38 },
    rowCost: { x: 352, y: 104, w: 78, h: 34 },
    start: { x: 438.7, y: 85.3, w: 153.3, h: 66.7 },
    startText: { x: 450, y: 94, w: 130, h: 48 },
    check: { x: 479.3, y: 37, w: 80, h: 67.3 },
    lock: { x: 496.7, y: 23.4, w: 64, h: 76.7 },
    lockedTint: '#8A8580',
    // 狗腿子 2026-12-01: the big card shows only a study under way; with none
    // it goes and the list starts at its top. The bottom Close went (the kit
    // close button on the rail instead), so the list runs down to here.
    listTopIdle: 170,
    listBottom: 1232,
    disabledTint: '#A9A39C',
};

export const LAB_STYLE = {
    title: { size: 46, color: '#FFF6DD', bold: true, outline: '#1E4A1A', outlineWidth: 2 },
    currentName: { size: 40, color: '#391909', bold: true },
    currentEffect: { size: 32, color: '#137609', bold: true },
    duration: { size: 30, color: '#391909', bold: true },
    action: { size: 36, color: '#FFFAE7', bold: true, outline: '#1D5A12', outlineWidth: 2 },
    name: { size: 30, color: '#391909', bold: true },
    effect: { size: 26, color: '#197300', bold: true },
    locked: { size: 24, color: '#524C46', bold: true },
    small: { size: 22, color: '#391909', bold: true },
    start: { size: 30, color: '#391909', bold: true },
    close: { size: 44, color: '#FFFAE7', bold: true, outline: '#1D5A12', outlineWidth: 2 },
};

export const LAB_TEXT = {
    title: t('研发厨房', 'Test Kitchen'),
    entry: t('研发', 'Lab'),
    unlocked: t('研发厨房开放了！研究新技术，让披萨卖得更快。', 'The Test Kitchen is open! Study new tricks to sell pizza faster.'),
    start: t('开始', 'Start'),
    speed: t('加速', 'Speed up'),
    close: t('关闭', 'Close'),
    requires: (name: string) => t(`需要先研究${name}`, `Requires ${name}`),
    allDone: t('所有研究都完成了', 'Every study is done'),
    busy: t('一次只能研究一项', 'One study at a time'),
    started: (name: string, left: string) => t(`开始研究${name}，${left}后完成。`, `Studying ${name}. Done in ${left}.`),
    done: (name: string, desc: string) => t(`研究完成：${name}！${desc}`, `Study done: ${name}! ${desc}`),
    noCoins: (cost: string) => t(`研究要 ${cost} 金币，钱不够。`, `This study costs ${cost} coins. Not enough.`),
    noGems: t('钻石不够', 'Not enough gems'),
    // Full page (nav-pages-full.md 2b): what the hero card says to do now.
    now: t('正在研究', 'Studying now'),
    next: t('下一项研究，点开始', 'Next study: tap Start'),
    left: (time: string) => t(`还剩 ${time}`, `${time} left`),
    takes: (time: string) => t(`需要 ${time}`, `Takes ${time}`),
    doneCount: (n: number, of: number) => `${n}/${of}`,
};

// The full-screen page (docs/design/nav-pages-full.md): the hero card shows
// the study under way, or the next one to start; every study in a list
// below. Design px; hero parts relative to the card, row parts to the row.
export const LAB_FULL = {
    heroH: 250,
    // The card's inner bevel runs from about y 27 to 223: everything sits
    // inside it (the "now studying" line touched the top bevel; producer
    // 2026-12-03: 字不要压线).
    hero: {
        icon: { x: 30, y: 41, w: 168, h: 168 },
        kicker: { x: 218, y: 36, w: 446, h: 30 },
        name: { x: 218, y: 66, w: 446, h: 44 },
        effect: { x: 218, y: 110, w: 446, h: 36 },
        track: { x: 218, y: 156, w: 252, h: 22 },
        time: { x: 218, y: 180, w: 252, h: 32 },
        // One line on the button: the word, the coin or gem, the amount,
        // centred together (the gem and number sat small under the word).
        button: { x: 484, y: 138, w: 182, h: 76 },
        buttonIcon: 34,
        buttonGap: 6,
    },
    rowH: 128,
    rowGap: 12,
    row: {
        icon: { x: 20, y: 20, w: 88, h: 88 },
        name: { x: 138, y: 12, w: 366, h: 40 },
        effect: { x: 138, y: 52, w: 366, h: 32 },
        // A finished study shows two lines: lowered to the row's middle.
        doneDrop: 18,
        clock: { x: 138, y: 90, w: 26, h: 26 },
        time: { x: 168, y: 86, w: 120, h: 34 },
        coin: { x: 296, y: 90, w: 26, h: 26 },
        cost: { x: 326, y: 86, w: 170, h: 34 },
        start: { x: 518, y: 30, w: 150, h: 68 },
        mark: { x: 584, y: 36, w: 56, h: 56 },
    },
    lockedTint: '#9A938C',
    disabledTint: '#B8B2AA',
};

export const LAB_BUNDLE = 'lab';

export const LAB_FRAMES: readonly string[] = [
    'card_current', 'row_research', 'row_locked', 'button_research_start', 'icon_clock', 'icon_check', 'icon_lock',
    ...RESEARCH.map(x => `research_${x.id}`),
];
