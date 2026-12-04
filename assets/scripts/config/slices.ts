import type { Locale } from './locale';
// Runtime sprite list and nine-slice borders. Textures are exported at
// TEXTURE_SCALE x their design size; borders are in texture pixels, taken
// from docs/work-log/main-screen-slices/slices.md.

import { PERKS } from './perks';
import { CardEffect } from './upgrades';
import { SCENE_FRAMES } from './scene';
import { MENU, STALL_ART } from './mainLayout';

export const TEXTURE_SCALE = 1.5;

// Headings, figures and buttons (Lilita One, SIL OFL 1.1:
// docs/licenses/LilitaOne-OFL.txt), in the main package. Only for languages
// written in its letters: Chinese keeps the system's bold throughout rather
// than heavy Latin figures beside thin fallback characters.
export const DISPLAY_FONT = { path: 'fonts/LilitaOne-Regular', locales: ['en'] as readonly Locale[] };
// Dialog words and list rows (优化稿 21–64 set them in a humanist bold, not
// the system sans; UI round 8). Fira Sans Bold, SIL OFL (docs/licenses).
// It has no Chinese, so Chinese keeps the system font.
export const TEXT_FONT = { path: 'fonts/FiraSans-Bold', locales: ['en'] as readonly Locale[] };

export interface SliceBorder {
    top: number;
    bottom: number;
    left: number;
    right: number;
}

const b = (top: number, bottom: number, left: number, right: number): SliceBorder => ({ top, bottom, left, right });

