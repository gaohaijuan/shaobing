import { describe, expect, it } from 'vitest';
import { backgroundTop, fitDesignHeight, listWindowH, mainLifts, menuShown, resolveRect } from '../../assets/scripts/core/layout';
import { currentGoal, currentTask } from '../../assets/scripts/core/goal';
import { buildPanel } from '../../assets/scripts/core/panel';
import { BACKGROUND, GUIDE_HAND, MENU, NEWS_LAYOUT, L3_HEIGHT, MAIN_LAYOUT, MOCKUP, ROW_LAYOUT, SCREEN_FIT, SCENE_LIFT, SEG_LAYOUT, skillSlot, STALL_ART, TABS } from '../../assets/scripts/config/mainLayout';
import { BUY_MODE_BUTTON, SKILL_BAR } from '../../assets/scripts/config/tech';
import { RANKS } from '../../assets/scripts/config/balance';
import { breakthroughProgress, dronesUnlocked, rankProgress } from '../../assets/scripts/core/rules';
import { Game } from '../../assets/scripts/core/game';
import { FRAMES } from '../../assets/scripts/config/slices';
import { SCENE_LAYOUT } from '../../assets/scripts/config/scene';

const mock = { visibleHeight: MOCKUP.height, safeTop: MOCKUP.topBandBottom, safeBottom: MOCKUP.height - MOCKUP.bottomBandTop };
// The stall page mock-up's frame: 720 x 1280, here with no reserved bands.
const l3 = { visibleHeight: L3_HEIGHT, safeTop: 0, safeBottom: 0 };

