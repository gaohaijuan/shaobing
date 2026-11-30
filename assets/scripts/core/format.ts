import { t } from '../config/locale';

// Large-number display. Chinese: 万/亿/万亿 first because players know them,
// then the classical units so late-game numbers stay readable (and funny).
// English: K, M, B, T, then two-letter units aa, ab, ... as idle games do.

const ZH_UNITS: readonly [number, string][] = [
    [1e68, '无量大数'], [1e64, '不可思议'], [1e60, '那由他'], [1e56, '阿僧祇'],
    [1e52, '恒河沙'], [1e48, '极'], [1e44, '载'], [1e40, '正'], [1e36, '涧'],
    [1e32, '沟'], [1e28, '穰'], [1e24, '秭'], [1e20, '垓'], [1e16, '京'],
    [1e12, '万亿'], [1e8, '亿'], [1e4, '万'],
];

// 1e15 = aa, 1e18 = ab, ... up to 1e69, then scientific.
const EN_UNITS: readonly [number, string][] = [
    ...Array.from({ length: 19 }, (_, i): [number, string] => [Math.pow(10, 15 + 3 * i), 'a' + String.fromCharCode(97 + i)]).reverse(),
    [1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K'],
];

const UNITS = t(ZH_UNITS, EN_UNITS);

const SCIENTIFIC_FROM = 1e72;

// Floors instead of rounding so a displayed balance never looks affordable
// when it is not.
function floorTo(value: number, decimals: number): number {
    const p = Math.pow(10, decimals);
    // The epsilon absorbs binary noise such as 1.23 * 100 = 122.99999999999999.
    return Math.floor(value * p + 1e-9) / p;
}

// Drops trailing zeros after the decimal point only; "1600" must stay "1600".
function trimDecimals(value: number, decimals: number): string {
    const s = value.toFixed(decimals);
    return decimals > 0 ? s.replace(/\.?0+$/, '') : s;
}

function mantissa(value: number): string {
    const decimals = value < 10 ? 2 : value < 100 ? 1 : 0;
    return trimDecimals(floorTo(value, decimals), decimals);
}

export function formatNumber(n: number): string {
    if (!isFinite(n)) return '∞';
    if (n < 0) return '-' + formatNumber(-n);
    if (n >= SCIENTIFIC_FROM) {
        const exp = Math.floor(Math.log10(n));
        return `${mantissa(n / Math.pow(10, exp))}e${exp}`;
    }
    for (const [size, name] of UNITS) {
        if (n >= size) return mantissa(n / size) + name;
    }
    if (n < 100 && n !== Math.floor(n)) return trimDecimals(floorTo(n, 1), 1);
    return String(Math.floor(n));
}

// A per-second or per-tap gain: below 1 the normal format floors to one
// decimal and early tech cards showed "+0/sec" (play test 2026-11-30), so
// keep two significant digits for small positive gains.
export function formatGain(n: number): string {
    if (n > 0 && n < 1) {
        const digits = Math.min(6, 1 - Math.floor(Math.log10(n)));
        return trimDecimals(floorTo(n, digits), digits);
    }
    return formatNumber(n);
}

// What a unit is worth in the one below it, for the news that announces
// it: 1aa = 1,000T, 1京 = 1万万亿.
export function unitMeaning(unit: string): string {
    const i = UNITS.findIndex(([, name]) => name === unit);
    if (i < 0) return unit;
    const below = UNITS[i + 1]?.[1] ?? '';
    return t(below ? `1${unit} = 1万${below}` : `1${unit} = 10000`, `1${unit} = 1,000${below}`);
}

// Name of the largest unit the number reaches, used to announce new units.
export function unitOf(n: number): string | null {
    for (const [size, name] of UNITS) {
        if (n >= size) return name;
    }
    return null;
}

// Countdown as m:ss (rounded up, so it never shows 0:00 while waiting).
export function formatClock(seconds: number): string {
    const s = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Countdown as h:mm:ss once it reaches an hour, else m:ss (rounded up).
export function formatHms(seconds: number): string {
    const s = Math.max(0, Math.ceil(seconds));
    if (s < 3600) return formatClock(s);
    const h = Math.floor(s / 3600);
    return `${h}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function formatDuration(seconds: number): string {
    const s = Math.max(0, Math.floor(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h > 0) return m > 0 ? t(`${h}小时${m}分钟`, `${h} h ${m} min`) : t(`${h}小时`, `${h} h`);
    if (m > 0) return t(`${m}分钟`, `${m} min`);
    return t(`${s}秒`, `${s}s`);
}

// Time left as days and hours, or hours and minutes under a day.
export function formatCountdown(seconds: number): string {
    const s = Math.max(0, Math.floor(seconds));
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (d > 0) return t(`${d}天${h}小时`, `${d}d ${String(h).padStart(2, '0')}h`);
    if (h > 0) return t(`${h}小时${m}分`, `${h}h ${String(m).padStart(2, '0')}m`);
    return formatDuration(s);
}