export const SLICED: Record<string, SliceBorder> = {
    // L3 main screen (main-redo-slices slices.md, texture px L/T/R/B).
    'ui/hud_panel': b(32, 32, 42, 42),
    'ui/tile_button': b(32, 32, 32, 32),
    'ui/tile_settings': b(27, 27, 27, 27),
    'ui/pill_boost': b(19, 19, 25, 25),
    'ui/entry_bar': b(41, 41, 53, 53),
    'ui/entry_pill': b(42, 42, 45, 45),
    'ui/next_bar': b(36, 36, 43, 43),
    'ui/card_slot': b(38, 38, 41, 41),
    // Home stage: the list window (its top border holds the header strip) and a skill tile.
    'ui/list_window': b(67, 36, 53, 53),
    'ui/skill_tile': b(34, 34, 35, 35),
    // The buying step on the list's header strip (release-ui-art S3A).
    'ui/buy_mode_pill': b(9, 9, 34, 34),
    // Stall page redo B (stall-page-slices slices.md, texture px).
    // 制作人 2026-11-30“手艺那一栏太挤”：横栏图纵向拉长 15 像素（设计稿 10）。
    'ui/stall/frame': b(111, 66, 51, 51),
    'ui/stall/tab_on': b(18, 15, 42, 42),
    'ui/stall/batch': b(15, 15, 30, 30),
    'ui/stall/handle_slot': b(18, 18, 27, 27),
    'ui/stall/price_on': b(21, 21, 48, 48),
    // Kit dialog parts (art/kit.json): the frame's top border holds the whole mint rail.
    'ui/kit/dialog_frame': b(150, 54, 54, 54),
    'ui/kit/btn_danger': b(21, 21, 48, 48),
    // 公共组件第 1 轮（狗腿子 2026-11-30 批）：分区标题条左右圆头不拉伸。
    'ui/kit/section_strip': b(36, 36, 52, 52),
    // 公共组件第 2 轮小部件（狗腿子 2026-12-01 批）：同形的蓝、金分区条，金色标签。
    'ui/kit/strip_blue': b(36, 36, 54, 54),
    'ui/kit/strip_gold': b(36, 36, 54, 54),
    'ui/kit/pill_gold': b(30, 36, 60, 60),
    // 底部菜单四页全屏（nav-pages 第 1 轮）：页头带圆头、主卡和列表行的金边与凹井、数字胶囊左端图标座不拉伸。
    'ui/kit/page_header': b(60, 60, 90, 90),
    'ui/kit/page_hero': b(90, 90, 90, 90),
    'ui/kit/page_row': b(60, 60, 190, 60),
    'ui/kit/page_chip': b(40, 40, 100, 50),
    'ui/stall/price_off': b(21, 21, 48, 48),
    'ui/stall/level_track': b(6, 6, 12, 12),
    'ui/stall/level_fill': b(3, 3, 6, 6),
    'ui/stall/track': b(9, 9, 15, 15),
    'ui/stall/fill': b(6, 6, 12, 12),
    'ui/stall/plate': b(30, 30, 33, 33),
    'ui/stall/news': b(18, 18, 42, 42),
    'ui/stall/task': b(27, 27, 27, 27),
    'ui/stall/rail': b(72, 72, 30, 30),
    'ui/stall/timer': b(12, 12, 27, 27),
    'ui/stall/nameplate': b(18, 18, 33, 33),
    'ui/stall/menu_button': b(45, 45, 48, 48),
    'ui/stall/menu_button_on': b(45, 45, 48, 48),
    // Release-ui-art S1A / S2 (popups bundle, borders as in their .meta).
    'popups/row_settings': b(47, 47, 47, 47),
    'popups/age_row': b(40, 40, 40, 40),
    'popups/age_row_picked': b(40, 40, 40, 40),
    'popups/age_confirm_off': b(17, 17, 74, 74),
    'popups/age_confirm_on': b(17, 17, 74, 74),
    // Frenzy: the glow round the screen's edges, and the rate pill's orange look.
    'fx/frenzy_edge': b(74, 74, 74, 74),
    'ui/pill_frenzy': b(17, 17, 32, 32),
    'ui/shop_buy_pill': b(24, 24, 31, 31),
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
    // Upgrade card strip and bubble (docs/work-log/v3-slices/slices.md).
    'ui/card_strip': b(103, 32, 315, 315),
    'ui/entry_label': b(0, 0, 23, 23),
    'ui/card_bubble': b(46, 46, 47, 47),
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
    // Gameplay v3 (approved I2 / I3 / D1 / U1 / U2, v3-slices).
    'icons/stoneOven', 'icons/fleet', 'icons/kitchen', 'icons/farm', 'icons/airship', 'icons/moon', 'icons/mars', 'icons/portal',
    'icons/scientist', 'icons/astronaut',
    'icons/boss_1', 'icons/boss_2', 'icons/boss_3', 'icons/boss_4', 'icons/boss_5', 'icons/boss_6',
    'cards/peel', 'cards/training', 'cards/recipe', 'cards/stars', 'cards/drone', 'cards/research',
    'ui/card_strip', 'ui/card_bubble', 'ui/card_bubble_arrow', 'ui/card_price', 'ui/star_big',
    'ui/entry_world', 'ui/entry_lab', 'ui/entry_pantry', 'ui/entry_pass', 'ui/entry_festival', 'ui/entry_label', 'ui/dot_red',
    'ui/toggle_on', 'ui/toggle_off', 'ui/arrow_right',
    'badges/cat_oven', 'badges/cat_staff', 'badges/cat_money', 'badges/cat_tap',
    'badges/cat_drone', 'badges/cat_legacy', 'badges/cat_globe', 'badges/cat_pizza',
    'ui/card_frame_1', 'ui/card_frame_2', 'ui/card_frame_3', 'ui/card_frame_4', 'ui/card_frame_5',
    'ui/list_frame', 'ui/list_handle', 'ui/list_chevron',
    // L3 main screen (main-redo-slices).
    'ui/hud_panel', 'ui/tile_button', 'ui/tile_settings', 'ui/icon_gear', 'ui/icon_gem', 'ui/icon_daily', 'ui/icon_crown',
    'ui/pill_boost', 'ui/icon_boost', 'ui/entry_bar', 'ui/entry_pill', 'ui/icon_world', 'ui/icon_lab', 'ui/icon_pantry', 'ui/icon_pass',
    'ui/next_bar', 'ui/card_slot', 'ui/shop_buy_pill', 'ui/icon_delivery_bike',
    'ui/list_window', 'ui/list_chevron_gold', 'ui/skill_tile', 'ui/buy_mode_pill',
    // Stall page redo B (stall-page-slices).
    ...Object.values(STALL_ART), ...MENU.map(m => m.icon),
    'fx/crumb_cheese', 'fx/crumb_basil', 'fx/crumb_tomato', 'fx/crumb_crust', 'fx/crumb_flour',
    'fx/sheen', 'fx/frenzy_ring', 'fx/frenzy_wisp', 'fx/frenzy_edge', 'ui/pill_frenzy',
    'ui/blaze_base', 'ui/blaze_track', 'ui/blaze_ring', 'ui/blaze_flame', 'ui/blaze_glow',
    // Heritage panel, start-over dialog and golden shaobing (approved H3 / R2 / J2).
    'ui/panel_heritage', 'ui/ribbon_title', 'ui/icon_scroll', 'ui/button_close', 'ui/pill_points', 'ui/pill_bonus',
    'ui/card_restart', 'ui/box_keep', 'ui/box_reset', 'ui/button_primary', 'ui/button_secondary', 'ui/panel_tree',
    'ui/chip_column', 'ui/header_craft', 'ui/header_industry', 'ui/header_venture', 'ui/tree_link',
    'ui/node_owned', 'ui/node_buyable', 'ui/node_locked', 'ui/badge_check', 'ui/badge_plus', 'ui/badge_lock',
    'ui/panel_dialog', 'ui/white', 'ui/plate_title', 'ui/card_route', 'ui/card_route_selected', 'ui/badge_corner_check', 'ui/pill_route_name',
    'perks/craft_hands', 'perks/craft_luck', 'perks/craft_long', 'perks/craft_zone',
    'perks/ind_stove', 'perks/ind_night', 'perks/ind_late', 'perks/ind_allday',
    'perks/ven_open', 'perks/ven_regulars', 'perks/ven_manual', 'perks/ven_reopen',
    'routes/takeout', 'routes/heritage', 'routes/export',
    'fx/golden', 'fx/golden_halo',
    // Gift drone and its boxes (approved D1).
    'fx/drone', 'fx/box_plain', 'fx/box_ad', 'fx/box_open',
    // Craft skill icons, 火力全开 button and settings button (approved A1).
    'craft/skill_double', 'craft/skill_blaze', 'craft/skill_shout', 'craft/skill_crit', 'craft/skill_combo',
    'craft/skill_helper', 'craft/skill_lucky', 'craft/skill_aroma', 'craft/skill_burst',
    'craft/blaze_ready', 'craft/blaze_running', 'craft/blaze_cooldown', 'craft/button_settings',
    // New-player guide hand (guide-hand-parts, 2026-11-30).
    'ui/guide/hand_up', 'ui/guide/tap_ring',
    // Kit dialog parts (dialog-family A).
    'ui/kit/dialog_frame', 'ui/kit/btn_danger',
    'ui/kit/close_btn', 'ui/kit/section_strip', 'ui/kit/reward_tile', 'ui/kit/lock_badge',
    'ui/kit/strip_blue', 'ui/kit/strip_gold', 'ui/kit/level_badge', 'ui/kit/pill_gold',
    'ui/kit/page_header', 'ui/kit/page_hero', 'ui/kit/page_row', 'ui/kit/page_tile', 'ui/kit/page_chip',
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
    stoneOven: 'icons/stoneOven', fleet: 'icons/fleet', kitchen: 'icons/kitchen', farm: 'icons/farm',
    airship: 'icons/airship', moon: 'icons/moon', mars: 'icons/mars', portal: 'icons/portal',
    scientist: 'icons/scientist', astronaut: 'icons/astronaut',
};

