import { describe, expect, it } from 'vitest';
import { computeSafeInsets, PREVIEW_DEVICES, previewInsets } from '../../assets/scripts/core/safeArea';
import { resolveRect, tallListLift } from '../../assets/scripts/core/layout';
import { ENTRY_LAYOUT, L3_HEIGHT, MAIN_LAYOUT, SCENE_LIFT } from '../../assets/scripts/config/mainLayout';
import { SCENE_LAYOUT } from '../../assets/scripts/config/scene';

const PREVIEW_NOTCH_PHONE = PREVIEW_DEVICES.notch;

describe('safe area', () => {
    it('reserves the notch and the home indicator (no capsule in native apps)', () => {
        const s = computeSafeInsets(PREVIEW_NOTCH_PHONE.win, PREVIEW_NOTCH_PHONE.menu, 720);
        const scale = 720 / 390;
        expect(s.top).toBe(Math.round(47 * scale));
        expect(s.bottom).toBe(Math.round(34 * scale));
        expect(s.visibleHeight).toBe(Math.round(844 * scale));
        expect(s.menuLeft).toBeNull();
    });

    it('still keeps clear of a capsule when one is reported', () => {
        const s = computeSafeInsets(PREVIEW_NOTCH_PHONE.win, { top: 51, bottom: 83, left: 296 }, 720);
        expect(s.top).toBe(Math.round((83 + 6) * 720 / 390));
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

    it('keeps the staff clear of the entry bar on a classic 16:9 phone', () => {
        const s = previewInsets('classic', 1280, 720);
        const m = { visibleHeight: s.visibleHeight, safeTop: s.top, safeBottom: s.bottom };
        const tall = tallListLift(m, L3_HEIGHT, MAIN_LAYOUT.tallListRows * (MAIN_LAYOUT.rowHeight + MAIN_LAYOUT.rowGap));
        const bar = resolveRect(ENTRY_LAYOUT.bar, m);
        // Heads stay clear; the room above for the tossed dough may not.
        for (const p of SCENE_LAYOUT.staff) expect(resolveRect(p.rect, { ...m, lift: tall + SCENE_LIFT }).y + (p.headroom ?? 0)).toBeGreaterThanOrEqual(bar.y + bar.h);
    });
});
