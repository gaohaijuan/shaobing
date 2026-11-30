import { game, Game as CCGame, native, ResolutionPolicy, screen, sys, view } from 'cc';
import { ADS } from '../config/ads';
import { ADMOB, AdPlacement, ANALYTICS, RewardedResult, TrackParams } from '../config/analytics';
import { IAP } from '../config/shop';
import { Vibration, VIBRATION } from '../config/audio';
import { MOCKUP, NATIVE_INSETS, SCREEN_FIT } from '../config/mainLayout';
import { fitDesignHeight } from '../core/layout';
import { Eligibility } from '../core/consent';
import { computeSafeInsets, previewDeviceFor, previewInsets, SafeInsets } from '../core/safeArea';

// Thin adapter over the platforms: Android / iOS native builds, the browser
// play package, and the retired WeChat path. cc's sys.localStorage and the
// game show/hide events work everywhere; ads, analytics and device metrics
// need a path each.
//
// Native builds talk to the app through cc's jsbBridgeWrapper, JSON strings
// both ways (Android: native/engine/android/app/src/com/cocos/game/GameBridge.java):
//   script -> native                      native -> script
//   game.init     {ads: {rewarded}}       game.ads      {ready, off, privacy}
//   game.consent  {ads, child, analytics, maxAdRating, autoOffers}
//   game.rewarded {placement}             game.rewarded {result: done | skipped | unavailable}
//   game.log      {name, params}          (Firebase Analytics event)
//   game.privacy  {}                      (the ad consent options form)
//   game.vibrate  {ms, amp, coarseMs}     (config/audio VIBRATION; GameHaptics.java)
// Nothing starts before game.consent: the ads SDK, the consent form and
// analytics wait for the age answer (core/consent), and stay off unless it
// allows them.

declare const wx: any;

function isWeChat(): boolean {
    return sys.platform === sys.Platform.WECHAT_GAME && typeof wx !== 'undefined';
}

function isNative(): boolean {
    return sys.isNative && (sys.os === sys.OS.ANDROID || sys.os === sys.OS.IOS);
}

const EV = { init: 'game.init', consent: 'game.consent', ads: 'game.ads', rewarded: 'game.rewarded', log: 'game.log', privacy: 'game.privacy', vibrate: 'game.vibrate' } as const;

let rewardedAd: any = null;
// Native: a rewarded video is loaded and can play; the build has no ads at all.
let nativeAdReady = false;
let nativeAdsOff = false;
let rewardedWaiting: ((arg: string) => void) | null = null;
// The consent form asks for a way to change the answer later (settings).
let nativePrivacyRequired = false;
// What the age answer allows; null until it is given.
let allowed: Eligibility | null = null;
// Events from before the answer: sent if it allows analytics, else dropped.
const waiting: { name: string; params: TrackParams }[] = [];
// Outside native builds: the latest analytics events, newest last.
const tracked: { name: string; params: TrackParams }[] = [];

function parse(arg: string): Record<string, unknown> {
    try {
        const v: unknown = JSON.parse(arg || '{}');
        return typeof v === 'object' && v !== null ? v as Record<string, unknown> : {};
    } catch {
        return {};
    }
}

function nativeRewarded(placement: AdPlacement): Promise<RewardedResult> {
    return new Promise(resolve => {
        // One video at a time.
        if (rewardedWaiting) {
            resolve('failed');
            return;
        }
        let settled = false;
        const finish = (ok: RewardedResult) => {
            if (settled) return;
            settled = true;
            rewardedWaiting = null;
            clearTimeout(timer);
            resolve(ok);
        };
        const timer = setTimeout(() => finish('failed'), ADMOB.timeoutSec * 1000);
        rewardedWaiting = arg => {
            const r = parse(arg).result;
            // 超时只防“播放没起来”：视频一开播就停表，结果等它关掉时再给。原来 120 秒的表
            // 连播放和结束卡片一起算，看完后停留久一点就被判失败、奖励丢了（模拟器实测）。
            if (r === 'showing') {
                clearTimeout(timer);
                return;
            }
            finish(r === 'done' ? 'earned' : r === 'skipped' ? 'cancelled' : 'failed');
        };
        native.jsbBridgeWrapper.dispatchEventToNative(EV.rewarded, JSON.stringify({ placement }));
    });
}

