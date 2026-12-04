// Street scene between the news bar and the big shaobing (producer feedback,
// 2026-11-20; approved art S3): the stall stands in the middle of the
// pavement, equipment on its left so the scene is never empty, the queue on
// its right behind the rope barrier, longer as the business grows. Customers
// buy and walk off behind the stall, staff work at the counter.
//
// Positions are M1 design pixels, anchored to the bottom like the rest of the
// scene (config/mainLayout). The stall is measured in
// docs/work-log/pizza-stall-slices/layout.json (approved W2); the later stages
// in docs/work-log/street-row-slices/layout.json.
import { ItemId, ToolId } from './items';
import { LayoutRect } from './mainLayout';

const B = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'bottom' });

export interface SceneProp {
    id: ItemId;
    // Frames played in turn; equipment has one.
    sprites: string[];
    rect: LayoutRect;
    // Seconds each frame shows (staff loops).
    frameSec?: number;
    // Room at the top of the frames for something thrown up (the dough): it
    // may pass behind the awning and the entry bar, the head may not.
    headroom?: number;
    // Drawn facing right (the art faces left): the flow of goods runs from
    // the machine on the left to the customer on the right
    // (docs/design/scene-animation.md).
    mirror?: boolean;
    // The frame that hands a box over. It is left out of the loop and shown
    // when a customer stands at the pick-up point; `after` (hands empty)
    // shows for a moment once the box is gone. `handAt`: where the box is
    // in the hand-over frame, as shares of the frame's width and height.
    hand?: number;
    after?: number;
    handAt?: { x: number; y: number };
    // What this one does instead where the machine brings the pizzas baked
    // (SCENE_TOOLS `packing`): frames, the place in the shop window and the
    // seconds per frame.
    packing?: { sprites: string[]; window: LayoutRect; frameSec: number };
    // The frame that uses that room (the dough at its highest). Where the
    // entry bar covers it, the loop leaves this frame out, so the dough is
    // never thrown out of sight.
    peak?: number;
}

export interface CustomerKind {
    stand: string;
    // Walking frames played in turn. A drawn cycle (four frames: left foot
    // down, passing, right foot down, passing) moves by itself; two frames
    // (a step and the stand) get a little bob and lean from the code.
    steps: readonly string[];
    cycle: boolean;
    // Full sprite size, transparent margin included.
    w: number;
    h: number;
    // The walking frames' size: wider for the stride, the same margin under
    // the feet, the body on the same centre line as the stand frame.
    stepW: number;
    stepH: number;
}

// Street customers (approved K1, docs/work-log/anim2-slices): stand frame and
// a four-frame walk cycle, sizes in design pixels (texture / 1.5).
const customer = (kind: string, w: number, h: number, stepW: number, stepH: number): CustomerKind => ({
    stand: `stage-stall/customer_${kind}_stand`,
    steps: [1, 2, 3, 4].map(i => `stage-stall/customer_${kind}_walk${i}`),
    cycle: true, w, h, stepW, stepH,
});

