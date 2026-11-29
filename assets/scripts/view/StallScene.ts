import { Node, Sprite, Tween, tween, UIOpacity, UITransform, Vec3 } from 'cc';
import { TEXTURE_SCALE } from '../config/slices';
import { ItemId } from '../config/items';
import { ToolId } from '../config/items';
import { CustomerKind, QUEUE, SALE, SCENE_LAYOUT, SCENE_TOOLS, SceneProp, SceneStage, STAGES, TAKEAWAY, TOOL_FRAME_SEC } from '../config/scene';
import { BACKGROUND, LayoutRect } from '../config/mainLayout';
import { resolveRect, ScreenMetrics } from '../core/layout';
import { pickupX, queuePlace, queueRopes, queueTarget, sceneBusy, sceneProps, sceneTool, serveInterval, stageSprite } from '../core/scene';
import { GameState } from '../core/state';
import { popCoins } from './saleCoin';
import { StageTraffic } from './StageTraffic';
import { addSprite, bandFrame, cropFrame, makeNode, ONE, placeNode, resizeSprite, setSprite } from './ui';

interface Point {
    x: number;
    y: number;
}

interface Customer {
    node: Node;
    img: Node;
    // Where the picture rests inside the node for the frame showing.
    rest: Vec3;
    sprite: Sprite;
    kind: CustomerKind;
    // Standing in its queue slot, ready to move up or be served.
    arrived: boolean;
    // Where it stands or is walking to (scene coordinates), and which way
    // it faces: 1 left (as drawn), -1 right.
    at: Point;
    face: 1 | -1;
}

const CART = 'stage-stall/stall_cart';

// The street scene (config/scene, approved S3): stall in the middle,
// equipment on the left, staff at the counter, and a queue on the right
// behind the rope that grows with production. Customers walk in, are handed
// a box at the pick-up point (or fetch it through a real door) and walk back
// out to the right outside the rope, without end; every sale throws up a
// coin, and a rush fills the line to the screen's edge and hurries everyone
// (docs/design/scene-animation.md).
export class StallScene {
    // Layers, back to front: leaving customers, the stall, equipment, staff,
    // the stall's awning and counter (or the shop counter) again, the queue,
    // the ropes.
    private readonly back: Node;
    private readonly queueLayer: Node;
    // Customers leaving, in front of the rope.
    private readonly front: Node;
    // The cart and the bands of it drawn over the staff.
    private readonly cart: Node[] = [];
    // The rope in front of the equipment, at the stall only.
    private readonly ropeLeft: Node;
    // The rope in front of the queue: as many lengths as the stage needs.
    private readonly ropeLayer: Node;
    // Lorries, couriers and flyers of the later stages.
    private readonly traffic: StageTraffic;
    private readonly staffLayer: Node;
    private readonly sill: Node;
    private stage: SceneStage = STAGES[0];
    // The one piece of equipment on show, and which it is.
    private readonly tool: Node;
    private toolShown: ToolId | null = null;
    private readonly props = new Map<ItemId, { node: Node; prop: SceneProp }>();
    private queue: Customer[] = [];
    private serveTimer = 0;
    private joinTimer = 0;
    private hopTimer = 0;
    private kindIndex = 0;
    // A rush is on: people and machines hurry.
    private rush = false;

