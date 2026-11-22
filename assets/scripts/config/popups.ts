// How the approved popups (P1-P4) and the breakthrough effect (F1) are used;
// their layout is generated into config/popupPages.

// Colours set in code over the art.
import { t } from './locale';
export const POPUP_STYLE = {
    // The fee or price in a choice event.
    price: '#E21C0F',
    // Achievements not reached yet.
    lockedBadge: '#7E7E7E',
    lockedRow: '#DDD6CF',
    lockedText: '#9A8C80',
};

export const POPUP_FX = {
    // World-richest celebration.
    raysTurnSec: 24,
    coinDrop: 420,
    confetti: 26,
    confettiSec: 3.2,
    // Breakthrough: how long the glow holds, and its word.
    breakthroughSec: 1.2,
    breakthroughText: t('突破！', 'Breakthrough!'),
};