export const SCENE_LAYOUT = {
    // Centred (W2 has it 2.7 px left of centre; the staff move with it).
    // The cart texture keeps 30 transparent rows above and below.
    stallCart: B(238.6667, 390.1169, 242.6667, 228),
    // Rows of the cart texture (of its full height) drawn again in front of
    // the staff: the awning, and the counter that hides them below the chest.
    // Their hands work in front of the tray in between.
    cartFront: [[0, 103], [212, 342]],
    cartTextureH: 342,
    staff: [
        // The apprentice (docs/work-log/scene-flow-art) faces right: holds
        // a closed box taken from the left, brings it in front (these two
        // loop), holds it out to the customer, draws back empty hands. The
        // frame (176 x 203 texture pixels, re-cut in scene-flow-staff-hd) has
        // room on both sides for the reach; the eyes are where the old
        // frames had them.
        {
            id: 'apprentice', sprites: [1, 2, 3, 4].map(i => `stage-stall/staff_apprentice_r${i}`), rect: B(344.2, 444.9, 117, 135), frameSec: 0.5,
            // The top 21 of the frame are empty above the cap.
            headroom: 21, hand: 2, after: 3, handAt: { x: 0.748, y: 0.493 },
        },
        // The master tosses the dough (approved K2; the frames are 21.33
        // taller than the body for the dough in the air). Beside a conveyor
        // oven he packs instead: takes a pizza from the left, boxes it,
        // shuts the lid, pushes the box to the right (242 x 212 texture
        // pixels, the head as large as in the tossing frames). Only the
        // middle-tier shop (shop2) has conveyor ovens, so the packing spot
        // is its counter: 16.3 lower since its open kitchen (shop-depth
        // mid_a) has the counter top at y 721.3 instead of the old sill 705.
        {
            id: 'master', sprites: [1, 2, 3, 4].map(i => `stage-stall/staff_master_${i}`), rect: B(264.6816, 432.6922, 107.3333, 115.3333), frameSec: 0.2, headroom: 21.3333, peak: 2,
            packing: { sprites: [1, 2, 3, 4].map(i => `stage-stall/staff_master_pack${i}`), window: B(243, 438.4, 121, 106), frameSec: 0.3 },
        },
    ] as SceneProp[],
    // In front of the whole queue, and in front of the equipment at the stall.
    rope: B(459.8076, 540.6271, 247.9937, 60.3398),
    // Width of the rope's end post: two lengths end to end share one.
    ropePost: 14,
    ropeLeft: B(16.823, 545.2664, 239.5102, 59.4778),
    // Where a customer's feet are, front of the queue first: one file behind
    // the rope from the counter outwards, the last one at the rope's end
    // post. Everyone only ever steps towards the counter (producer feedback
    // 2026-11-23: a second row read as a second queue walking backwards).
    // Low enough that heads stay under the goal block on a 16:9 phone
    // (tools/test/scene).
    // The first place and the distance to the next (core/scene queuePlace);
    // how many there are is the stage's `crowd`.
    queue: { x: 494.67, y: 581.51, pitch: 41.2 },
    // Customers walk in from beyond the right edge.
    enter: { x: 759.79, y: 581.51 },
    // The pick-up point: beside the cart's (the shop window's) right end,
    // clear of the staff, where the front customer is handed a box.
    counter: { x: 490, y: 581.51 },
    customers: [
        customer('office', 64.6667, 97.3333, 78, 99.3333),
        customer('student', 56.6667, 93.3333, 64.6667, 94),
        customer('auntie', 60.6667, 108.6667, 72.6667, 108.6667),
        customer('rider', 68, 108.6667, 89.3333, 108.6667),
        customer('granny', 50.6667, 94.6667, 64, 94.6667),
        customer('kid', 41.3333, 74, 52, 74.6667),
    ],
    // Transparent margin under a customer's feet.
    feetMargin: 2.6667,
    // Tallest visible customer, for the layout check.
    personMaxH: 103.3333,
};

