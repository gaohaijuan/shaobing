// Gift drone as drawn (approved D1, docs/work-log/v3-slices/layout.json):
// the airframe with a box hanging from its straps, flying across the street.
// Sizes are design pixels at full scale; the drone flies at `scale`.
export const DRONE_FX = {
    airframe: { w: 246.75, h: 89.17 },
    // Top centre of the hanging box, from the airframe's top-left.
    boxTop: { x: 121.46, y: 87.07 },
    box: { plain: { w: 85.93, h: 34.75 }, ad: { w: 85.93, h: 72.86 } },
    scale: 0.7,
    // Flight height band: from this mock-up height (top-anchored: under the
    // L3 entry bar) down to above the pizza box.
    topY: 380,
    aboveCart: 40,
    bobSec: 0.6,
    bobPx: 5,
    // The opened box that bursts where the drone was tapped.
    open: { w: 157.22, h: 127.45, sec: 0.9 },
};
