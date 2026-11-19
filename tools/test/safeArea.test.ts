import { describe, expect, it } from 'vitest';
import { computeSafeInsets, PREVIEW_DEVICES, previewInsets } from '../../assets/scripts/core/safeArea';
import { resolveRect } from '../../assets/scripts/core/layout';
import { MAIN_LAYOUT } from '../../assets/scripts/config/mainLayout';
import { SCENE_LAYOUT } from '../../assets/scripts/config/scene';

const PREVIEW_NOTCH_PHONE = PREVIEW_DEVICES.notch;

describe('safe area', () => {
    it('reserves the notch and the WeChat capsule row', () => {
        const s = computeSafeInsets(PREVIEW_NOTCH_PHONE.win, PREVIEW_NOTCH_PHONE.menu, 720);
        const scale = 720 / 390;
        expect(s.top).toBe(Math.round((83 + 6) * scale));
        expect(s.bottom).toBe(Math.round(34 * scale));
        expect(s.visibleHeight).toBe(Math.round(844 * scale));
        expect(s.menuLeft).toBe(Math.round(296 * scale));
        // About 10.5% of the screen, matching the band reserved in the art brief.
        expect(s.top / s.visibleHeight).toBeGreaterThan(0.09);
        expect(s.top / s.visibleHeight).toBeLessThan(0.12);
    });

    it('works without capsule or safe area info', () => {
        const s = computeSafeInsets({ windowWidth: 360, windowHeight: 640, statusBarHeight: 24 }, null, 720);
        expect(s).toEqual({ top: 48, bottom: 0, visibleHeight: 1280, menuLeft: null });
    });

    it('fits preview insets to the actual viewport height', () => {
        // A 16:9 window with the notch preset must keep everything on screen.
        const s = previewInsets('notch', 1280, 720);
        expect(s.visibleHeight).toBe(1280);
        const m = { visibleHeight: s.visibleHeight, safeTop: s.top, safeBottom: s.bottom };
        const tab = resolveRect(MAIN_LAYOUT.tabs[0].button, m);
        expect(tab.y + tab.h).toBeLessThanOrEqual(1280);
    });

    it('keeps the news bar clear of the stall on a classic 16:9 phone', () => {
        const s = previewInsets('classic', 1280, 720);
        const m = { visibleHeight: s.visibleHeight, safeTop: s.top, safeBottom: s.bottom };
        const news = resolveRect(MAIN_LAYOUT.barNews, m);
        const cart = resolveRect(SCENE_LAYOUT.stallCart, m);
        expect(news.y + news.h).toBeLessThan(cart.y);
    });
});
