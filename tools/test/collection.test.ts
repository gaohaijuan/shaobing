import { describe, expect, it } from 'vitest';
import { SHAOBING_KINDS } from '../../assets/scripts/config/collection';
import { TYCOON_AT } from '../../assets/scripts/config/balance';
import { CITIES } from '../../assets/scripts/config/world';
import { collectionCards } from '../../assets/scripts/core/collection';
import { Game } from '../../assets/scripts/core/game';

const T0 = 1_700_000_000_000;
const collected = (g: Game) => g.drainEvents().flatMap(e => (e.type === 'collected' ? [e.kind] : []));

describe('pizza collection', () => {
    it('starts with the plain shaobing worn', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        expect(g.state.perm.collection).toEqual(['plain']);
        expect(collectionCards(g.state).map(c => c.status)).toEqual(['inUse', ...SHAOBING_KINDS.slice(1).map(() => 'locked')]);
    });

    it('unlocks kinds by lifetime sales, once, and keeps them', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        g.state.perm.lifetimeEarned = 2e8;
        g.tap(T0);
        expect(collected(g)).toEqual(['newyork']);
        g.tap(T0 + 100);
        expect(collected(g)).toEqual([]);
        const cards = collectionCards(g.state);
        expect(cards[2].text).toBe('Open a branch in Chicago');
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