describe('layout', () => {
    it('places the stall page mock-up on a 16:9 screen: the HUD close under the top, the menu close above the bottom', () => {
        const hud = resolveRect(MAIN_LAYOUT.coinPill, l3);
        expect(hud.x).toBe(MAIN_LAYOUT.coinPill.x);
        // The mock-up's status band is not kept: the coin (the HUD's highest
        // point) 12 px under the top, the plates 14 px lower.
        expect(hud.y).toBeCloseTo(26);
        expect(resolveRect(MAIN_LAYOUT.iconCoinHud, l3).y).toBeCloseTo(12);
        expect(resolveRect(MAIN_LAYOUT.gemIcon, l3).y).toBeGreaterThanOrEqual(12);
        // The mock-up's frame top (759) moves down as its 21 px bottom band is cut to 9.
        expect(resolveRect(MAIN_LAYOUT.list, l3).y).toBeCloseTo(771);
        const menu = resolveRect(MAIN_LAYOUT.tabbar, l3);
        expect(L3_HEIGHT - (menu.y + menu.h)).toBeCloseTo(9);
        expect(resolveRect(MAIN_LAYOUT.tabbar, mock).y).toBeCloseTo(MAIN_LAYOUT.tabbar.y);
    });

    it('puts Full Blast left of the pizza and the skill tiles right of it, clear of the board and the bar', () => {
        const blaze = resolveRect(MAIN_LAYOUT.blazeButton, l3);
        const board = resolveRect(MAIN_LAYOUT.pizzaBoard, l3);
        const pizza = resolveRect(MAIN_LAYOUT.shaobing, l3);
        // Nothing lies between the stage and the list now (the goal is a block at the top right).
        const bar = resolveRect(MAIN_LAYOUT.list, l3);
        const s = resolveRect(skillSlot(SKILL_BAR.slot), l3);
        expect(s.x).toBeGreaterThanOrEqual(board.x + board.w);
        expect(s.x + s.w).toBeLessThanOrEqual(720);
        // Both name plates end at the same height, close above the list.
        const plate = resolveRect(MAIN_LAYOUT.blazePlate, l3);
        const techBottom = s.y + SKILL_BAR.plate.y + SKILL_BAR.plate.h;
        expect(Math.abs(techBottom - (plate.y + plate.h))).toBeLessThan(4);
        expect(techBottom).toBeLessThanOrEqual(bar.y);
        expect(bar.y - techBottom).toBeLessThan(40);
        expect(blaze.x + blaze.w).toBeLessThanOrEqual(pizza.x);
        // The pizza lies inside its board, and the board ends above the bar.
        expect(pizza.x).toBeGreaterThan(board.x);
        expect(pizza.x + pizza.w).toBeLessThan(board.x + board.w);
        expect(pizza.y).toBeGreaterThan(board.y);
        expect(pizza.y + pizza.h).toBeLessThan(board.y + board.h);
        // The board's soft lower edge may tuck a few pixels behind the frame.
        expect(board.y + board.h).toBeLessThanOrEqual(bar.y + 4);
        // The pizza keeps the 2.3:1 shape of the pizza pictures.
        expect(pizza.w / pizza.h).toBeCloseTo(665 / 288, 1);
    });

    it('shows three whole rows in the resting upgrade frame, its rail holding the tabs, the chevron and the buying step', () => {
        const I = MAIN_LAYOUT.listFrame.inset;
        expect(I.t).toBeGreaterThanOrEqual(MAIN_LAYOUT.listHeader.h);
        const rowsH = listWindowH(MAIN_LAYOUT.listRows.rest) - I.t - I.b;
        expect(rowsH / (MAIN_LAYOUT.rowHeight + MAIN_LAYOUT.rowGap)).toBeGreaterThanOrEqual(3);
        // The taller rail (producer 2026-11-30) adds at most 10 to V3's frame.
        expect(listWindowH(MAIN_LAYOUT.listRows.rest) - MAIN_LAYOUT.list.h).toBeLessThanOrEqual(10);
        // The tabs, then the chevron, then the buying step, none overlapping.
        const G = SEG_LAYOUT;
        const tabsEnd = G.first.x + TABS.length * (G.first.w + G.gap);
        expect(tabsEnd).toBeLessThanOrEqual(G.chevron.x);
        expect(G.chevron.x + G.chevron.w).toBeLessThanOrEqual(BUY_MODE_BUTTON.x);
        expect(BUY_MODE_BUTTON.x + BUY_MODE_BUTTON.w).toBeLessThanOrEqual(720 - I.r);
        expect(BUY_MODE_BUTTON.y + BUY_MODE_BUTTON.h).toBeLessThanOrEqual(MAIN_LAYOUT.listHeader.h);
        // The buying step stands over the price column, on its centre.
        expect(BUY_MODE_BUTTON.x + BUY_MODE_BUTTON.w / 2).toBeCloseTo(I.l + ROW_LAYOUT.button.x + ROW_LAYOUT.button.w / 2);
        // Every tap area on the rail is at least 88 x 56 (spec).
        expect(G.first.w).toBeGreaterThanOrEqual(88);
        expect(G.first.h).toBeGreaterThanOrEqual(56);
        expect(BUY_MODE_BUTTON.w).toBeGreaterThanOrEqual(88);
        // A row's three columns, ruled apart: the text, the level with its
        // bar, the button; none overlapping.
        const R = ROW_LAYOUT;
        const [left, right] = R.columnRules;
        expect(R.icon.x + R.icon.w).toBeLessThanOrEqual(R.name.x);
        for (const r of [R.name, R.effect, R.note]) expect(r.x + r.w).toBeLessThanOrEqual(left.x);
        for (const r of [R.level, R.levelTrack, R.levelFill]) {
            expect(r.x).toBeGreaterThanOrEqual(left.x + left.w);
            expect(r.x + r.w).toBeLessThanOrEqual(right.x);
        }
        expect(R.button.x).toBeGreaterThanOrEqual(right.x + right.w);
        expect(R.note.y + R.note.h).toBeLessThanOrEqual(MAIN_LAYOUT.rowHeight);
        // The window ends where the tab bar begins.
        const list = resolveRect(MAIN_LAYOUT.list, l3);
        expect(list.y + list.h).toBeLessThanOrEqual(resolveRect(MAIN_LAYOUT.tabbar, l3).y);
        // Row parts stay inside a row.
        const rowW = list.w - I.l - I.r;
        expect(ROW_LAYOUT.button.x + ROW_LAYOUT.button.w).toBeLessThanOrEqual(rowW);
        expect(ROW_LAYOUT.button.y + ROW_LAYOUT.button.h).toBeLessThanOrEqual(MAIN_LAYOUT.rowHeight);
        expect(ROW_LAYOUT.icon.h).toBeLessThanOrEqual(MAIN_LAYOUT.rowHeight);
    });

    it('keeps the design height within phone shapes whatever the window', () => {
        const F = SCREEN_FIT;
        const fit = (w: number, h: number) => fitDesignHeight(w, h, F.width, F.minHeight, F.maxHeight);
        // Phones keep their own shape: 16:9, 19.5:9, 21:9.
        expect(fit(360, 640)).toBeCloseTo(1280);
        expect(fit(390, 844)).toBeCloseTo(1558.2, 1);
        expect(fit(1080, 2520)).toBeCloseTo(1680);
        // A wide desktop window or a tablet shows the 16:9 layout whole.
        expect(fit(1600, 900)).toBe(F.minHeight);
        expect(fit(768, 1024)).toBe(F.minHeight);
        // A very narrow window stops at the tallest phone.
        expect(fit(300, 1000)).toBe(F.maxHeight);
        expect(fit(0, 0)).toBe(F.minHeight);
        // The layout fits the shortest shape and has a place for the extra of the tallest.
        expect(F.minHeight).toBeGreaterThanOrEqual(L3_HEIGHT);
        expect(F.maxHeight).toBeLessThanOrEqual(BACKGROUND.h + 300);
    });

    it('lifts bottom-anchored items by the given lift', () => {
        const r = resolveRect(MAIN_LAYOUT.list, { ...l3, lift: 30 });
        expect(r.y).toBeCloseTo(741);
        expect(resolveRect(MAIN_LAYOUT.coinPill, { ...l3, lift: 30 }).y).toBeCloseTo(26);
    });

    it('rests the list at three rows on every screen and gives tall screens\' extra to the street', () => {
        const L = MAIN_LAYOUT;
        const pitch = L.rowHeight + L.rowGap;
        // The frame rests at three 88 px rows, a little shorter than the mock-up drew it: what is above moves down by the difference.
        const short = mainLifts(l3);
        expect(short.upper).toBeCloseTo(listWindowH(L.listRows.rest) - L.list.h, 5);
        // At most the taller rail's 10 (producer 2026-11-30) above V3's place.
        expect(short.upper).toBeLessThanOrEqual(10);
        expect(Math.abs(short.upper)).toBeLessThan(pitch);
        expect(short.scene).toBeCloseTo(short.upper + SCENE_LIFT, 5);
        // The extra never goes to the list: the same `upper` on any height.
        for (const h of [1386, 1560, 1688, 1760]) {
            const m = { visibleHeight: h, safeTop: 90, safeBottom: 60 };
            const lifts = mainLifts(m);
            expect(lifts.upper).toBe(short.upper);
            const spare = Math.max(0, h - 150 - L3_HEIGHT);
            // A share of the extra opens between the shop row and the pizza, never more than `max`.
            expect(lifts.scene).toBeCloseTo(short.scene + Math.min(L.streetGap.max, spare * L.streetGap.share));
            // Where the picture ends short of the screen's top, the view knows how much sky to add.
            const bgTop = resolveRect({ x: 0, y: -BACKGROUND.mockupOffsetY, w: 720, h: BACKGROUND.h, anchor: 'bottom' }, { ...m, lift: lifts.scene }).y;
            expect(backgroundTop(m, lifts.scene)).toBeCloseTo(bgTop);
        }
        // A 16:9 screen is covered by the picture itself.
        expect(backgroundTop(l3, short.scene)).toBeLessThanOrEqual(0);
        // The open steps hold more rows than the resting one.
        expect(L.listRows.mid).toBeGreaterThan(L.listRows.rest);
    });

    it('keeps top items under the notch and bottom items above the home bar on tall screens', () => {
        const tall = { visibleHeight: 1560, safeTop: 160, safeBottom: 63 };
        const hud = resolveRect(MAIN_LAYOUT.coinPill, tall);
        expect(hud.y).toBeCloseTo(MAIN_LAYOUT.coinPill.y - MOCKUP.topBandBottom + 160);
        // The tab bar art includes M1's home-indicator band below its buttons.
        const tab = resolveRect(MAIN_LAYOUT.tabs[0].button, tall);
        expect(tab.y + tab.h).toBeLessThan(1560 - 63);
        const bar = resolveRect(MAIN_LAYOUT.tabbar, tall);
        expect(bar.y).toBeCloseTo(MAIN_LAYOUT.tabbar.y - MOCKUP.bottomBandTop + 1560 - 63);
    });

    it('keeps the staff clear of the entry bar on a 16:9 phone', () => {
        const scene = { ...l3, lift: SCENE_LIFT };
        const bar = resolveRect(NEWS_LAYOUT.bar, l3);
        for (const s of SCENE_LAYOUT.staff) expect(resolveRect(s.rect, scene).y + (s.headroom ?? 0)).toBeGreaterThanOrEqual(bar.y + bar.h);
    });
});

