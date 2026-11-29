import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';
import { ADMOB, ANALYTICS, EVENT } from '../../assets/scripts/config/analytics';
import { stageEvents, trackedEvent, tutorialEvents, tutorialProgress } from '../../assets/scripts/core/analytics';
import { Game } from '../../assets/scripts/core/game';
import { tutorialStep } from '../../assets/scripts/core/tutorial';

const T0 = 1_000_000;

describe('analytics', () => {
    it('keeps every event name within what Firebase accepts', () => {
        const names = Object.values(EVENT);
        expect(new Set(names).size).toBe(names.length);
        for (const n of names) expect(n).toMatch(/^[a-z][a-z0-9_]{0,39}$/);
        // Reserved prefixes Firebase refuses.
        for (const n of names) expect(/^(firebase_|google_|ga_)/.test(n)).toBe(false);
    });

    it('maps the rules\' events and leaves the noisy ones out', () => {
        const g = new Game({ now: T0 });
        g.state.perm.prestigeCount = 2;
        g.state.perm.world.built.naples = { stars: 1, points: 0 };
        expect(trackedEvent({ type: 'rankUp', rank: 0 }, g.state)).toBeNull();
        expect(trackedEvent({ type: 'rankUp', rank: ANALYTICS.minRank }, g.state)).toEqual({ name: 'rank_up', params: { rank: ANALYTICS.minRank, restarts: 2 } });
        expect(trackedEvent({ type: 'tycoon' }, g.state)).toEqual({ name: 'world_richest', params: { restarts: 2, branches: 1 } });
        expect(trackedEvent({ type: 'branchOpened', city: 'naples' }, g.state)).toEqual({ name: 'branch_open', params: { city: 'naples', branches: 1 } });
        expect(trackedEvent({ type: 'studyDone', id: 'frozen_dough' }, g.state)?.name).toBe('study_done');
        expect(trackedEvent({ type: 'goldenMissed' }, g.state)).toBeNull();
        expect(trackedEvent({ type: 'newUnit', unit: 'K' }, g.state)).toBeNull();
    });

    it('reports the tutorial funnel once a step: tap, upgrade, hire, done', () => {
        const g = new Game({ now: T0 });
        const seen: string[] = [];
        let last = null as ReturnType<typeof tutorialStep>;
        const look = () => {
            const step = tutorialStep(g.state);
            const p = tutorialProgress(last, step, g.state);
            if (p) seen.push(p);
            last = step;
        };
        look();
        look();
        expect(seen).toEqual(['tap']);
        g.tap(T0);
        look();
        g.state.run.coins = 1e6;
        look();
        g.buyLevels('tap');
        look();
        g.buyLevels('apprentice');
        look();
        look();
        expect(seen).toEqual(['tap', 'upgrade', 'hire', 'done']);
    });

    it('uses GA4\'s tutorial and level events: a new game begins both, stages end and start levels', () => {
        const g = new Game({ now: T0 });
        expect(tutorialEvents('tap', g.state).map(e => e.name)).toEqual(['tutorial_begin', 'level_start']);
        expect(tutorialEvents('tap', g.state)[1].params).toEqual({ level_name: 'stall', restarts: 0 });
        // A later session still on the first step does not begin it again.
        g.state.perm.lifetimeClicks = 3;
        expect(tutorialEvents('tap', g.state)).toEqual([]);
        expect(tutorialEvents('upgrade', g.state)).toEqual([]);
        expect(tutorialEvents('done', g.state)).toEqual([{ name: 'tutorial_complete', params: {} }]);
        // Nothing moved when the screen starts; a move ends one level and starts the next.
        expect(stageEvents(null, 'shop', 1)).toEqual([]);
        expect(stageEvents('shop', 'shop', 1)).toEqual([]);
        expect(stageEvents('stall', 'shop', 1)).toEqual([
            { name: 'level_end', params: { level_name: 'stall', success: '1', restarts: 1 } },
            { name: 'level_start', params: { level_name: 'shop', restarts: 1 } },
        ]);
    });

    it('never logs AdMob\'s ad_impression by hand (the AdMob link does, once)', () => {
        const java = readFileSync(resolve(__dirname, '../../native/engine/android/app/src/com/cocos/game/GameAnalytics.java'), 'utf8');
        expect(java).not.toMatch(/Event\.AD_IMPRESSION|"ad_impression"\s*,/);
        expect(Object.values(EVENT)).not.toContain('ad_impression');
    });

    it('ships Google\'s test ad units until the real ones are set', () => {
        // Replace this check together with the ids before release.
        for (const unit of [ADMOB.android.rewarded, ADMOB.ios.rewarded]) expect(unit.startsWith('ca-app-pub-3940256099942544/')).toBe(true);
    });
});

