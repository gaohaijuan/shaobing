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
