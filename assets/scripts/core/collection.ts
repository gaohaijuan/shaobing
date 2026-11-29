// 地方烧饼图鉴: which kinds are unlocked and what each card says.
import { ACHIEVEMENTS } from '../config/achievements';
import { COLLECTION_TEXT, SHAOBING_KINDS, ShaobingKind } from '../config/collection';
import { cityDef } from '../config/world';
import { formatNumber } from './format';
import { GameState, PermanentState } from './state';

// Whether a kind comes by itself now; one sold for gems never does.
export function kindUnlocked(k: ShaobingKind, perm: PermanentState): boolean {
    const at = k.at;
    if (at === 'tycoon') return perm.tycoonAt !== null;
    if (typeof at === 'number') return perm.lifetimeEarned >= at;
    if ('branch' in at) return at.branch in perm.world.built;
    if ('achievement' in at) return perm.achievements.includes(at.achievement);
    return false;
}

// The gem price of a kind sold for gems, else null.
export function kindPrice(k: ShaobingKind): number | null {
    return typeof k.at === 'object' && 'gems' in k.at ? k.at.gems : null;
}

export function kindById(id: string): ShaobingKind {
    return SHAOBING_KINDS.find(k => k.id === id) ?? SHAOBING_KINDS[0];
}

export type CardStatus = 'inUse' | 'wear' | 'locked' | 'buy';

export interface CollectionCard {
    kind: ShaobingKind;
    status: CardStatus;
    text: string;
}

export function collectionCards(s: GameState): CollectionCard[] {
    const T = COLLECTION_TEXT;
    return SHAOBING_KINDS.map(kind => {
        if (!s.perm.collection.includes(kind.id)) {
            const price = kindPrice(kind);
            if (price !== null) return { kind, status: 'buy' as const, text: formatNumber(price) };
            return { kind, status: 'locked' as const, text: lockedText(kind) };
        }
        return s.perm.skin === kind.id ? { kind, status: 'inUse' as const, text: T.inUse } : { kind, status: 'wear' as const, text: T.wear };
    });
}

// How a locked kind is won.
function lockedText(kind: ShaobingKind): string {
    const T = COLLECTION_TEXT;
    const at = kind.at;
    if (at === 'tycoon') return T.lockedTycoon;
    if (typeof at === 'number') return T.lockedAt(formatNumber(at));
    if ('branch' in at) return T.lockedBranch(cityDef(at.branch)?.name ?? '');
    if ('achievement' in at) return T.lockedAchievement(ACHIEVEMENTS.find(a => a.id === at.achievement)?.name ?? '');
    return '';
}
