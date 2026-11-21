// 地方烧饼图鉴 (decisions.md §6): local shaobing kinds unlock as the business
// grows (lifetime sales, like the ranks) and stay for good. A kind only
// changes how the big shaobing looks, never production. Opened from the rank
// badge (decisions.md v1.2); the dialog also leads to the settings.
//
// Art: approved B2. The kinds live in the `collection` bundle (a WeChat
// subpackage), loaded when first needed; the plain one is the big shaobing.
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

export const SHAOBING_KINDS: readonly ShaobingKind[] = [
    { id: 'plain', name: '普通烧饼', intro: '摊上的第一张饼，老味道。', at: 0, sprite: 'stage-stall/shaobing_main' },
    { id: 'huangqiao', name: '黄桥烧饼', intro: '江苏黄桥的烧饼，满面芝麻，一咬掉酥。', at: 1e5, sprite: kind('huangqiao') },
    { id: 'jinyun', name: '缙云烧饼', intro: '浙江缙云的桶炉烧饼，梅干菜夹肉，焦香扑鼻。', at: 1e7, sprite: kind('jinyun') },
    { id: 'meigancai', name: '梅干菜烧饼', intro: '江南的梅干菜烧饼，小而厚，咸香下饭。', at: 1e8, sprite: kind('meigancai') },
    { id: 'diaolu', name: '吊炉烧饼', intro: '吊炉烤出来的烧饼，外皮鼓起，又酥又脆。', at: 1e10, sprite: kind('diaolu') },
    { id: 'zhimajiang', name: '芝麻酱烧饼', intro: '北京早点的芝麻酱烧饼，麻酱一圈一圈卷进去。', at: 1e12, sprite: kind('zhimajiang') },
    { id: 'niushe', name: '牛舌饼', intro: '形似牛舌的长饼，层层起酥。', at: 'tycoon', sprite: kind('niushe') },
];

// Bundle contents, as paths inside it.
export const COLLECTION_FRAMES = [...SHAOBING_KINDS.slice(1).map(k => `kind_${k.id}`), 'icon_lock'];
export const LOCK_ICON = `${COLLECTION_BUNDLE}/icon_lock`;

export const COLLECTION_TEXT = {
    title: '地方烧饼图鉴',
    progress: (owned: number, total: number) => `已收集 ${owned}/${total}`,
    inUse: '使用中',
    wear: '点击换上',
    lockedAt: (amount: string) => `身价${amount}解锁`,
    lockedTycoon: '成为首富解锁',
    note: '生意越做越大，就能解锁各地烧饼。换上后只改样子，不改产量。',
    unlocked: (name: string, intro: string) => `解锁图鉴「${name}」：${intro}`,
    worn: (name: string) => `大烧饼换成了${name}。`,
    settings: '设置',
    close: '知道了',
};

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
