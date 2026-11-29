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
        // Four work frames each (approved K2): boxing a pizza; tossing the
        // dough, whose frames are 21.33 taller than the old ones for the
        // dough in the air (the bottom edge stays where it was).
        { id: 'apprentice', sprites: [1, 2, 3, 4].map(i => `stage-stall/staff_apprentice_${i}`), rect: B(358.0291, 460.1467, 78, 90), frameSec: 0.42 },
        { id: 'master', sprites: [1, 2, 3, 4].map(i => `stage-stall/staff_master_${i}`), rect: B(264.6816, 432.6922, 107.3333, 115.3333), frameSec: 0.2, headroom: 21.3333, peak: 2 },
    ] as SceneProp[],
    // In front of the whole queue, and in front of the equipment at the stall.
    rope: B(459.8076, 540.6271, 247.9937, 60.3398),
    ropeLeft: B(16.823, 545.2664, 239.5102, 59.4778),
    // Where a customer's feet are, front of the queue first: one file behind
    // the rope from the counter outwards, the last one at the rope's end
    // post. Everyone only ever steps towards the counter (producer feedback
    // 2026-11-23: a second row read as a second queue walking backwards).
    // Low enough that heads stay under the goal block on a 16:9 phone
    // (tools/test/scene).
    queue: [
        { x: 494.67, y: 581.51 }, { x: 535.87, y: 581.51 }, { x: 577.07, y: 581.51 },
        { x: 618.27, y: 581.51 }, { x: 659.47, y: 581.51 }, { x: 700.67, y: 581.51 },
    ],
    // Customers walk in from beyond the right edge.
    enter: { x: 759.79, y: 581.51 },
    // The counter where the front customer pays.
    counter: { x: 480.51, y: 581.51 },
    // Served customers step back behind the stall, then walk off to the left
    // getting smaller.
    leave: [{ x: 456.03, y: 573.86, scale: 0.76 }, { x: 384.1, y: 563.91, scale: 0.58 }],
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
    // Queue length: minPeople, plus one per tenfold production per second.
    minPeople: 1,
    cpsBase: 10,
    // Seconds between two customers being served: slower at the start,
    // faster as production grows, by this much per tenfold production.
    serveSecMax: 4,
    serveSecMin: 1.4,
    serveSecPerDecade: 0.4,
    // A golden frenzy or a livestream fills the queue and serves at full speed
    // (core/scene sceneBusy).
    // Walking speed in design pixels per second, and the pause to pay.
    walkSpeed: 110,
    paySec: 0.5,
    // A new customer joins at most this often.
    joinGapSec: 0.9,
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
export const SCENE_TOOLS: Partial<Record<ToolId, { sprite: string; rect: LayoutRect }>> = {
    // At the stall the oven stands against the cart's left side, behind the
    // left rope (producer 2026-11-29: W2's spot, half a metre away in front
    // of the cafe next door, read as not ours).
    oven: { sprite: 'stage-stall/oven_small', rect: B(150, 503.76, 94, 95.3333) },
    doubleOven: { sprite: 'stage-stall/tool_double_oven', rect: B(144.6, 489.2221, 99.3333, 108) },
    // In the shop the machine stands at the left end of the window, clear
    // of the staff (the window holds machine | master | apprentice side by
    // side), its lower third behind the window sill like something standing
    // on the floor inside (producer 2026-11-29: at 85 wide and level with
    // their heads it overlapped the master and looked stuck on the glass).
    mixer: { sprite: 'stage-shop/shop_mixer', rect: B(248, 462, 70.6667, 56) },
    stoneOven: { sprite: 'stage-shop/shop_stoneOven', rect: B(248, 462, 70, 55.8) },
    tunnel: { sprite: 'stage-shop/shop_tunnel', rect: B(248, 462, 70, 55.8) },
    line: { sprite: 'stage-shop/shop_line', rect: B(248, 462, 70, 55.8) },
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
    // Where paid customers walk to and fade out; null walks off behind the cart.
    door: { x: number; y: number; scale: number } | null;
    // Staff behind a counter drawn in front of them, or not shown.
    window: { staff: LayoutRect[]; sill: string; sillRect: LayoutRect } | null;
    // Who queues here, from the stage's subpackage; the street's customers
    // when left out.
    customers?: readonly CustomerKind[];
}

// On the moon everyone from Earth wears a space suit, and the neighbours
// drop by (producer feedback 2026-11-23; approved C2, docs/work-log/space-crew).
const moonCustomer = (kind: string, w: number, h: number): CustomerKind => ({
    stand: `stage-global/customer_${kind}_stand`,
    steps: [`stage-global/customer_${kind}_walk`, `stage-global/customer_${kind}_stand`],
    cycle: false, w, h, stepW: w, stepH: h,
});

export const MOON_CUSTOMERS: readonly CustomerKind[] = [
    moonCustomer('astro_office', 65.3333, 101.3333),
    moonCustomer('alien_green', 61.3333, 75.3333),
    moonCustomer('astro_mom', 61.3333, 101.3333),
    moonCustomer('alien_teal', 62.6667, 105.3333),
    moonCustomer('astro_rider', 73.3333, 105.3333),
    moonCustomer('alien_purple', 106.6667, 79.3333),
    moonCustomer('astro_granny', 60, 95.3333),
];

export const STAGES: readonly SceneStage[] = [
    { id: 'stall', fromTool: null, tools: ['oven', 'doubleOven'], bundle: null, background: 'stage-stall/bg_street', cart: true, door: null, window: null },
    {
        id: 'shop', fromTool: 'mixer', tools: ['mixer', 'stoneOven', 'tunnel', 'line'], bundle: 'stage-shop', background: 'bg_shop', cart: false,
        door: { x: 460, y: 540, scale: 0.68 },
        // Staff in SCENE_LAYOUT.staff order: apprentice, master.
        window: { staff: [B(401, 452, 63, 72.7), B(319, 428.4326, 83, 89.5674)], sill: 'shop_counter', sillRect: B(246, 500, 224, 44) },
    },
    { id: 'flagship', fromTool: 'fleet', tools: [], bundle: 'stage-factory', background: 'bg_flagship', cart: false, door: { x: 506, y: 518, scale: 0.64 }, window: null },
    { id: 'factory', fromTool: 'factory', tools: [], bundle: 'stage-factory', background: 'bg_factory', cart: false, door: { x: 500.67, y: 527.6, scale: 0.78 }, window: null },
    { id: 'global', fromTool: 'airship', tools: [], bundle: 'stage-global', background: 'bg_solar', cart: false, door: { x: 488.67, y: 538.27, scale: 0.64 }, window: null },
    { id: 'space', fromTool: 'orbital', tools: [], bundle: 'stage-global', background: 'bg_space', cart: false, door: { x: 520, y: 524.93, scale: 0.66 }, window: null, customers: MOON_CUSTOMERS },
];

// The scene's sprites besides the M1 ones, for preloading (config/slices).
export const SCENE_FRAMES: readonly string[] = [
    'stage-stall/scene_rope',
    'stage-stall/tool_double_oven', 'stage-stall/pizza_board',
    ...SCENE_LAYOUT.staff.flatMap(p => p.sprites),
    ...SCENE_LAYOUT.customers.flatMap(c => [c.stand, ...c.steps]),
];
