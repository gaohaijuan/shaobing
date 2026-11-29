import { Label, Node } from 'cc';
import { ROW_COST, ROW_LAYOUT, TEXT_STYLE } from '../config/mainLayout';
import { placeNode } from './ui';

// The price under a row button's title: the coin and the number centred
// together (the list rows and the upgrade-card window share the button).
export function placeCost(coin: Node, cost: Label, text: string): void {
    if (cost.string === text) return;
    cost.string = text;
    const R = ROW_LAYOUT;
    const C = ROW_COST;
    const em = text.split('').reduce((w, ch) => w + (ch === '.' || ch === ',' ? C.dot : /\d/.test(ch) ? C.digit : ch.charCodeAt(0) < 128 ? C.letter : C.cjk), 0);
    const textW = Math.min(R.buttonCost.w, em * TEXT_STYLE.buttonCost.size);
    const x = Math.max(4, (R.button.w - (R.buttonCoin.w + C.gap + textW)) / 2);
    placeNode(coin, { ...R.buttonCoin, x });
    placeNode(cost.node, { ...R.buttonCost, x: x + R.buttonCoin.w + C.gap, w: Math.min(R.buttonCost.w, R.button.w - (x + R.buttonCoin.w + C.gap) - 4) });
}
