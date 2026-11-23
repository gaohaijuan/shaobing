// 地方烧饼图鉴: which kinds are unlocked and what each card says.
import { COLLECTION_TEXT, SHAOBING_KINDS, ShaobingKind } from '../config/collection';
import { cityDef } from '../config/world';
import { formatNumber } from './format';
import { GameState, PermanentState } from './state';

export function kindUnlocked(k: ShaobingKind, perm: PermanentState): boolean {
    if (k.at === 'tycoon') return perm.tycoonAt !== null;
    if (typeof k.at === 'object') return k.at.branch in perm.world.built;
    return perm.lifetimeEarned >= k.at;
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
            const at = kind.at;
            const text = at === 'tycoon' ? T.lockedTycoon : typeof at === 'object' ? T.lockedBranch(cityDef(at.branch)?.name ?? '') : T.lockedAt(formatNumber(at));
            return { kind, status: 'locked' as const, text };
        }
        return s.perm.skin === kind.id ? { kind, status: 'inUse' as const, text: T.inUse } : { kind, status: 'wear' as const, text: T.wear };
    });
}
