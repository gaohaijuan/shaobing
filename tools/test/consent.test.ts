import { describe, expect, it } from 'vitest';
import { AGE_TEXT } from '../../assets/scripts/config/news';
import { AGE_BANDS, eligibility, parseAge, shouldAskAge } from '../../assets/scripts/core/consent';
import { Game } from '../../assets/scripts/core/game';
import { tutorialDone, tutorialStep } from '../../assets/scripts/core/tutorial';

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

    it('asks once the tutorial is behind the player (before the first ad could be offered), never at the first launch, never again after an answer', () => {
        expect(shouldAskAge(null, false)).toBe(false);
        expect(shouldAskAge(null, true)).toBe(true);
        for (const a of AGE_BANDS) expect(shouldAskAge(a, true)).toBe(false);
    });

    it('lets adults switch analytics off and on; the switch never turns it on for anyone else', () => {
        expect(eligibility('adult', false)).toEqual({ ads: true, analytics: false, maxAdRating: 'T' });
        expect(eligibility('adult', true).analytics).toBe(true);
        for (const age of ['under13', 'from13', 'from16', 'skip', null] as const) expect(eligibility(age, true).analytics).toBe(false);
    });

    it('knows the tutorial is done once something is bought with no step left, or after a restart', () => {
        const g = new Game({ now: 1 });
        expect(tutorialDone(g.state)).toBe(false);
        g.state.perm.lifetimeClicks = 50;
        g.state.run.levels.apprentice = 1;
        g.state.run.tapLevel = 2;
        expect(tutorialStep(g.state)).toBeNull();
        expect(tutorialDone(g.state)).toBe(true);
        const fresh = new Game({ now: 1 });
        fresh.state.perm.lifetimeClicks = 50;
        fresh.state.run.tapLevel = 2;
        fresh.state.perm.prestigeCount = 1;
        expect(tutorialDone(fresh.state)).toBe(true);
    });

    it('drops the first-launch agreement line from the age question (studio baseline item 25)', () => {
        expect(AGE_TEXT.intro).not.toMatch(/同意|agree/i);
    });
});
