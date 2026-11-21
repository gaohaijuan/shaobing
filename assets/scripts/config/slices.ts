// Runtime sprite list and nine-slice borders. Textures are exported at
// TEXTURE_SCALE x their design size; borders are in texture pixels, taken
// from docs/work-log/main-screen-slices/slices.md.

import { SCENE_FRAMES } from './scene';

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
    // Heritage (docs/work-log/heritage-slices/slices.md).
    'ui/panel_heritage': b(70, 70, 70, 70),
    'ui/ribbon_title': b(46, 46, 246, 246),
    'ui/pill_points': b(27, 27, 36, 36),
    'ui/pill_bonus': b(27, 27, 36, 36),
    'ui/card_restart': b(42, 42, 43, 43),
    'ui/box_keep': b(30, 30, 31, 31),
    'ui/box_reset': b(30, 30, 31, 31),
    'ui/button_primary': b(40, 40, 59, 59),
    'ui/button_secondary': b(65, 65, 80, 80),
    'ui/panel_tree': b(49, 49, 52, 52),
    'ui/chip_column': b(21, 21, 33, 33),
    'ui/panel_dialog': b(99, 99, 99, 99),
    'ui/plate_title': b(69, 69, 116, 116),
    'ui/card_route': b(48, 48, 48, 48),
    'ui/card_route_selected': b(48, 48, 48, 48),
    'ui/pill_route_name': b(35, 35, 46, 46),
};

export const FRAMES: readonly string[] = [
    'stage-stall/bg_street', 'stage-stall/stall_cart', 'stage-stall/oven_small', 'stage-stall/shaobing_main',
    'fx/steam', 'fx/spark',
    'ui/pill_coin', 'ui/icon_coin', 'ui/pill_rate', 'ui/badge_rank', 'ui/bar_news', 'ui/icon_megaphone',
    'ui/card_goal', 'ui/icon_target', 'ui/progress_track', 'ui/progress_fill',
    'ui/card_row', 'ui/card_row_locked', 'ui/divider', 'ui/button_buy', 'ui/button_buy_disabled',
    'ui/icon_oven_small', 'ui/silhouette_master',
    'ui/tabbar_bg', 'ui/tab_button', 'ui/tab_button_selected',
    'ui/tab_facility', 'ui/tab_upgrade', 'ui/tab_collection', 'ui/tab_heritage',
    // Growth system v1.2 (approved G2 / I1).
    'ui/tab_craft', 'ui/tab_staff', 'ui/badge_breakthrough',
    'icons/tap', 'icons/doubleOven', 'icons/mixer', 'icons/tunnel', 'icons/line', 'icons/factory', 'icons/solar', 'icons/orbital',
    'icons/apprentice', 'icons/master', 'icons/cashier', 'icons/pastry', 'icons/rider', 'icons/manager', 'icons/regional', 'icons/marketing',
    // Heritage panel, start-over dialog and golden shaobing (approved H3 / R2 / J2).
    'ui/panel_heritage', 'ui/ribbon_title', 'ui/icon_scroll', 'ui/button_close', 'ui/pill_points', 'ui/pill_bonus',
    'ui/card_restart', 'ui/box_keep', 'ui/box_reset', 'ui/button_primary', 'ui/button_secondary', 'ui/panel_tree',
    'ui/chip_column', 'ui/header_craft', 'ui/header_industry', 'ui/header_venture', 'ui/tree_link',
    'ui/node_owned', 'ui/node_buyable', 'ui/node_locked', 'ui/badge_check', 'ui/badge_plus', 'ui/badge_lock',
    'ui/panel_dialog', 'ui/plate_title', 'ui/card_route', 'ui/card_route_selected', 'ui/badge_corner_check', 'ui/pill_route_name',
    'perks/craft_hands', 'perks/craft_luck', 'perks/craft_long', 'perks/craft_zone',
    'perks/ind_stove', 'perks/ind_night', 'perks/ind_late', 'perks/ind_allday',
    'perks/ven_open', 'perks/ven_regulars', 'perks/ven_manual', 'perks/ven_reopen',
    'routes/takeout', 'routes/heritage', 'routes/export',
    'fx/golden', 'fx/golden_halo',
    // Craft skill icons, 火力全开 button and settings button (approved A1).
    'craft/skill_double', 'craft/skill_blaze', 'craft/skill_shout', 'craft/skill_crit', 'craft/skill_combo',
    'craft/skill_helper', 'craft/skill_lucky', 'craft/skill_aroma', 'craft/skill_burst',
    'craft/blaze_ready', 'craft/blaze_running', 'craft/blaze_cooldown', 'craft/button_settings',
    // Street scene (approved S3).
    ...SCENE_FRAMES,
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

// Perk and route icons are named by id.
export const perkIcon = (id: string): string => `perks/${id}`;
export const routeIcon = (id: string): string => `routes/${id}`;

// Sky colour above the background on screens taller than 9:19.5.
export const SKY_COLOR = '#8EC9F2';
