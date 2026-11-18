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

// Maps logic heat (0..1) onto the drawn track so the colour bands line up
// with the logic zones: [0,zoneMin] -> light, [zoneMin,zoneMax] -> gold,
// [zoneMax,1] -> dark.
export function heatToTrack(heat: number, zoneMin: number, zoneMax: number, goldStart: number, goldEnd: number): number {
    const h = Math.min(1, Math.max(0, heat));
    if (h <= zoneMin) return (h / zoneMin) * goldStart;
    if (h <= zoneMax) return goldStart + ((h - zoneMin) / (zoneMax - zoneMin)) * (goldEnd - goldStart);
    return goldEnd + ((h - zoneMax) / (1 - zoneMax)) * (1 - goldEnd);
}