export const QUEUE = {
    // How long the queue is comes from the stage's `crowd` (core/scene
    // queueTarget). Seconds between two customers being served: slow when
    // the stage is new, fast once it is running at full stretch.
    // Producer 2026-11-30: customers came too often (was 4 and 1.4).
    serveSecMax: 7,
    serveSecMin: 2.5,
    // A rush (golden frenzy, livestream, 火力全开; core/scene sceneBusy)
    // fills every place to the screen's edge, serves this fast, and people
    // walk and work quicker by these factors.
    serveSecRush: 0.75,
    rushWalk: 1.35,
    rushWork: 0.6,
    // Someone waiting hops with impatience this often during a rush.
    rushHopSec: 0.32, hopHeight: 8, hopSec: 0.13,
    // Walking speed in design pixels per second at street size (smaller
    // people cover less ground: speed x (walkFloor + (1 - walkFloor) x
    // their scale)), leaving with the box a little brisker, and the pause
    // at the pick-up point when nobody is there to hand the box over.
    walkSpeed: 110,
    leaveSpeed: 150,
    walkFloor: 0.4,
    paySec: 0.5,
    // A box crosses from the staff's hands to the customer's in this long;
    // the empty hands show this long before the next box.
    handSec: 0.28,
    afterSec: 0.3,
    // Leaving (docs/design/scene-animation.md): the customer turns round and
    // walks back out to the right, to beyond the screen's edge: behind the
    // queue, along the shop fronts, on a lane `exitLaneBack` further from
    // the camera and drawn `exitBackScale` as large (producer trial
    // 2026-11-29: in front of the queue the leavers hid it). With
    // `exitBehind` off they walk outside the rope, `exitLane` nearer the camera.
    exitBehind: true, exitLaneBack: 16, exitBackScale: 0.94,
    exitLane: 22, exitStep: 26, exitX: 790,
    // At a stage with a real door the customer is inside this long.
    insideSec: 0.8,
    // A new customer joins at most this often (in a rush: this often).
    joinGapSec: 1.6,
    joinGapRush: 0.35,
    // Walking with two frames: each step bobs up stepHeight and leans
    // swayDeg (alternating sides) while the step / stand frames swap.
    stepSec: 0.16,
    stepHeight: 3,
    swayDeg: 3,
    // Walking with a drawn cycle: seconds per frame (four frames a stride).
    cycleFrameSec: 0.12,
    // Staff swap their work frames this often unless they say otherwise.
    staffFrameSec: 0.45,
};

// Equipment as drawn in the scene. One piece shows at a time: the best one
// owned among the stage's `tools`, so a new machine replaces the old one. At
// the stall it stands on the pavement; in the shop it stands inside, behind
// the counter (docs/work-log/v3c-slices/layout.json `shop`).
// `frames` loop while the machine runs (approved E1, docs/work-log/
// stage-motion-slices): fire flickering, the hook turning, the belt moving.
// The box a customer leaves with (docs/work-log/scene-flow-art, the white
// one with the green edge), held at the chest in front of them (share of the
// sprite's width and height).
export const TAKEAWAY = { sprite: 'stage-stall/takeaway_box', w: 30, h: 20, holdX: 0.26, holdY: 0.4 };

// Every sale shows (docs/design/scene-animation.md 3): a coin hops up from
// whoever just got their order - the customer, the lorry or courier driving
// off - and fades. In a rush several at once. Sizes at street scale.
export const SALE = { sprite: 'ui/icon_coin', size: 30, rise: 54, sec: 0.75, fadeFrom: 0.55, spread: 20, coins: 1, coinsRush: 3, gapSec: 0.07, vehicleCoins: 3 };

const run = (base: string): string[] => [1, 2, 3].map(i => `${base}_${i}`);
export const TOOL_FRAME_SEC = 0.25;
export const SCENE_TOOLS: Partial<Record<ToolId, { frames: string[]; rect: LayoutRect; mirror?: boolean; packing?: boolean }>> = {
    // At the stall the oven stands against the cart's left side, behind the
    // left rope (producer 2026-11-29: W2's spot, half a metre away in front
    // of the cafe next door, read as not ours).
    oven: { frames: run('stage-stall/oven_small'), rect: B(150, 503.76, 94, 95.3333) },
    doubleOven: { frames: run('stage-stall/tool_double_oven'), rect: B(144.6, 489.2221, 99.3333, 108) },
    // In the shop the machine stands at the left end of the window, clear
    // of the staff (the window holds machine | master | apprentice side by
    // side), its lower third behind the window sill like something standing
    // on the floor inside (producer 2026-11-29: at 85 wide and level with
    // their heads it overlapped the master and looked stuck on the glass).
    mixer: { frames: run('stage-shop/shop_mixer'), rect: B(248, 462, 70.6667, 56) },
    stoneOven: { frames: run('stage-shop/shop_stoneOven'), rect: B(248, 462, 70, 55.8) },
    // The conveyor ovens come with the second shop front (stage shop2): at
    // the left end of its long window, a little larger than the first
    // shop's machines, feet behind the sill. They are drawn with the way
    // out on the left; mirrored, the pizzas come out toward the staff,
    // baked: the one in the middle packs them rather than tossing dough.
    // 制作人 2026-11-30“流水线是悬空的”：后排的脚原来停在窗台上方十几像素，
    // 整台往下放到后脚落在窗台后面（像站在店里地上），和第一家店的机器一样。
    // 中档开放厨房（shop-depth mid_a）柜台面比旧窗台低 16.3，机器跟着整体下移
    // 同样的量：脚仍在柜台面下 13 左右，像站在柜台后面的厨房地上。
    tunnel: { frames: run('stage-shop/shop_tunnel'), rect: B(147, 458.78, 98, 78.12), mirror: true, packing: true },
    // The line's frames are taller (room for the arm), the machine itself
    // where the tunnel oven was; lowered 20 so its back feet sit behind the sill.
    line: { frames: run('stage-shop/shop_line'), rect: B(147, 448.405, 98, 96.495), mirror: true, packing: true },
};

