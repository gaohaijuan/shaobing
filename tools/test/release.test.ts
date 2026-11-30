import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { APP } from '../../assets/scripts/config/app';

// Release gate (baseline 12, 20, 21): one version in app.ts, the release
// build carries the real ad ids, the QA build only Google's test ids under
// its own package, and the package name is the final one.
const root = new URL('../../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), 'utf8');
const REAL_PUB = 'ca-app-pub-9619339310682073';
const TEST_PUB = 'ca-app-pub-3940256099942544';

describe('release build configuration', () => {
    const gradle = read('native/engine/android/app/build.gradle');
    const block = (name: string) => {
        const start = gradle.indexOf(`        ${name} {`, gradle.indexOf('buildTypes {'));
        return gradle.slice(start, gradle.indexOf('\n        }', start));
    };

    it('reads the version from app.ts only', () => {
        expect(APP.version).toMatch(/^\d+\.\d+\.\d+$/);
        expect(APP.versionCode).toBeGreaterThanOrEqual(1);
        expect(gradle).toContain('versionCode appIdentity.versionCode');
        expect(gradle).not.toMatch(/versionCode \d/);
    });

    it('gives the release build the real ad ids and the QA build test ids under .qa', () => {
        const release = block('release'), debug = block('debug');
        expect(release).toContain(`admobAppId: '${REAL_PUB}~`);
        expect(release).toContain(`'admob_rewarded', '${REAL_PUB}/`);
        expect(release).not.toContain(TEST_PUB);
        expect(debug).toContain(`applicationIdSuffix '.qa'`);
        expect(debug).toContain(`admobAppId: '${TEST_PUB}~`);
        expect(debug).not.toContain(REAL_PUB);
        expect(release).toContain('proguard-android-optimize.txt');
    });

    it('uses the final package name and no placeholder app id in the manifest', () => {
        expect(JSON.parse(read('settings/android.json')).packages.android.packageName).toBe('com.tengdagames.pizza');
        const manifest = read('native/engine/android/app/AndroidManifest.xml');
        expect(manifest).toContain('android:value="${admobAppId}"');
        expect(manifest).not.toContain(TEST_PUB);
        expect(manifest).toContain('android:usesCleartextTraffic="false"');
    });
});

describe('crash reports (baseline 33)', () => {
    const gradle = read('native/engine/android/app/build.gradle');
    const manifest = read('native/engine/android/app/AndroidManifest.xml');
    const analytics = read('native/engine/android/app/src/com/cocos/game/GameAnalytics.java');

    it('ships Crashlytics with collection off until the age answer allows it', () => {
        expect(gradle).toContain("implementation 'com.google.firebase:firebase-crashlytics-ndk'");
        expect(manifest).toContain('<meta-data android:name="firebase_crashlytics_collection_enabled" android:value="false"/>');
        expect(analytics).toContain('crashReports(act, true)');
        expect(analytics).toContain('deleteUnsentReports');
    });

    it('keeps the rewarded unit string through resource shrinking', () => {
        expect(read('native/engine/android/res/raw/keep.xml')).toContain('@string/admob_rewarded');
    });

    it('only the debuggable QA build can trigger the test crash', () => {
        const act = read('native/engine/android/app/src/com/cocos/game/AppActivity.java');
        expect(act).toMatch(/if \(!debuggable \|\|/);
    });
});

describe('unlock test build stays out of release (producer 2026-11-30)', () => {
    it('keeps UnlockDebug outside assets/ so only build_unlock.ps1 copies it in', async () => {
        const { existsSync, readdirSync } = await import('node:fs');
        const walk = (dir: string): string[] => readdirSync(new URL(dir, root), { withFileTypes: true })
            .flatMap(e => e.isDirectory() ? walk(`${dir}${e.name}/`) : [`${dir}${e.name}`]);
        expect(walk('assets/scripts/').filter(f => /unlock/i.test(f))).toEqual([]);
        expect(existsSync(new URL('tools/unlock/UnlockDebug.ts', root))).toBe(true);
        expect(read('assets/scripts/Boot.ts')).toContain('__pizzaDebug');
    });
});

describe('QA-only consent debug switches', () => {
    it('forces EEA geography only in debuggable builds', () => {
        const ads = read('native/engine/android/app/src/com/cocos/game/GameAds.java');
        expect(ads).toMatch(/if \(!verbose \|\| activity\.getIntent\(\) == null\) return;/);
        expect(ads).toContain('DEBUG_GEOGRAPHY_EEA');
    });
});

describe('no purchases in v1', () => {
    it('removes the engine manifest BILLING permission', () => {
        expect(read('native/engine/android/app/AndroidManifest.xml')).toContain('<uses-permission android:name="com.android.vending.BILLING" tools:node="remove"/>');
    });
});

describe('no placeholder purchase entry in v1', () => {
    it('shows Restore purchases only when IAP is on', () => {
        expect(read('assets/scripts/view/MainScreen.ts')).toContain("...(IAP.enabled ? [{ text: T.restore, icon: 'legal_restore'");
    });
});

describe('no stage flash on start (producer 2026-11-30)', () => {
    it('preloads the saved stage before building the main screen and switches synchronously when loaded', () => {
        const boot = read('assets/scripts/Boot.ts');
        expect(boot.indexOf('loadBundleFrames(b, sf[b])')).toBeLessThan(boot.indexOf('this.buildScreen();'));
        expect(read('assets/scripts/view/MainScreen.ts')).toContain('bundleFramesLoaded(b, frames[b])');
    });
});

describe('rewarded video timeout (emulator 2026-11-30)', () => {
    it('stops the no-response timer once the video is showing', () => {
        expect(read('native/engine/android/app/src/com/cocos/game/GameAds.java')).toContain('onAdShowedFullScreenContent');
        expect(read('assets/scripts/platform/Platform.ts')).toMatch(/if \(r === 'showing'\) \{\s*clearTimeout\(timer\);/);
    });
});

describe('build queue lock (win-orca 2026-11-30)', () => {
    it('aborts the build unless the shared lock was really acquired', () => {
        for (const p of ['tools/release/build_android.ps1', 'tools/unlock/build_unlock.ps1']) {
            const s = read(p);
            const gate = s.indexOf("-notmatch 'ACQUIRED by pizza'");
            expect(gate, p).toBeGreaterThan(0);
            expect(gate, p).toBeLessThan(s.indexOf('try {'));
        }
    });
});
