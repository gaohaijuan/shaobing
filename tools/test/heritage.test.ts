import { describe, expect, it } from 'vitest';
import { Game } from '../../assets/scripts/core/game';
import { heritageView, routeOptions } from '../../assets/scripts/core/heritage';
import { PRESTIGE } from '../../assets/scripts/config/balance';
import { formatNumber } from '../../assets/scripts/core/format';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DIALOG_LAYOUT, HERITAGE_SPRITES, PERK_STATE_SPRITES } from '../../assets/scripts/config/heritageLayout';
import { perkCost, PERKS } from '../../assets/scripts/config/perks';
import { computeRates, offlineTerms, rushMult } from '../../assets/scripts/core/rules';
import { deserialize, serialize } from '../../assets/scripts/core/save';
import { ROUTES } from '../../assets/scripts/config/routes';
import { FRAMES, PERK_TILE_FRAMES, perkTile, routeIcon } from '../../assets/scripts/config/slices';
import { NEWS_EVENTS } from '../../assets/scripts/config/news';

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
        expect(v.columns.every(c => c.perks.length === 12)).toBe(true);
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

    it('marks recipes buyable, short of points, locked or maxed, with their level', () => {
        const g = game();
        g.state.perm.prestigePoints = 10;
        g.state.perm.perkLevels = { craft_hands: 1, ven_manual: 9 };
        const craft = heritageView(g.state).columns[0].perks;
        // One Craft level so far: Lucky Star opens at 2, the rest deeper down.
        expect(craft.slice(0, 5).map(p => p.state)).toEqual(['buyable', 'locked', 'locked', 'locked', 'locked']);
        expect(craft[0]).toMatchObject({ level: 1, maxLevel: 25, cost: 10, now: 'Tap output +100%', next: 'Tap output +200%' });
        expect(craft[1]).toMatchObject({ level: 0, cost: 15, now: '', next: 'Gift drones come 8% more often', unlockAt: { need: 2, have: 1, branch: 'Craft' } });
        const venture = heritageView(g.state).columns[2].perks;
        expect(venture[0]).toMatchObject({ state: 'buyable', next: 'Start with Your Craft, Countertop Oven and Trainee at Lv.10' });
        expect(venture[2]).toMatchObject({ state: 'maxed', cost: 0, next: '', now: 'Keep 90% of your Craft level after passing on' });
        // Nine Venture levels open everything up to a threshold of 9.
        expect(venture[3]).toMatchObject({ state: 'short', unlockAt: undefined });
        expect(venture[5]).toMatchObject({ state: 'locked', unlockAt: { need: 30, have: 9, branch: 'Venture' } });
    });

    it('sells one level at a time, each dearer by the recipe\'s growth', () => {
        const g = game();
        const hands = PERKS.find(p => p.id === 'craft_hands')!;
        expect([0, 1, 2, 3].map(n => perkCost(hands, n))).toEqual([5, 10, 20, 40]);
        expect(perkCost(PERKS.find(p => p.id === 'ind_bulk')!, 2)).toBe(1.25e6);
        expect(perkCost(PERKS.find(p => p.id === 'craft_luck')!, 3)).toBe(234);
        g.state.perm.prestigePoints = 35;
        expect(g.buyPerk('craft_luck')).toBe(false);
        expect([g.buyPerk('craft_hands'), g.buyPerk('craft_hands'), g.buyPerk('craft_hands'), g.buyPerk('craft_hands')]).toEqual([true, true, true, false]);
        expect([g.state.perm.perkLevels.craft_hands, g.state.perm.prestigePoints]).toEqual([3, 0]);
        g.state.perm.prestigePoints = 1e9;
        g.state.perm.perkLevels.craft_signature = 2;
        g.state.perm.perkLevels.craft_toss = 1;
        expect(g.buyPerk('craft_signature')).toBe(false);
    });

    it('scales each recipe\'s effect with its level', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        const ctx = { now: T0, hour: 10 };
        const base = computeRates(g.state, ctx);
        g.state.perm.perkLevels = { ind_stove: 3, craft_hands: 2 };
        const up = computeRates(g.state, ctx);
        expect(up.baseCps / base.baseCps).toBeCloseTo(1.3);
        g.state.perm.perkLevels = { ind_night: 4, ind_late: 2, ind_allday: 1 };
        expect(offlineTerms(g.state)).toEqual({ rate: 0.7, capHours: 12 + 4 + 3 });
    });

    it('tells the rush multiplier with the rush recipes in it', () => {
        const g = game();
        expect(rushMult(g.state)).toBe(2);
        g.state.perm.perkLevels = { craft_rush: 2 };
        expect(rushMult(g.state)).toBeCloseTo(2.4);
        expect(NEWS_EVENTS.morningRush(rushMult(g.state))).toBe('Rush hour! Customers line up. All production ×2.4.');
    });

    it('brings back the recipes of a save from before levels at level 1', () => {
        const g = game();
        const old = JSON.parse(serialize(g.state));
        delete old.perm.perkLevels;
        old.perm.perks = ['craft_hands', 'ind_empire', 'gone'];
        expect(deserialize(JSON.stringify(old), T0)!.perm.perkLevels).toEqual({ craft_hands: 1, ind_empire: 1 });
        old.perm.perkLevels = { craft_signature: 7, ind_stove: 2.6, nope: 3, ven_open: -1 };
        expect(deserialize(JSON.stringify(old), T0)!.perm.perkLevels).toEqual({ craft_signature: 2, ind_stove: 2 });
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

    it('has a tile for every perk', () => {
        for (const p of PERKS) expect(PERK_TILE_FRAMES.map(f => `popups/${f}`)).toContain(perkTile(p.id));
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
