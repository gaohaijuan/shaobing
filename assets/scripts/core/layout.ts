import { BACKGROUND, L3_HEIGHT, LayoutRect, MAIN_LAYOUT, MOCKUP, SCENE_LIFT } from '../config/mainLayout';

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

// The upgrade list window's height when it shows `rows` rows.
export function listWindowH(rows: number): number {
    const L = MAIN_LAYOUT;
    return rows * (L.rowHeight + L.rowGap) + L.listFrame.inset.t + L.listFrame.inset.b;
}

// How the main screen shares out its height (config MAIN_LAYOUT listRows,
// streetGap): the upgrade list rests at the same height on every screen,
// unlike L3's window, so what sits above it moves by the difference (`upper`,
// negative = down); the street moves with it and, on a screen taller than
// L3's frame, a share of the extra goes between the shop row and the pizza
// (`scene` adds that and the street's own lift over L3, SCENE_LIFT).
export interface MainLifts {
    upper: number;
    scene: number;
}

export function mainLifts(m: ScreenMetrics): MainLifts {
    const L = MAIN_LAYOUT;
    const spare = Math.max(0, m.visibleHeight - m.safeTop - m.safeBottom - L3_HEIGHT);
    const upper = listWindowH(L.listRows.rest) - L.list.h;
    const scene = upper + SCENE_LIFT + Math.min(L.streetGap.max, spare * L.streetGap.share);
    // The HUD has no panel: the background's sky must reach the screen's top
    // edge, so on the tallest screens the street rises as far as that takes.
    const toTop = m.visibleHeight - m.safeBottom - (BACKGROUND.mockupOffsetY + MOCKUP.bottomBandTop);
    return { upper, scene: Math.max(scene, toTop) };
}
