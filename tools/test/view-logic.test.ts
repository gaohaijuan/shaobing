import { describe, expect, it } from 'vitest';
import { heatToTrack, resolveRect } from '../../assets/scripts/core/layout';
import { currentGoal } from '../../assets/scripts/core/goal';
import { buildPanel } from '../../assets/scripts/core/panel';
import { MAIN_LAYOUT, MOCKUP } from '../../assets/scripts/config/mainLayout';
import { Game } from '../../assets/scripts/core/game';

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
        const cart = resolveRect(MAIN_LAYOUT.stallCart, short);
        expect(news.y + news.h).toBeLessThan(cart.y);
    });

    it('maps heat zones onto the drawn colour bands', () => {
        expect(heatToTrack(0, 0.55, 0.82, 0.32, 0.69)).toBe(0);
        expect(heatToTrack(0.55, 0.55, 0.82, 0.32, 0.69)).toBeCloseTo(0.32);
        expect(heatToTrack(0.82, 0.55, 0.82, 0.32, 0.69)).toBeCloseTo(0.69);
        expect(heatToTrack(1.2, 0.55, 0.82, 0.32, 0.69)).toBe(1);
    });
});

describe('goal card', () => {
    it('points at the cheapest upcoming breakthrough', () => {
        const g = new Game({ now: 0, hourOf: () => 12 });
        const first = currentGoal(g.state)!;
        expect(first.target).toBe('tap');
        expect(first.text).toBe('老板手艺升到Lv.10突破：点击产量×2');
        g.state.run.levels.oven = 8;
        g.state.run.tapLevel = 20;
        const m = currentGoal(g.state)!;
        expect(m.target).toBe('oven');
        expect(m.label).toBe('Lv.8/10');
        expect(m.text).toBe('小烤炉升到Lv.10突破：产量×2');
    });
});

describe('upgrade panels', () => {
    const ctx = { now: 0, hour: 12 };

    it('shows craft efficiency now and after the next level', () => {
        const g = new Game({ now: 0, hourOf: () => 12 });
        const p = buildPanel(g.state, ctx, 'craft', g.rates(0));
        expect(p.rows).toHaveLength(1);
        expect(p.rows[0]).toMatchObject({ target: 'tap', level: 1, now: '每次点击 1', next: '升级后 2', breakthrough: false });
        g.state.run.tapLevel = 9;
        const q = buildPanel(g.state, ctx, 'craft', g.rates(0)).rows[0];
        expect(q.next).toBe('突破！20（×2）');
        expect(q.breakthrough).toBe(true);
    });

    it('shows the gain when the rounded value would not change', () => {
        const g = new Game({ now: 0, hourOf: () => 12 });
        // The playtest save behind the "1076万 -> 1076万" screenshot.
        g.state.run.tapLevel = 30;
        for (const id of ['oven', 'doubleOven', 'mixer', 'tunnel', 'line', 'factory', 'solar', 'apprentice', 'master', 'cashier', 'pastry', 'rider', 'manager', 'regional', 'marketing'] as const) {
            g.state.run.levels[id] = 30;
        }
        const r = buildPanel(g.state, ctx, 'craft', g.rates(0)).rows[0];
        expect(r.now.replace('每次点击 ', '')).not.toBe(r.next.replace('升级后 ', ''));
        expect(r.next.startsWith('升级后 +')).toBe(true);
    });

    it('lists tools with a locked silhouette for the next one', () => {
        const g = new Game({ now: 0, hourOf: () => 12 });
        let p = buildPanel(g.state, ctx, 'tools', g.rates(0));
        expect(p.rows.map(r => r.target)).toEqual(['oven']);
        expect(p.rows[0].next).toBe('获得后 0.2');
        expect(p.locked?.hint).toBe('小烤炉升到Lv.1后出现');
        g.state.run.levels.oven = 9;
        p = buildPanel(g.state, ctx, 'tools', g.rates(0));
        expect(p.rows[0].now).toBe('每秒 1.8');
        expect(p.rows[0].next).toBe('突破！4（×2）');
        expect(p.rows[0].extra).toBe('羁绊：学徒Lv.25×2');
        expect(p.rows.map(r => r.target)).toEqual(['oven', 'doubleOven']);
    });

    it('keeps every row line short enough for the efficiency column', () => {
        // The G2 efficiency column is ~228 px at 19 px: 12 CJK characters,
        // ASCII about 0.6 each. Keep a little margin.
        const width = (t: string) => [...t].reduce((w, c) => w + (c.charCodeAt(0) < 128 ? 0.6 : 1), 0);
        const g = new Game({ now: 0, hourOf: () => 12 });
        for (const lvl of [0, 1, 9, 10, 24, 25, 99, 100, 124, 499, 500, 999]) {
            for (const id of Object.keys(g.state.run.levels) as (keyof typeof g.state.run.levels)[]) g.state.run.levels[id] = lvl;
            g.state.run.tapLevel = Math.max(1, lvl);
            g.state.perm.tycoonAt = 1;
            for (const tab of ['craft', 'tools', 'staff'] as const) {
                for (const r of buildPanel(g.state, ctx, tab, g.rates(0)).rows) {
                    for (const line of [r.now, r.next, r.extra]) expect(width(line), `${r.name} Lv.${lvl}: ${line}`).toBeLessThanOrEqual(11.8);
                }
            }
        }
    });

    it('shows how the staff bonus grows', () => {
        const g = new Game({ now: 0, hourOf: () => 12 });
        let row = buildPanel(g.state, ctx, 'staff', g.rates(0)).rows[0];
        expect(row.extra).toBe('点击→×1.5');
        g.state.run.levels.apprentice = 5;
        row = buildPanel(g.state, ctx, 'staff', g.rates(0)).rows[0];
        expect(row.extra).toBe('点击×1.5 Lv.10再升');
        g.state.run.levels.apprentice = 9;
        row = buildPanel(g.state, ctx, 'staff', g.rates(0)).rows[0];
        expect(row.extra).toBe('点击×1.5→×2');
    });
});