// Upgrade-card row icons: an item's own icon, or a category (approved I3;
// the menu and family-recipe cards use the recipe book).
// U1's five card frames, one per kind of card: copper for taps, silver for
// machines, gold for staff, emerald for the whole shop, amethyst for drones
// and the legacy.
export const CARD_FRAME: Record<CardEffect['kind'], string> = {
    tapCps: 'ui/card_frame_1',
    item: 'ui/card_frame_2',
    training: 'ui/card_frame_3',
    bond: 'ui/card_frame_3',
    reviews: 'ui/card_frame_4',
    global: 'ui/card_frame_4',
    drone: 'ui/card_frame_5',
    legacy: 'ui/card_frame_5',
};

export const CARD_ICON: Record<string, string> = {
    peel: 'cards/peel', recipe: 'cards/recipe', menu: 'cards/recipe', stars: 'cards/stars',
    drone: 'cards/drone', legacy: 'cards/recipe', training: 'cards/training', research: 'cards/research',
};

// Pictures whose texture was squeezed when it was cut: drawn at their true
// width / height instead of the texture's. Every row, staff, boss and card
// icon was cut from I1 / I2 / I3 at its own shape and stretched to fill
// 140 x 110 inside a 150 x 120 texture (producer 2026-11-29: the Tech
// button's picture "有一点变形"; 2026-11-30: "员工的头像都不对", the
// title-up portrait "被拉伸了"). Each value is the source box's w / h
// (docs/work-log/v3-slices, growth-slices) x (110 / 120) / (140 / 150), the
// texture shape that shows the drawing as it was drawn.
export const ICON_ASPECT: Record<string, number> = {
    'cards/drone': 1.779, 'cards/peel': 1.473, 'cards/recipe': 1.273, 'cards/research': 0.961, 'cards/stars': 1.141,
    'cards/training': 0.965, 'icons/airship': 1.122, 'icons/apprentice': 0.756, 'icons/astronaut': 0.806, 'icons/boss_1': 0.87,
    'icons/boss_2': 0.923, 'icons/boss_3': 0.978, 'icons/boss_4': 0.867, 'icons/boss_5': 0.895, 'icons/boss_6': 0.92,
    'icons/cashier': 0.824, 'icons/doubleOven': 0.804, 'icons/factory': 0.916, 'icons/farm': 1.042, 'icons/fleet': 1.151,
    'icons/kitchen': 0.946, 'icons/line': 1.131, 'icons/manager': 0.804, 'icons/marketing': 0.982, 'icons/mars': 1.137,
    'icons/master': 0.909, 'icons/mixer': 0.795, 'icons/moon': 0.978, 'icons/orbital': 1.337, 'icons/pastry': 0.8,
    'icons/portal': 0.973, 'icons/regional': 0.86, 'icons/rider': 0.918, 'icons/scientist': 0.967, 'icons/solar': 1.167,
    'icons/stoneOven': 0.995, 'icons/tap': 1.056, 'icons/tunnel': 1.053,
};


