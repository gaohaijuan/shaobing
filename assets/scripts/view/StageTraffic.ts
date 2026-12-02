import { Node, Sprite, Tween, tween, UIOpacity, Vec3 } from 'cc';
import { SALE, SceneStage, TRAFFIC, TruckBay, VehicleDef, VEHICLES } from '../config/scene';
import { resolveRect, ScreenMetrics } from '../core/layout';
import { truckLoadSec, trucksWanted } from '../core/scene';
import { popCoins } from './saleCoin';
import { addSprite, makeNode, placeNode, resizeSprite, setSprite } from './ui';

// A vehicle on the forecourt: the node moves, the wheels turn with it.
interface Vehicle {
    node: Node;
    body: Node;
    wheels: Node[];
    def: VehicleDef;
    cargo: Sprite | null;
    // Hidden until the vehicle reaches the door (VehicleDef.load).
    load: Node | null;
}

interface Truck {
    v: Vehicle;
    // Standing in its place, ready to load or move up.
    arrived: boolean;
    // Seconds of loading done; -1 while not at the door.
    loaded: number;
    crates: number;
}

// What drives and flies in front of the later stages (approved V1B, V2, V3,
// M1): lorries loading at the factory and the solar bakery in place of a
// queue, a delivery scooter or a moon rover setting off now and then, an
// airship drifting past. Sprites must be loaded before setStage.
export class StageTraffic {
    private readonly layer: Node;
    private readonly chute: Node;
    private stage: SceneStage | null = null;
    private trucks: Truck[] = [];
    private joinTimer = 0;
    private courierTimer = 0;
    private flyerTimer = 0;
    private rush = false;

    constructor(parent: Node, private readonly m: ScreenMetrics) {
        const full = { x: 0, y: 0, w: 720, h: m.visibleHeight };
        // Its sprite arrives with the stage's subpackage.
        this.chute = makeNode('TrafficChute', parent, { x: 0, y: 0, w: 10, h: 10 });
        addSprite(this.chute, TRAFFIC.chuteSprite);
        this.chute.active = false;
        this.layer = makeNode('Traffic', parent, full);
    }

    setStage(stage: SceneStage): void {
        if (stage === this.stage) return;
        this.stage = stage;
        for (const n of [...this.layer.children]) {
            for (const t of [n, ...n.children, n.getComponent(UIOpacity)]) if (t) Tween.stopAllByTarget(t);
            n.destroy();
        }
        this.trucks = [];
        this.joinTimer = 0;
        this.courierTimer = TRAFFIC.courierSecBusy;
        this.flyerTimer = 2;
        const bay = stage.trucks;
        this.chute.active = !!bay;
        if (bay) {
            const r = resolveRect(bay.chute, this.m);
            placeNode(this.chute, r);
            resizeSprite(this.chute, r.w, r.h);
            setSprite(this.chute.getComponentInChildren(Sprite)!, TRAFFIC.chuteSprite);
        }
    }

    update(dt: number, busy: boolean, cps: number): void {
        const stage = this.stage;
        if (!stage) return;
        this.rush = busy;
        if (stage.trucks) this.runTrucks(dt, busy, cps, stage, stage.trucks, stage.groundY!);
        if (stage.courier) {
            this.courierTimer -= dt;
            if (this.courierTimer <= 0) {
                this.courierTimer = busy ? TRAFFIC.courierSecBusy : TRAFFIC.courierSec;
                const def = VEHICLES[stage.courier.vehicle];
                this.sendCourier(stage.courier.scale ? { ...def, scale: stage.courier.scale } : def, stage.courier.startX, stage.groundY!);
            }
        }
        if (stage.flyer) {
            this.flyerTimer -= dt;
            if (this.flyerTimer <= 0) {
                this.flyerTimer = TRAFFIC.flyerEverySec;
                this.sendFlyer(stage.flyer);
            }
        }
    }

    // ---- Vehicles ----

    // Screen position (node centre) of a vehicle whose body's left edge is at
    // `x` and whose wheels stand on `groundY`, at the size it is drawn.
    private at(def: VehicleDef, x: number, groundY: number): Vec3 {
        const k = def.scale ?? 1;
        const reach = Math.max(def.h, ...def.wheels.map(w => w.y + def.wheelSize / 2));
        const r = resolveRect({ x, y: groundY - reach * k, w: def.w * k, h: def.h * k, anchor: 'bottom' }, this.m);
        return new Vec3(r.x + r.w / 2 - 360, this.m.visibleHeight / 2 - (r.y + r.h / 2), 0);
    }