// The business moves with its equipment (producer feedback 2026-11-22 and
// 2026-11-23; gameplay-v3 3): the stall, then a shop in the same row of
// shops with the machine inside; from the flagship on our building stands on
// its own with floor-to-ceiling glass (approved S1-S5), and customers walk in
// through its own front door: glass doors, the factory's visitor lobby, the
// moon base's airlock (approved S3G-S5G, docs/work-log/stage-gates). A restart resets the
// equipment, so the stall comes back.
export interface SceneStage {
    id: string;
    // Owning this tool moves the business here; null for the first stage.
    fromTool: ToolId | null;
    // Equipment shown at this stage, worst first.
    tools: ToolId[];
    // Subpackage holding the background, or null for the main package.
    bundle: string | null;
    background: string;
    // The stall cart and its staff are only on the street.
    cart: boolean;
    // A real door opening drawn on the background (registered in the
    // stage's layout.json): the front customer walks in, shrinking to
    // `scale`, and comes out with a box. null: served at the pick-up point.
    // Nobody ever walks into a wall.
    door: { x: number; y: number; scale: number } | null;
    // Staff behind a counter drawn in front of them, or not shown. The
    // sill is a sprite of its own, or (`sill` null) the piece `sillFrom` of
    // the stage's background drawn again over them, in the background's
    // design pixels (720 wide, from its top-left corner).
    window: { staff: LayoutRect[]; sill: string | null; sillRect: LayoutRect; sillFrom?: { x: number; y: number; w: number; h: number } } | null;
    // Who queues here, from the stage's subpackage; the street's customers
    // when left out.
    customers?: readonly CustomerKind[];
    // The line the feet and wheels stand on in front of the building, where
    // the stage's background has its own (the street's when left out).
    groundY?: number;
    // People are drawn this much smaller there (the redrawn buildings stand
    // further back: someone in the queue is about as tall as the door, as
    // in the approved mock-ups), the queue and its rope closing up to match.
    customerScale?: number;
    // The queue's first place, where it is not the street's (right of the
    // stage's door).
    queueX?: number;
    // Who waits here, where customers come at all.
    crowd?: Crowd;
    // Lorries loading at the door instead of a queue of customers (producer
    // 2026-11-29: no customers at a factory).
    trucks?: TruckBay;
    // A delivery vehicle setting off from the door now and then, drawn at
    // `scale` where the vehicle's own does not suit the building.
    courier?: { vehicle: VehicleId; startX: number; scale?: number };
    // Something flying past above the building.
    flyer?: { sprite: string; w: number; h: number; y: number };
}

// How many wait in the queue: `min` when the stage is new, up to `max` as
// production grows `decades` tenfolds beyond the first output of the machine
// that opened the stage, and `rush` in a rush - enough to run off the
// screen's right edge, so the line reads as longer than the screen.
export interface Crowd {
    min: number;
    max: number;
    rush: number;
    decades: number;
}

