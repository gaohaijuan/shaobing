import { describe, expect, it } from 'vitest';
import { SHAOBING_KINDS } from '../../assets/scripts/config/collection';
import { TYCOON_AT } from '../../assets/scripts/config/balance';
import { CITIES } from '../../assets/scripts/config/world';
import { ACHIEVEMENTS } from '../../assets/scripts/config/achievements';
import { collectionCards, kindPrice } from '../../assets/scripts/core/collection';
import { Game } from '../../assets/scripts/core/game';

const T0 = 1_700_000_000_000;
const collected = (g: Game) => g.drainEvents().flatMap(e => (e.type === 'collected' ? [e.kind] : []));

describe('pizza collection', () => {
    it('starts with the plain shaobing worn', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        expect(g.state.perm.collection).toEqual(['plain']);
        // Kinds sold for gems show their price; the rest are locked.
        expect(collectionCards(g.state).map(c => c.status)).toEqual(['inUse', ...SHAOBING_KINDS.slice(1).map(k => (kindPrice(k) === null ? 'locked' : 'buy'))]);
    });

    it('unlocks kinds by lifetime sales, once, and keeps them', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        g.state.perm.lifetimeEarned = 2e8;
        g.tap(T0);
        expect(collected(g)).toEqual(['newyork']);
        g.tap(T0 + 100);
        expect(collected(g)).toEqual([]);
        const cards = collectionCards(g.state);
        expect(cards.find(c => c.kind.id === 'chicago')!.text).toBe('Open a branch in Chicago');
        expect(cards.find(c => c.kind.id === 'garden')!.text).toBe('Achievement: Busy Hands I');
        expect(cards.find(c => c.kind.id === 'lava')!.text).toBe('300');
        expect(cards[cards.length - 1].text).toBe("At World's Richest");
    });

    it("unlocks a city's pizza when its branch opens", () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        g.state.perm.world.built.chicago = { stars: 1, points: 0 };
        g.tap(T0);
        expect(collected(g)).toEqual(['chicago']);
    });

    it('unlocks the last kind on becoming world-richest', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        for (const c of CITIES) g.state.perm.world.built[c.id] = { stars: 1, points: 0 };
        g.state.perm.lifetimeEarned = TYCOON_AT - 1;
        g.tap(T0);
        expect(collected(g)).toContain('gold');
    });

    it('wears only unlocked kinds', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        expect(g.wear('newyork')).toBe(false);
        g.state.perm.lifetimeEarned = 2e5;
        g.tap(T0);
        expect(g.wear('newyork')).toBe(true);
        expect(g.wear('newyork')).toBe(false);
        expect(collectionCards(g.state).slice(0, 2).map(c => c.status)).toEqual(['wear', 'inUse']);
    });

    it('unlocks the achievement kinds with their achievements', () => {
        for (const k of SHAOBING_KINDS) {
            if (typeof k.at === 'object' && 'achievement' in k.at) {
                const id = k.at.achievement;
                expect(ACHIEVEMENTS.some(a => a.id === id), k.id).toBe(true);
            }
        }
        const g = new Game({ now: T0, hourOf: () => 10 });
        g.state.perm.lifetimeClicks = 1000;
        g.checkAchievements(T0);
        expect(collected(g)).toContain('garden');
        expect(g.state.perm.collection).toContain('garden');
    });

    it('sells the gem kinds once, for their price, and puts them on', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        g.state.perm.gems = 299;
        expect(g.buyKind('lava')).toBe(false);
        expect(g.state.perm.gems).toBe(299);
        g.state.perm.gems = 1000;
        expect(g.buyKind('lava')).toBe(true);
        expect(g.state.perm.gems).toBe(700);
        expect(g.state.perm.skin).toBe('lava');
        expect(g.buyKind('lava')).toBe(false);
        expect(g.state.perm.gems).toBe(700);
        // Kinds won another way are not for sale.
        expect(g.buyKind('garden')).toBe(false);
        expect(g.buyKind('newyork')).toBe(false);
        expect(collectionCards(g.state).find(c => c.kind.id === 'lava')!.status).toBe('inUse');
    });
});

describe('collection saves', () => {
    it('drops kinds that no longer exist and falls back to the plain pizza', async () => {
        const { deserialize, serialize } = await import('../../assets/scripts/core/save');
        const g = new Game({ now: T0, hourOf: () => 10 });
        g.state.perm.collection = ['plain', 'huangqiao', 'pepperoni', 'newyork'];
        g.state.perm.skin = 'pepperoni';
        const back = deserialize(serialize(g.state), T0)!;
        expect(back.perm.collection).toEqual(['plain', 'newyork']);
        expect(back.perm.skin).toBe('plain');
    });
});
