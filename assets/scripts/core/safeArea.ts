// Converts device metrics (in CSS px / points, as WeChat reports them) into
// design-space insets. The design is 720 wide with Fit Width, so one point is
// designWidth / windowWidth design pixels and the visible height varies.

export interface WindowMetrics {
    windowWidth: number;
    windowHeight: number;
    statusBarHeight?: number;
    safeArea?: { top: number; bottom: number };
}

export interface MenuButtonRect {
    top: number;
    bottom: number;
    left: number;
}

export interface SafeInsets {
    // Design pixels reserved at the top: notch/status bar and the WeChat
    // capsule row. Nothing interactive may sit above this line.
    top: number;
    // Design pixels reserved at the bottom for the home indicator.
    bottom: number;
    // Full visible height in design pixels.
    visibleHeight: number;
    // Left edge of the WeChat capsule in design pixels, if present.
    menuLeft: number | null;
}

// Breathing room below the capsule, in points.
const MENU_GAP = 6;

export function computeSafeInsets(win: WindowMetrics, menu: MenuButtonRect | null, designWidth: number): SafeInsets {
    const scale = designWidth / win.windowWidth;
    const statusTop = win.safeArea?.top ?? win.statusBarHeight ?? 0;
    const menuBottom = menu && menu.bottom > 0 ? menu.bottom + MENU_GAP : 0;
    const top = Math.max(statusTop, menuBottom);
    const safeBottom = win.safeArea?.bottom ?? win.windowHeight;
    const bottom = Math.max(0, win.windowHeight - safeBottom);
    return {
        top: Math.round(top * scale),
        bottom: Math.round(bottom * scale),
        visibleHeight: Math.round(win.windowHeight * scale),
        menuLeft: menu && menu.left > 0 ? Math.round(menu.left * scale) : null,
    };
}

// Typical notch phone (iPhone 14 class) for browser previews, so web builds
// can be checked against the same reserved bands as a real device.
export const PREVIEW_NOTCH_PHONE: { win: WindowMetrics; menu: MenuButtonRect } = {
    win: { windowWidth: 390, windowHeight: 844, statusBarHeight: 47, safeArea: { top: 47, bottom: 810 } },
    menu: { top: 51, bottom: 83, left: 296 },
};
