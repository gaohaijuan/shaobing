// 地方烧饼图鉴: which kinds are unlocked and what each card says.
import { COLLECTION_TEXT, SHAOBING_KINDS, ShaobingKind } from '../config/collection';
import { formatNumber } from './format';
import { GameState, PermanentState } from './state';

export function kindUnlocked(k: ShaobingKind, perm: PermanentState): boolean {
    return k.at === 'tycoon' ? perm.tycoonAt !== null : perm.lifetimeEarned >= k.at;
}

export function kindById(id: string): ShaobingKind {
    return SHAOBING_KINDS.find(k => k.id === id) ?? SHAOBING_KINDS[0];
}

export type CardStatus = 'inUse' | 'wear' | 'locked';

export interface CollectionCard {
    kind: ShaobingKind;
    status: CardStatus;
    text: string;
}

export function collectionCards(s: GameState): CollectionCard[] {
    const T = COLLECTION_TEXT;
    return SHAOBING_KINDS.map(kind => {
        if (!s.perm.collection.includes(kind.id)) {
            const text = kind.at === 'tycoon' ? T.lockedTycoon : T.lockedAt(formatNumber(kind.at));
            return { kind, status: 'locked' as const, text };
        }
        return s.perm.skin === kind.id ? { kind, status: 'inUse' as const, text: T.inUse } : { kind, status: 'wear' as const, text: T.wear };
    });
}
