import { describe, expect, it } from 'vitest';
import { AGE_TEXT } from '../../assets/scripts/config/news';
import { AGE_BANDS, eligibility, parseAge, shouldAskAge } from '../../assets/scripts/core/consent';
import { Game } from '../../assets/scripts/core/game';
import { tutorialDone, tutorialStep } from '../../assets/scripts/core/tutorial';

describe('age question and what it allows', () => {
    it('gives under-18s child-treated ads and no analytics, adults ordinary ads and analytics, and nothing before an answer', () => {
        expect(eligibility('adult')).toEqual({ ads: true, child: false, analytics: true, maxAdRating: 'T', autoOffers: true });
        expect(eligibility('teen')).toEqual({ ads: true, child: true, analytics: false, maxAdRating: 'G', autoOffers: true });
        // 12 and under: also no paid offer opening by itself (families policy).
        expect(eligibility('under13')).toEqual({ ads: true, child: true, analytics: false, maxAdRating: 'G', autoOffers: false });
        expect(eligibility(null)).toEqual({ ads: false, child: true, analytics: false, maxAdRating: null, autoOffers: false });
    });

    it('lists three answers with no way to skip, and maps the five-answer builds\' saves onto them', () => {
        expect(AGE_BANDS).toEqual(['under13', 'teen', 'adult']);
        expect(AGE_TEXT.options.length).toBe(AGE_BANDS.length);
        for (const a of AGE_BANDS) expect(parseAge(a)).toBe(a);
        expect(parseAge('from13')).toBe('teen');
        expect(parseAge('from16')).toBe('teen');
        // "Prefer not to say" is no answer: the question comes again.
        for (const v of ['skip', '', 'Adult', 18, null, undefined, {}]) expect(parseAge(v)).toBeNull();
    });

    it('asks once the tutorial is behind the player (before the first ad could be offered), never at the first launch, never again after an answer', () => {
        expect(shouldAskAge(null, false)).toBe(false);
        expect(shouldAskAge(null, true)).toBe(true);
        for (const a of AGE_BANDS) expect(shouldAskAge(a, true)).toBe(false);
    });

    it('lets adults switch analytics off and on; the switch never turns it on for anyone else', () => {
        expect(eligibility('adult', false)).toMatchObject({ ads: true, analytics: false, maxAdRating: 'T' });
        expect(eligibility('adult', true).analytics).toBe(true);
        for (const age of ['under13', 'teen', null] as const) expect(eligibility(age, true).analytics).toBe(false);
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