    // `clipTop`: screen y above which the scene is covered (the entry bar).
    constructor(parent: Node, private readonly m: ScreenMetrics, private readonly clipTop = 0) {
        const L = SCENE_LAYOUT;
        const full = { x: 0, y: 0, w: 720, h: m.visibleHeight };
        this.back = makeNode('SceneBack', parent, full);
        const cart = makeNode('StallCart', parent, resolveRect(L.stallCart, m));
        addSprite(cart, CART);
        this.cart.push(cart);
        // Equipment stands behind the staff and the shop counter.
        this.tool = makeNode('SceneTool', parent, full);
        addSprite(this.tool, CART);
        this.tool.active = false;
        this.staffLayer = makeNode('SceneStaff', parent, full);
        L.staff.forEach(p => this.addProp(this.staffLayer, p));
        L.cartFront.forEach(([top, bottom], i) => this.addCartBand(parent, i, top, bottom));
        this.sill = makeNode('SceneSill', parent, full);
        addSprite(this.sill, CART);
        this.sill.active = false;
        this.ropeLeft = makeNode('SceneRopeLeft', parent, resolveRect(L.ropeLeft, m));
        addSprite(this.ropeLeft, 'stage-stall/scene_rope');
        this.traffic = new StageTraffic(parent, m);
        this.queueLayer = makeNode('SceneQueue', parent, full);
        this.ropeLayer = makeNode('SceneRopes', parent, full);
        this.front = makeNode('SceneFront', parent, full);
        this.layRopes();
    }

    // The queue's rope for the stage showing; none where lorries load.
    private layRopes(): void {
        for (const n of [...this.ropeLayer.children]) n.destroy();
        for (const r of queueRopes(this.stage)) {
            addSprite(makeNode('SceneRope', this.ropeLayer, resolveRect({ ...r, anchor: 'bottom' }, this.m)), 'stage-stall/scene_rope');
        }
    }

    // Shows the equipment and staff the player owns; new ones pop in when
    // `animate` is set.
    sync(s: GameState, animate: boolean): void {
        this.showTool(sceneTool(s, this.stage), animate);
        const owned = new Set(sceneProps(s, SCENE_LAYOUT.staff).map(p => p.id));
        for (const [id, { node, prop }] of this.props) {
            const show = owned.has(id);
            if (show === node.active) continue;
            node.active = show;
            if (!show) continue;
            if (animate) {
                node.setScale(0.2, 0.2, 1);
                tween(node).to(0.25, { scale: new Vec3(1.1, 1.1, 1) }).to(0.1, { scale: ONE }).start();
            }
            this.work(node, prop);
        }
    }

    // A newer machine replaces the one on show, popping in.
    private showTool(tool: ToolId | null, animate: boolean): void {
        if (tool === this.toolShown) return;
        this.toolShown = tool;
        const look = tool ? SCENE_TOOLS[tool] : undefined;
        this.tool.active = !!look;
        if (!look) {
            this.placeStaff();
            return;
        }
        placeNode(this.tool, resolveRect(look.rect, this.m));
        resizeSprite(this.tool, look.rect.w, look.rect.h);
        this.runTool();
        // Beside a conveyor oven the master packs: other frames, another place.
        this.placeStaff();
        Tween.stopAllByTarget(this.tool);
        this.tool.setScale(ONE);
        if (!animate) return;
        this.tool.setScale(0.2, 0.2, 1);
        tween(this.tool).to(0.25, { scale: new Vec3(1.1, 1.1, 1) }).to(0.1, { scale: ONE }).start();
    }

    // The machine on show runs: its frames loop, faster in a rush.
    private runTool(): void {
        const look = this.toolShown ? SCENE_TOOLS[this.toolShown] : undefined;
        if (!look) return;
        const sprite = this.tool.getComponentInChildren(Sprite)!;
        const img = sprite.node;
        img.setScale((look.mirror ? -1 : 1) / TEXTURE_SCALE, 1 / TEXTURE_SCALE, 1);
        let i = 0;
        setSprite(sprite, look.frames[0]);
        Tween.stopAllByTarget(img);
        tween(img).delay(TOOL_FRAME_SEC * this.workPace()).call(() => {
            i = (i + 1) % look.frames.length;
            setSprite(sprite, look.frames[i]);
        }).union().repeatForever().start();
    }

    // Seconds per work frame are multiplied by this.
    private workPace(): number {
        return this.rush ? QUEUE.rushWork : 1;
    }

