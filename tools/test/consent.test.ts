import { describe, expect, it } from 'vitest';
import { AGE_BANDS, eligibility, parseAge, shouldAskAge } from '../../assets/scripts/core/consent';
import { Game } from '../../assets/scripts/core/game';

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

    it('asks once the first guidance is over, and never again after an answer', () => {
        const g = new Game({ now: 0, hourOf: () => 10 });
        expect(shouldAskAge(null, g.state)).toBe(false);
        g.state.run.tapLevel = 5;
        expect(shouldAskAge(null, g.state)).toBe(false);
        g.state.run.levels.apprentice = 1;
        expect(shouldAskAge(null, g.state)).toBe(true);
        expect(shouldAskAge('skip', g.state)).toBe(false);
        // An old save after a restart, with nothing bought yet in this run.
        const h = new Game({ now: 0, hourOf: () => 10 });
        h.state.perm.prestigeCount = 1;
        expect(shouldAskAge(null, h.state)).toBe(true);
    });
});
