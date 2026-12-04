import { describe, expect, it } from 'vitest';
import { PANTRY, ingredientDef } from '../../assets/scripts/config/pantry';
import { LOOKS, PASS, PASS_FREE, PASS_PREMIUM, PassReward } from '../../assets/scripts/config/pass';
import { PRODUCTS } from '../../assets/scripts/config/shop';
import { Game } from '../../assets/scripts/core/game';
import { canClaimPass, passClaimable, passLevel, seasonDaysLeft, seasonOf } from '../../assets/scripts/core/pass';
import { deserialize, serialize } from '../../assets/scripts/core/save';

const DAY = 86_400_000;
// Ten days into the first season.
const T0 = (PASS.epochDay + 10) * DAY + 10 * 3_600_000;

function game(): Game {
    const g = new Game({ now: T0, hourOf: () => 10, dayOf: t => Math.floor(t / DAY) });
    g.state.run.levels.oven = 20;
    g.state.perm.prestigeCount = 1;
    return g;
}

// Gem value of a reward, for the free / premium balance (market prices).
function gemValue(r: PassReward): number {
    if ('gems' in r) return r.gems;
    if ('ingredient' in r) {
        const rarity = ingredientDef(r.ingredient)!.rarity;
        return (r.shards * PANTRY.market.price[rarity]) / PANTRY.market.shards[rarity];
    }
    return 0;
}

describe('season pass', () => {
    it('has a reward on both tracks for every level, all of them real', () => {
        expect(PASS_FREE).toHaveLength(PASS.levels);
        expect(PASS_PREMIUM).toHaveLength(PASS.levels);
        for (const r of [...PASS_FREE, ...PASS_PREMIUM]) {
            if ('ingredient' in r) expect(ingredientDef(r.ingredient)).toBeDefined();
            if ('look' in r) expect(LOOKS[r.look]).toBeDefined();
        }
    });

    it('keeps premium within 1.5x the free track, looks aside', () => {
        const sum = (list: readonly PassReward[], f: (r: PassReward) => number) => list.reduce((a, r) => a + f(r), 0);
        const coins = (r: PassReward) => ('cpsSec' in r ? r.cpsSec : 0);
        expect(sum(PASS_PREMIUM, gemValue)).toBeLessThanOrEqual(1.5 * sum(PASS_FREE, gemValue));
        expect(sum(PASS_PREMIUM, coins)).toBeLessThanOrEqual(1.5 * sum(PASS_FREE, coins));
    });

    it('opens with the first restart and earns XP from daily play', () => {
        const g = game();
        g.state.perm.prestigeCount = 0;
        g.claimLogin(T0);
        expect(g.state.perm.pass.xp).toBe(0);
        g.state.perm.prestigeCount = 1;
        g.state.daily.counts.taps = 1e6;
        g.claimTask(T0, 'taps');
        expect(g.passState(T0).xp).toBe(PASS.xp.task);
        g.state.perm.world.built.naples = { stars: 1, points: 0 };
        g.state.daily.counts.taps = 1e6;
        g.claimOrder(T0, 0, 'naples');
        expect(g.state.perm.pass.xp).toBe(PASS.xp.task + PASS.xp.order);
    });

    it('levels up every xpPerLevel and stops at the top', () => {
        const g = game();
        expect(passLevel(g.state)).toBe(1);
        g.addPassXp(T0, PASS.xpPerLevel * 3 + 5);
        expect(passLevel(g.state)).toBe(4);
        expect(g.drainEvents().some(e => e.type === 'passLevel' && e.level === 4)).toBe(true);
        g.addPassXp(T0, 1e9);
        expect(passLevel(g.state)).toBe(PASS.levels);
    });

    it('claims free rewards once each, premium only with premium', () => {
        const g = game();
        g.addPassXp(T0, PASS.xpPerLevel * 2);
        expect(passClaimable(g.state)).toBe(3);
        const gems = g.state.perm.gems;
        const got = g.claimPass(T0, 'free', 1)!;
        expect(got.gems).toBe((PASS_FREE[0] as { gems: number }).gems);
        expect(g.state.perm.gems).toBe(gems + got.gems);
        expect(g.claimPass(T0, 'free', 1)).toBeNull();
        expect(g.claimPass(T0, 'free', 4)).toBeNull();
        expect(g.claimPass(T0, 'premium', 1)).toBeNull();
        expect(canClaimPass(g.state, 'premium', 1)).toBe(false);
        g.state.perm.gems = PASS.premiumGems;
        expect(g.buyPassWithGems(T0)).toBe(true);
        expect(g.state.perm.gems).toBe(0);
        expect(g.buyPassWithGems(T0)).toBe(false);
        expect(g.claimPass(T0, 'premium', 1)).not.toBeNull();
        // Coins at the rate of the moment; an ingredient into the pantry.
        expect(g.claimPass(T0, 'free', 2)!.coins).toBeCloseTo(g.rates(T0).baseCps * (PASS_FREE[1] as { cpsSec: number }).cpsSec);
        const drop = g.claimPass(T0, 'premium', 2)!.drop!;
        expect(g.state.perm.pantry.levels[drop.id]).toBe(1);
    });

    it('gives looks for good, and premium from the store', () => {
        const g = game();
        expect(g.applyPurchase(PRODUCTS.pass.id)).toBe(true);
        expect(g.applyPurchase(PRODUCTS.pass.id)).toBe(false);
        g.addPassXp(T0, 1e9);
        const lookLevel = PASS_PREMIUM.findIndex(r => 'look' in r) + 1;
        g.claimPass(T0, 'premium', lookLevel);
        expect(g.state.perm.looks).toHaveLength(1);
        g.state.run.earned = 1e12;
        g.prestige(T0, null);
        expect(g.state.perm.looks).toHaveLength(1);
        // Season 2 offers the same look again: gems instead of nothing.
        g.state.perm.pass.paid = [];
        const gems = g.state.perm.gems;
        const again = g.claimPass(T0, 'premium', lookLevel)!;
        expect(again.gems).toBe(PASS.ownedLookGems);
        expect(g.state.perm.gems).toBe(gems + PASS.ownedLookGems);
        expect(g.state.perm.looks).toHaveLength(1);
    });

    it('starts over each four-week season', () => {
        const day = PASS.epochDay + 10;
        expect(seasonOf(day)).toBe(0);
        expect(seasonDaysLeft(day)).toBe(PASS.seasonDays - 10);
        const g = game();
        g.addPassXp(T0, 500);
        g.state.perm.pass.premium = true;
        g.claimPass(T0, 'free', 1);
        const next = T0 + seasonDaysLeft(day) * DAY;
        expect(g.passState(next)).toMatchObject({ season: 1, xp: 0, premium: false, free: [], paid: [] });
        expect(g.drainEvents().some(e => e.type === 'newSeason' && e.season === 1)).toBe(true);
    });

    it('is saved', () => {
        const g = game();
        g.addPassXp(T0, 250);
        g.state.perm.pass.premium = true;
        g.claimPass(T0, 'free', 2);
        g.state.perm.looks.push('cart');
        const loaded = deserialize(serialize(g.state), T0)!;
        expect(loaded.perm.pass).toEqual(g.state.perm.pass);
        expect(loaded.perm.looks).toEqual(['cart']);
    });
});