// A vehicle seen from the side, heading left: the body, its wheels (turned
// by the code as it moves; centres inside the body, design pixels) and, for
// the lorry, the open cargo bay shown while it loads.
export type VehicleId = 'truck' | 'scooter' | 'rover';
export interface VehicleDef {
    body: string;
    wheel: string;
    w: number;
    h: number;
    wheels: { x: number; y: number }[];
    wheelSize: number;
    // Drawn this much smaller than the sprite (1 when left out), so it fits
    // the building behind it: in the approved mock-ups a lorry is two fifths
    // of the factory's height, a scooter's rider as tall as the queue.
    scale?: number;
    // Wheels drawn over the body (the rover) rather than under it.
    wheelsInFront?: boolean;
    cargo?: { x: number; y: number; w: number; h: number; states: string[] };
    // A load put on at the door (the rover's boxes): it drives in empty and
    // leaves with this (producer 2026-12-02: 过来是空车，到门前才装满).
    load?: { x: number; y: number; w: number; h: number; sprite: string };
}
// Approved V1B / V3 / M1, measured in docs/work-log/stage-motion-slices/slices.md
// (texture pixels there, design pixels here).
export const VEHICLES: Record<VehicleId, VehicleDef> = {
    truck: {
        body: 'stage-factory/truck_body', wheel: 'stage-factory/truck_wheel', w: 150, h: 71.3333,
        wheels: [{ x: 32, y: 70.6667 }, { x: 122, y: 70.6667 }], wheelSize: 23.3333,
        cargo: { x: 46, y: 2.6667, w: 99.3333, h: 53.3333, states: ['stage-factory/truck_cargo_empty', 'stage-factory/truck_cargo_half', 'stage-factory/truck_cargo_full'] },
        scale: 0.7,
    },
    scooter: {
        body: 'stage-factory/scooter_body', wheel: 'stage-factory/scooter_wheel', w: 84, h: 68,
        wheels: [{ x: 11, y: 66.6667 }, { x: 65, y: 66.6667 }], wheelSize: 18.6667,
        scale: 0.62,
    },
    rover: {
        body: 'stage-global/rover_body', wheel: 'stage-global/rover_wheel', w: 148, h: 47.3333,
        wheels: [{ x: 18, y: 44.6667 }, { x: 63.3333, y: 44.6667 }, { x: 106, y: 44.6667 }, { x: 132.6667, y: 44.6667 }], wheelSize: 15.3333,
        wheelsInFront: true,
        // The box stack cut from the approved rover (texture 132,21 to 217,54).
        load: { x: 88, y: 14, w: 56.6667, h: 22, sprite: 'stage-global/rover_cargo' },
    },
};

// Where the lorries stand (left edge of the body as drawn, scale included):
// the one loading at the door, those waiting behind it; the chute from the door and the path a
// stack of boxes slides along it into the cargo bay.
export interface TruckBay {
    loadX: number;
    waitX: number[];
    chute: LayoutRect;
    crate: { w: number; h: number; from: { x: number; y: number }; to: { x: number; y: number } };
}

// Lorries, couriers and flyers (design pixels and seconds).
export const TRAFFIC = {
    chuteSprite: 'stage-factory/chute',
    crateSprite: 'stage-factory/crate_stack',
    // Lorries about at once: when the stage is new, once production has
    // grown `truckDecades` tenfolds, and in a rush; how long one takes to
    // load, and how many stacks of boxes slide in meanwhile.
    trucks: 2, trucksMax: 3, trucksBusy: 3, truckDecades: 1,
    loadSec: 3.6, loadSecBusy: 1.8, crates: 6, crateSec: 0.42,
    // Driving: in from beyond the right edge, off beyond the left one.
    speed: 190, enterX: 740, leaveMargin: 30, joinGapSec: 1.1,
    // The lorries behind wait this long before moving up to the door.
    followGapSec: 0.7,
    // Cargo shown by share loaded: empty, half from here, full from here.
    halfFrom: 0.34, fullFrom: 0.78,
    // The body dips a little as it stops and when a stack lands in it.
    dip: 2.5, dipSec: 0.12,
    // A courier sets off this often (during a frenzy: this often).
    courierSec: 7, courierSecBusy: 2.6, courierWaitSec: 0.6, courierSpeed: 240,
    // A courier's load drops onto it from this high, this fast, at the door.
    loadDrop: 14, loadDropSec: 0.22,
    // A flyer crosses this slowly, this often, bobbing a little.
    flyerSec: 16, flyerEverySec: 24, flyerBob: 4, flyerBobSec: 1.6,
};

