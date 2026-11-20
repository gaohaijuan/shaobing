// Chinese large-number display: 万/亿/万亿 first because players know them,
// then the classical units so late-game numbers stay readable (and funny).

const UNITS: readonly [number, string][] = [
    [1e68, '无量大数'], [1e64, '不可思议'], [1e60, '那由他'], [1e56, '阿僧祇'],
    [1e52, '恒河沙'], [1e48, '极'], [1e44, '载'], [1e40, '正'], [1e36, '涧'],
    [1e32, '沟'], [1e28, '穰'], [1e24, '秭'], [1e20, '垓'], [1e16, '京'],
    [1e12, '万亿'], [1e8, '亿'], [1e4, '万'],
];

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

export function formatDuration(seconds: number): string {
    const s = Math.max(0, Math.floor(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h > 0) return m > 0 ? `${h}小时${m}分钟` : `${h}小时`;
    if (m > 0) return `${m}分钟`;
    return `${s}秒`;
}