    // Switches between the stall and the later buildings (config/scene
    // STAGES); the stage's sprites must already be loaded.
    setStage(stage: SceneStage, s: GameState): void {
        // A new crowd for a stage with its own customers: the old one goes
        // and the queue fills again from the right.
        if (this.customers(stage) !== this.customers(this.stage) || !!stage.trucks !== !!this.stage.trucks || stage.groundY !== this.stage.groundY || stage.customerScale !== this.stage.customerScale || stage.queueX !== this.stage.queueX) {
            for (const n of [...this.queueLayer.children, ...this.back.children, ...this.front.children]) {
                for (const t of [n, ...n.children, n.getComponent(UIOpacity)]) if (t) Tween.stopAllByTarget(t);
                n.destroy();
            }
            this.queue = [];
        }
        this.stage = stage;
        this.traffic.setStage(stage);
        // The rope stands with the queue: on the stage's own forecourt line,
        // and not at all where lorries load.
        this.layRopes();
        this.showTool(sceneTool(s, stage), false);
        for (const n of this.cart) n.active = stage.cart;
        this.ropeLeft.active = stage.cart;
        const w = stage.window;
        this.staffLayer.active = stage.cart || w !== null;
        this.placeStaff();
        this.sill.active = w !== null;
        if (w) {
            placeNode(this.sill, resolveRect(w.sillRect, this.m));
            resizeSprite(this.sill, w.sillRect.w, w.sillRect.h);
            const sprite = this.sill.getComponentInChildren(Sprite)!;
            if (w.sill) setSprite(sprite, stageSprite(stage, w.sill));
            else if (w.sillFrom) {
                // The background's own sill, over the staff's lower halves.
                sprite.type = Sprite.Type.SIMPLE;
                sprite.spriteFrame = cropFrame(stageSprite(stage, stage.background), w.sillFrom, BACKGROUND.w);
            }
        }
    }

    // Whether the one in the middle packs baked pizzas here rather than
    // doing their usual work: in the shop, beside a conveyor oven.
    private packs(p: SceneProp): boolean {
        return !!p.packing && !!this.stage.window && !!this.toolShown && !!SCENE_TOOLS[this.toolShown]?.packing;
    }

    // Stands the staff where the stage has them and starts their work.
    private placeStaff(): void {
        const w = this.stage.window;
        SCENE_LAYOUT.staff.forEach((p, i) => {
            const n = this.props.get(p.id)!.node;
            const r = this.packs(p) ? p.packing!.window : this.stage.cart || !w ? p.rect : w.staff[i];
            placeNode(n, resolveRect(r, this.m));
            resizeSprite(n, r.w, r.h);
            if (n.active) this.work(n, p);
        });
    }

    update(dt: number, s: GameState, now: number, cps: number): void {
        const busy = sceneBusy(s, now);
        if (busy !== this.rush) {
            // A rush starts or ends: staff and machines change pace.
            this.rush = busy;
            this.runTool();
            for (const { node, prop } of this.props.values()) if (node.active) this.work(node, prop);
        }
        this.traffic.update(dt, busy, cps);
        // Lorries load here; nobody queues.
        if (this.stage.trucks) return;
        this.joinTimer -= dt;
        if (this.queue.length < queueTarget(this.stage, cps, busy) && this.joinTimer <= 0) {
            this.join();
            this.joinTimer = busy ? QUEUE.joinGapRush : QUEUE.joinGapSec;
        }
        this.serveTimer -= dt;
        if (this.serveTimer <= 0 && this.queue[0]?.arrived) {
            this.serve();
            this.serveTimer = serveInterval(this.stage, cps, busy);
        }
        if (!busy) return;
        // In a rush those waiting cannot stand still.
        this.hopTimer -= dt;
        if (this.hopTimer > 0) return;
        this.hopTimer = QUEUE.rushHopSec;
        const waiting = this.queue.filter(c => c.arrived);
        if (waiting.length) this.hop(waiting[Math.floor(Math.random() * waiting.length)]);
    }

    private hop(c: Customer): void {
        Tween.stopAllByTarget(c.img);
        c.img.setPosition(c.rest);
        const up = new Vec3(c.rest.x, c.rest.y + QUEUE.hopHeight, 0);
        tween(c.img).to(QUEUE.hopSec, { position: up }, { easing: 'quadOut' }).to(QUEUE.hopSec, { position: c.rest.clone() }, { easing: 'quadIn' }).start();
    }

