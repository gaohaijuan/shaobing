import { Node, tween, UIOpacity, Vec3 } from 'cc';
import { SALE } from '../config/scene';
import { addSprite, makeNode } from './ui';

// A sale shows: `count` coins hop up from `at` (the layer's coordinates) one
// after another, drifting apart, and fade (config/scene SALE).
export function popCoins(layer: Node, at: Vec3, count: number, scale: number): void {
    const size = SALE.size * scale;
    for (let i = 0; i < count; i++) {
        const coin = makeNode('SaleCoin', layer, { x: 0, y: 0, w: size, h: size });
        addSprite(coin, SALE.sprite);
        coin.setPosition(at);
        coin.setScale(0.3, 0.3, 1);
        const op = coin.addComponent(UIOpacity);
        op.opacity = 0;
        const wait = i * SALE.gapSec;
        const dx = (i - (count - 1) / 2) * SALE.spread * scale;
        const top = new Vec3(at.x + dx, at.y + SALE.rise * scale, 0);
        tween(coin).delay(wait).call(() => (op.opacity = 255))
            .parallel(
                tween(coin).to(SALE.sec, { position: top }, { easing: 'quadOut' }),
                tween(coin).to(SALE.sec * 0.3, { scale: new Vec3(1.15, 1.15, 1) }, { easing: 'backOut' }).to(SALE.sec * 0.2, { scale: new Vec3(1, 1, 1) }),
            )
            .call(() => coin.destroy()).start();
        tween(op).delay(wait + SALE.sec * SALE.fadeFrom).to(SALE.sec * (1 - SALE.fadeFrom), { opacity: 0 }).start();
    }
}