// Background-picture coordinates (720 x 1560, the stages' layout.json) to the
// scene's bottom-anchored ones.
const G = (y: number): number => y - 210.4;
// The forecourt line of the 2026-11-29 backgrounds.
const FORECOURT = G(769.3);

// On the moon everyone from Earth wears a space suit, and the neighbours
// drop by (producer feedback 2026-11-23; approved C2, docs/work-log/space-crew).
// Each has a four-frame walk cycle like the street's (docs/work-log/
// scene-flow-art; the jelly creeps on its soft feet).
const moonCustomer = (kind: string, w: number, h: number, stepW: number, stepH: number): CustomerKind => ({
    stand: `stage-global/customer_${kind}_stand`,
    steps: [1, 2, 3, 4].map(i => `stage-global/customer_${kind}_walk${i}`),
    cycle: true, w, h, stepW, stepH,
});

export const MOON_CUSTOMERS: readonly CustomerKind[] = [
    moonCustomer('astro_office', 65.3333, 101.3333, 82.6667, 101.3333),
    moonCustomer('alien_green', 61.3333, 75.3333, 61.3333, 77.3333),
    moonCustomer('astro_mom', 61.3333, 101.3333, 69.3333, 101.3333),
    moonCustomer('alien_teal', 62.6667, 105.3333, 64, 105.3333),
    moonCustomer('astro_rider', 73.3333, 105.3333, 74.6667, 105.3333),
    moonCustomer('alien_purple', 106.6667, 79.3333, 121.3333, 81.3333),
    moonCustomer('astro_granny', 60, 95.3333, 68, 98),
];

