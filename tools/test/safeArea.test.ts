import { describe, expect, it } from 'vitest';
import { computeSafeInsets, PREVIEW_NOTCH_PHONE } from '../../assets/scripts/core/safeArea';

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
});
