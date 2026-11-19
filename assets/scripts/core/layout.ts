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
}

// Moves a mock-up rectangle so its anchor band lines up with the device's:
// top-anchored items keep their distance below the notch/capsule band,
// bottom-anchored items keep their distance above the home-indicator band.
export function resolveRect(r: LayoutRect, m: ScreenMetrics): ScreenRect {
    const y = r.anchor === 'top'
        ? r.y - MOCKUP.topBandBottom + m.safeTop
        : r.y - MOCKUP.bottomBandTop + (m.visibleHeight - m.safeBottom);
    return { x: r.x, y, w: r.w, h: r.h };
}
