import { describe, expect, it } from 'vitest';
import { resolveRect } from '../../assets/scripts/core/layout';
import { currentGoal } from '../../assets/scripts/core/goal';
import { buildPanel } from '../../assets/scripts/core/panel';
import { MAIN_LAYOUT, MOCKUP } from '../../assets/scripts/config/mainLayout';
import { Game } from '../../assets/scripts/core/game';
import { SCENE_LAYOUT } from '../../assets/scripts/config/scene';

const mock = { visibleHeight: MOCKUP.height, safeTop: MOCKUP.topBandBottom, safeBottom: MOCKUP.height - MOCKUP.bottomBandTop };

describe('layout', () => {
    it('reproduces the mock-up on a mock-up sized screen', () => {
        const coin = resolveRect(MAIN_LAYOUT.pillCoin, mock);
        expect(coin.x).toBe(MAIN_LAYOUT.pillCoin.x);
        expect(coin.y).toBeCloseTo(MAIN_LAYOUT.pillCoin.y);
        expect(resolveRect(MAIN_LAYOUT.tabbar, mock).y).toBeCloseTo(MAIN_LAYOUT.tabbar.y);
    });

    it('keeps top items under the notch and bottom items above the home bar on tall screens', () => {
        const tall = { visibleHeight: 1560, safeTop: 160, safeBottom: 63 };
        const coin = resolveRect(MAIN_LAYOUT.pillCoin, tall);
        expect(coin.y).toBeCloseTo(MAIN_LAYOUT.pillCoin.y - MOCKUP.topBandBottom + 160);
        // The tab bar art includes M1's home-indicator band below its buttons.
        const tab = resolveRect(MAIN_LAYOUT.tabs[0].button, tall);
        expect(tab.y + tab.h).toBeLessThan(1560 - 63);
        const bar = resolveRect(MAIN_LAYOUT.tabbar, tall);
        expect(bar.y).toBeCloseTo(MAIN_LAYOUT.tabbar.y - MOCKUP.bottomBandTop + 1560 - 63);
    });

    it('does not overlap the news bar and the stall on a 16:9 phone', () => {
        const short = { visibleHeight: 1280, safeTop: 124, safeBottom: 0 };
        const news = resolveRect(MAIN_LAYOUT.barNews, short);
        const cart = resolveRect(SCENE_LAYOUT.stallCart, short);
        expect(news.y + news.h).toBeLessThan(cart.y);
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
        // Newest first.
        expect(p.rows.map(r => r.target)).toEqual(['doubleOven', 'oven']);
        const oven = p.rows[1];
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