    // A sale leaves: coins hop up over the vehicle's cab.
    private paid(v: Vehicle, count: number): void {
        const k = v.def.scale ?? 1;
        popCoins(this.layer, new Vec3(v.node.position.x - v.def.w * 0.25 * k, v.node.position.y + v.def.h * 0.5 * k, 0), count, 1);
    }

    private build(def: VehicleDef, x: number, groundY: number): Vehicle {
        const node = makeNode('Vehicle', this.layer, { x: 0, y: 0, w: def.w, h: def.h });
        node.setScale(def.scale ?? 1, def.scale ?? 1, 1);
        node.setPosition(this.at(def, x, groundY));
        const wheels: Node[] = [];
        const addWheels = () => {
            for (const w of def.wheels) {
                const n = makeNode('Wheel', node, { x: w.x - def.wheelSize / 2, y: w.y - def.wheelSize / 2, w: def.wheelSize, h: def.wheelSize });
                addSprite(n, def.wheel);
                wheels.push(n);
            }
        };
        if (!def.wheelsInFront) addWheels();
        const body = makeNode('Body', node, { x: 0, y: 0, w: def.w, h: def.h });
        addSprite(body, def.body);
        let cargo: Sprite | null = null;
        if (def.cargo) {
            const c = makeNode('Cargo', body, def.cargo);
            cargo = addSprite(c, def.cargo.states[0]);
            c.active = false;
        }
        let load: Node | null = null;
        if (def.load) {
            load = makeNode('Load', body, def.load);
            addSprite(load, def.load.sprite);
            load.active = false;
        }
        if (def.wheelsInFront) addWheels();
        return { node, body, wheels, def, cargo, load };
    }

    // Drives to where the body's left edge is at `x`, the wheels turning;
    // returns the seconds it takes.
    private drive(v: Vehicle, x: number, groundY: number, speed: number, easing: 'quadOut' | 'quadIn' | 'quadInOut', done: () => void): number {
        const to = this.at(v.def, x, groundY);
        const from = v.node.position.clone();
        const sec = Math.max(0.15, Math.abs(to.x - from.x) / speed);
        const turn = 360 / (Math.PI * v.def.wheelSize * (v.def.scale ?? 1));
        Tween.stopAllByTarget(v.node);
        tween(v.node).to(sec, { position: to }, {
            easing,
            onUpdate: () => {
                if (!v.node.isValid) return;
                // Heading left, the wheels roll counter-clockwise.
                const angle = (from.x - v.node.position.x) * turn;
                for (const w of v.wheels) w.angle = angle;
            },
        }).call(done).start();
        return sec;
    }

    // The body dips on its wheels and comes back.
    private dip(v: Vehicle): void {
        Tween.stopAllByTarget(v.body);
        v.body.setPosition(0, 0);
        tween(v.body).to(TRAFFIC.dipSec, { position: new Vec3(0, -TRAFFIC.dip, 0) }, { easing: 'quadOut' }).to(TRAFFIC.dipSec * 1.6, { position: Vec3.ZERO.clone() }, { easing: 'quadInOut' }).start();
    }

    // ---- Lorries ----

    private runTrucks(dt: number, busy: boolean, cps: number, stage: SceneStage, bay: TruckBay, groundY: number): void {
        const T = TRAFFIC;
        const def = VEHICLES.truck;
        const places = [bay.loadX, ...bay.waitX];
        this.joinTimer -= dt;
        // A new lorry drives in once the others stand in their places, so it
        // never runs into one still moving up.
        const settled = this.trucks.every(t => t.arrived);
        if (settled && this.trucks.length < Math.min(places.length, trucksWanted(stage, cps, busy)) && this.joinTimer <= 0) {
            this.joinTimer = T.joinGapSec;
            const t: Truck = { v: this.build(def, T.enterX, groundY), arrived: false, loaded: -1, crates: 0 };
            this.trucks.push(t);
            this.moveUp(t, places[this.trucks.length - 1], groundY);
        }
        const front = this.trucks[0];
        if (!front || !front.arrived) return;
        const cargo = front.v.cargo!;
        if (front.loaded < 0) {
            // At the door: the side opens on an empty bay.
            front.loaded = 0;
            cargo.node.parent!.active = true;
            setSprite(cargo, def.cargo!.states[0]);
        }
        const loadSec = truckLoadSec(busy);
        front.loaded += dt;
        const share = Math.min(1, front.loaded / loadSec);
        // Stacks of boxes slide down the chute, evenly through the loading.
        if (front.crates < T.crates && share >= front.crates / T.crates) {
            front.crates++;
            this.slideCrate(bay, front);
        }
        if (share < 1) return;
        // Full: the side closes and it drives off; the others move up.
        cargo.node.parent!.active = false;
        this.trucks.shift();
        front.arrived = false;
        this.paid(front.v, SALE.vehicleCoins);
        this.drive(front.v, -def.w - T.leaveMargin, groundY, T.speed, 'quadIn', () => front.v.node.destroy());
        // The others follow once it has pulled away.
        this.trucks.forEach((t, i) => {
            t.arrived = false;
            Tween.stopAllByTarget(t.v.node);
            tween(t.v.node).delay(T.followGapSec).call(() => this.moveUp(t, places[i], groundY)).start();
        });
    }

