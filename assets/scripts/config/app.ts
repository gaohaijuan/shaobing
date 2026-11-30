// The app as published: version, support contact and the legal pages
// (game-studio-pipeline 00: company support email, legal pages on the
// studio site under /games/<slug>/{privacy,terms}/{en,zh}/).
import { LOCALE } from './locale';

export const APP = {
    // 版本号只在这里改（基线第 20 条）：native/engine/android/app/build.gradle 打包时从本文件读
    // versionName / versionCode，设置页也显示它。versionCode 只增不减，传过任何轨道的都算用过。
    version: '1.1.0',
    versionCode: 2,
    supportEmail: 'tengdagames@gmail.com',
    // 法律页一律在公司官网（主人 2026-11-30）；旧站 pages.dev 不再用。
    legalSite: 'https://www.tengdagames.com',
    // The brand name (producer 2026-11-29; docs/store/naming.md): the same in
    // every language.
    name: 'Pizza Baron',
    slug: 'pizza-baron',
};

export function legalUrl(page: 'privacy' | 'terms'): string {
    return `${APP.legalSite}/games/${APP.slug}/${page}/${LOCALE === 'zh' ? 'zh' : 'en'}/`;
}

export function supportMail(): string {
    return `mailto:${APP.supportEmail}?subject=${encodeURIComponent(`${APP.name} ${APP.version}`)}`;
}
