// The app as published: version, support contact and the legal pages
// (game-studio-pipeline 00: company support email, legal pages on the
// studio site under /games/<slug>/{privacy,terms}/{en,zh}/).
import { LOCALE } from './locale';

export const APP = {
    // Shown in the settings; must match versionName in
    // native/engine/android/app/build.gradle when a store build is made.
    version: '1.0.0',
    supportEmail: 'tengdagames@gmail.com',
    legalSite: 'https://tengda-games-studio.pages.dev',
    slug: 'pizza-billionaire',
};

export function legalUrl(page: 'privacy' | 'terms'): string {
    return `${APP.legalSite}/games/${APP.slug}/${page}/${LOCALE === 'zh' ? 'zh' : 'en'}/`;
}

export function supportMail(): string {
    return `mailto:${APP.supportEmail}?subject=${encodeURIComponent(`Pizza Billionaire ${APP.version}`)}`;
}
