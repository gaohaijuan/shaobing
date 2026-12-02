// Pizza collection (decisions.md §6, gameplay-v3 12): kinds unlock as the
// business grows (lifetime sales, like the ranks) and stay for good. A kind
// only changes how the big pizza looks, never production. Opened from the rank
// badge (decisions.md v1.2); the dialog also leads to the achievements.
//
// Art: approved B2. The kinds live in the `collection` bundle (a WeChat
// subpackage), loaded when first needed; the plain one is the big shaobing.
import { t } from './locale';

export interface ShaobingKind {
    id: string;
    name: string;
    // News line when it unlocks.
    intro: string;
    // Lifetime sales that unlock it, becoming world-richest, opening the
    // branch in its city (config/world), reaching an achievement
    // (config/achievements), or bought with gems.
    at: number | 'tycoon' | { branch: string } | { achievement: string } | { gems: number };
    sprite: string;
}

export const COLLECTION_BUNDLE = 'collection';
const kind = (id: string) => `${COLLECTION_BUNDLE}/kind_${id}`;

// Pizzas of the world's cities (gameplay-v3 12: no pork, each tied to a
// city for the franchise map later; approved art from pizza-redraw).
export const SHAOBING_KINDS: readonly ShaobingKind[] = [
    { id: 'plain', name: t('那不勒斯玛格丽特', 'Naples Margherita'), intro: t('番茄、芝士、罗勒，最经典的那一张。', 'Tomato, mozzarella, basil. The classic.'), at: 0, sprite: 'stage-stall/shaobing_main' },
    { id: 'newyork', name: t('纽约大片', 'New York Slice'), intro: t('又大又薄，对折着边走边吃。', 'Big and thin. Fold it and eat on the go.'), at: 1e5, sprite: kind('newyork') },
    // Producer 2026-11-29: new kinds won by achievements or bought with gems
    // (art pizza-skins-art, 授权 Claude 选定). Gem prices signed off by the
    // producer 2026-11-29.
    { id: 'garden', name: t('田园蔬菜', 'Garden Veggie'), intro: t('三色甜椒、蘑菇和樱桃番茄，满满一园子。', 'Peppers, mushrooms and cherry tomatoes. A whole garden.'), at: { achievement: 'taps_1' }, sprite: kind('garden') },
    { id: 'fourseasons', name: t('四季披萨', 'Four Seasons'), intro: t('蘑菇、洋蓟、橄榄、烤红椒，一张吃遍四季。', 'Mushrooms, artichokes, olives and peppers. Four seasons in one.'), at: { achievement: 'drones_2' }, sprite: kind('fourseasons') },
    { id: 'heart', name: t('甜心披萨', 'Sweetheart'), intro: t('心形的玛格丽特，送给每一位回头客。', 'A heart-shaped Margherita for every regular.'), at: { achievement: 'heritage' }, sprite: kind('heart') },
    { id: 'lava', name: t('熔岩芝士', 'Molten Lava'), intro: t('芝士像岩浆一样流下来，配上辣椒圈。小心烫！', 'Cheese flowing like lava, with jalapeños. Hot!'), at: { gems: 300 }, sprite: kind('lava') },
    { id: 'dessert', name: t('甜品披萨', 'Dessert Pizza'), intro: t('巧克力底，铺满草莓、香蕉和棉花糖。', 'Chocolate base with strawberries, banana and marshmallows.'), at: { gems: 600 }, sprite: kind('dessert') },
    { id: 'rainbow', name: t('彩虹披萨', 'Rainbow Pizza'), intro: t('红橙黄绿紫，一圈一圈排成彩虹。', 'Red, orange, yellow, green, purple, ring by ring.'), at: { gems: 1000 }, sprite: kind('rainbow') },
    { id: 'chicago', name: t('芝加哥深盘', 'Chicago Deep-Dish'), intro: t('厚得像蛋糕，芝士在下、番茄酱在上。', 'Thick as a pie, cheese below, sauce on top.'), at: { branch: 'chicago' }, sprite: kind('chicago') },
    { id: 'detroit', name: t('底特律方形', 'Detroit Square'), intro: t('方形厚底，四边烤出焦脆的芝士边。', 'Square and thick, with crispy cheese edges.'), at: { branch: 'detroit' }, sprite: kind('detroit') },
    { id: 'saopaulo', name: t('圣保罗玉米奶酪', 'São Paulo Corn'), intro: t('甜玉米配软白奶酪，巴西人的最爱。', 'Sweet corn and creamy cheese, a Brazilian favorite.'), at: { branch: 'saopaulo' }, sprite: kind('saopaulo') },
    { id: 'mexico', name: t('墨西哥城辣味牛肉', 'Mexico City Spicy Beef'), intro: t('牛肉末、青椒和玉米，带一点辣。', 'Ground beef, peppers and corn, with a kick.'), at: { branch: 'mexico' }, sprite: kind('mexico') },
    { id: 'istanbul', name: t('伊斯坦布尔船形披萨', 'Istanbul Pide'), intro: t('两头尖尖的船形饼，满满的肉末和番茄。', 'A boat-shaped flatbread full of beef and tomato.'), at: { branch: 'istanbul' }, sprite: kind('istanbul') },
    { id: 'cairo', name: t('开罗千层馅饼', 'Cairo Feteer'), intro: t('一层层酥皮，裹着芝士和蔬菜。', 'Flaky layers wrapped round cheese and vegetables.'), at: { branch: 'cairo' }, sprite: kind('cairo') },
    { id: 'mumbai', name: t('孟买咖喱芝士', 'Mumbai Paneer'), intro: t('印度奶酪块配咖喱酱，香料味十足。', 'Paneer cubes on curry sauce, full of spice.'), at: { branch: 'mumbai' }, sprite: kind('mumbai') },
    { id: 'tokyo', name: t('东京照烧鸡肉', 'Tokyo Teriyaki'), intro: t('照烧鸡肉、海苔丝、美乃滋线。', 'Teriyaki chicken, seaweed and a drizzle of mayo.'), at: { branch: 'tokyo' }, sprite: kind('tokyo') },
    { id: 'seoul', name: t('首尔烤牛肉', 'Seoul Bulgogi'), intro: t('甜咸烤牛肉片，撒上葱花和芝麻。', 'Sweet-savory bulgogi beef with scallions and sesame.'), at: { branch: 'seoul' }, sprite: kind('seoul') },
    { id: 'sydney', name: t('悉尼海鲜', 'Sydney Seafood'), intro: t('虾、鱿鱼和青口，挤一点柠檬。', 'Prawns, squid and mussels with a squeeze of lemon.'), at: { branch: 'sydney' }, sprite: kind('sydney') },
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
    lockedBranch: (city: string) => `在${city}开分店解锁`,
    lockedAchievement: (name: string) => `达成成就「${name}」解锁`,
    buyWhat: (name: string) => `买下披萨样式「${name}」并换上`,
    note: '去世界各地开分店，就能解锁当地披萨。换上后只改样子，不改产量。',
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
    lockedBranch: (city: string) => `Open a branch in ${city}`,
    lockedAchievement: (name: string) => `Achievement: ${name}`,
    buyWhat: (name: string) => `buy the ${name} look and use it`,
    note: 'Open branches around the world to unlock their pizzas. Looks only.',
    unlocked: (name: string, intro: string) => `New pizza: ${name}. ${intro}`,
    worn: (name: string) => `Your big pizza is now ${name}.`,
    close: 'OK',
});

