// Pizza collection (decisions.md §6, gameplay-v3 12): kinds unlock as the
// business grows (lifetime sales, like the ranks) and stay for good. A kind
// only changes how the big pizza looks, never production. Opened from the rank
// badge (decisions.md v1.2); the dialog also leads to the achievements.
//
// Art: approved B2. The kinds live in the `collection` bundle (a WeChat
// subpackage), loaded when first needed; the plain one is the big shaobing.
import { t } from './locale';
import { LocalRect } from './mainLayout';

export interface ShaobingKind {
    id: string;
    name: string;
    // News line when it unlocks.
    intro: string;
    // Lifetime sales that unlock it, or becoming world-richest.
    at: number | 'tycoon';
    sprite: string;
}

export const COLLECTION_BUNDLE = 'collection';
const kind = (id: string) => `${COLLECTION_BUNDLE}/kind_${id}`;

// Pizzas of the world's cities (gameplay-v3 12: no pork, each tied to a
// city for the franchise map later; approved art from pizza-redraw).
export const SHAOBING_KINDS: readonly ShaobingKind[] = [
    { id: 'plain', name: t('那不勒斯玛格丽特', 'Naples Margherita'), intro: t('番茄、芝士、罗勒，最经典的那一张。', 'Tomato, mozzarella, basil. The classic.'), at: 0, sprite: 'stage-stall/shaobing_main' },
    { id: 'newyork', name: t('纽约大片', 'New York Slice'), intro: t('又大又薄，对折着边走边吃。', 'Big and thin. Fold it and eat on the go.'), at: 1e5, sprite: kind('newyork') },
    { id: 'chicago', name: t('芝加哥深盘', 'Chicago Deep-Dish'), intro: t('厚得像蛋糕，芝士在下、番茄酱在上。', 'Thick as a pie, cheese below, sauce on top.'), at: 1e8, sprite: kind('chicago') },
    { id: 'detroit', name: t('底特律方形', 'Detroit Square'), intro: t('方形厚底，四边烤出焦脆的芝士边。', 'Square and thick, with crispy cheese edges.'), at: 1e11, sprite: kind('detroit') },
    { id: 'saopaulo', name: t('圣保罗玉米奶酪', 'São Paulo Corn'), intro: t('甜玉米配软白奶酪，巴西人的最爱。', 'Sweet corn and creamy cheese, a Brazilian favorite.'), at: 1e15, sprite: kind('saopaulo') },
    { id: 'tokyo', name: t('东京照烧鸡肉', 'Tokyo Teriyaki'), intro: t('照烧鸡肉、海苔丝、美乃滋线。', 'Teriyaki chicken, seaweed and a drizzle of mayo.'), at: 1e20, sprite: kind('tokyo') },
    { id: 'gold', name: t('首富金箔披萨', 'Gold-Leaf Pizza'), intro: t('盖着一层金箔。好不好吃不重要，重要的是贵。', 'Topped with gold leaf. Taste is optional. Price is not.'), at: 'tycoon', sprite: kind('gold') },
];

// Bundle contents, as paths inside it.
export const COLLECTION_FRAMES = [...SHAOBING_KINDS.slice(1).map(k => k.sprite.slice(COLLECTION_BUNDLE.length + 1)), 'icon_lock'];
export const LOCK_ICON = `${COLLECTION_BUNDLE}/icon_lock`;

export const COLLECTION_TEXT = t({
    title: '世界披萨图鉴',
    progress: (owned: number, total: number) => `已收集 ${owned}/${total}`,
    inUse: '使用中',
    wear: '点击换上',
    lockedAt: (amount: string) => `身价${amount}解锁`,
    lockedTycoon: '成为首富解锁',
    note: '生意越做越大，就能解锁各国披萨。换上后只改样子，不改产量。',
    unlocked: (name: string, intro: string) => `解锁图鉴「${name}」：${intro}`,
    worn: (name: string) => `大披萨换成了${name}。`,
    close: '知道了',
}, {
    title: 'Pizzas of the World',
    progress: (owned: number, total: number) => `Collected ${owned}/${total}`,
    inUse: 'In use',
    wear: 'Tap to use',
    lockedAt: (amount: string) => `Unlocks at ${amount}`,
    lockedTycoon: "At World's Richest",
    note: 'Grow to unlock pizzas from around the world. Looks only.',
    unlocked: (name: string, intro: string) => `New pizza: ${name}. ${intro}`,
    worn: (name: string) => `Your big pizza is now ${name}.`,
    close: 'OK',
});

// Dialog body (R2 frame, mock-up coordinates; the body starts at y 445.8).
export const COLLECTION_LAYOUT = {
    progress: { x: 45, y: 448, w: 630, h: 34 } as LocalRect,
    // First card; the rest follow in a three-column grid.
    card: { x: 45, y: 490, w: 196, h: 150 } as LocalRect,
    columns: 3,
    gapX: 21,
    gapY: 14,
    // Inside a card, relative to its top-left.
    image: { x: 23, y: 12, w: 150, h: 65 } as LocalRect,
    name: { x: 8, y: 82, w: 180, h: 32 } as LocalRect,
    status: { x: 8, y: 114, w: 180, h: 26 } as LocalRect,
    lock: { x: 150, y: 52, w: 28, h: 28 } as LocalRect,
    note: { x: 45, y: 984, w: 630, h: 56 } as LocalRect,
    bodyHeight: 600,
    lockedTint: '#3B2B22',
};

export const COLLECTION_STYLE = {
    progress: { size: 24, color: '#552306', bold: true },
    name: { size: 24, color: '#552306', bold: true },
    inUse: { size: 18, color: '#C0571B', bold: true },
    wear: { size: 18, color: '#2E7D32', bold: true },
    locked: { size: 18, color: '#8C7B6B', bold: true },
    note: { size: 19, color: '#6B4A2E', bold: true },
};
