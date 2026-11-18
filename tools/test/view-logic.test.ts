import { describe, expect, it } from 'vitest';
import { heatToTrack, resolveRect } from '../../assets/scripts/core/layout';
import { currentGoal } from '../../assets/scripts/core/goal';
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
    it('walks from first purchase to milestone to upgrade', () => {
        const g = new Game({ now: 0, hourOf: () => 12 });
        expect(currentGoal(g.state)?.kind).toBe('unlock');
        g.state.run.buildings.oven = 8;
        const m = currentGoal(g.state)!;
        expect(m.kind).toBe('milestone');
        expect(m.text).toBe('再买2台小烤炉，产量翻倍');
        expect(m.label).toBe('8/10');
        g.state.run.buildings.oven = 10;
        const u = currentGoal(g.state)!;
        expect(u.kind).toBe('upgrade');
        expect(u.kind === 'upgrade' && u.upgrade.id).toBe('oven_m10');
    });
});
