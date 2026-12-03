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

// A choice event's text (approved P2): one block from the intro slot down
// to the buttons, wrapping at one size, instead of P2's three single-line
// slots that each shrank to fit (page tour 2026-11-23).
export const CHOICE_BODY = {
    // 优化稿 33–38: the words fill the card's width in four lines, from just
    // under the (92%) picture to just above the buttons (intro sits at 624).
    rect: { x: 0, y: -12, w: 544, h: 114 },
    style: { size: 22, color: '#50250F', bold: true, textFont: true },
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