describe('level bar', () => {
    it('runs from the last breakthrough to the next one', () => {
        expect(breakthroughProgress(0)).toBe(0);
        expect(breakthroughProgress(5)).toBeCloseTo(0.5);
        // Level 10 is the first breakthrough: the bar starts over toward 25.
        expect(breakthroughProgress(10)).toBe(0);
        expect(breakthroughProgress(24)).toBeCloseTo(14 / 15);
        expect(breakthroughProgress(25)).toBe(0);
        expect(breakthroughProgress(40)).toBeCloseTo(15 / 25);
        expect(breakthroughProgress(100)).toBe(0);
    });

    it('gives every row a bar between 0 and 1, a skill\'s toward its top level', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        g.state.run.tapLevel = 30;
        g.state.run.skills.double = 5;
        const panel = buildPanel(g.state, { now: 0, hour: 12 }, 'craft', g.rates(0), 'one');
        for (const r of panel.rows) {
            expect(r.progress).toBeGreaterThanOrEqual(0);
            expect(r.progress).toBeLessThanOrEqual(1);
        }
        expect(panel.rows.find(r => r.target === 'tap')!.progress).toBeCloseTo(5 / 25);
        const double = panel.rows.find(r => r.target === 'double');
        if (double) expect(double.progress).toBeGreaterThan(0);
    });
});

describe('title progress', () => {
    it('runs from 0 to 1 between two titles on a log scale', () => {
        const at = RANKS[2].at;
        const next = RANKS[3].at;
        expect(rankProgress({ lifetimeEarned: at, tycoonAt: null })).toBeCloseTo(0);
        expect(rankProgress({ lifetimeEarned: Math.sqrt(at * next), tycoonAt: null })).toBeCloseTo(0.5);
        expect(rankProgress({ lifetimeEarned: 0, tycoonAt: null })).toBe(0);
    });

    it('stays full at the last title', () => {
        expect(rankProgress({ lifetimeEarned: RANKS[RANKS.length - 1].at * 10, tycoonAt: 1 })).toBe(1);
    });
});

describe('goal card', () => {
    it('points at the cheapest upcoming breakthrough', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        const first = currentGoal(g.state)!;
        expect(first.target).toBe('tap');
        expect(first.text).toBe('Your Craft Lv.10 breakthrough: tap output ×2');
        g.state.run.levels.oven = 8;
        g.state.run.tapLevel = 20;
        const m = currentGoal(g.state)!;
        expect(m.target).toBe('oven');
        expect(m.label).toBe('Lv.8/10');
        expect(m.text).toBe('Countertop Oven Lv.10 breakthrough: output ×2');
    });
});

describe('upgrade panels', () => {
    const ctx = { now: 0, hour: 10 };

    it('shows craft efficiency now and after the next level', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        const p = buildPanel(g.state, ctx, 'craft', g.rates(0));
        expect(p.rows).toHaveLength(1);
        expect(p.rows[0]).toMatchObject({ target: 'tap', level: 1, now: '1/tap', next: '2', breakthrough: false });
        g.state.run.tapLevel = 9;
        const q = buildPanel(g.state, ctx, 'craft', g.rates(0)).rows[0];
        expect(q.next).toBe('20');
        expect(q.breakthrough).toBe(true);
        expect(q.breakthrough).toBe(true);
    });

    it('shows the gain when the rounded value would not change', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        // The playtest save behind the "1076万 -> 1076万" screenshot.
        g.state.run.tapLevel = 30;
        for (const id of ['oven', 'doubleOven', 'mixer', 'tunnel', 'line', 'factory', 'solar', 'apprentice', 'master', 'cashier', 'pastry', 'rider', 'manager', 'regional', 'marketing'] as const) {
            g.state.run.levels[id] = 30;
        }
        const r = buildPanel(g.state, ctx, 'craft', g.rates(0)).rows[0];
        expect(r.now.replace('/tap', '')).not.toBe(r.next);
        expect(r.next.startsWith('+')).toBe(true);
    });

    it('lists tools with a locked silhouette for the next one', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        let p = buildPanel(g.state, ctx, 'tools', g.rates(0));
        expect(p.rows.map(r => r.target)).toEqual(['oven']);
        expect(p.rows[0].next).toBe('0.2');
        expect(p.locked?.hint).toBe('Appears after Countertop Oven Lv.1');
        g.state.run.levels.oven = 9;
        p = buildPanel(g.state, ctx, 'tools', g.rates(0));
        // In the order they were unlocked.
        expect(p.rows.map(r => r.target)).toEqual(['oven', 'doubleOven']);
        const oven = p.rows[0];
        expect(oven.now).toBe('1.8/s');
        expect(oven.next).toBe('4');
        expect(oven.extra).toBe('Bond: Trainee 25×2');
    });

    it('keeps every row line short enough for the efficiency column', () => {
        // The G2 efficiency column is ~228 px at 19 px: 12 CJK characters,
        // ASCII about 0.6 each. Keep a little margin.
        const width = (t: string) => [...t].reduce((w, c) => w + (c.charCodeAt(0) < 128 ? 0.6 : 1), 0);
        const g = new Game({ now: 0, hourOf: () => 10 });
        for (const lvl of [0, 1, 9, 10, 24, 25, 99, 100, 124, 499, 500, 999]) {
            for (const id of Object.keys(g.state.run.levels) as (keyof typeof g.state.run.levels)[]) g.state.run.levels[id] = lvl;
            g.state.run.tapLevel = Math.max(1, lvl);
            g.state.perm.tycoonAt = 1;
            for (const tab of ['craft', 'tools', 'staff'] as const) {
                for (const r of buildPanel(g.state, ctx, tab, g.rates(0)).rows) {
                    // Two lines: "now → next", then the detail.
                    const first = r.next ? `${r.now} → ${r.next}` : r.now;
                    for (const line of [first, r.extra]) expect(width(line), `${r.name} Lv.${lvl}: ${line}`).toBeLessThanOrEqual(11.8);
                }
            }
        }
    });

    it('shows how the staff bonus grows', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        const trainee = () => buildPanel(g.state, ctx, 'staff', g.rates(0)).rows.find(r => r.target === 'apprentice')!;
        let row = trainee();
        expect(row.extra).toBe('Taps→×1.5');
        g.state.run.levels.apprentice = 5;
        row = trainee();
        expect(row.extra).toBe('Taps ×1.5 ↑Lv.10');
        g.state.run.levels.apprentice = 9;
        row = trainee();
        expect(row.extra).toBe('Taps×1.5→×2');
    });
});

