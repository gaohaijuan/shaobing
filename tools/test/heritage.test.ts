import { describe, expect, it } from 'vitest';
import { Game } from '../../assets/scripts/core/game';
import { heritageView, routeOptions } from '../../assets/scripts/core/heritage';
import { PRESTIGE } from '../../assets/scripts/config/balance';
import { formatNumber } from '../../assets/scripts/core/format';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DIALOG_LAYOUT, HERITAGE_SPRITES, PERK_SLOTS, PERK_STATE_SPRITES } from '../../assets/scripts/config/heritageLayout';
import { PERKS } from '../../assets/scripts/config/perks';
import { ROUTES } from '../../assets/scripts/config/routes';
import { FRAMES, perkIcon, routeIcon } from '../../assets/scripts/config/slices';

// Lifetime earnings that owe exactly n recipe points.
const pointsAt = (n: number) => PRESTIGE.divisor * Math.pow(n, 1 / PRESTIGE.exponent);

const T0 = 0;
const game = () => new Game({ now: T0, hourOf: () => 10 });

describe('heritage panel', () => {
    it('shows nothing to claim on a fresh game', () => {
        const v = heritageView(game().state);
        expect(v).toMatchObject({ points: 0, claimed: 0, gain: 0, canPrestige: false, bonusPct: 0, choosesRoute: false });
        expect(v.nextPointNeed).toBe(PRESTIGE.divisor);
        expect(v.columns.map(c => c.title)).toEqual(['Craft', 'Industry', 'Venture']);
        expect(v.columns.every(c => c.perks.length === 4)).toBe(true);
    });

    it('previews the gain, the bonus change and progress to the next point', () => {
        const g = game();
        g.state.perm.lifetimeEarned = pointsAt(2) + 1;
        const v = heritageView(g.state);
        expect(v.gain).toBe(2);
        expect(v.canPrestige).toBe(true);
        expect(v.bonusAfterPct).toBe(Math.round(2 * PRESTIGE.cpsPerPoint * 100));
        // Next point at pointsAt(3); we are just past pointsAt(2).
        expect(v.nextPointNeed).toBeCloseTo(pointsAt(3) - pointsAt(2) - 1);
        expect(v.nextPointProgress).toBeGreaterThan(0);
        expect(v.nextPointProgress).toBeLessThan(0.01);
    });

    it('marks perks owned, buyable, short of points or locked', () => {
        const g = game();
        g.state.perm.prestigePoints = 10;
        g.state.perm.perks = ['craft_hands'];
        const craft = heritageView(g.state).columns[0].perks;
        expect(craft.map(p => p.state)).toEqual(['owned', 'short', 'locked', 'short']);
        const venture = heritageView(g.state).columns[2].perks;
        expect(venture[0].state).toBe('buyable');
        expect(venture[2]).toMatchObject({ state: 'locked', requiresName: 'Grand Opening' });
    });

    it('asks for a route from the second start-over on', () => {
        const g = game();
        g.state.perm.lifetimeEarned = pointsAt(2);
        expect(heritageView(g.state).choosesRoute).toBe(false);
        g.prestige(T0, null);
        expect(heritageView(g.state).choosesRoute).toBe(true);
        expect(routeOptions().map(r => r.name)).toEqual(['Delivery Route', 'Classic Pizzeria', 'Go Global']);
    });

    it('advises when starting over is worth it', () => {
        const g = game();
        expect(heritageView(g.state).advice).toBe(`Sell ${formatNumber(PRESTIGE.divisor)} more to earn your first recipe point`);
        const first = PRESTIGE.advisedFirst;
        g.state.perm.lifetimeEarned = pointsAt(first - 1);
        expect(heritageView(g.state).advice).toBe(`Wait for ${first} points before passing on for a faster start`);
        g.state.perm.lifetimeEarned = pointsAt(first);
        expect(heritageView(g.state).advice).toBe('Passing on now is a great deal!');
        g.state.perm.prestigeClaimed = 100;
        g.state.perm.lifetimeEarned = pointsAt(110);
        expect(heritageView(g.state).advice).toBe('Not much to gain yet. Keep going a little longer');
    });
});

describe('heritage art wiring', () => {
    const resources = resolve(__dirname, '../../assets/resources');

    it('has a tree slot and an icon for every perk', () => {
        for (const p of PERKS) {
            expect(PERK_SLOTS[p.id], p.id).toBeDefined();
            expect(FRAMES).toContain(perkIcon(p.id));
        }
    });

    it('has a dialog card and an icon for every route, with a one-line card text', () => {
        expect(DIALOG_LAYOUT.cards.length).toBe(ROUTES.length);
        for (const r of routeOptions()) {
            expect(FRAMES).toContain(routeIcon(r.id));
            // Card width in CJK characters; ASCII is about 0.6 of one.
            const width = [...r.card].reduce((w, c) => w + (c.charCodeAt(0) < 128 ? 0.6 : 1), 0);
            expect(width).toBeLessThanOrEqual(20);
        }
    });

    it('lists only sprites that exist, including every heritage sprite', () => {
        const used = [
            ...Object.values(HERITAGE_SPRITES).flat(),
            ...Object.values(PERK_STATE_SPRITES).flatMap(s => [s.node, s.badge]).filter((s): s is NonNullable<typeof s> => s !== null),
            'fx/golden', 'fx/golden_halo',
        ];
        for (const path of used) expect(FRAMES, path).toContain(path);
        for (const path of FRAMES) {
            const file = ['.png', '.jpg'].map(ext => `${resources}/${path}${ext}`).find(f => existsSync(f));
            expect(file, path).toBeDefined();
        }
    });
});