export const LOCKED_ICON = 'ui/silhouette_master';

// Perk and route icons are named by id.
export const perkIcon = (id: string): string => `perks/${id}`;
// The legacy page's perk icons on their H4 tiles (popups bundle, perk-tiles);
// a perk without its own tile yet shows a stand-in.
const tileOf = (p: { id: string; tile?: string }): string => `perk_tile_${p.tile ?? p.id}`;
export const perkTile = (id: string): string => `popups/${tileOf(PERKS.find(p => p.id === id) ?? { id })}`;
// Deduplicated without spreading a Set: the Cocos build targets a runtime
// where that turns the Set itself into one element.
export const PERK_TILE_FRAMES: readonly string[] = PERKS.map(tileOf).filter((f, i, all) => all.indexOf(f) === i);
// Tile proportions (184 x 160 texture), for placing one in a square slot.
export const PERK_TILE_ASPECT = 184 / 160;
export const routeIcon = (id: string): string => `routes/${id}`;

// The bars round the game when the window is not a phone's shape (config
// SCREEN_FIT): a quiet dark brown. The background picture covers the whole
// game area, so this never shows inside it.
export const LETTERBOX_COLOR = '#1F1611';

// Popups-bundle sprites drawn by code rather than by a generated page
// (docs/work-log/v4-slices-a): loaded with the rest of the bundle.
export const EXTRA_POPUP_FRAMES: readonly string[] = [
    'art_critic', 'art_rain', 'art_gamenight', 'art_streetfest', 'art_full_blast', 'event_badge',
    'panel_green_gold', 'panel_clasp', 'plate_heading', 'row_settings', 'setting_divider', 'button_confirm', 'button_deep_green',
    'card_collection', 'collection_locked', 'card_reopen', 'card_reopen_active', 'route_classic', 'route_delivery', 'route_global', 'route_rule',
    'settings_chef_hat', 'deco_cloth_red', 'deco_cloth_green', 'setting_music', 'setting_sound', 'setting_vibration', 'setting_language', 'setting_avatar', 'setting_portrait',
    'setting_privacy', 'legal_options', 'legal_policy', 'legal_terms', 'legal_contact', 'legal_restore', 'legal_delete',
    'age_row', 'age_row_picked', 'age_confirm_off', 'age_confirm_on',
    'tech_panel', 'tech_close', 'tech_owned', 'tech_row', 'tech_icon_tile',
    'rank_panel', 'rank_portrait', 'rank_ribbon', 'rank_confetti_gold',
];