describe('task block', () => {
    const T0 = 1_700_000_000_000;

    it('shows the guide\'s step while it has something to buy, then the cheapest breakthrough', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        // A new game: the first task is tapping for the first craft level's coins.
        expect(currentTask(g.state)).toMatchObject({ target: 'tap', earn: true, progress: 0, label: '0/10' });
        g.state.perm.lifetimeClicks = 5;
        g.state.run.coins = 4;
        expect(currentTask(g.state)).toMatchObject({ earn: true, label: '4/10' });
        g.state.run.coins = 1e6;
        // The first craft level is affordable: that is the task.
        expect(currentTask(g.state)).toMatchObject({ target: 'tap', atLevel: 2, heading: 'Lv.2', label: 'Lv.1/2' });
        expect(currentTask(g.state)?.earn).toBeUndefined();
        g.state.run.tapLevel = 2;
        // Enough to hire and nobody hired: the first staff member, a row on another page of the list.
        const task = currentTask(g.state)!;
        expect(task.target).toBe('apprentice');
        expect(task.atLevel).toBe(1);
        g.state.run.levels.apprentice = 1;
        expect(currentTask(g.state)?.target).toBe(currentGoal(g.state)?.target);
    });

    it('has no Buy of its own: the layout holds the task only', () => {
        expect('goalBuy' in MAIN_LAYOUT).toBe(false);
        expect('goalCard' in MAIN_LAYOUT).toBe(true);
    });
});

describe('labels in the display font', () => {
    it('get their overflow before their font (a TTF font assigned first collapsed the label to its text)', () => {
        const src = require('fs').readFileSync(require('path').join(__dirname, '../../assets/scripts/view/ui.ts'), 'utf8') as string;
        const body = src.slice(src.indexOf('export function addLabel'), src.indexOf('export function styleLabel'));
        expect(body.indexOf('l.overflow = Label.Overflow.SHRINK')).toBeGreaterThan(0);
        expect(body.indexOf('setFont(l, style)')).toBeGreaterThan(body.indexOf('l.overflow = Label.Overflow.SHRINK'));
    });
});

describe('stall art', () => {
    it('preloads every sprite the list rail draws', () => {
        for (const p of [SEG_LAYOUT.onSprite, SEG_LAYOUT.offSprite]) expect(Object.values(STALL_ART)).toContain(p);
    });
});

describe('icons', () => {
    it('are drawn at the shape they were drawn in, not the 150 x 120 they were saved at', async () => {
        const { BOSS_AVATARS } = await import('../../assets/scripts/config/popupPages');
        const { CARD_ICON, ICON_ASPECT, ITEM_ICON } = await import('../../assets/scripts/config/slices');
        // Every card, row, staff and boss icon from I1 / I2 / I3 has its own shape on record.
        for (const p of [...Object.values(CARD_ICON), ...BOSS_AVATARS, ...Object.values(ITEM_ICON).filter(p => p.startsWith('icons/'))]) {
            expect(ICON_ASPECT[p], p).toBeGreaterThan(0.6);
            expect(ICON_ASPECT[p], p).toBeLessThan(2);
        }
        // Portraits are taller than wide, not the squashed 1.25 of the texture.
        expect(ICON_ASPECT['icons/apprentice']).toBeCloseTo(0.756, 2);
        expect(ICON_ASPECT['icons/boss_1']).toBeLessThan(1);
        // The recipe book is wider than tall (the Tech button showed it squeezed square).
        expect(ICON_ASPECT['cards/recipe']).toBeGreaterThan(1.2);
    });
});

