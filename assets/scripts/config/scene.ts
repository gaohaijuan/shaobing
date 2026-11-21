// Street scene between the news bar and the big shaobing (producer feedback,
// 2026-11-20; approved art S3): the stall stands in the middle of the
// pavement, equipment on its left so the scene is never empty, the queue on
// its right behind the rope barrier, longer as the business grows. Customers
// buy and walk off behind the stall, staff work at the counter.
//
// Positions are M1 design pixels, anchored to the bottom like the rest of the
// scene (config/mainLayout), measured in docs/work-log/scene-slices/layout.json.
import { ItemId } from './items';
import { LayoutRect } from './mainLayout';

const B = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'bottom' });

export interface SceneProp {
    id: ItemId;
    // Frames played in turn; equipment has one.
    sprites: string[];
    rect: LayoutRect;
}

export interface CustomerKind {
    stand: string;
    walk: string;
    // Full sprite size, transparent margin included.
    w: number;
    h: number;
}

const customer = (kind: string, w: number, h: number): CustomerKind =>
    ({ stand: `stage-stall/customer_${kind}_stand`, walk: `stage-stall/customer_${kind}_walk`, w, h });

export const SCENE_LAYOUT = {
    // Centred: 239 + 242 / 2 = 360.
    stallCart: B(239, 318.4, 242, 187.6735),
    // Rows of the cart texture (of its full height) drawn again in front of
    // the staff: the awning, and the counter that hides them below the chest.
    // Their hands work in front of the tray in between.
    cartFront: [[0, 103], [196, 342]],
    cartTextureH: 342,
    // Shown once owned, back first so the front ones overlap them.
    tools: [
        { id: 'mixer', sprites: ['stage-stall/tool_mixer'], rect: B(-1.1667, 411.3333, 81.3333, 82) },
        { id: 'doubleOven', sprites: ['stage-stall/tool_double_oven'], rect: B(136.1667, 389, 100.6667, 117.3333) },
        { id: 'oven', sprites: ['stage-stall/oven_small'], rect: B(38, 423, 90, 79.6789) },
    ] as SceneProp[],
    staff: [
        { id: 'apprentice', sprites: ['stage-stall/staff_apprentice_1', 'stage-stall/staff_apprentice_2'], rect: B(296.3333, 363.6667, 52, 68) },
        { id: 'master', sprites: ['stage-stall/staff_master_1', 'stage-stall/staff_master_2'], rect: B(375.3333, 363.6667, 54.6667, 68) },
    ] as SceneProp[],
    // In front of the whole queue.
    rope: B(477.3, 492, 246, 59.3333),
    // Where a customer's feet are, front of the queue first: a row behind the
    // rope, then a second row behind that one. Low enough that heads stay
    // under the goal block on a 16:9 phone (tools/test/scene).
    queue: [
        { x: 503, y: 541 }, { x: 562, y: 541 }, { x: 621, y: 541 }, { x: 681, y: 541 },
        { x: 529, y: 523 }, { x: 588, y: 523 }, { x: 648, y: 523 }, { x: 698, y: 523 },
    ],
    // Queue slots from this one on are the deeper row, drawn smaller.
    farFrom: 4,
    farScale: 0.82,
    // Customers walk in from beyond the right edge.
    enter: { x: 774, y: 541 },
    // The counter where the front customer pays.
    counter: { x: 487, y: 539 },
    // Served customers step back behind the stall, then walk off to the left
    // getting smaller.
    leave: [{ x: 505, y: 503, scale: 0.7 }, { x: 184, y: 503, scale: 0.6 }],
    customers: [
        customer('office', 42, 96.6667),
        customer('student', 40.6667, 96.6667),
        customer('auntie', 45.3333, 96.6667),
        customer('rider', 49.3333, 96.6667),
        customer('granny', 46.6667, 96.6667),
        customer('kid', 42, 76.6667),
    ],
    // Transparent margin under a customer's feet.
    feetMargin: 3.3333,
    // Tallest visible customer, for the layout check.
    personMaxH: 90,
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
    // Walking: a little hop, and the stand / step frames swap every half hop.
    stepSec: 0.16,
    stepHeight: 3,
    // Staff swap their two work frames this often.
    staffFrameSec: 0.45,
};

// The business moves as it grows (producer feedback 2026-11-20; approved
// T1-T3): from the stall to a shop, a restaurant and a headquarters, each a
// whole background in its own subpackage. Equipment, rope and queue stay where
// they are; the building replaces the cart, and customers who have paid walk
// in through its door. Positions from docs/work-log/stage-slices/layout.json.
export interface SceneStage {
    id: string;
    // First rank (config/balance RANKS) that shows this stage.
    fromRank: number;
    // Subpackage holding the background, or null for the main package.
    bundle: string | null;
    background: string;
    // The stall cart and its staff are only on the street.
    cart: boolean;
    // Where paid customers walk to and fade out; null walks off behind the cart.
    door: { x: number; y: number; scale: number } | null;
    // Staff at a serving window with a sill in front, or not shown.
    window: { staff: LayoutRect[]; sill: string; sillRect: LayoutRect } | null;
}

export const STAGES: readonly SceneStage[] = [
    { id: 'stall', fromRank: 0, bundle: null, background: 'stage-stall/bg_street', cart: true, door: null, window: null },
    {
        id: 'shop', fromRank: 2, bundle: 'stage-shop', background: 'bg_shop', cart: false,
        door: { x: 300, y: 500, scale: 0.8 },
        window: {
            staff: [B(296.3333, 380, 52, 68), B(375.3333, 380, 54.6667, 68)],
            sill: 'shop_sill', sillRect: B(280, 420, 170, 40),
        },
    },
    { id: 'restaurant', fromRank: 3, bundle: 'stage-shop', background: 'bg_restaurant', cart: false, door: { x: 360, y: 500, scale: 0.8 }, window: null },
    { id: 'hq', fromRank: 4, bundle: 'stage-global', background: 'bg_hq', cart: false, door: { x: 360, y: 500, scale: 0.7 }, window: null },
];

// The scene's sprites besides the M1 ones, for preloading (config/slices).
export const SCENE_FRAMES: readonly string[] = [
    'stage-stall/scene_rope',
    'stage-stall/tool_double_oven', 'stage-stall/tool_mixer',
    ...SCENE_LAYOUT.staff.flatMap(p => p.sprites),
    ...SCENE_LAYOUT.customers.flatMap(c => [c.stand, c.walk]),
];
