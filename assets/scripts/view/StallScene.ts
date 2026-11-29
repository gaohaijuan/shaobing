import { Node, Sprite, Tween, tween, UIOpacity, UITransform, Vec3 } from 'cc';
import { TEXTURE_SCALE } from '../config/slices';
import { ItemId } from '../config/items';
import { ToolId } from '../config/items';
import { CustomerKind, QUEUE, SCENE_LAYOUT, SCENE_TOOLS, SceneProp, SceneStage, STAGES, TOOL_FRAME_SEC } from '../config/scene';
import { LayoutRect } from '../config/mainLayout';
import { resolveRect, ScreenMetrics } from '../core/layout';
import { queueTarget, sceneBusy, sceneProps, sceneTool, serveInterval, stageSprite } from '../core/scene';
import { GameState } from '../core/state';
import { StageTraffic } from './StageTraffic';
import { addSprite, bandFrame, makeNode, ONE, placeNode, resizeSprite, setSprite } from './ui';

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
}

const CART = 'stage-stall/stall_cart';

// The street scene (config/scene, approved S3): stall in the middle,
// equipment on the left, staff at the counter, and a queue on the right
// behind the rope that grows with production. Customers walk in, pay at the
// counter and walk off behind the stall, without end.
export class StallScene {
    // Layers, back to front: leaving customers, the stall, equipment, staff,
    // the stall's awning and counter (or the shop counter) again, the queue,
    // the ropes.
    private readonly back: Node;
    private readonly queueLayer: Node;
    // The cart and the bands of it drawn over the staff.
    private readonly cart: Node[] = [];
    // The rope in front of the equipment, at the stall only.
    private readonly ropeLeft: Node;
    private readonly rope: Node;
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
    private kindIndex = 0;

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
        this.rope = makeNode('SceneRope', parent, resolveRect(L.rope, m));
        addSprite(this.rope, 'stage-stall/scene_rope');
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
            if (prop.sprites.length > 1) this.work(node, prop);
        }
    }

    // A newer machine replaces the one on show, popping in.
    private showTool(tool: ToolId | null, animate: boolean): void {
        if (tool === this.toolShown) return;
        this.toolShown = tool;
        const look = tool ? SCENE_TOOLS[tool] : undefined;
        this.tool.active = !!look;
        if (!look) return;
        placeNode(this.tool, resolveRect(look.rect, this.m));
        resizeSprite(this.tool, look.rect.w, look.rect.h);
        // It runs: its frames loop.
        const sprite = this.tool.getComponentInChildren(Sprite)!;
        const img = sprite.node;
        let i = 0;
        setSprite(sprite, look.frames[0]);
        Tween.stopAllByTarget(img);
        tween(img).delay(TOOL_FRAME_SEC).call(() => {
            i = (i + 1) % look.frames.length;
            setSprite(sprite, look.frames[i]);
        }).union().repeatForever().start();
        Tween.stopAllByTarget(this.tool);
        this.tool.setScale(ONE);
        if (!animate) return;
        this.tool.setScale(0.2, 0.2, 1);
        tween(this.tool).to(0.25, { scale: new Vec3(1.1, 1.1, 1) }).to(0.1, { scale: ONE }).start();
    }

    // Switches between the stall and the later buildings (config/scene
    // STAGES); the stage's sprites must already be loaded.
    setStage(stage: SceneStage, s: GameState): void {
        // A new crowd for a stage with its own customers: the old one goes
        // and the queue fills again from the right.
        if (this.customers(stage) !== this.customers(this.stage) || !!stage.trucks !== !!this.stage.trucks || stage.groundY !== this.stage.groundY || stage.customerScale !== this.stage.customerScale) {
            for (const n of [...this.queueLayer.children, ...this.back.children]) {
                for (const t of [n, ...n.children, n.getComponent(UIOpacity)]) if (t) Tween.stopAllByTarget(t);
                n.destroy();
            }
            this.queue = [];
        }
        this.stage = stage;
        this.traffic.setStage(stage);
        // The rope stands with the queue: on the stage's own forecourt line,
        // and not at all where lorries load.
        this.rope.active = !stage.trucks;
        const rope = resolveRect(SCENE_LAYOUT.rope, this.m);
        const k = this.people();
        placeNode(this.rope, { x: rope.x, y: rope.y + rope.h + this.groundShift() - rope.h * k, w: rope.w * k, h: rope.h * k });
        resizeSprite(this.rope, rope.w * k, rope.h * k);
        this.showTool(sceneTool(s, stage), false);
        for (const n of this.cart) n.active = stage.cart;
        this.ropeLeft.active = stage.cart;
        const w = stage.window;
        this.staffLayer.active = stage.cart || w !== null;
        SCENE_LAYOUT.staff.forEach((p, i) => {
            const n = this.props.get(p.id)!.node;
            const r = stage.cart || !w ? p.rect : w.staff[i];
            placeNode(n, resolveRect(r, this.m));
            resizeSprite(n, r.w, r.h);
            // Moved: which frames show may change with it.
            if (n.active && p.sprites.length > 1) this.work(n, p);
        });
        this.sill.active = w !== null;
        if (w) {
            placeNode(this.sill, resolveRect(w.sillRect, this.m));
            resizeSprite(this.sill, w.sillRect.w, w.sillRect.h);
            setSprite(this.sill.getComponentInChildren(Sprite)!, stageSprite(stage, w.sill));
        }
    }

    update(dt: number, s: GameState, now: number, cps: number): void {
        const busy = sceneBusy(s, now);
        this.traffic.update(dt, busy);
        // Lorries load here; nobody queues.
        if (this.stage.trucks) return;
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
        addSprite(n, p.sprites[0]);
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
    // (the dough in the air) would be covered.
    private work(n: Node, p: SceneProp): void {
        const sprite = n.getComponentInChildren(Sprite)!;
        const top = this.m.visibleHeight / 2 - n.position.y - n.getComponent(UITransform)!.height / 2;
        const hidden = p.peak !== undefined && top + (p.headroom ?? 0) / 2 < this.clipTop;
        const frames = hidden ? p.sprites.filter((_, i) => i !== p.peak) : p.sprites;
        let i = 0;
        setSprite(sprite, frames[0]);
        Tween.stopAllByTarget(n);
        tween(n).delay(p.frameSec ?? QUEUE.staffFrameSec).call(() => {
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
        const c: Customer = { node, img: sprite.node, rest: new Vec3(), sprite, kind, arrived: false };
        this.place(c, this.onGround(L.enter), this.people());
        this.queue.push(c);
        this.walkToSlot(c, this.queue.length - 1);
    }

    private serve(): void {
        const c = this.queue.shift()!;
        c.arrived = false;
        this.walk(c, this.inQueue(SCENE_LAYOUT.counter), this.people(), () => {
            tween(c.node).delay(QUEUE.paySec).call(() => this.leave(c)).start();
        });
        this.queue.forEach((q, i) => this.walkToSlot(q, i));
    }

    // Steps back behind the stall and walks off to the left, or into the
    // building's door, fading out.
    private leave(c: Customer): void {
        const [behind, away] = SCENE_LAYOUT.leave;
        const at = c.node.position.clone();
        c.node.parent = this.back;
        c.node.setPosition(at);
        const fadeOut = (to: { x: number; y: number; scale: number }) => {
            const fade = c.node.addComponent(UIOpacity);
            const sec = this.walk(c, to, to.scale, () => c.node.destroy());
            tween(fade).delay(sec * 0.6).to(sec * 0.4, { opacity: 0 }).start();
        };
        const door = this.stage.door;
        if (door) fadeOut(door);
        else this.walk(c, this.onGround(behind), behind.scale, () => fadeOut({ ...away, ...this.onGround(away) }));
    }

    // How far the stage's forecourt line is from the street's (design px).
    private groundShift(): number {
        return this.stage.groundY === undefined ? 0 : this.stage.groundY - SCENE_LAYOUT.queue[0].y;
    }

    // A street point moved onto the stage's forecourt line.
    private onGround(p: Point): Point {
        return { x: p.x, y: p.y + this.groundShift() };
    }

    // How big people are drawn at this stage.
    private people(): number {
        return this.stage.customerScale ?? 1;
    }

    // A place in the queue: on the forecourt line, closed up toward the
    // rope's left end where people are drawn smaller.
    private inQueue(p: Point): Point {
        const left = SCENE_LAYOUT.rope.x;
        return { x: left + (p.x - left) * this.people(), y: p.y + this.groundShift() };
    }

    private customers(stage: SceneStage): readonly CustomerKind[] {
        return stage.customers ?? SCENE_LAYOUT.customers;
    }

    private walkToSlot(c: Customer, i: number): void {
        c.arrived = false;
        this.walk(c, this.inQueue(SCENE_LAYOUT.queue[i]), this.people(), () => (c.arrived = true));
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
    private walk(c: Customer, to: Point, scale: number, done: () => void): number {
        const target = this.position(c, to, scale);
        const from = c.node.position;
        const sec = Math.max(0.1, Vec3.distance(from, target) / QUEUE.walkSpeed);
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
        tween(c.node).to(sec, { position: target, scale: new Vec3(scale, scale, 1) }).call(() => {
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
        c.node.setScale(scale, scale, 1);
    }

    // Node position (centre) for a customer whose feet stand at `p`.
    private position(c: Customer, p: Point, scale: number): Vec3 {
        const feet = resolveRect({ x: p.x, y: p.y, w: 0, h: 0, anchor: 'bottom' }, this.m);
        const centreY = feet.y + (SCENE_LAYOUT.feetMargin - c.kind.h / 2) * scale;
        return new Vec3(feet.x - 360, this.m.visibleHeight / 2 - centreY, 0);
    }
}