describe('new game (producer 2026-11-30)', () => {
    const T0 = 1_700_000_000_000;

    it('keeps the stall in the middle of the bottom menu, the others appearing in their places as they open', () => {
        const ids = MENU.map(m => m.id);
        expect(ids[2]).toBe('stall');
        expect(menuShown(ids, () => false, 'stall')).toEqual(['stall']);
        expect(menuShown(ids, id => id === 'lab', 'stall')).toEqual(['lab', 'stall']);
        expect(menuShown(ids, () => true, 'stall')).toEqual([...ids]);
        // The middle slot is the row's centre.
        const mid = MAIN_LAYOUT.tabs[2].button;
        expect(Math.abs(mid.x + mid.w / 2 - 360)).toBeLessThan(3);
    });

    it('loads the guide hand with the first screen', () => {
        for (const p of [GUIDE_HAND.up, GUIDE_HAND.ring]) expect(FRAMES).toContain(p);
        // The fingertip lies inside the picture, at its top left (pointing up-left).
        const r = GUIDE_HAND.upRect;
        expect(r.tip.x).toBeLessThan(r.w / 4);
        expect(r.tip.y).toBeLessThan(r.h / 4);
    });

    it('sends no gift drone before the middle game', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        expect(dronesUnlocked(g.state)).toBe(false);
        let spawned = 0;
        const run = (from: number, to: number) => {
            for (let t = from; t <= to; t += 5) {
                g.tick(T0 + t * 1000);
                spawned += g.drainEvents().filter(e => e.type === 'goldenSpawn').length;
            }
        };
        run(0, 30 * 60);
        expect(spawned).toBe(0);
        // The first Dough Mixer opens the middle game: the first drone a few minutes on.
        g.state.run.levels.mixer = 1;
        expect(dronesUnlocked(g.state)).toBe(true);
        run(30 * 60 + 5, 30 * 60 + 5 + 170);
        expect(spawned).toBe(0);
        run(30 * 60 + 5 + 175, 30 * 60 + 5 + 200);
        expect(spawned).toBe(1);
    });
});

// Old-frame pages moved to the kit frame (core/kitFrame, 大总管 2026-11-30).
describe('kit frame for the first-30-minute pages', () => {
    it('swaps the panel for the kit frame, drops the plate and puts the title on the rail', async () => {
        const { kitFramePage } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_FRAME, KIT_PAGES, POPUP_PAGES, V3_PAGES, V4_PAGES } = await import('../../assets/scripts/config/popupPages');
        const pages = { welcome: POPUP_PAGES.welcome, choice: POPUP_PAGES.news, shop: V3_PAGES.shop, daily: V3_PAGES.daily, giftbox: V3_PAGES.giftbox, boost: V3_PAGES.boost, blaze: V4_PAGES.blaze };
        for (const [name, els] of Object.entries(pages)) {
            const ids = KIT_PAGES[name as keyof typeof KIT_PAGES] as { panel: string; plate?: string; title: string; close?: string };
            const out = kitFramePage(els, ids);
            const frame = out.find(e => e.id === ids.panel)!;
            expect(frame.kind === 'sprite' && frame.sprite, name).toBe(KIT_FRAME.sprite);
            if (ids.plate) expect(out.some(e => e.id === ids.plate), name).toBe(false);
            const title = out.find(e => e.id === ids.title)!;
            expect(title.rect.y, name).toBe(frame.rect.y + KIT_FRAME.title.top);
            // Nothing but the title, the close button and the gem balance on the rail.
            const railBottom = frame.rect.y + KIT_FRAME.railH;
            const onRail = out.filter(e => e !== frame && e !== title && e.rect.y < railBottom - 4 && e.rect.y + e.rect.h > frame.rect.y + 4).map(e => e.id);
            expect(onRail.filter(id => id !== ids.close && !/close|balance/i.test(id)), name).toEqual([]);
        }
    });

    // Tech window, collection and achievements are built in code from their
    // own layout tables; the rail must clear everything but the title and close.
    it('frames the code-built tech, collection and achievements panels with the rail clear', async () => {
        const { kitFrameRects } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_FRAME } = await import('../../assets/scripts/config/popupPages');
        const { TECH_WINDOW: W } = await import('../../assets/scripts/config/tech');
        const { COLLECTION_PAGE } = await import('../../assets/scripts/config/collection');
        const { ACHIEVEMENTS_PAGE } = await import('../../assets/scripts/config/achievements');
        type R = { x: number; y: number; w: number; h: number };
        const isRect = (v: unknown): v is R => !!v && typeof v === 'object' && ['x', 'y', 'w', 'h'].every(k => typeof (v as Record<string, unknown>)[k] === 'number');
        const cases: { name: string; panel: R; plate: R; content: R[] }[] = [
            { name: 'tech', panel: { x: 0, y: W.panelTop, w: W.w, h: 600 }, plate: W.plate, content: [W.owned, { ...W.list, h: 100 }] },
            ...([['collection', COLLECTION_PAGE], ['achievements', ACHIEVEMENTS_PAGE]] as const).map(([name, P]) => ({
                name, panel: P.panel, plate: P.plate,
                // Every rect in the page except the old frame, plate and title (badge/card rects are inner coordinates).
                content: Object.entries(P).filter(([k, v]) => isRect(v) && !['panel', 'plate', 'title', 'badge', 'lock', 'name', 'art', 'card', 'row'].includes(k)).map(([, v]) => v as R),
            })),
        ];
        for (const c of cases) {
            const k = kitFrameRects(c.panel, { plate: c.plate });
            expect(k.frame.y + k.frame.h, c.name).toBeCloseTo(c.panel.y + c.panel.h);
            expect(k.title.y, c.name).toBe(k.frame.y + KIT_FRAME.title.top);
            const railBottom = k.frame.y + KIT_FRAME.railH;
            for (const r of c.content) expect(r.y, `${c.name} ${JSON.stringify(r)}`).toBeGreaterThanOrEqual(railBottom);
        }
        // The tech close button is centred on the rail.
        const t = kitFrameRects({ x: 0, y: W.panelTop, w: W.w, h: 600 }, { plate: W.plate });
        expect(t.close.y + t.close.h / 2).toBeCloseTo(t.frame.y + KIT_FRAME.railH / 2);
    });
});

