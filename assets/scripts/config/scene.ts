// Street scene between the news bar and the big shaobing (producer feedback,
// 2026-11-20): the stall stands in the middle of the pavement, equipment on
// its left so the scene is never empty, the queue on its right behind the
// rope barrier, longer as the business grows. Customers buy and walk off,
// staff work behind the stall.
//
// Positions are M1 design pixels, anchored to the bottom like the rest of the
// scene (config/mainLayout). The sprites are placeholders until the scene art
// (task scene-art) is approved.
import { ItemId } from './items';
import { LayoutRect } from './mainLayout';

const B = (x: number, y: number, w: number, h: number): LayoutRect => ({ x, y, w, h, anchor: 'bottom' });

export interface SceneProp {
    id: ItemId;
    sprite: string;
    rect: LayoutRect;
}

export const SCENE_LAYOUT = {
    // Centred: (720 - 294) / 2.
    stallCart: B(213, 279, 294, 227.9),
    // Shown once owned, back row first so the front ones overlap them.
    tools: [
        { id: 'mixer', sprite: 'icons/mixer', rect: B(112, 318, 92, 92) },
        { id: 'doubleOven', sprite: 'icons/doubleOven', rect: B(6, 322, 104, 88) },
        { id: 'oven', sprite: 'stage-stall/oven_small', rect: B(40, 380, 140, 124) },
    ] as SceneProp[],
    // Behind the stall's counter, which hides everything below the chest.
    staff: [
        { id: 'apprentice', sprite: 'icons/apprentice', rect: B(262, 352, 78, 64) },
        { id: 'master', sprite: 'icons/master', rect: B(380, 348, 82, 68) },
    ] as SceneProp[],
    // Where a customer's feet are, front of the queue first: a row to the
    // right of the stall, then a second row just behind it. Low enough that
    // heads stay under the goal block on a 16:9 phone (tools/test/scene).
    queue: [
        { x: 546, y: 540 }, { x: 588, y: 540 }, { x: 630, y: 540 }, { x: 672, y: 540 },
        { x: 567, y: 520 }, { x: 609, y: 520 }, { x: 651, y: 520 }, { x: 693, y: 520 },
    ],
    // Queue slots from this one on are the deeper row.
    farFrom: 4,
    // Customers walk in from beyond the right edge.
    enter: { x: 780, y: 540 },
    // The counter where the front customer pays.
    counter: { x: 500, y: 534 },
    // Served customers walk off behind the stall towards the left.
    exit: { x: 150, y: 432 },
    person: { w: 54, h: 64 },
    // The deeper queue row and the walk-off path look further away.
    farScale: 0.9,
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
    // Little hop while walking.
    stepSec: 0.16,
    stepHeight: 3,
};

// Staff and customers are drawn in this tint until they have their own art.
export const PLACEHOLDER_PERSON = { sprite: 'ui/silhouette_master', tints: ['#5B4636', '#6B4F3A', '#4E3B30', '#7A5A44'] };
