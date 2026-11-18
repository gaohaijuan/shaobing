import { describe, expect, it } from 'vitest';
import { Game } from '../../assets/scripts/core/game';
import { heritageView, routeOptions } from '../../assets/scripts/core/heritage';
import { PRESTIGE } from '../../assets/scripts/config/balance';

const T0 = 0;
const game = () => new Game({ now: T0, hourOf: () => 12 });

describe('heritage panel', () => {
    it('shows nothing to claim on a fresh game', () => {
        const v = heritageView(game().state);
        expect(v).toMatchObject({ points: 0, claimed: 0, gain: 0, canPrestige: false, bonusPct: 0, choosesRoute: false });
        expect(v.nextPointNeed).toBe(PRESTIGE.divisor);
        expect(v.columns.map(c => c.title)).toEqual(['手艺', '实业', '创业']);
        expect(v.columns.every(c => c.perks.length === 4)).toBe(true);
    });

    it('previews the gain, the bonus change and progress to the next point', () => {
        const g = game();
        g.state.perm.lifetimeEarned = PRESTIGE.divisor * 8 + 1;
        const v = heritageView(g.state);
        expect(v.gain).toBe(2);
        expect(v.canPrestige).toBe(true);
        expect(v.bonusAfterPct).toBe(Math.round(2 * PRESTIGE.cpsPerPoint * 100));
        // Next point at 27x the divisor; we are just past 8x.
        expect(v.nextPointNeed).toBeCloseTo(PRESTIGE.divisor * 19 - 1);
        expect(v.nextPointProgress).toBeGreaterThan(0);
        expect(v.nextPointProgress).toBeLessThan(0.01);
    });

    it('marks perks owned, buyable, short of points or locked', () => {
        const g = game();
        g.state.perm.prestigePoints = 2;
        g.state.perm.perks = ['craft_hands'];
        const craft = heritageView(g.state).columns[0].perks;
        expect(craft.map(p => p.state)).toEqual(['owned', 'short', 'locked', 'short']);
        const venture = heritageView(g.state).columns[2].perks;
        expect(venture[0].state).toBe('buyable');
        expect(venture[2]).toMatchObject({ state: 'locked', requiresName: '开张大吉' });
    });

    it('asks for a route from the second start-over on', () => {
        const g = game();
        g.state.perm.lifetimeEarned = PRESTIGE.divisor * 8;
        expect(heritageView(g.state).choosesRoute).toBe(false);
        g.prestige(T0, null);
        expect(heritageView(g.state).choosesRoute).toBe(true);
        expect(routeOptions().map(r => r.name)).toEqual(['外卖路线', '老字号路线', '出海路线']);
    });

    it('advises when starting over is worth it', () => {
        const g = game();
        expect(heritageView(g.state).advice).toBe('再赚200万经营额，就能领到第一点秘方');
        g.state.perm.lifetimeEarned = PRESTIGE.divisor * 8;
        expect(heritageView(g.state).advice).toBe('建议攒到3点再传承，开局更快');
        g.state.perm.lifetimeEarned = PRESTIGE.divisor * 27;
        expect(heritageView(g.state).advice).toBe('现在传承很划算！');
        g.state.perm.prestigeClaimed = 10;
        g.state.perm.lifetimeEarned = PRESTIGE.divisor * Math.pow(12, 3);
        expect(heritageView(g.state).advice).toBe('收获还不多，再经营一会儿更划算');
    });
});
