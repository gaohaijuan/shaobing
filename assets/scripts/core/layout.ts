import { LayoutRect, MOCKUP } from '../config/mainLayout';

// Screen-space rectangle in design pixels, top-left origin, y down.
export interface ScreenRect {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface ScreenMetrics {
    visibleHeight: number;
    safeTop: number;
    safeBottom: number;
    // Bottom-anchored items move up this much (design px): the main screen
    // lifts the street and what sits above the upgrade list.
    lift?: number;
}

// Design height for a window of the given size at `width` design pixels
// across: the window's own shape, kept within the phone shapes the layout
// is made for (config SCREEN_FIT).
export function fitDesignHeight(frameW: number, frameH: number, width: number, minHeight: number, maxHeight: number): number {
    if (!(frameW > 0) || !(frameH > 0)) return minHeight;
    return Math.min(maxHeight, Math.max(minHeight, frameH / frameW * width));
}

// Moves a mock-up rectangle so its anchor band lines up with the device's:
// top-anchored items keep their distance below the notch/capsule band,
// bottom-anchored items keep their distance above the home-indicator band
// (less any lift).
export function resolveRect(r: LayoutRect, m: ScreenMetrics): ScreenRect {
    const y = r.anchor === 'top'
        ? r.y - MOCKUP.topBandBottom + m.safeTop
        : r.y - MOCKUP.bottomBandTop + (m.visibleHeight - m.safeBottom) - (m.lift ?? 0);
    return { x: r.x, y, w: r.w, h: r.h };
}

// Extra screen height beyond the main screen's mock-up frame that goes to the
// upgrade list (capped), the rest being left to the street.
export function tallListLift(m: ScreenMetrics, frameHeight: number, cap: number): number {
    return Math.max(0, Math.min(cap, m.visibleHeight - m.safeTop - m.safeBottom - frameHeight));
}
