import { afterEach, describe, expect, it, vi } from 'vitest';

// The text tables are picked once at load, so each language loads them afresh.
async function tables(locale: 'en' | 'zh') {
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: () => locale });
    const news = await import('../../assets/scripts/config/news');
    const balance = await import('../../assets/scripts/config/balance');
    return { news, balance };
}

describe('news', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('has lines for every rank in both languages', async () => {
        for (const locale of ['en', 'zh'] as const) {
            const { news, balance } = await tables(locale);
            expect(news.NEWS_BY_RANK, locale).toHaveLength(balance.RANKS.length);
            for (const lines of news.NEWS_BY_RANK) expect(lines.length, locale).toBeGreaterThan(0);
        }
    });

    it('says what a new unit is worth', async () => {
        await tables('en');
        const en = await import('../../assets/scripts/core/format');
        expect(en.unitMeaning('aa')).toBe('1aa = 1,000T');
        expect(en.unitMeaning('K')).toBe('1K = 1,000');
        await tables('zh');
        const zh = await import('../../assets/scripts/core/format');
        expect(zh.unitMeaning('京')).toBe('1京 = 1万万亿');
    });
});
