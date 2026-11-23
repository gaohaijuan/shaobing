import { game, Game as CCGame, sys, view } from 'cc';
import { ADS } from '../config/ads';
import { IAP } from '../config/shop';
import { Vibration, VIBRATION_MS } from '../config/audio';
import { MOCKUP } from '../config/mainLayout';
import { computeSafeInsets, previewInsets, SafeInsets } from '../core/safeArea';

// Thin adapter over WeChat / browser differences. cc's sys.localStorage maps to
// wx storage on WeChat, and cc's game show/hide events fire on both platforms,
// so only device metrics need a WeChat-specific path.

declare const wx: any;

function isWeChat(): boolean {
    return sys.platform === sys.Platform.WECHAT_GAME && typeof wx !== 'undefined';
}

let rewardedAd: any = null;

export const Platform = {
    isWeChat,

    rewardedAdAvailable(): boolean {
        if (!isWeChat()) return ADS.simulateInBrowser;
        return ADS.rewardedUnitId !== '' && typeof wx.createRewardedVideoAd === 'function';
    },

    // Resolves true only when the player watched the ad to the end.
    showRewardedAd(): Promise<boolean> {
        if (!Platform.rewardedAdAvailable()) return Promise.resolve(false);
        if (!isWeChat()) return new Promise(resolve => setTimeout(() => resolve(true), ADS.simulatedAdMs));
        return new Promise(resolve => {
            try {
                rewardedAd = rewardedAd ?? wx.createRewardedVideoAd({ adUnitId: ADS.rewardedUnitId });
                const onClose = (res: { isEnded?: boolean } | undefined) => {
                    rewardedAd.offClose(onClose);
                    resolve(!res || res.isEnded === true);
                };
                rewardedAd.onClose(onClose);
                rewardedAd.show().catch(() => rewardedAd.load().then(() => rewardedAd.show()).catch(() => {
                    rewardedAd.offClose(onClose);
                    resolve(false);
                }));
            } catch {
                resolve(false);
            }
        });
    },

    // Resolves true once the store confirms the purchase. Only the browser
    // simulation exists so far; native billing comes with the store release.
    purchase(productId: string): Promise<boolean> {
        if (isWeChat() || !IAP.simulateInBrowser || !productId) return Promise.resolve(false);
        return new Promise(resolve => setTimeout(() => resolve(true), IAP.simulatedMs));
    },

    now(): number {
        return Date.now();
    },

    load(key: string): string | null {
        try {
            return sys.localStorage.getItem(key);
        } catch {
            return null;
        }
    },

    save(key: string, value: string): boolean {
        try {
            sys.localStorage.setItem(key, value);
            return true;
        } catch {
            return false;
        }
    },

    // Starts the game again from scratch, so start-up choices such as the
    // language apply: a page reload in the browser, a script VM restart on
    // native.
    reload(): void {
        if (sys.isBrowser && typeof location !== 'undefined') location.reload();
        else game.restart();
    },

    onShow(cb: () => void): void {
        game.on(CCGame.EVENT_SHOW, cb);
    },

    onHide(cb: () => void): void {
        game.on(CCGame.EVENT_HIDE, cb);
    },

    safeInsets(): SafeInsets {
        const designWidth = view.getDesignResolutionSize().width;
        if (isWeChat()) {
            try {
                const win = typeof wx.getWindowInfo === 'function' ? wx.getWindowInfo() : wx.getSystemInfoSync();
                const menu = typeof wx.getMenuButtonBoundingClientRect === 'function' ? wx.getMenuButtonBoundingClientRect() : null;
                return computeSafeInsets(win, menu, designWidth);
            } catch {
                // Fall through to the preview phone so layout still reserves space.
            }
        }
        // Browser: ?device=notch / ?device=classic emulate a notch phone or a
        // 16:9 phone; ?device=mockup uses the mock-up's own reserved bands so
        // screenshots overlay M1 exactly.
        const params = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
        const visible = view.getVisibleSize();
        const device = params?.get('device');
        if (device === 'notch' || device === 'classic') {
            return previewInsets(device, visible.height, designWidth);
        }
        if (params?.get('device') === 'mockup') {
            return {
                top: MOCKUP.topBandBottom,
                bottom: MOCKUP.height - MOCKUP.bottomBandTop,
                visibleHeight: Math.round(visible.height),
                menuLeft: null,
            };
        }
        return { top: 0, bottom: 0, visibleHeight: Math.round(visible.height), menuLeft: null };
    },

    vibrate(kind: Vibration): void {
        if (isWeChat()) {
            if (kind === 'long' && typeof wx.vibrateLong === 'function') wx.vibrateLong({});
            else if (typeof wx.vibrateShort === 'function') wx.vibrateShort({ type: kind === 'long' ? 'heavy' : kind });
            return;
        }
        // Browsers refuse (and log an error) until the page has been tapped.
        const nav = typeof navigator !== 'undefined' ? navigator as Navigator & { userActivation?: { hasBeenActive: boolean } } : null;
        if (nav && typeof nav.vibrate === 'function' && nav.userActivation?.hasBeenActive !== false) nav.vibrate(VIBRATION_MS[kind]);
    },
};