    private addProp(layer: Node, p: SceneProp): void {
        const n = makeNode(p.id, layer, resolveRect(p.rect, this.m));
        const img = addSprite(n, p.sprites[0]).node;
        if (p.mirror) img.setScale(-img.scale.x, img.scale.y, 1);
        n.active = false;
        this.props.set(p.id, { node: n, prop: p });
    }

    // Texture rows top..bottom of the cart, drawn over the staff.
    private addCartBand(parent: Node, i: number, top: number, bottom: number): void {
        const c = SCENE_LAYOUT.stallCart;
        const k = c.h / SCENE_LAYOUT.cartTextureH;
        const rect: LayoutRect = { ...c, y: c.y + top * k, h: (bottom - top) * k };
        const s = addSprite(makeNode(`StallCartFront${i}`, parent, resolveRect(rect, this.m)), CART);
        s.spriteFrame = bandFrame(CART, top, bottom);
        this.cart.push(s.node.parent!);
    }

    // Staff loop their work frames, without the highest one where its top
    // (the dough in the air) would be covered, and without the hand-over
    // frames, which show when a customer is there to take the box. Packing
    // has its own frames.
    private work(n: Node, p: SceneProp): void {
        const sprite = n.getComponentInChildren(Sprite)!;
        const top = this.m.visibleHeight / 2 - n.position.y - n.getComponent(UITransform)!.height / 2;
        const hidden = p.peak !== undefined && top + (p.headroom ?? 0) / 2 < this.clipTop;
        const packs = this.packs(p);
        const frames = packs ? p.packing!.sprites : p.sprites.filter((_, i) => i !== p.hand && i !== p.after && !(hidden && i === p.peak));
        const sec = packs ? p.packing!.frameSec : p.frameSec ?? QUEUE.staffFrameSec;
        let i = 0;
        setSprite(sprite, frames[0]);
        Tween.stopAllByTarget(n);
        tween(n).delay(sec * this.workPace()).call(() => {
            i = (i + 1) % frames.length;
            setSprite(sprite, frames[i]);
        }).union().repeatForever().start();
    }

    private join(): void {
        const L = SCENE_LAYOUT;
        const kinds = this.customers(this.stage);
        const kind = kinds[this.kindIndex++ % kinds.length];
        const node = makeNode('Customer', this.queueLayer, { x: 0, y: 0, w: kind.w, h: kind.h });
        const sprite = addSprite(node, kind.stand);
        const c: Customer = { node, img: sprite.node, rest: new Vec3(), sprite, kind, arrived: false, at: L.enter, face: 1 };
        this.place(c, { x: L.enter.x, y: this.ground() }, this.people());
        this.queue.push(c);
        this.walkToSlot(c, this.queue.length - 1);
    }

    private serve(): void {
        const c = this.queue.shift()!;
        c.arrived = false;
        const door = this.stage.door;
        if (door) this.throughDoor(c, door);
        else this.walk(c, { x: pickupX(this.stage), y: this.ground() }, this.people(), () => this.handOver(c, () => this.exit(c)));
        this.queue.forEach((q, i) => this.walkToSlot(q, i));
    }