// 公共组件批次 1（狗腿子 2026-11-30）：关闭钮、余额、分区条、换件后的按钮位置。
describe('kit parts on the batch-1 pages', () => {
    type R = { x: number; y: number; w: number; h: number };
    const overlap = (a: R, b: R) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
    const inside = (a: R, b: R) => a.x >= b.x - 0.5 && a.y >= b.y - 0.5 && a.x + a.w <= b.x + b.w + 0.5 && a.y + a.h <= b.y + b.h + 0.5;

    it('puts the kit close button at the rail\'s right end, the title clear of it (tech window)', async () => {
        const { kitFrameRects } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_CLOSE, KIT_FRAME } = await import('../../assets/scripts/config/popupPages');
        const { TECH_WINDOW: W } = await import('../../assets/scripts/config/tech');
        const k = kitFrameRects({ x: 0, y: W.panelTop, w: W.w, h: 600 }, { plate: W.plate });
        expect(k.close).toMatchObject({ w: KIT_CLOSE.w, h: KIT_CLOSE.h });
        expect(k.close.x + k.close.w).toBeCloseTo(k.frame.x + k.frame.w - KIT_CLOSE.inset);
        expect(inside(k.close, { ...k.frame, h: KIT_FRAME.railH })).toBe(true);
        const title = k.titleClear(k.close.x);
        expect(title.x + title.w).toBeLessThanOrEqual(k.close.x - KIT_CLOSE.gap + 0.01);
        // Centred: equal margins.
        expect(title.x - k.frame.x).toBeCloseTo(k.frame.x + k.frame.w - title.x - title.w);
    });

    it('heads each tech family with the section strip, its words on the strip', async () => {
        const { TECH_WINDOW: W } = await import('../../assets/scripts/config/tech');
        const { KIT_SECTION } = await import('../../assets/scripts/config/popupPages');
        const s = W.section;
        expect(s.strip.h).toBe(KIT_SECTION.h);
        expect(s.strip.y + s.strip.h).toBeLessThanOrEqual(s.h);
        const strip = { x: 0, y: s.strip.y, w: W.list.w, h: s.strip.h };
        for (const r of [s.name, s.owned]) expect(inside(r, strip), JSON.stringify(r)).toBe(true);
        // Clear of the strip's round ends.
        expect(s.name.x).toBeGreaterThanOrEqual(KIT_SECTION.textInset);
        expect(W.list.w - s.owned.x - s.owned.w).toBeGreaterThanOrEqual(KIT_SECTION.textInset);
        expect(overlap(s.name, s.owned)).toBe(false);
        // The full list starts just under the rail: no empty band.
        const { kitFrameRects } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_FRAME } = await import('../../assets/scripts/config/popupPages');
        const k = kitFrameRects({ x: 0, y: W.panelTop, w: W.w, h: 600 }, { plate: W.plate });
        const railBottom = k.frame.y + KIT_FRAME.railH;
        expect(W.list.yNoOwned).toBeGreaterThanOrEqual(railBottom);
        expect(W.list.yNoOwned - railBottom).toBeLessThan(16);
    });

    it('shop: kit close and the gem balance on the rail, the title between them clear', async () => {
        const { kitFramePage } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_CLOSE, KIT_FRAME, KIT_PAGES, KIT_RESTYLE, V3_PAGES } = await import('../../assets/scripts/config/popupPages');
        const out = kitFramePage(V3_PAGES.shop, { ...KIT_PAGES.shop, restyle: KIT_RESTYLE.shop });
        const get = (id: string) => out.find(e => e.id === id)!;
        const frame = get('panel_shop').rect;
        const rail = { ...frame, h: KIT_FRAME.railH };
        const close = get('close');
        expect(close.kind === 'sprite' && close.sprite).toBe(KIT_CLOSE.sprite);
        expect(close.rect.x + close.rect.w).toBeCloseTo(frame.x + frame.w - KIT_CLOSE.inset);
        for (const id of ['close', 'balancePill', 'balanceGem', 'balance', 'title']) expect(inside(get(id).rect, rail), id).toBe(true);
        const pill = get('balancePill').rect;
        expect(pill.x + pill.w).toBeLessThanOrEqual(close.rect.x - KIT_CLOSE.gap + 0.01);
        // The gem and the number moved with their pill.
        for (const id of ['balanceGem', 'balance']) expect(inside(get(id).rect, pill), id).toBe(true);
        expect(overlap(get('title').rect, pill)).toBe(false);
        // Kit buttons, and the card names inside their cards.
        for (const e of out) if (e.kind === 'sprite') expect(e.sprite, e.id).not.toBe('popups/button_gem');
        for (const n of [1, 2, 3]) expect(inside(get(`consumable${n}Name`).rect, get(`consumable${n}Card`).rect), `card ${n}`).toBe(true);
        // Every restyled id is in the page.
        for (const id of Object.keys(KIT_RESTYLE.shop)) expect(V3_PAGES.shop.some(e => e.id === id), id).toBe(true);
    });

    it('gift box and welcome: kit buttons, nothing overlapping, all inside the frame', async () => {
        const { kitFramePage } = await import('../../assets/scripts/core/kitFrame');
        const { GIFTBOX_FOOT, KIT_BUTTON, KIT_PAGES, KIT_RESTYLE, POPUP_PAGES, V3_PAGES, V4_PAGES } = await import('../../assets/scripts/config/popupPages');
        // The gift box as shown: its panel ends at GIFTBOX_FOOT.
        const giftbox = V3_PAGES.giftbox.map(e => (e.id === KIT_PAGES.giftbox.panel ? { ...e, rect: { ...e.rect, h: GIFTBOX_FOOT.panelBottom - e.rect.y } } : e));
        const cases = [
            { name: 'giftbox', els: giftbox, ids: { ...KIT_PAGES.giftbox, restyle: KIT_RESTYLE.giftbox }, apart: ['icon_reward_coins', 'reward', 'watch', 'decline', 'fallbackIncome'], green: ['watch'], cream: ['decline'] },
            { name: 'welcome+ad', els: POPUP_PAGES.welcome, ids: { ...KIT_PAGES.welcome, restyle: KIT_RESTYLE.welcomeAd }, apart: ['welcomeCopyBacking', 'button_welcome_collect', 'button_welcome_ad'], green: ['button_welcome_ad'], cream: ['button_welcome_collect'] },
            { name: 'welcome', els: POPUP_PAGES.welcome, ids: { ...KIT_PAGES.welcome, restyle: KIT_RESTYLE.welcomeAlone }, apart: ['welcomeCopyBacking', 'button_welcome_collect'], green: ['button_welcome_collect'], cream: [] },
            { name: 'boost', els: V3_PAGES.boost, ids: { ...KIT_PAGES.boost, restyle: KIT_RESTYLE.boost }, apart: ['art_rocket', 'bar_boost_track', 'boostWatch'], green: ['boostWatch'], cream: [] },
            { name: 'blaze', els: V4_PAGES.blaze, ids: { ...KIT_PAGES.blaze, restyle: KIT_RESTYLE.blaze }, apart: ['art', 'body', 'watch'], green: ['watch'], cream: [] },
            { name: 'choice', els: POPUP_PAGES.news, ids: { ...KIT_PAGES.choice, restyle: KIT_RESTYLE.choice }, apart: ['art_influencer', 'button_news_accept', 'button_news_decline'], green: ['button_news_accept'], cream: ['button_news_decline'] },
        ];
        for (const c of cases) {
            const out = kitFramePage(c.els, c.ids);
            const get = (id: string) => out.find(e => e.id === id)!;
            const frame = get(c.ids.panel).rect;
            for (const id of Object.keys(c.ids.restyle)) expect(c.els.some(e => e.id === id), `${c.name} ${id}`).toBe(true);
            for (const id of c.apart) expect(inside(get(id).rect, frame), `${c.name} ${id}`).toBe(true);
            for (let i = 0; i < c.apart.length; i++) for (let j = i + 1; j < c.apart.length; j++) {
                expect(overlap(get(c.apart[i]).rect, get(c.apart[j]).rect), `${c.name} ${c.apart[i]} / ${c.apart[j]}`).toBe(false);
            }
            for (const id of c.green) { const e = get(id); expect(e.kind === 'sprite' && e.sprite, `${c.name} ${id}`).toBe(KIT_BUTTON.primary); }
            for (const id of c.cream) { const e = get(id); expect(e.kind === 'sprite' && e.sprite, `${c.name} ${id}`).toBe(KIT_BUTTON.secondary); }
        }
        // The welcome's rail ends at the art: no empty band where the old plate was.
        const { KIT_FRAME } = await import('../../assets/scripts/config/popupPages');
        const w = kitFramePage(POPUP_PAGES.welcome, { ...KIT_PAGES.welcome, restyle: KIT_RESTYLE.welcomeAd });
        const wf = w.find(e => e.id === 'panel_welcome')!.rect;
        const art = w.find(e => e.id === 'art_welcome')!.rect;
        expect(wf.y + KIT_FRAME.railH).toBeCloseTo(art.y);
        const old = POPUP_PAGES.welcome.find(e => e.id === 'panel_welcome')!.rect;
        expect(wf.y + wf.h).toBeCloseTo(old.y + old.h);
        // Button words on their buttons.
        const g = kitFramePage(V3_PAGES.giftbox, { ...KIT_PAGES.giftbox, restyle: KIT_RESTYLE.giftbox });
        const at = (id: string) => g.find(e => e.id === id)!.rect;
        expect(inside(at('watchLabel'), at('watch'))).toBe(true);
        expect(inside(at('watchTV'), at('watch'))).toBe(true);
        expect(inside(at('declineLabel'), at('decline'))).toBe(true);
    });

    // The rail ends where the page's picture starts: no empty band under it.
    it('welcome, choice and boost: the rail ends at the art, the close on the rail', async () => {
        const { kitFramePage } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_CLOSE, KIT_FRAME, KIT_PAGES, KIT_RESTYLE, POPUP_PAGES, V3_PAGES } = await import('../../assets/scripts/config/popupPages');
        const cases = [
            { els: POPUP_PAGES.welcome, ids: KIT_PAGES.welcome, art: 'art_welcome' },
            { els: POPUP_PAGES.news, ids: KIT_PAGES.choice, art: 'art_influencer' },
            { els: V3_PAGES.boost, ids: KIT_PAGES.boost, art: 'art_rocket' },
        ];
        for (const c of cases) {
            const out = kitFramePage(c.els, c.ids);
            const frame = out.find(e => e.id === c.ids.panel)!.rect;
            const art = out.find(e => e.id === c.art)!.rect;
            expect(art.y - (frame.y + KIT_FRAME.railH), c.art).toBeGreaterThanOrEqual(-1);
            expect(art.y - (frame.y + KIT_FRAME.railH), c.art).toBeLessThan(8);
        }
        const boost = kitFramePage(V3_PAGES.boost, KIT_PAGES.boost);
        const close = boost.find(e => e.id === 'button_close')!;
        expect(close.kind === 'sprite' && close.sprite).toBe(KIT_CLOSE.sprite);
        // The fill spans the track when full (the page shortens it by the time left).
        const kit = kitFramePage(V3_PAGES.boost, { ...KIT_PAGES.boost, restyle: KIT_RESTYLE.boost });
        const track = kit.find(e => e.id === 'bar_boost_track')!.rect;
        const fill = kit.find(e => e.id === 'bar_boost_fill')!.rect;
        expect(fill.w).toBeGreaterThan(track.w * 0.95);
        expect(fill.x + fill.w).toBeLessThanOrEqual(track.x + track.w);
        const f = boost.find(e => e.id === 'panel_boost')!.rect;
        expect(close.rect.y + close.rect.h / 2).toBeCloseTo(f.y + KIT_FRAME.railH / 2);
    });

    it('a locked row\'s lock badge sits where its price icon was', async () => {
        const { lockBadge } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_LOCK } = await import('../../assets/scripts/config/popupPages');
        const at = { x: 532, y: 618.67, w: 40.67, h: 33.33 };
        const b = lockBadge('license3Lock', at);
        expect(b.kind === 'sprite' && b.sprite).toBe(KIT_LOCK.sprite);
        expect(b.rect.w).toBe(KIT_LOCK.size);
        expect(b.rect.x + b.rect.w / 2).toBeCloseTo(at.x + at.w / 2);
        expect(b.rect.y + b.rect.h / 2).toBeCloseTo(at.y + at.h / 2);
    });

    // 批次 2：代码搭的整页（研发、配料、全球、季票、王朝、节日）换到部件框。
    it('full pages on the kit frame: their first card starts under the rail', async () => {
        const { kitFrameRects } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_FRAME } = await import('../../assets/scripts/config/popupPages');
        const { LAB_PAGE } = await import('../../assets/scripts/config/lab');
        const { PANTRY_PAGE } = await import('../../assets/scripts/config/pantry');
        const { WORLD_PAGE } = await import('../../assets/scripts/config/world');
        const { PASS_PAGE } = await import('../../assets/scripts/config/pass');
        const { DYNASTY_PAGE } = await import('../../assets/scripts/config/dynasty');
        const { FESTIVAL_PAGE } = await import('../../assets/scripts/config/festival');
        const cases = [
            { name: 'lab', P: LAB_PAGE, first: LAB_PAGE.current },
            { name: 'pantry', P: PANTRY_PAGE, first: PANTRY_PAGE.cratePanel },
            { name: 'world', P: WORLD_PAGE, first: WORLD_PAGE.map },
            { name: 'pass', P: PASS_PAGE, first: PASS_PAGE.banner },
            { name: 'dynasty', P: DYNASTY_PAGE, first: DYNASTY_PAGE.medalsCard },
        ];
        for (const c of cases) {
            const k = kitFrameRects(c.P.panel, { plate: c.P.plate });
            expect(c.first.y, c.name).toBeGreaterThanOrEqual(k.frame.y + KIT_FRAME.railH - 2);
        }
        // The festival's rail ends where its banner starts.
        const f = kitFrameRects(FESTIVAL_PAGE.panel, { top: FESTIVAL_PAGE.banner.y - KIT_FRAME.railH });
        expect(f.frame.y + KIT_FRAME.railH).toBeCloseTo(FESTIVAL_PAGE.banner.y);
        expect(f.frame.y + f.frame.h).toBeCloseTo(FESTIVAL_PAGE.panel.y + FESTIVAL_PAGE.panel.h);
    });

    it('legacy tabs: like the stall\'s, on a mint strip, between the cards and the tree', async () => {
        const { kitFramePage } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_FRAME, KIT_LEGACY, LEGACY_LIST, LEGACY_PAGE, LEGACY_TABS } = await import('../../assets/scripts/config/popupPages');
        const { SEG_LAYOUT } = await import('../../assets/scripts/config/mainLayout');
        const out = kitFramePage(LEGACY_PAGE, KIT_LEGACY.ids);
        const get = (id: string) => out.find(e => e.id === id)!;
        const strip = LEGACY_TABS.rail.rect;
        const frame = get('pageFrame').rect;
        expect(get('title').rect.y).toBe(frame.y + KIT_FRAME.title.top);
        expect(get('restartCard').rect.y + get('restartCard').rect.h).toBeLessThanOrEqual(strip.y);
        expect(strip.y + strip.h).toBeLessThanOrEqual(LEGACY_LIST.viewport.y);
        for (let i = 0; i < 3; i++) {
            const tab = get(`branch${i}`);
            expect(inside(tab.rect, strip), `tab ${i}`).toBe(true);
            expect(inside(get(`branchLabel${i}`).rect, tab.rect), `label ${i}`).toBe(true);
            expect(tab.kind === 'sprite' && tab.sprite).toBe(i === 0 ? SEG_LAYOUT.onSprite : SEG_LAYOUT.offSprite);
            if (i > 0) expect(overlap(get(`branch${i - 1}`).rect, tab.rect)).toBe(false);
        }
    });

    it('daily: the kit close button on the rail\'s right end', async () => {
        const { kitFramePage } = await import('../../assets/scripts/core/kitFrame');
        const { KIT_CLOSE, KIT_FRAME, KIT_PAGES, V3_PAGES } = await import('../../assets/scripts/config/popupPages');
        const out = kitFramePage(V3_PAGES.daily, KIT_PAGES.daily);
        const frame = out.find(e => e.id === 'pageFrame')!.rect;
        const close = out.find(e => e.id === 'close')!;
        expect(close.kind === 'sprite' && close.sprite).toBe(KIT_CLOSE.sprite);
        expect(inside(close.rect, { ...frame, h: KIT_FRAME.railH })).toBe(true);
        expect(overlap(close.rect, out.find(e => e.id === 'title')!.rect)).toBe(false);
    });

    // 公共组件第 2 轮小部件与王朝格（2026-12-01）。
    it('round-2 kit parts: pantry strips per rarity, dynasty lock badge at the tile\'s top right', async () => {
        const { PANTRY_PAGE, RARITIES } = await import('../../assets/scripts/config/pantry');
        const { SLICED } = await import('../../assets/scripts/config/slices');
        const { DYNASTY_PAGE } = await import('../../assets/scripts/config/dynasty');
        const { KIT_LOCK } = await import('../../assets/scripts/config/popupPages');
        for (const r of [...RARITIES, 'market']) {
            const sprite = PANTRY_PAGE.ribbonSprite[r];
            expect(sprite, r).toMatch(/^ui\/kit\//);
            expect(SLICED[sprite], r).toBeTruthy();
        }
        const tile = { x: 0, y: 0, ...DYNASTY_PAGE.tile };
        const lock = DYNASTY_PAGE.lock;
        expect(lock.w).toBe(KIT_LOCK.size);
        expect(inside(lock, tile)).toBe(true);
        expect(lock.x + lock.w).toBeGreaterThan(tile.w - 16);
        expect(lock.y).toBeLessThan(16);
    });
});