export const STAGES: readonly SceneStage[] = [
    {
        id: 'stall', fromTool: null, tools: ['oven', 'doubleOven'], bundle: null, background: 'stage-stall/bg_street', cart: true, door: null, window: null,
        crowd: { min: 1, max: 4, rush: 6, decades: 2.4 },
    },
    {
        id: 'shop', fromTool: 'mixer', tools: ['mixer', 'stoneOven'], bundle: 'stage-shop', background: 'bg_shop', cart: false,
        // Served through the window; this background has no registered door.
        door: null,
        // Staff in SCENE_LAYOUT.staff order: apprentice, master.
        window: { staff: [B(389.8, 439.7, 94.5, 109), B(319, 428.4326, 83, 89.5674)], sill: 'shop_counter', sillRect: B(246, 500, 224, 44) },
        crowd: { min: 3, max: 5, rush: 6, decades: 3 },
    },
    // Producer 2026-11-29: "直接从街边小店跳到了（独栋花园餐厅），中间应该少了
    // 2 个场景过渡" — two steps between the small shop and the flagship.
    // Since shop-depth (approved mid_a / top1, 2026-12-01) both are open
    // kitchens behind a waist-high marble counter on the street, in the same
    // row of houses: the middle tier takes the unit next door, the top tier
    // the whole building (dining rooms upstairs). Customers are served
    // across the counter, nobody walks in. Measured in
    // docs/work-log/shop-depth/layout.json; both counters stand on the same
    // line (y 759.3), so moving up from one to the other does not jump.
    // 中档：开放厨房，机器 | 师傅 | 学徒仍按旧窗口的 x 排在柜台左半，
    // 只随柜台面下移 16.3；柜台右半空出来给取餐的顾客。
    {
        id: 'shop2', fromTool: 'tunnel', tools: ['tunnel', 'line'], bundle: 'stage-shop', background: 'bg_shop2', cart: false,
        door: null,
        window: {
            staff: [B(351, 446.4, 89.76, 103.53), B(254.5, 435.8, 83, 89.5674)],
            sill: null, sillRect: B(130, G(721.3333), 340, 38.6667), sillFrom: { x: 130, y: 721.3333, w: 340, h: 38.6667 },
        },
        groundY: G(772), customerScale: 0.8, queueX: 470,
        crowd: { min: 4, max: 6, rush: 9, decades: 2 },
    },
    // 顶档：三座砖炉在后墙，没有门，和中档一样隔着柜台卖。这张画里的人和柜台
    // 比中档略小，顾客 0.76、员工按中档的 0.95 倍；师傅站在左边炉子前抛面饼，
    // 学徒在中间炉子前递盒。送餐摩托停在柜台左端（冰柜前）再开走。
    {
        id: 'diner', fromTool: 'fleet', tools: [], bundle: 'stage-shop', background: 'bg_diner', cart: false,
        door: null,
        window: {
            staff: [B(352, 459.6, 85.27, 98.35), B(260.6, 449.55, 78.85, 85.09)],
            sill: null, sillRect: B(124, G(730.6667), 346, 29.3333), sillFrom: { x: 124, y: 730.6667, w: 346, h: 29.3333 },
        },
        groundY: G(772), customerScale: 0.76, queueX: 470,
        crowd: { min: 5, max: 7, rush: 9, decades: 2 },
        courier: { vehicle: 'scooter', startX: 140, scale: 1 },
    },
    // From here on the backgrounds were redrawn for the short street band
    // (docs/work-log/stage-motion-slices): the whole building shows between
    // the entry bar and the pizza, with its own forecourt line.
    // The flagship keeps its queue and sends out delivery scooters. Its
    // door is 43 high: people are 49 in the queue and 37 in the doorway, and
    // because they are small there are many of them.
    {
        id: 'flagship', fromTool: 'kitchen', tools: [], bundle: 'stage-factory', background: 'bg_flagship', cart: false,
        door: { x: 468.7, y: G(738.7), scale: 0.38 }, window: null, groundY: FORECOURT, customerScale: 0.5, queueX: 514,
        crowd: { min: 5, max: 8, rush: 11, decades: 2.5 },
        courier: { vehicle: 'scooter', startX: 374 },
    },
    // The factory and the solar bakery load lorries; nobody queues there.
    {
        id: 'factory', fromTool: 'factory', tools: [], bundle: 'stage-factory', background: 'bg_factory', cart: false,
        door: null, window: null, groundY: FORECOURT,
        trucks: { loadX: 320.3, waitX: [482, 597], chute: B(414, G(714.7), 59.3333, 34.6667), crate: { w: 18, h: 17.3333, from: { x: 452, y: G(712) }, to: { x: 404, y: G(727) } } },
    },
    {
        id: 'global', fromTool: 'airship', tools: [], bundle: 'stage-global', background: 'bg_solar', cart: false,
        door: null, window: null, groundY: FORECOURT,
        trucks: { loadX: 301, waitX: [462.7, 577.7], chute: B(394.7, G(714.7), 59.3333, 34.6667), crate: { w: 18, h: 17.3333, from: { x: 432.7, y: G(712) }, to: { x: 384.7, y: G(727) } } },
        flyer: { sprite: 'stage-global/airship', w: 104, h: 76.6667, y: G(606) },
    },
    // The moon keeps its astronauts and aliens, and a rover hauls boxes
    // off. The airlock is 70 high: people are 60 in the queue, 48 inside it.
    {
        id: 'space', fromTool: 'orbital', tools: [], bundle: 'stage-global', background: 'bg_space', cart: false,
        door: { x: 470.7, y: G(739.3), scale: 0.5 }, window: null, customers: MOON_CUSTOMERS, groundY: FORECOURT, customerScale: 0.62, queueX: 522,
        crowd: { min: 4, max: 7, rush: 9, decades: 3 },
        courier: { vehicle: 'rover', startX: 270 },
    },
];

// The scene's sprites besides the M1 ones, for preloading (config/slices).
export const SCENE_FRAMES: readonly string[] = [
    'stage-stall/scene_rope',
    'stage-stall/pizza_board', TAKEAWAY.sprite,
    ...run('stage-stall/oven_small'), ...run('stage-stall/tool_double_oven'),
    ...SCENE_LAYOUT.staff.flatMap(p => [...p.sprites, ...(p.packing?.sprites ?? [])]),
    ...SCENE_LAYOUT.customers.flatMap(c => [c.stand, ...c.steps]),
];