export const Platform = {
    isWeChat,
    isNative,

    // Once at start-up, before anything is tracked or any ad is offered.
    init(): void {
        if (!isNative()) return;
        const bridge = native.jsbBridgeWrapper;
        bridge.addNativeEventListener(EV.ads, (arg: string) => {
            const r = parse(arg);
            nativeAdReady = r.ready === true;
            nativeAdsOff = r.off === true;
            if (typeof r.privacy === 'boolean') nativePrivacyRequired = r.privacy;
        });
        bridge.addNativeEventListener(EV.rewarded, (arg: string) => rewardedWaiting?.(arg));
        const unit = sys.os === sys.OS.IOS ? ADMOB.ios.rewarded : ADMOB.android.rewarded;
        bridge.dispatchEventToNative(EV.init, JSON.stringify({ ads: { rewarded: unit } }));
    },

    // The age answer is in (core/consent): ads and analytics start, or stay
    // off for good this session. Called again when the answer changes.
    applyEligibility(e: Eligibility): void {
        allowed = e;
        if (isNative()) native.jsbBridgeWrapper.dispatchEventToNative(EV.consent, JSON.stringify(e));
        const held = waiting.splice(0, waiting.length);
        if (e.analytics) for (const ev of held) Platform.track(ev.name, ev.params);
    },

    eligibility(): Eligibility | null {
        return allowed;
    },

    // One analytics event (config/analytics EVENT). Sent to Firebase on
    // native builds once the age answer allows it, held until then; kept in
    // memory elsewhere.
    track(name: string, params: TrackParams = {}): void {
        if (isNative()) {
            if (allowed === null) {
                if (waiting.length < ANALYTICS.holdBeforeAnswer) waiting.push({ name, params });
                return;
            }
            if (!allowed.analytics) return;
            native.jsbBridgeWrapper.dispatchEventToNative(EV.log, JSON.stringify({ name, params }));
            return;
        }
        tracked.push({ name, params });
        if (tracked.length > ANALYTICS.keepInMemory) tracked.shift();
    },

    // The events tracked outside native builds, oldest first.
    trackedEvents(): readonly { name: string; params: TrackParams }[] {
        return tracked;
    },

    // The ad consent options (required where consent was asked): native only.
    openPrivacyOptions(): void {
        if (isNative()) native.jsbBridgeWrapper.dispatchEventToNative(EV.privacy, '{}');
    },

    // Whether the settings must offer those options (the consent form said so).
    privacyOptionsRequired(): boolean {
        return isNative() && nativePrivacyRequired;
    },

    // A web page or a mail link, in the system browser or mail app.
    openURL(url: string): void {
        sys.openURL(url);
    },

    rewardedAdAvailable(): boolean {
        if (!allowed?.ads) return false;
        if (isNative()) return nativeAdReady && !nativeAdsOff;
        if (!isWeChat()) return ADS.simulateInBrowser;
        return ADS.rewardedUnitId !== '' && typeof wx.createRewardedVideoAd === 'function';
    },

    // Resolves true only when the player watched the ad to the end.
    showRewardedAd(placement: AdPlacement): Promise<RewardedResult> {
        if (!Platform.rewardedAdAvailable()) return Promise.resolve('failed');
        if (isNative()) return nativeRewarded(placement);
        if (!isWeChat()) return new Promise(resolve => setTimeout(() => resolve('earned'), ADS.simulatedAdMs));
        return new Promise(resolve => {
            try {
                rewardedAd = rewardedAd ?? wx.createRewardedVideoAd({ adUnitId: ADS.rewardedUnitId });
                const onClose = (res: { isEnded?: boolean } | undefined) => {
                    rewardedAd.offClose(onClose);
                    resolve(!res || res.isEnded === true ? 'earned' : 'cancelled');
                };
                rewardedAd.onClose(onClose);
                rewardedAd.show().catch(() => rewardedAd.load().then(() => rewardedAd.show()).catch(() => {
                    rewardedAd.offClose(onClose);
                    resolve('failed');
                }));
            } catch {
                resolve('failed');
            }
        });
    },

    // The store's owned one-time products, to grant again (settings, shop);
    // null when the store cannot be reached. Native billing comes with the
    // store release: until then nothing is owned.
    restorePurchases(): Promise<string[] | null> {
        if (!IAP.enabled) return Promise.resolve([]);
        return new Promise(resolve => setTimeout(() => resolve([]), IAP.simulatedMs));
    },

    // Resolves true once the store confirms the purchase. Only the browser
    // simulation exists so far; native billing comes with the store release.
    purchase(productId: string): Promise<boolean> {
        // 只有浏览器试玩包能模拟；原生包在接好结算前一律失败，免得白送钻石。
        if (isWeChat() || !IAP.enabled || !IAP.simulateInBrowser || isNative() || !productId) return Promise.resolve(false);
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

    // Sets the design resolution for the window as it is now: its own shape
    // when that is a phone's, else the nearest phone shape shown whole with
    // bars round it (config SCREEN_FIT). Call before reading safeInsets.
    fitScreen(): void {
        const F = SCREEN_FIT;
        // In a browser the engine reports the game container, which is
        // already fitted; the window itself is what matters.
        const inBrowser = sys.isBrowser && typeof window !== 'undefined' && window.innerWidth > 0;
        const w = inBrowser ? window.innerWidth : screen.windowSize.width;
        const h = inBrowser ? window.innerHeight : screen.windowSize.height;
        view.setDesignResolutionSize(F.width, fitDesignHeight(w, h, F.width, F.minHeight, F.maxHeight), ResolutionPolicy.SHOW_ALL);
    },

    // The window changed size or turned (desktop browsers, split screen,
    // foldables).
    onResize(cb: () => void): void {
        screen.on('window-resize', cb);
        screen.on('orientation-change', cb);
        if (sys.isBrowser && typeof window !== 'undefined') window.addEventListener('resize', cb);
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
        const visible = view.getVisibleSize();
        if (isNative()) {
            // The safe rect is in design pixels, origin at the bottom left of
            // the visible area. Native script engines have no URL or location.
            const safe = sys.getSafeAreaRect();
            const top = Math.max(NATIVE_INSETS.minTop, visible.height - (safe.y + safe.height));
            const bottom = Math.max(NATIVE_INSETS.minBottom, safe.y);
            return { top: Math.round(top), bottom: Math.round(bottom), visibleHeight: Math.round(visible.height), menuLeft: null };
        }
        // Browser (the desktop play package): the window stands for a phone,
        // so the row a phone keeps for its notch or status bar, and its home
        // indicator, are reserved here too (producer 2026-11-29: the preview
        // showed the HUD where a notch would be). ?device=notch / classic
        // pick the phone, ?device=none reserves nothing, ?device=mockup uses
        // the mock-up's own bands so screenshots overlay M1 exactly.
        const params = typeof location !== 'undefined' && typeof URLSearchParams !== 'undefined' ? new URLSearchParams(location.search) : null;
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
        if (device === 'none') return { top: 0, bottom: 0, visibleHeight: Math.round(visible.height), menuLeft: null };
        return previewInsets(previewDeviceFor(visible.height), visible.height, designWidth);
    },

    vibrate(kind: Vibration): void {
        if (isWeChat()) {
            if (kind === 'long' && typeof wx.vibrateLong === 'function') wx.vibrateLong({});
            else if (typeof wx.vibrateShort === 'function') wx.vibrateShort({ type: kind === 'long' ? 'heavy' : kind });
            return;
        }
        // Native: the app's own vibrator (a web view's navigator.vibrate is
        // missing or too weak); it picks by what the motor can do.
        if (isNative()) {
            native.jsbBridgeWrapper.dispatchEventToNative(EV.vibrate, JSON.stringify(VIBRATION[kind]));
            return;
        }
        // Browsers refuse (and log an error) until the page has been tapped.
        const nav = typeof navigator !== 'undefined' ? navigator as Navigator & { userActivation?: { hasBeenActive: boolean } } : null;
        if (nav && typeof nav.vibrate === 'function' && nav.userActivation?.hasBeenActive !== false) nav.vibrate(VIBRATION[kind].ms);
    },
};
