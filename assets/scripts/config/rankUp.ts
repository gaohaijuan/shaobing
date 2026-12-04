import { t } from './locale';
import { PageElement } from './popupPages';

// The new-title celebration (approved K6B; measured in
// docs/work-log/anim2-slices/layout.json, page rankUp). Mock-up coordinates
// on the 720-wide page, back to front: the light, the panel, the confetti,
// the boss in the gold frame, the crown, the ribbon with its line, the title
// won, the button.

// Confetti where it comes to rest: sprite, rect, its turn in degrees
// (counter-clockwise).
const CONFETTI: readonly [string, number, number, number, number, number][] = [
    ['rank_confetti_gold', 250.2, 387.2, 23, 25.2, 82], ['rank_confetti_gold', 412.4, 367.3, 19.9, 24.5, 0],
    ['rank_confetti_gold', 183.6, 413.2, 15.3, 15.3, 80], ['confetti_a', 221.1, 415.5, 27.5, 26, -79],
    ['confetti_a', 453.7, 410.1, 19.1, 20.7, 6], ['confetti_b', 531.8, 411.6, 26.8, 27.5, 8],
    ['confetti_b', 151.5, 442.3, 29.8, 23.7, -8], ['confetti_b', 226.5, 448.4, 12.2, 12.2, -76],
    ['rank_confetti_gold', 489.7, 431.5, 28.3, 28.3, -30], ['confetti_a', 546.3, 452.2, 29.8, 18.4, -20],
    ['confetti_a', 113.2, 530.2, 29.8, 27.5, -81], ['rank_confetti_gold', 570.8, 521.1, 27.5, 26, -30],
    ['rank_confetti_gold', 116.3, 608.3, 25.2, 21.4, 88], ['confetti_a', 575.4, 620.5, 27.5, 26.8, -83],
];

export const RANK_UP_CONFETTI_TURN: Record<string, number> = Object.fromEntries(CONFETTI.map((c, i) => [`confetti${i}`, c[5]]));

// The boss picture is a 100 x 80 icon slot centred in the frame's opening.
export const RANK_UP_BOSS = 'boss';

export const RANK_UP_PAGE: readonly PageElement[] = [
    { kind: 'sprite', id: 'rays', sprite: 'popups/rays_tycoon', rect: { x: 149.2, y: 325.2, w: 422.4, h: 422.4 } },
    { kind: 'sprite', id: 'panel', sprite: 'popups/rank_panel', rect: { x: 159.2, y: 470.6, w: 400.9, h: 382 }, sliced: true },
    ...CONFETTI.map(([sprite, x, y, w, h], i): PageElement => ({ kind: 'sprite', id: `confetti${i}`, sprite: `popups/${sprite}`, rect: { x, y, w, h } })),
    { kind: 'sprite', id: RANK_UP_BOSS, sprite: 'icons/tap', rect: { x: 261.2, y: 466.7, w: 197, h: 157.6 } },
    { kind: 'sprite', id: 'portrait', sprite: 'popups/rank_portrait', rect: { x: 204.3, y: 444.5, w: 309.9, h: 220.4 } },
    { kind: 'sprite', id: 'crown', sprite: 'ui/icon_crown', rect: { x: 314.5, y: 404.8, w: 90.3, h: 68.1 } },
    { kind: 'sprite', id: 'ribbon', sprite: 'popups/rank_ribbon', rect: { x: 137.7, y: 622.1, w: 443, h: 109.4 } },
    { kind: 'text', id: 'title', rect: { x: 228, y: 628.9, w: 264, h: 57.4 }, style: { size: 45, color: '#FFF0B8', bold: true, outline: '#572007', outlineWidth: 2 }, align: 'center' },
    // 优化稿 32: the rank in the title face (display), the button a little larger;
    // both right under the portrait and the panel's foot 37 higher (UI round 8:
    // the name sat about 45 and the button 50 lower than the mock-up's).
    { kind: 'text', id: 'rank', rect: { x: 184, y: 674, w: 352, h: 72 }, style: { size: 58, color: '#361706', bold: true, display: true }, align: 'center' },
    { kind: 'sprite', id: 'confirm', sprite: 'popups/button_confirm', rect: { x: 226.6, y: 742, w: 266.7, h: 78 }, sliced: true },
    { kind: 'text', id: 'continue', rect: { x: 248, y: 752, w: 224, h: 54 }, style: { size: 42, color: '#FFFDF2', bold: true, outline: '#29200E', outlineWidth: 2 }, align: 'center' },
];

export const RANK_UP_TEXT = t({ title: '新称号！', ok: '继续' }, { title: 'New Title!', ok: 'Continue' });
