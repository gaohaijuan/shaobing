// Display language (docs/design/theme.md §1): English first, Chinese kept as
// the development language. Chosen once at start-up, before the text tables
// below load; changing it in the settings saves the choice and restarts.
export type Locale = 'en' | 'zh';

export const LOCALES: readonly Locale[] = ['en', 'zh'];
export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', zh: '中文' };
export const LOCALE_KEY = 'pizza.locale';

declare const localStorage: { getItem(key: string): string | null } | undefined;
declare const navigator: { language?: string } | undefined;
// Native builds have no navigator.language; the engine's native binding
// exposes the system language code as a global function instead.
declare const __getCurrentLanguageCode: (() => string) | undefined;

// A saved choice wins, then the device language; anything else is English.
function detect(): Locale {
    try {
        const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(LOCALE_KEY) : null;
        if (saved === 'en' || saved === 'zh') return saved;
        const fromNative = typeof __getCurrentLanguageCode === 'function' ? String(__getCurrentLanguageCode() ?? '') : '';
        const lang = fromNative || (typeof navigator !== 'undefined' ? navigator.language ?? '' : '');
        return lang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
    } catch {
        return 'en';
    }
}

export const LOCALE: Locale = detect();

// The text for the current language: t('小烤炉', 'Countertop Oven'). Works
// for templates too: t((n: string) => `${n}个`, (n: string) => `${n} pcs`).
export function t<T>(zh: T, en: T): T {
    return LOCALE === 'zh' ? zh : en;
}
