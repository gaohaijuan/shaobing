# 主界面 A 切图清单

主包新增 4 张透明 PNG，共 67,666 字节。纹理密度为每个设计像素 1.5 纹理像素。下表的设计尺寸取 720 × 1280 正本；来源框取 1086 × 1448 的 N4_parts_alpha.png，按左、上、右、下的开区间记录。各图均取主连通轮廓及抗锯齿边缘，去掉周围孤立残点，缩至目标槽大小。四张图各有独立 .meta。

| 文件（assets/resources/ui/） | 9:16 设计尺寸 | 纹理尺寸 | PNG 字节 | 九宫边距 L/T/R/B（纹理 px） | 来源框与用途 |
|---|---:|---:|---:|---|---|
| `seg_on.png` | 146 × 44 | 219 × 66 | 18,421 | 39/19/39/19 | 切出 · [67, 123, 525, 290)，左上金色选中段 |
| `seg_off.png` | 144 × 42 | 216 × 63 | 16,940 | 39/19/39/19 | 切出 · [563, 123, 1019, 290)，右上奶油色普通段 |
| `icon_stall.png` | 74 × 58 | 111 × 87 | 19,649 | 整图 | 切出 · [60, 383, 542, 882)，左中绿白棚摊位图标 |
| `round_button.png` | 62 × 62 | 93 × 93 | 12,656 | 整图 | 切出 · [127, 983, 470, 1333)，左下普通圆底；图标及通知点单独叠加 |

seg_on 和 seg_off 使用 SLICED 横向拉伸。将节点按目标设计尺寸除以整体缩放值设置，再缩放到设计槽；通常用 2/3。普通段在对比图中用 0.60 节点缩放，固定边显示为约 23/11/23/11 设计 px。layout.json 的 textureBorderLTRB 始终是 SpriteFrame 原始纹理像素，displayBorderLTRB 是个别实例在屏幕上的显示值。底部选中按钮使用 tab_button_selected，普通按钮用 tab_button；两种状态的示例在 menu16 的 menuStall 和 menuLab，legacy 改由 menuLegacy 选中。

## 三处底图

| 部位 | 采用的文件 | 9:16 实测与取舍 |
|---|---|---|
| 单行 HUD | 复用 ui/hud_panel | 奶油色圆角面、暖金细边和绿色周边相符。以九宫铺到 720 × 94，内部单独排一行；旧图的绿色外圈稍厚。 |
| 播报条 | 复用 ui/bar_news | 700 × 63 的长条保留圆端与阴影，喇叭和英文各有独立槽。左右对照的浅色面边缘相差最多 1 px。 |
| 底部菜单 | 复用 ui/tabbar_bg | 720 × 143 的绿色托盘上排五个独立按钮；乘绿色匹配正本，旧图下缘高光较弱。 |

活动第三入口、通知点和营业加速随状态显隐。每日与季票在正本均为普通态，红点使用 ui/dot_red。购物袋属于 B 方案。升级行按现有图标、名称与等级、效果及按钮接入；对比图中只示意正本的三条简化行。字号、颜色与示例英文见 [版面测量](layout.json)。

## 复用文件

下表含四页使用的全部已有纹理。resources 下的资源用 resources.load；popups 下的资源从现有本地分包加载。各文件的本次新增字节均为 0。传承卡及行动钮可在 v3c-slices 的 H4 找到；外框和进度条见 v4-slices-a 的 F1、I4；标题、保留与重置、树页及列头见 heritage-slices 的 H3。