    // At the pick-up point: the one who hands boxes over holds one out, it
    // crosses to the customer, and the staff go back to work. With nobody
    // there the customer waits a moment and takes one.
    private handOver(c: Customer, done: () => void): void {
        const hand = Array.from(this.props.values()).find(x => x.prop.hand !== undefined && x.node.active && this.staffLayer.active);
        if (!hand) {
            tween(c.node).delay(QUEUE.paySec).call(() => {
                this.giveBox(c);
                done();
            }).start();
            return;
        }
        const { node, prop } = hand;
        Tween.stopAllByTarget(node);
        node.setScale(ONE);
        setSprite(node.getComponentInChildren(Sprite)!, prop.sprites[prop.hand!]);
        // From the staff's outstretched hands to the customer's.
        const t = node.getComponent(UITransform)!;
        const at = prop.handAt ?? { x: 0.5, y: 0.5 };
        const from = new Vec3(node.position.x + t.width * (at.x - 0.5), node.position.y - t.height * (at.y - 0.5), 0);
        const box = makeNode('Box', this.front, { x: 0, y: 0, w: TAKEAWAY.w, h: TAKEAWAY.h });
        addSprite(box, TAKEAWAY.sprite);
        box.setPosition(from);
        tween(box).to(QUEUE.handSec, { position: this.hands(c) }, { easing: 'quadOut' }).call(() => {
            box.destroy();
            if (!c.node.isValid) return;
            this.giveBox(c);
            done();
            if (!node.isValid || !node.active) return;
            // Empty hands for a moment, then the next box.
            if (prop.after === undefined) {
                this.work(node, prop);
                return;
            }
            setSprite(node.getComponentInChildren(Sprite)!, prop.sprites[prop.after]);
            tween(node).delay(QUEUE.afterSec * this.workPace()).call(() => this.work(node, prop)).start();
        }).start();
    }

    // Where the customer's hands are, in layer coordinates.
    private hands(c: Customer): Vec3 {
        const k = c.node.scale.y;
        return new Vec3(c.node.position.x - c.face * c.kind.w * TAKEAWAY.holdX * k, c.node.position.y + c.kind.h * (TAKEAWAY.holdY - 0.5) * k, 0);
    }

    // The customer now carries a box, in front of them whichever way they
    // face. That is a sale: coins hop up over their head.
    private giveBox(c: Customer): void {
        if (c.node.getChildByName('Box')) return;
        // From the box up past their face: on a 16:9 phone the entry bar is
        // just above the heads.
        popCoins(this.front, this.hands(c), this.rush ? SALE.coinsRush : SALE.coins, 0.5 + 0.5 * Math.abs(c.node.scale.y));
        const box = new Node('Box');
        c.node.addChild(box);
        box.addComponent(UITransform).setContentSize(TAKEAWAY.w, TAKEAWAY.h);
        box.setPosition(-c.kind.w * TAKEAWAY.holdX, c.kind.h * (TAKEAWAY.holdY - 0.5), 0);
        addSprite(box, TAKEAWAY.sprite);
    }

    // A real door (config STAGES door): the customer walks in, growing small
    // and fading inside the doorway, and comes out again with a box.
    private throughDoor(c: Customer, door: { x: number; y: number; scale: number }): void {
        const fade = c.node.getComponent(UIOpacity) ?? c.node.addComponent(UIOpacity);
        // Behind those still queueing.
        c.node.setSiblingIndex(0);
        const sec = this.walk(c, door, door.scale, () => {
            tween(c.node).delay(QUEUE.insideSec).call(() => {
                this.giveBox(c);
                tween(fade).to(0.25, { opacity: 255 }).start();
                this.exit(c);
            }).start();
        });
        tween(fade).delay(sec * 0.6).to(sec * 0.4, { opacity: 0 }).start();
    }

    // Turns round and walks back out to the right, to beyond the screen's
    // edge: behind the queue along the shop fronts, or (QUEUE.exitBehind
    // off) on the lane outside the rope.
    private exit(c: Customer): void {
        const at = c.node.position.clone();
        const behind = QUEUE.exitBehind;
        c.node.parent = behind ? this.queueLayer : this.front;
        if (behind) c.node.setSiblingIndex(0);
        c.node.setPosition(at);
        c.face = -1;
        c.node.setScale(-Math.abs(c.node.scale.x), c.node.scale.y, 1);
        const k = this.people() * (behind ? QUEUE.exitBackScale : 1);
        const lane = this.ground() + (behind ? -QUEUE.exitLaneBack : QUEUE.exitLane) * this.people();
        this.walk(c, { x: c.at.x + QUEUE.exitStep * this.people(), y: lane }, k, () => {
            this.walk(c, { x: QUEUE.exitX, y: lane }, k, () => c.node.destroy(), QUEUE.leaveSpeed);
        }, QUEUE.leaveSpeed);
    }