    private moveUp(t: Truck, x: number, groundY: number): void {
        t.arrived = false;
        this.drive(t.v, x, groundY, TRAFFIC.speed, 'quadOut', () => {
            t.arrived = true;
            this.dip(t.v);
        });
    }

    private slideCrate(bay: TruckBay, truck: Truck): void {
        const T = TRAFFIC;
        const C = bay.crate;
        const from = resolveRect({ x: C.from.x, y: C.from.y, w: C.w, h: C.h, anchor: 'bottom' }, this.m);
        const to = resolveRect({ x: C.to.x, y: C.to.y, w: C.w, h: C.h, anchor: 'bottom' }, this.m);
        const crate = makeNode('Crate', this.layer, from);
        addSprite(crate, T.crateSprite);
        const op = crate.addComponent(UIOpacity);
        const end = new Vec3(to.x + to.w / 2 - 360, this.m.visibleHeight / 2 - (to.y + to.h / 2), 0);
        tween(crate).to(T.crateSec, { position: end }, { easing: 'quadIn' }).call(() => {
            crate.destroy();
            if (!truck.v.node.isValid || !truck.v.cargo) return;
            // It lands: the bay fills up and the lorry dips.
            const share = truck.crates / T.crates;
            const states = truck.v.def.cargo!.states;
            setSprite(truck.v.cargo, states[share >= T.fullFrom ? 2 : share >= T.halfFrom ? 1 : 0]);
            this.dip(truck.v);
        }).start();
        tween(op).delay(T.crateSec * 0.75).to(T.crateSec * 0.25, { opacity: 0 }).start();
    }

    // ---- Couriers and flyers ----

    // Drives in from the right, pulls up by the door for its load, drives
    // off left. It never appears out of thin air.
    private sendCourier(def: VehicleDef, startX: number, groundY: number): void {
        const T = TRAFFIC;
        const v = this.build(def, T.enterX, groundY);
        this.drive(v, startX, groundY, T.courierSpeed, 'quadOut', () => {
            this.dip(v);
            const loading = this.putLoad(v);
            tween(v.node).delay(loading + T.courierWaitSec).call(() => {
                this.paid(v, this.rush ? SALE.coinsRush : SALE.coins);
                this.drive(v, -def.w - T.leaveMargin, groundY, T.courierSpeed, 'quadIn', () => v.node.destroy());
            }).start();
        });
    }

    // The load drops onto the empty vehicle and the body dips as it lands;
    // returns the seconds it takes (0 for a vehicle that comes loaded).
    private putLoad(v: Vehicle): number {
        const load = v.load;
        if (!load) return 0;
        const T = TRAFFIC;
        const rest = load.position.clone();
        load.active = true;
        load.setPosition(rest.x, rest.y + T.loadDrop, 0);
        const op = load.getComponent(UIOpacity) ?? load.addComponent(UIOpacity);
        op.opacity = 0;
        tween(op).to(T.loadDropSec * 0.5, { opacity: 255 }).start();
        tween(load).to(T.loadDropSec, { position: rest }, { easing: 'quadIn' }).call(() => this.dip(v)).start();
        return T.loadDropSec;
    }

    private sendFlyer(f: NonNullable<SceneStage['flyer']>): void {
        const T = TRAFFIC;
        const r = resolveRect({ x: T.enterX, y: f.y, w: f.w, h: f.h, anchor: 'bottom' }, this.m);
        const node = makeNode('Flyer', this.layer, r);
        const img = makeNode('Img', node, { x: 0, y: 0, w: f.w, h: f.h });
        addSprite(img, f.sprite);
        // Behind the lorries.
        node.setSiblingIndex(0);
        const y = node.position.y;
        tween(node).to(T.flyerSec, { position: new Vec3(-360 - f.w, y, 0) }).call(() => node.destroy()).start();
        tween(img).by(T.flyerBobSec, { position: new Vec3(0, T.flyerBob, 0) }, { easing: 'sineInOut' }).by(T.flyerBobSec, { position: new Vec3(0, -T.flyerBob, 0) }, { easing: 'sineInOut' }).union().repeatForever().start();
    }
}