| 文件（相对 assets/） | 纹理尺寸 | 已有字节 | 九宫边距 L/T/R/B（纹理 px） | 来源 |
|---|---:|---:|---|---|
| `bundles/popups/bar_task_fill.png` | 49 × 44 | 2,280 | 23/2/23/2 | 复用 |
| `bundles/popups/bar_task_track.png` | 49 × 45 | 2,455 | 23/2/23/2 | 复用 |
| `bundles/popups/button_start.png` | 222 × 147 | 13,930 | 96/71/96/71 | 复用 |
| `bundles/popups/card_legacy_info.png` | 248 × 232 | 23,837 | 109/103/109/103 | 复用 |
| `bundles/popups/panel_green_gold.png` | 152 × 123 | 36,466 | 72/68/72/47 | 复用 |
| `bundles/popups/perk_tile_craft_hands.png` | 184 × 160 | 14,996 | 整图 | 复用 |
| `bundles/popups/perk_tile_craft_luck.png` | 184 × 162 | 15,240 | 整图 | 复用 |
| `bundles/popups/perk_tile_craft_star.png` | 184 × 160 | 15,307 | 整图 | 复用 |
| `bundles/popups/perk_tile_ind_allday.png` | 184 × 160 | 13,928 | 整图 | 复用 |
| `bundles/popups/perk_tile_ind_night.png` | 184 × 160 | 13,114 | 整图 | 复用 |
| `bundles/popups/perk_tile_ind_stove.png` | 184 × 160 | 12,587 | 整图 | 复用 |
| `bundles/popups/perk_tile_ven_manual.png` | 184 × 160 | 12,563 | 整图 | 复用 |
| `bundles/popups/perk_tile_ven_open.png` | 184 × 160 | 14,781 | 整图 | 复用 |
| `bundles/popups/perk_tile_ven_regulars.png` | 184 × 160 | 14,532 | 整图 | 复用 |
| `resources/cards/peel.png` | 150 × 120 | 20,100 | 整图 | 复用 |
| `resources/craft/skill_double.png` | 165 × 132 | 8,957 | 整图 | 复用 |
| `resources/icons/boss_1.png` | 150 × 120 | 27,942 | 整图 | 复用 |
| `resources/icons/tap.png` | 150 × 120 | 8,715 | 整图 | 复用 |
| `resources/stage-stall/bg_street.jpg` | 1080 × 2340 | 275,237 | 整图 | 复用 |
| `resources/stage-stall/customer_office_stand.png` | 97 × 146 | 5,230 | 整图 | 复用 |
| `resources/stage-stall/customer_rider_stand.png` | 102 × 163 | 7,113 | 整图 | 复用 |
| `resources/stage-stall/customer_student_stand.png` | 85 × 140 | 4,861 | 整图 | 复用 |
| `resources/stage-stall/pizza_board.png` | 647 × 326 | 111,024 | 整图 | 复用 |
| `resources/stage-stall/scene_rope.png` | 369 × 89 | 6,104 | 整图 | 复用 |
| `resources/stage-stall/shaobing_main.png` | 665 × 288 | 89,036 | 整图 | 复用 |
| `resources/stage-stall/staff_apprentice_1.png` | 117 × 135 | 6,591 | 整图 | 复用 |
| `resources/stage-stall/staff_master_1.png` | 161 × 173 | 7,726 | 整图 | 复用 |
| `resources/stage-stall/stall_cart.png` | 364 × 342 | 77,709 | 整图 | 复用 |
| `resources/ui/badge_check.png` | 52 × 51 | 1,605 | 整图 | 复用 |
| `resources/ui/badge_lock.png` | 52 × 51 | 1,746 | 整图 | 复用 |
| `resources/ui/badge_plus.png` | 52 × 51 | 1,584 | 整图 | 复用 |
| `resources/ui/bar_news.png` | 1007 × 88 | 3,396 | 47/20/47/20 | 复用 |
| `resources/ui/blaze_base.png` | 230 × 230 | 18,469 | 整图 | 复用 |
| `resources/ui/blaze_flame.png` | 118 × 127 | 7,576 | 整图 | 复用 |
| `resources/ui/blaze_glow.png` | 269 × 269 | 9,779 | 整图 | 复用 |
| `resources/ui/blaze_ring.png` | 204 × 204 | 12,538 | 整图 | 复用 |
| `resources/ui/blaze_track.png` | 204 × 204 | 9,084 | 整图 | 复用 |
| `resources/ui/box_keep.png` | 74 × 76 | 3,623 | 31/30/31/30 | 复用 |
| `resources/ui/box_reset.png` | 74 × 76 | 3,602 | 31/30/31/30 | 复用 |
| `resources/ui/button_buy.png` | 223 × 96 | 26,666 | 50/24/50/24 | 复用 |
| `resources/ui/buy_mode_pill.png` | 256 × 64 | 18,052 | 34/9/34/9 | 复用 |
| `resources/ui/card_row.png` | 1045 × 121 | 3,286 | 39/32/39/32 | 复用 |
| `resources/ui/chip_column.png` | 80 × 49 | 1,998 | 33/21/33/21 | 复用 |
| `resources/ui/divider.png` | 6 × 71 | 891 | 整图 | 复用 |
| `resources/ui/dot_red.png` | 36 × 36 | 3,393 | 整图 | 复用 |
| `resources/ui/entry_festival.png` | 120 × 120 | 28,995 | 整图 | 复用 |
| `resources/ui/entry_label.png` | 116 × 46 | 7,184 | 23/0/23/0 | 复用 |
| `resources/ui/header_craft.png` | 94 × 74 | 3,138 | 整图 | 复用 |
| `resources/ui/header_industry.png` | 94 × 74 | 2,754 | 整图 | 复用 |
| `resources/ui/hud_panel.png` | 1080 × 193 | 41,967 | 42/32/42/32 | 复用 |
| `resources/ui/icon_boost.png` | 37 × 52 | 2,344 | 整图 | 复用 |
| `resources/ui/icon_coin.png` | 97 × 94 | 15,825 | 整图 | 复用 |
| `resources/ui/icon_crown.png` | 91 × 72 | 4,898 | 整图 | 复用 |
| `resources/ui/icon_daily.png` | 90 × 90 | 4,924 | 整图 | 复用 |
| `resources/ui/icon_gear.png` | 102 × 101 | 6,374 | 整图 | 复用 |
| `resources/ui/icon_gem.png` | 64 × 50 | 2,941 | 整图 | 复用 |
| `resources/ui/icon_lab.png` | 88 × 102 | 6,043 | 整图 | 复用 |
| `resources/ui/icon_megaphone.png` | 129 × 87 | 14,272 | 整图 | 复用 |
| `resources/ui/icon_pantry.png` | 77 × 96 | 5,409 | 整图 | 复用 |
| `resources/ui/icon_pass.png` | 119 × 102 | 6,872 | 整图 | 复用 |
| `resources/ui/icon_scroll.png` | 108 × 126 | 4,377 | 整图 | 复用 |
| `resources/ui/icon_world.png` | 99 × 98 | 6,417 | 整图 | 复用 |
| `resources/ui/list_chevron_gold.png` | 54 × 39 | 2,206 | 整图 | 复用 |
| `resources/ui/list_window.png` | 436 × 212 | 37,220 | 53/67/53/36 | 复用 |
| `resources/ui/next_bar.png` | 1074 × 129 | 30,017 | 43/36/43/36 | 复用 |
| `resources/ui/panel_tree.png` | 128 × 120 | 6,129 | 52/49/52/49 | 复用 |
| `resources/ui/pill_bonus.png` | 90 × 61 | 2,671 | 36/27/36/27 | 复用 |
| `resources/ui/pill_boost.png` | 248 × 52 | 5,069 | 25/19/25/19 | 复用 |
| `resources/ui/pill_coin.png` | 320 × 87 | 26,278 | 59/21/53/21 | 复用 |
| `resources/ui/pill_rate.png` | 292 × 88 | 28,279 | 48/21/48/21 | 复用 |
| `resources/ui/progress_fill.png` | 640 × 42 | 2,663 | 24/0/24/0 | 复用 |
| `resources/ui/progress_track.png` | 793 × 47 | 35,706 | 24/0/24/0 | 复用 |
| `resources/ui/ribbon_title.png` | 542 × 112 | 7,057 | 246/46/246/46 | 复用 |
| `resources/ui/skill_tile.png` | 161 × 156 | 10,721 | 35/34/35/34 | 复用 |
| `resources/ui/tab_button.png` | 256 × 192 | 6,246 | 57/53/57/53 | 复用 |
| `resources/ui/tab_button_selected.png` | 256 × 192 | 51,405 | 57/53/57/53 | 复用 |
| `resources/ui/tab_heritage.png` | 136 × 94 | 20,027 | 整图 | 复用 |
| `resources/ui/tabbar_bg.png` | 1080 × 321 | 8,097 | 63/0/63/0 | 复用 |
| `resources/ui/tile_settings.png` | 135 × 132 | 6,425 | 27/27/27/27 | 复用 |
| `resources/ui/tree_link.png` | 12 × 26 | 552 | 整图 | 复用 |