// Approved R6 (docs/work-log/v4-slices-a layout.json R6), design pixels on
// the 720-wide sheet: the count on top, every pizza in a scrolling grid of
// three (found ones with a button to put them on, the rest as a locked
// silhouette with how to get them), Achievements and OK at the bottom.
export const COLLECTION_PAGE = {
    // Ends 40 under the Achievements button: the bottom OK went for the kit
    // close button on the rail (狗腿子 2026-12-01, one way out everywhere).
    panel: { x: 18, y: 165.3, w: 683.3, h: 965.4 },
    plate: { x: 82, y: 118, w: 556.7, h: 92.7 },
    title: { x: 150, y: 126, w: 420, h: 72 },
    countPlate: { x: 64, y: 230, w: 592, h: 64.7 },
    count: { x: 112, y: 233, w: 495, h: 54 },
    list: { x: 53.3, y: 310, w: 604.7, h: 666 },
    viewport: { x: 53.3, y: 318, w: 604.7, h: 652 },
    scrollTrack: { x: 656.7, y: 309.3, w: 16.7, h: 660 },
    thumb: { w: 22.7, h: 58 },
    // Card columns relative to the viewport, then every rowPitch.
    columns: [4.7, 208, 406.7],
    card: { w: 193, h: 324.7 },
    firstRow: 8,
    rowPitch: 339.3,
    // Inside a card.
    // Up to two lines, one size for every card; longer names than this
    // many characters are split in two.
    name: { x: 6, y: 6, w: 182, h: 60 },
    nameOneLine: 14,
    art: { x: 8.7, y: 68.7, w: 177, h: 161.3 },
    use: { x: 11.3, y: 250, w: 172, h: 58.7 },
    useText: { x: 19, y: 253, w: 156, h: 52 },
    requirement: { x: 9, y: 236, w: 176, h: 72 },
    // A kind sold for gems: its picture, and the price on a gem button.
    gemIcon: { x: 30, y: 258, w: 40, h: 40 },
    gemText: { x: 72, y: 253, w: 100, h: 52 },
    achievements: { x: 117.3, y: 990.7, w: 482.7, h: 99.3 },
    achievementsText: { x: 125, y: 994, w: 467, h: 92 },
};

export const COLLECTION_STYLE = {
    title: { size: 40, color: '#FFF3D8', bold: true, outline: '#1E4A1A', outlineWidth: 2 },
    count: { size: 34, color: '#35150C', bold: true },
    name: { size: 23, color: '#35150C', bold: true },
    use: { size: 24, color: '#FFF6E2', bold: true, outline: '#1D5A12', outlineWidth: 1.5 },
    inUse: { size: 24, color: '#4A2108', bold: true },
    requirement: { size: 21, color: '#35150C', bold: true },
    button: { size: 44, color: '#FFF6E2', bold: true, outline: '#1D5A12', outlineWidth: 2 },
};
