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

// Reference phones for browser previews, so web builds can be checked
// against the same reserved bands as real devices.
// Native apps have no WeChat capsule (overseas only since 2026-11-22).
export const PREVIEW_DEVICES: Record<'notch' | 'classic', { win: WindowMetrics; menu: MenuButtonRect | null }> = {
    // An all-screen Android phone (Google Play first; producer 2026-11-30:
    // the iPhone notch and home bar left too much empty space at the top and
    // bottom of the desktop preview): a punch-hole status bar and a gesture
    // bar. Real phones report their own insets.
    notch: {
        win: { windowWidth: 412, windowHeight: 915, statusBarHeight: 32, safeArea: { top: 32, bottom: 899 } },
        menu: null,
    },
    // 16:9 Android: plain status bar, no home indicator.
    classic: {
        win: { windowWidth: 360, windowHeight: 640, statusBarHeight: 24, safeArea: { top: 24, bottom: 640 } },
        menu: null,
    },
};

// Which reference phone a preview window of this shape stands for: screens
// longer than about 9:17.5 are all-screen phones with a notch (or a punch
// hole) and a home indicator; shorter ones have a plain status bar.
export const PREVIEW_NOTCH_FROM = 1400;
export function previewDeviceFor(visibleHeight: number): keyof typeof PREVIEW_DEVICES {
    return visibleHeight >= PREVIEW_NOTCH_FROM ? 'notch' : 'classic';
}

// Applies a reference phone's insets to whatever viewport the preview actually
// has, so a mismatched browser window does not shift the layout off screen.
export function previewInsets(device: keyof typeof PREVIEW_DEVICES, visibleHeight: number, designWidth: number): SafeInsets {
    const { win, menu } = PREVIEW_DEVICES[device];
    const windowHeight = visibleHeight * win.windowWidth / designWidth;
    const bottomInset = win.windowHeight - (win.safeArea?.bottom ?? win.windowHeight);
    return computeSafeInsets({
        ...win,
        windowHeight,
        safeArea: { top: win.safeArea?.top ?? 0, bottom: windowHeight - bottomInset },
    }, menu, designWidth);
}
