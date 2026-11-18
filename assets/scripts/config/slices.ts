// Runtime sprite list and nine-slice borders. Textures are exported at
// TEXTURE_SCALE x their design size; borders are in texture pixels and get
// refined from docs/work-log/main-screen-slices/slices.md.

export const TEXTURE_SCALE = 1.5;

export interface SliceBorder {
    top: number;
    bottom: number;
    left: number;
    right: number;
}

const b = (top: number, bottom: number, left: number, right: number): SliceBorder => ({ top, bottom, left, right });

export const SLICED: Record<string, SliceBorder> = {
    'ui/pill_coin': b(30, 30, 60, 40),
    'ui/pill_rate': b(30, 30, 40, 40),
    'ui/badge_rank': b(30, 30, 110, 40),
    'ui/bar_news': b(30, 30, 40, 40),
    'ui/card_goal': b(40, 40, 40, 40),
    'ui/progress_track': b(18, 18, 20, 20),
    'ui/progress_fill': b(18, 18, 20, 20),
    'ui/card_row': b(36, 36, 36, 36),
    'ui/card_row_locked': b(36, 36, 36, 36),
    'ui/button_buy': b(36, 36, 40, 40),
    'ui/button_buy_disabled': b(36, 36, 40, 40),
    'ui/tabbar_bg': b(60, 20, 40, 40),
    'ui/tab_button': b(40, 40, 40, 40),
    'ui/tab_button_selected': b(40, 40, 40, 40),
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
];

// Facility list icons. Buildings without approved art yet fall back to the
// locked silhouette; see docs/standards/CURRENT.md for pending art.
export const BUILDING_ICON: Record<string, string> = {
    oven: 'ui/icon_oven_small',
};
export const LOCKED_ICON = 'ui/silhouette_master';

// Sky colour above the background on screens taller than 9:19.5.
export const SKY_COLOR = '#8EC9F2';
