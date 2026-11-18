// Runtime sprite list and nine-slice borders. Textures are exported at
// TEXTURE_SCALE x their design size; borders are in texture pixels, taken
// from docs/work-log/main-screen-slices/slices.md.

export const TEXTURE_SCALE = 1.5;

export interface SliceBorder {
    top: number;
    bottom: number;
    left: number;
    right: number;
}

const b = (top: number, bottom: number, left: number, right: number): SliceBorder => ({ top, bottom, left, right });

export const SLICED: Record<string, SliceBorder> = {
    // From slices.md (design px, left/top/right/bottom) x TEXTURE_SCALE.
    'ui/pill_coin': b(21, 21, 59, 53),
    'ui/pill_rate': b(21, 21, 48, 48),
    'ui/badge_rank': b(26, 26, 116, 48),
    'ui/bar_news': b(20, 20, 47, 47),
    'ui/card_goal': b(38, 38, 42, 42),
    'ui/progress_track': b(0, 0, 24, 24),
    'ui/progress_fill': b(0, 0, 24, 24),
    'ui/card_row': b(32, 32, 39, 39),
    'ui/card_row_locked': b(32, 32, 39, 39),
    'ui/button_buy': b(24, 24, 50, 50),
    'ui/button_buy_disabled': b(24, 24, 50, 50),
    'ui/tabbar_bg': b(0, 0, 63, 63),
    'ui/tab_button': b(53, 53, 57, 57),
    'ui/tab_button_selected': b(53, 53, 57, 57),
};

export const FRAMES: readonly string[] = [
    'stage-stall/bg_street', 'stage-stall/stall_cart', 'stage-stall/oven_small', 'stage-stall/shaobing_main',
    'fx/steam', 'fx/spark',
    'ui/pill_coin', 'ui/icon_coin', 'ui/pill_rate', 'ui/badge_rank', 'ui/bar_news', 'ui/icon_megaphone',
    'ui/heat_track', 'ui/heat_pointer', 'ui/card_goal', 'ui/icon_target', 'ui/progress_track', 'ui/progress_fill',
    'ui/card_row', 'ui/card_row_locked', 'ui/divider', 'ui/button_buy', 'ui/button_buy_disabled',
    'ui/icon_oven_small', 'ui/silhouette_master',
    'ui/tabbar_bg', 'ui/tab_button', 'ui/tab_button_selected',
    'ui/tab_facility', 'ui/tab_upgrade', 'ui/tab_collection', 'ui/tab_heritage',
    // Growth system v1.2 (approved G2 / I1).
    'ui/tab_craft', 'ui/tab_staff', 'ui/badge_breakthrough',
    'icons/tap', 'icons/doubleOven', 'icons/mixer', 'icons/tunnel', 'icons/line', 'icons/factory', 'icons/solar', 'icons/orbital',
    'icons/apprentice', 'icons/master', 'icons/cashier', 'icons/pastry', 'icons/rider', 'icons/manager', 'icons/regional', 'icons/marketing',
];

// Row icons (approved I1); the oven keeps its M1 icon. Anything unmapped
// falls back to the chef silhouette.
export const ITEM_ICON: Record<string, string> = {
    tap: 'icons/tap',
    oven: 'ui/icon_oven_small',
    doubleOven: 'icons/doubleOven', mixer: 'icons/mixer', tunnel: 'icons/tunnel', line: 'icons/line',
    factory: 'icons/factory', solar: 'icons/solar', orbital: 'icons/orbital',
    apprentice: 'icons/apprentice', master: 'icons/master', cashier: 'icons/cashier', pastry: 'icons/pastry',
    rider: 'icons/rider', manager: 'icons/manager', regional: 'icons/regional', marketing: 'icons/marketing',
};
export const LOCKED_ICON = 'ui/silhouette_master';

// Sky colour above the background on screens taller than 9:19.5.
export const SKY_COLOR = '#8EC9F2';