    // The line the stage's queue stands on.
    private ground(): number {
        return queuePlace(this.stage, 0).y;
    }

    // How big people are drawn at this stage.
    private people(): number {
        return this.stage.customerScale ?? 1;
    }

    private customers(stage: SceneStage): readonly CustomerKind[] {
        return stage.customers ?? SCENE_LAYOUT.customers;
    }

    private walkToSlot(c: Customer, i: number): void {
        c.arrived = false;
        this.walk(c, queuePlace(this.stage, i), this.people(), () => (c.arrived = true));
    }

    // Shows one of the customer's frames. Walking frames can be larger than
    // the stand frame: they keep the feet where they are and the body on the
    // same centre line.
    private setFrame(c: Customer, path: string, walking: boolean): void {
        const k = c.kind;
        const w = walking ? k.stepW : k.w;
        const h = walking ? k.stepH : k.h;
        c.img.getComponent(UITransform)!.setContentSize(w * TEXTURE_SCALE, h * TEXTURE_SCALE);
        c.rest.set(0, (h - k.h) / 2, 0);
        setSprite(c.sprite, path);
    }

    // Walks to `to`, playing the walk frames; returns the walk's duration in
    // seconds. A drawn cycle plays as it is; two frames get a little bob and
    // lean so they read as a gait rather than a hop.
    private walk(c: Customer, to: Point, scale: number, done: () => void, speed = QUEUE.walkSpeed): number {
        const target = this.position(c, to, scale);
        c.at = to;
        const from = c.node.position;
        // Smaller people cover less ground; in a rush everyone hurries.
        const pace = (QUEUE.walkFloor + (1 - QUEUE.walkFloor) * this.people()) * (this.rush ? QUEUE.rushWalk : 1);
        const sec = Math.max(0.1, Vec3.distance(from, target) / (speed * pace));
        const k = c.kind;
        Tween.stopAllByTarget(c.node);
        Tween.stopAllByTarget(c.img);
        c.img.angle = 0;
        if (k.cycle) {
            let i = 0;
            const next = () => {
                this.setFrame(c, k.steps[i % k.steps.length], true);
                c.img.setPosition(c.rest);
                i++;
            };
            next();
            tween(c.img).delay(QUEUE.cycleFrameSec).call(next).union().repeatForever().start();
        } else {
            const smooth = { easing: 'sineInOut' as const };
            this.setFrame(c, k.steps[0], true);
            c.img.setPosition(c.rest);
            const up = new Vec3(c.rest.x, c.rest.y + QUEUE.stepHeight, 0);
            tween(c.img)
                .call(() => setSprite(c.sprite, k.steps[0])).to(QUEUE.stepSec, { position: up, angle: QUEUE.swayDeg }, smooth)
                .call(() => setSprite(c.sprite, k.steps[1] ?? k.stand)).to(QUEUE.stepSec, { position: c.rest.clone(), angle: -QUEUE.swayDeg }, smooth)
                .union().repeatForever().start();
        }
        tween(c.node).to(sec, { position: target, scale: new Vec3(scale * c.face, scale, 1) }).call(() => {
            Tween.stopAllByTarget(c.img);
            c.img.angle = 0;
            this.setFrame(c, k.stand, false);
            c.img.setPosition(c.rest);
            done();
        }).start();
        return sec;
    }

    private place(c: Customer, p: Point, scale: number): void {
        c.node.setPosition(this.position(c, p, scale));
        c.node.setScale(scale * c.face, scale, 1);
        c.at = p;
    }

    // Node position (centre) for a customer whose feet stand at `p`.
    private position(c: Customer, p: Point, scale: number): Vec3 {
        const feet = resolveRect({ x: p.x, y: p.y, w: 0, h: 0, anchor: 'bottom' }, this.m);
        const centreY = feet.y + (SCENE_LAYOUT.feetMargin - c.kind.h / 2) * scale;
        return new Vec3(feet.x - 360, this.m.visibleHeight / 2 - centreY, 0);
    }
}
