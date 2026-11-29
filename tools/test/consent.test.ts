import { describe, expect, it } from 'vitest';
import { AGE_BANDS, eligibility, parseAge, shouldAskAge } from '../../assets/scripts/core/consent';

describe('age question and what it allows', () => {
    it('runs ads and analytics for adults only; nothing for teens, children or no answer', () => {
        expect(eligibility('adult')).toEqual({ ads: true, analytics: true, maxAdRating: 'T' });
        for (const age of ['under13', 'from13', 'from16', 'skip', null] as const) {
            expect(eligibility(age), String(age)).toEqual({ ads: false, analytics: false, maxAdRating: null });
        }
    });

    it('lists five answers, and reads back only those', () => {
        expect(AGE_BANDS).toEqual(['under13', 'from13', 'from16', 'adult', 'skip']);
        for (const a of AGE_BANDS) expect(parseAge(a)).toBe(a);
        for (const v of ['', 'Adult', 18, null, undefined, {}]) expect(parseAge(v)).toBeNull();
    });

    it('asks at the first launch, and never again after an answer', () => {
        expect(shouldAskAge(null)).toBe(true);
        for (const a of AGE_BANDS) expect(shouldAskAge(a)).toBe(false);
    });
});
