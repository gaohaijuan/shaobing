import { Node, Tween, tween, UIOpacity, Vec3 } from 'cc';
import { ItemId } from '../config/items';
import { PLACEHOLDER_PERSON, QUEUE, SCENE_LAYOUT, SceneProp } from '../config/scene';
import { resolveRect, ScreenMetrics } from '../core/layout';
import { queueTarget, sceneBusy, sceneProps, serveInterval } from '../core/scene';
import { GameState } from '../core/state';
import { addSprite, hex, makeNode, ONE } from './ui';

interface Point {
    x: number;
    y: number;
}

interface Customer {
    node: Node;
    img: Node;
    // Standing in its queue slot, ready to move up or be served.
    arrived: boolean;
}

// The street scene (config/scene): stall in the middle, equipment on the
// left, staff behind the counter, and a queue on the right that grows with
// production. Customers walk in, pay at the counter and walk off behind the
// stall, without end.
export class StallScene {
    // Layers, back to front: staff and leaving customers, the stall, the
    // equipment, the queue.
    private readonly back: Node;
    private readonly queueLayer: Node;
    private readonly props = new Map<ItemId, Node>();
    private queue: Customer[] = [];
    private serveTimer = 0;
    private joinTimer = 0;
    private tintIndex = 0;

    constructor(parent: Node, private readonly m: ScreenMetrics) {
        const L = SCENE_LAYOUT;
        const full = { x: 0, y: 0, w: 720, h: m.visibleHeight };
        this.back = makeNode('SceneBack', parent, full);
        L.staff.forEach(p => this.addProp(this.back, p));
        addSprite(makeNode('StallCart', parent, resolveRect(L.stallCart, m)), 'stage-stall/stall_cart');
        const tools = makeNode('SceneTools', parent, full);
        L.tools.forEach(p => this.addProp(tools, p));
        this.queueLayer = makeNode('SceneQueue', parent, full);
    }

    // Shows the equipment and staff the player owns; new ones pop in when
    // `animate` is set.
    sync(s: GameState, animate: boolean): void {
        const owned = new Set([...sceneProps(s, SCENE_LAYOUT.tools), ...sceneProps(s, SCENE_LAYOUT.staff)].map(p => p.id));
        for (const [id, n] of this.props) {
            const show = owned.has(id);
            if (show === n.active) continue;
            n.active = show;
            if (!show) continue;
            if (animate) {
                n.setScale(0.2, 0.2, 1);
                tween(n).to(0.25, { scale: new Vec3(1.1, 1.1, 1) }).to(0.1, { scale: ONE }).start();
            }
            if (SCENE_LAYOUT.staff.some(p => p.id === id)) this.work(n);
        }
    }

    update(dt: number, s: GameState, now: number, cps: number): void {
        const busy = sceneBusy(s, now);
        this.joinTimer -= dt;
        if (this.queue.length < queueTarget(cps, busy) && this.joinTimer <= 0) {
            this.join();
            this.joinTimer = QUEUE.joinGapSec;
        }
        this.serveTimer -= dt;
        if (this.serveTimer <= 0 && this.queue[0]?.arrived) {
            this.serve();
            this.serveTimer = serveInterval(cps, busy);
        }
    }

    private addProp(layer: Node, p: SceneProp): void {
        const n = makeNode(p.id, layer, resolveRect(p.rect, this.m));
        addSprite(n, p.sprite);
        n.active = false;
        this.props.set(p.id, n);
    }

    // Staff sway a little at the counter until they get working animations.
    private work(n: Node): void {
        Tween.stopAllByTarget(n);
        n.angle = 0;
        tween(n).to(0.6, { angle: 3 }, { easing: 'sineInOut' }).to(0.6, { angle: -3 }, { easing: 'sineInOut' })
            .union().repeatForever().start();
    }

    private join(): void {
        const L = SCENE_LAYOUT;
        const P = PLACEHOLDER_PERSON;
        const node = makeNode('Customer', this.queueLayer, { x: 0, y: 0, w: L.person.w, h: L.person.h });
        const sprite = addSprite(node, P.sprite);
        sprite.color = hex(P.tints[this.tintIndex++ % P.tints.length]);
        const c: Customer = { node, img: sprite.node, arrived: false };
        this.place(node, L.enter, 1);
        this.queue.push(c);
        this.walkToSlot(c, this.queue.length - 1);
    }

    private serve(): void {
        const L = SCENE_LAYOUT;
        const c = this.queue.shift()!;
        c.arrived = false;
        this.walk(c, L.counter, 1, () => {
            tween(c.node).delay(QUEUE.paySec).call(() => this.leave(c)).start();
        });
        this.queue.forEach((q, i) => this.walkToSlot(q, i));
    }

    // Off behind the stall, getting smaller and fading out.
    private leave(c: Customer): void {
        const L = SCENE_LAYOUT;
        const at = c.node.position.clone();
        c.node.parent = this.back;
        c.node.setPosition(at);
        const fade = c.node.addComponent(UIOpacity);
        const sec = this.walk(c, L.exit, L.farScale, () => c.node.destroy());
        tween(fade).delay(sec * 0.6).to(sec * 0.4, { opacity: 0 }).start();
    }

    private walkToSlot(c: Customer, i: number): void {
        const L = SCENE_LAYOUT;
        const far = i >= L.farFrom;
        c.arrived = false;
        // The deeper row is drawn behind the front row.
        if (far) c.node.setSiblingIndex(0);
        this.walk(c, L.queue[i], far ? L.farScale : 1, () => (c.arrived = true));
    }

    // Walks with a little hop; returns the walk's duration in seconds.
    private walk(c: Customer, to: Point, scale: number, done: () => void): number {
        const target = this.position(to, scale);
        const from = c.node.position;
        const sec = Math.max(0.1, Vec3.distance(from, target) / QUEUE.walkSpeed);
        Tween.stopAllByTarget(c.node);
        Tween.stopAllByTarget(c.img);
        c.img.setPosition(0, 0);
        tween(c.img).by(QUEUE.stepSec, { position: new Vec3(0, QUEUE.stepHeight, 0) }).by(QUEUE.stepSec, { position: new Vec3(0, -QUEUE.stepHeight, 0) })
            .union().repeatForever().start();
        tween(c.node).to(sec, { position: target, scale: new Vec3(scale, scale, 1) }).call(() => {
            Tween.stopAllByTarget(c.img);
            c.img.setPosition(0, 0);
            done();
        }).start();
        return sec;
    }

    private place(n: Node, p: Point, scale: number): void {
        n.setPosition(this.position(p, scale));
        n.setScale(scale, scale, 1);
    }

    // Node position (centre) for a customer whose feet stand at `p`.
    private position(p: Point, scale: number): Vec3 {
        const h = SCENE_LAYOUT.person.h * scale;
        const feet = resolveRect({ x: p.x, y: p.y, w: 0, h: 0, anchor: 'bottom' }, this.m);
        return new Vec3(feet.x - 360, this.m.visibleHeight / 2 - (feet.y - h / 2), 0);
    }
}