describe('nothing starts before the age answer (Android)', () => {
    const read = (p: string) => require('fs').readFileSync(require('path').join(__dirname, '../../native/engine/android/app', p), 'utf8') as string;
    it('removes the ads SDK start-up provider and keeps Firebase collection off by default', () => {
        const manifest = read('AndroidManifest.xml');
        expect(manifest).toMatch(/com\.google\.android\.gms\.ads\.MobileAdsInitProvider"[^>]*tools:node="remove"/);
        expect(manifest).toMatch(/firebase_analytics_collection_enabled" android:value="false"/);
        expect(manifest).toMatch(/google_analytics_adid_collection_enabled" android:value="false"/);
    });

    it('starts analytics and ads only from game.consent', () => {
        const bridge = read('src/com/cocos/game/GameBridge.java');
        const setup = bridge.slice(bridge.indexOf('public static void setup'), bridge.indexOf('private static void ui'));
        // Outside the consent listener nothing calls start, initialize or the consent form.
        const outside = setup.replace(/addScriptEventListener\("game\.consent"[\s\S]*?\}\)\);/, '');
        expect(outside).not.toMatch(/GameAnalytics\.start|GameAds\.consent|MobileAds\.initialize/);
        expect(setup).toMatch(/"game\.consent"[\s\S]*GameAnalytics\.start[\s\S]*GameAds\.consent/);
        const ads = read('src/com/cocos/game/GameAds.java');
        const init = ads.slice(ads.indexOf('static void init('), ads.indexOf('static void consent('));
        expect(init).not.toMatch(/UserMessagingPlatform|MobileAds\./);
        // The SDK starts only behind the consent checks, after the configuration is read back.
        const start = ads.slice(ads.indexOf('private static void startSdk'), ads.indexOf('private static boolean configOk'));
        expect(start.indexOf('canRequestAds()')).toBeLessThan(start.indexOf('MobileAds.initialize'));
        expect(start.indexOf('configOk()')).toBeLessThan(start.indexOf('MobileAds.initialize'));
    });

    it('requests child-treated ads for under-18s: no consent form, child-directed and read back, not gated by consent (ads 07 section 3)', () => {
        const ads = read('src/com/cocos/game/GameAds.java');
        expect(ads).toMatch(/setTagForUnderAgeOfConsent\(child\)/);
        const start = ads.slice(ads.indexOf('private static void startSdk'), ads.indexOf('private static boolean configOk'));
        expect(start).toMatch(/allowed && \(child \|\| \(info\.canRequestAds\(\) && tcfAllows\(\)\)\)/);
        expect(start).toMatch(/setTagForChildDirectedTreatment\(childTag\(\)\)/);
        const ok = ads.slice(ads.indexOf('private static boolean configOk'), ads.indexOf('private static void log'));
        expect(ok).toMatch(/getTagForChildDirectedTreatment\(\) == childTag\(\)/);
        // The consent options and analytics are for adults only.
        expect(ads).toMatch(/static void openPrivacyOptions\(\) \{\s*if \(!allowed \|\| child\) return;/);
        expect(start).toMatch(/if \(!child\) GameAnalytics\.consentSettled/);
        // A missing flag from the scripts means child, never adult.
        expect(read('src/com/cocos/game/GameBridge.java')).toMatch(/optBoolean\("child", true\)/);
        // Events keep their order behind game.consent: both on the UI thread.
        expect(read('src/com/cocos/game/GameBridge.java')).toMatch(/"game\.log", arg -> ui\(/);
    });

    it('starts Firebase before the consent form, leaves Europe to UMP\'s consent mode, and withdraws completely (baseline item 33)', () => {
        const bridge = read('src/com/cocos/game/GameBridge.java');
        const listener = bridge.slice(bridge.indexOf('"game.consent"'), bridge.indexOf('"game.rewarded"'));
        expect(listener.indexOf('GameAnalytics.start')).toBeLessThan(listener.indexOf('GameAds.consent'));
        const fa = read('src/com/cocos/game/GameAnalytics.java');
        // Starting never grants storage; only a settled form that was not
        // needed (outside the EEA / UK / Switzerland) grants analytics storage.
        const start = fa.slice(fa.indexOf('static void start('), fa.indexOf('static void log('));
        expect(start).not.toContain('GRANTED');
        const settled = fa.slice(fa.indexOf('static void consentSettled('), fa.indexOf('/** One paid ad impression'));
        expect(settled).toMatch(/if \(analytics == null \|\| !formNotRequired\) return;/);
        expect(settled.match(/GRANTED/g)?.length).toBe(1);
        expect(settled).toMatch(/ANALYTICS_STORAGE, FirebaseAnalytics\.ConsentStatus\.GRANTED/);
        const ads = read('src/com/cocos/game/GameAds.java');
        expect(ads).toMatch(/consentSettled\(info\.getConsentStatus\(\) == ConsentInformation\.ConsentStatus\.NOT_REQUIRED\)/);
        const ump = read('build.gradle').match(/user-messaging-platform:(\d+)\.(\d+)/)!;
        expect(Number(ump[1]) * 100 + Number(ump[2])).toBeGreaterThanOrEqual(302);
        expect(fa).not.toMatch(/SharedPreferences|getSharedPreferences|FileOutputStream/);
        const withdraw = start.slice(start.indexOf('if (!allowed) {'), start.indexOf('if (analytics != null) return;'));
        expect(withdraw).toContain('ConsentStatus.DENIED');
        expect(withdraw).toContain('setAnalyticsCollectionEnabled(false)');
    });
});

describe('vibration', () => {
    const read = (p: string) => require('fs').readFileSync(require('path').join(__dirname, '../../', p), 'utf8') as string;

    it('goes through the app on Android: permission, bridge event, both kinds of motor', () => {
        expect(read('native/engine/android/app/AndroidManifest.xml')).toContain('android.permission.VIBRATE');
        expect(read('native/engine/android/app/src/com/cocos/game/GameBridge.java')).toContain('"game.vibrate"');
        const java = read('native/engine/android/app/src/com/cocos/game/GameHaptics.java');
        expect(java).toContain('hasAmplitudeControl');
        expect(java).toContain('coarseMs');
        expect(read('assets/scripts/platform/Platform.ts')).toContain("vibrate: 'game.vibrate'");
    });

    it('can be felt on motors without amplitude control, and the player\'s own taps and purchases are felt', async () => {
        const { FEEDBACK, VIBRATION } = await import('../../assets/scripts/config/audio');
        // Under 40 ms such motors log a pulse nobody feels (studio finding).
        for (const v of Object.values(VIBRATION)) expect(v.coarseMs).toBeGreaterThanOrEqual(40);
        expect(FEEDBACK.handTap.vibrate).toBe('light');
        expect(FEEDBACK.buy.vibrate).toBe('light');
        // Automatic taps (holding, Full Blast) stay unfelt.
        expect(FEEDBACK.tap.vibrate).toBeUndefined();
    });
});
