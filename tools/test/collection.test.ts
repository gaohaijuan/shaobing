import { describe, expect, it } from 'vitest';
import { COLLECTION_LAYOUT, SHAOBING_KINDS } from '../../assets/scripts/config/collection';
import { TYCOON_AT } from '../../assets/scripts/config/balance';
import { collectionCards } from '../../assets/scripts/core/collection';
import { Game } from '../../assets/scripts/core/game';

const T0 = 1_700_000_000_000;
const collected = (g: Game) => g.drainEvents().flatMap(e => (e.type === 'collected' ? [e.kind] : []));

describe('pizza collection', () => {
    it('starts with the plain shaobing worn', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        expect(g.state.perm.collection).toEqual(['plain']);
        expect(collectionCards(g.state).map(c => c.status)).toEqual(['inUse', 'locked', 'locked', 'locked', 'locked', 'locked', 'locked']);
    });

    it('unlocks kinds by lifetime sales, once, and keeps them', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        g.state.perm.lifetimeEarned = 2e8;
        g.tap(T0);
        expect(collected(g)).toEqual(['newyork', 'chicago']);
        g.tap(T0 + 100);
        expect(collected(g)).toEqual([]);
        const cards = collectionCards(g.state);
        expect(cards[3].text).toBe('Unlocks at 100B');
        expect(cards[6].text).toBe("At World's Richest");
    });

    it('unlocks the last kind on becoming world-richest', () => {
        const g = new Game({ now: T0, hourOf: () => 10 });
        g.state.perm.lifetimeEarned = TYCOON_AT - 1;
        g.tap(T0);
        expect(collected(g)).toContain('gold');
        expect(g.state.perm.collection).toHaveLength(SHAOBING_KINDS.length);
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

    it('fits every card and the note in the dialog body', () => {
        const L = COLLECTION_LAYOUT;
        const rows = Math.ceil(SHAOBING_KINDS.length / L.columns);
        const gridBottom = L.card.y + rows * L.card.h + (rows - 1) * L.gapY;
        expect(L.card.x + L.columns * L.card.w + (L.columns - 1) * L.gapX).toBeLessThanOrEqual(45 + 630);
        expect(gridBottom).toBeLessThanOrEqual(L.note.y);
        expect(L.note.y + L.note.h).toBeLessThanOrEqual(445.8 + L.bodyHeight);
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
