import { Label, Node } from 'cc';
import { LocalRect, ROW_COST, ROW_LAYOUT, TEXT_STYLE } from '../config/mainLayout';
import { placeNode } from './ui';

// A button with the price under its title: its width, where the coin and the
// number sit, and the number's font size.
export interface CostBox {
    w: number;
    coin: LocalRect;
    cost: LocalRect;
    size: number;
}

const ROW_BOX: CostBox = { w: ROW_LAYOUT.button.w, coin: ROW_LAYOUT.buttonCoin, cost: ROW_LAYOUT.buttonCost, size: TEXT_STYLE.buttonCost.size };

// The price under a button's title: the coin and the number centred together
// (the list rows by default; the upgrade-card window passes its own box).
export function placeCost(coin: Node, cost: Label, text: string, box: CostBox = ROW_BOX): void {
    if (cost.string === text) return;
    cost.string = text;
    const C = ROW_COST;
    const em = text.split('').reduce((w, ch) => w + (ch === '.' || ch === ',' ? C.dot : /\d/.test(ch) ? C.digit : ch.charCodeAt(0) < 128 ? C.letter : C.cjk), 0);
    const textW = Math.min(box.cost.w, em * box.size);
    const x = Math.max(4, (box.w - (box.coin.w + C.gap + textW)) / 2);
    placeNode(coin, { ...box.coin, x });
    placeNode(cost.node, { ...box.cost, x: x + box.coin.w + C.gap, w: Math.min(box.cost.w, box.w - (x + box.coin.w + C.gap) - 4) });
}
