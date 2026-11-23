# v4 入口、分店、配料与弹窗切图规格

本批新增 94 张运行时 PNG，共 3,305,242 字节。加载键与 SpriteFrame、Label 的位置见[版面数据](layout.json)，整页拼回及两套食物总览见[对比排版](compare.png)。

## 接入坐标

页面以设计宽 720 等比缩放，原点在左上。每个实例的 sourceLTRB 以正本像素登记，右、下为开边界。rect 是可见区域，spriteRect 包含透明留边。bundle 与 asset 共同定位资源，加载 asset 后追加 /spriteFrame。Label 有示例英文、字号、颜色、对齐与描边估值。

纹理按 1.5 纹理 px 对应 1 设计 px 使用。整图按 spriteRect 摆放。九宫边距以纹理像素给出，使用 SLICED，在 1.5 倍节点上布局后整体缩放至 2/3，固定边即与正本尺度相符。压缩中段的九宫母图可横向或双向延伸。

## 正本取舍与复用

- M2 的入口小牌及 Pantry 的红点挡住圆钮下缘或右缘。五枚圆钮按 M2 用内置 image_gen 还原完整轮廓，标签、倒计时与通知点单独摆放。开关状态字交给 Label。
- F1 的地图底、落点、引线、开店状态和白色名字牌独立。地图素底保留正本无遮挡区域，再以生成底图补齐遮挡区。Tokyo 在正本只有在建金圈，以金圈中心为坐标。其余使用金点。cities 分别登记落点、标记中心及名字牌偏移，绿色、蓝色、金色空框供其他城市填图。东京卡沿用正本完整披萨、加成与三项订单徽章。
- I4 的五个可见配料直接去底。Parmesan 在稀有度展示稿中只出现锁定剪影，按箱内芝士及原画风补全可食用图，运行时归稀有。另十二种配料按同套画风补绘。每张配料均为 189×189 透明画布，等比居中。正本只有每段一行，续行以列间 10 px 作参考。各段实测高度登记在 grid。碎片数直接叠在进度条上，I4 未展示独立碎片货币符号。
- R5–R8 共用 R7 的绿金四角外框与独立空标题牌。R5、I4、R8 按正本另加侧扣。R5 的默认头像为正本含金叶的肖像。可选头像已有 resources/icons/boss_1–6。R6 的可用和未得格子共用奶油色卡底，未得叠剪影与锁。正本两个小操作钮均为绿色，浅色备用状态使用已有 button_restore。R8 的三枚插画含环与金叶，各卡选中和普通状态另换金色或奶油色底。
- E3–E6 使用批准的横稿，按现有 art_influencer 的 726×336 纹理和透明轮廓导出。六款新增城市披萨沿用既有 929×404 画布，保留烘焙纸与原始食物比例，Pide 的船形较扁长。

## 主包入口与设置控件

`assets/resources/ui/` 共 10 张，205,227 字节。

| 文件 | 纹理 px | 字节 | 九宫 L / T / R / B | 来源与提取方式 |
|---|---|---|---|---|
| `arrow_right.png` | 28 × 44 | 2,637 | 整图 | R5 · 正本暗色箭头轮廓去底 |
| `dot_red.png` | 36 × 36 | 3,393 | 整图 | M2 · 正本轮廓蒙版 |
| `entry_festival.png` | 120 × 120 | 28,995 | 整图 | M2 · 内置 image_gen 依据 M2 还原整枚圆形入口，修复小牌、红点遮挡，独立透明 |
| `entry_lab.png` | 120 × 120 | 27,585 | 整图 | M2 · 内置 image_gen 依据 M2 还原整枚圆形入口，修复小牌、红点遮挡，独立透明 |
| `entry_label.png` | 116 × 46 | 7,184 | 23 / 0 / 23 / 0 | M2 · 内置 image_gen 参照正本提取无字底，九宫母图 |
| `entry_pantry.png` | 120 × 120 | 28,139 | 整图 | M2 · 内置 image_gen 依据 M2 还原整枚圆形入口，修复小牌、红点遮挡，独立透明 |
| `entry_pass.png` | 120 × 120 | 27,693 | 整图 | M2 · 内置 image_gen 依据 M2 还原整枚圆形入口，修复小牌、红点遮挡，独立透明 |
| `entry_world.png` | 118 × 118 | 28,239 | 整图 | M2 · 内置 image_gen 依据 M2 还原整枚圆形入口，修复小牌、红点遮挡，独立透明 |
| `toggle_off.png` | 206 × 86 | 25,651 | 整图 | R5 · 内置 image_gen 参照正本补绘，透明轮廓裁切 |
| `toggle_on.png` | 206 × 86 | 25,711 | 整图 | R5 · 内置 image_gen 参照正本补绘，透明轮廓裁切 |

## 弹窗

`assets/bundles/popups/` 共 28 张，969,656 字节。

| 文件 | 纹理 px | 字节 | 九宫 L / T / R / B | 来源与提取方式 |
|---|---|---|---|---|
| `art_critic.png` | 726 × 336 | 100,154 | 整图 | p2/E3 · 正本横稿等比中心裁切。沿用现有插画外形 |
| `art_full_blast.png` | 364 × 196 | 30,776 | 整图 | R7 · 正本火苗轮廓与半透明金光分区去底，保留火芯高光 |
| `art_gamenight.png` | 726 × 336 | 101,455 | 整图 | p2/E5 · 正本横稿等比中心裁切。沿用现有插画外形 |
| `art_rain.png` | 726 × 336 | 134,101 | 整图 | p2/E4 · 正本横稿等比中心裁切。沿用现有插画外形 |
| `art_streetfest.png` | 726 × 336 | 114,092 | 整图 | p2/E6 · 正本横稿等比中心裁切。沿用现有插画外形 |
| `button_confirm.png` | 151 × 125 | 31,506 | 74 / 0 / 74 / 0 | R5 · 正本无字端帽、边条与空白中心九宫取样 |
| `button_deep_green.png` | 163 × 146 | 10,923 | 80 / 0 / 80 / 0 | R6 · 正本无字端帽、边条与空白中心九宫取样 |
| `card_collection.png` | 61 × 52 | 6,065 | 28 / 24 / 28 / 24 | R6 · 正本九宫分区取空白像素，标题、图标另置 |
| `card_reopen.png` | 222 × 108 | 16,699 | 24 / 24 / 24 / 24 | R8 · 内置 image_gen 参照正本提取无字底，九宫母图 |
| `card_reopen_active.png` | 222 × 108 | 12,121 | 24 / 24 / 24 / 24 | R8 · 内置 image_gen 参照正本提取无字底，九宫母图 |
| `collection_locked.png` | 267 × 231 | 27,226 | 整图 | R6 · 正本前景去底 |
| `collection_margherita.png` | 274 × 242 | 40,535 | 整图 | R6 · 正本前景去底 |
| `collection_newyork.png` | 270 × 258 | 43,579 | 整图 | R6 · 正本前景去底 |
| `panel_clasp.png` | 50 × 42 | 4,795 | 整图 | R5 · R5 正本金色侧扣去底。右侧水平镜像 |
| `panel_green_gold.png` | 152 × 123 | 36,466 | 72 / 68 / 72 / 47 | R7 · R7 正本九宫分区采样，保留完整绿金边、卷角和无字纸面 |
| `plate_heading.png` | 570 × 127 | 29,018 | 152 / 0 / 152 / 0 | R5 · 内置 image_gen 参照 R5 标题牌清字，固定两端金叶与铆钉 |
| `route_classic.png` | 271 × 263 | 35,774 | 整图 | R8 · 正本外轮廓约束去底，保留完整金圈、门面、船与金叶 |
| `route_delivery.png` | 265 × 259 | 29,442 | 整图 | R8 · 正本外轮廓约束去底，保留完整金圈、门面、船与金叶 |
| `route_global.png` | 267 × 259 | 30,011 | 整图 | R8 · 正本外轮廓约束去底，保留完整金圈、门面、船与金叶 |
| `route_rule.png` | 228 × 6 | 2,493 | 整图 | R8 · 正本路线卡横线去底 |
| `row_settings.png` | 102 × 140 | 15,803 | 47 / 47 / 47 / 47 | R5 · R5 行底左端帽镜像，两端与空白中心采样，不含行图标和文字 |
| `setting_avatar.png` | 127 × 108 | 20,258 | 整图 | R5 · 正本前景去底 |
| `setting_divider.png` | 8 × 87 | 1,275 | 整图 | R5 · 正本竖分隔线去底 |
| `setting_language.png` | 107 × 106 | 21,269 | 整图 | R5 · 正本前景去底 |
| `setting_music.png` | 98 × 102 | 13,967 | 整图 | R5 · 正本前景去底 |
| `setting_portrait.png` | 200 × 182 | 18,478 | 整图 | R5 · 正本前景去底 |
| `setting_sound.png` | 121 × 96 | 18,091 | 整图 | R5 · 正本前景去底 |
| `setting_vibration.png` | 135 × 99 | 23,284 | 整图 | R5 · 正本前景去底 |

## 全球分店

`assets/bundles/world/` 共 20 张，617,672 字节。

| 文件 | 纹理 px | 字节 | 九宫 L / T / R / B | 来源与提取方式 |
|---|---|---|---|---|
| `bonus_drone.png` | 176 × 178 | 16,041 | 整图 | F1 · 正本轮廓蒙版 |
| `frame_bonus.png` | 176 × 178 | 14,863 | 整图 | F1 · 内置 image_gen 参照正本补绘，透明轮廓裁切 |
| `frame_pizza.png` | 219 × 198 | 18,011 | 整图 | F1 · 内置 image_gen 参照正本补绘，透明轮廓裁切 |
| `frame_task.png` | 144 × 144 | 11,109 | 整图 | F1 · 内置 image_gen 参照正本补绘，透明轮廓裁切 |
| `laurel_left.png` | 102 × 136 | 18,866 | 整图 | F1 · 正本前景去底 |
| `laurel_right.png` | 101 × 136 | 18,710 | 整图 | F1 · 正本前景去底 |
| `leader_city.png` | 44 × 42 | 2,783 | 整图 | F1 · 正本圣保罗名字牌引线轮廓。以宽端为起点 |
| `map_world.png` | 980 × 654 | 307,703 | 整图 | F1 · 正本无覆盖处保留，城市、标签、引线及边框遮挡区取内置 image_gen 补绘底图 |
| `marker_building.png` | 94 × 93 | 18,940 | 整图 | F1 · 内置 image_gen 参照正本补绘，透明轮廓裁切 |
| `marker_locked.png` | 44 × 52 | 5,234 | 整图 | F1 · 正本前景去底 |
| `marker_open.png` | 58 × 47 | 6,468 | 整图 | F1 · 正本前景去底 |
| `order_drone.png` | 144 × 118 | 34,618 | 整图 | F1 · 正本轮廓蒙版 |
| `order_tap.png` | 142 × 116 | 37,921 | 整图 | F1 · 正本轮廓蒙版 |
| `order_upgrade.png` | 141 × 116 | 31,766 | 整图 | F1 · 正本轮廓蒙版 |
| `pill_city.png` | 122 × 45 | 6,086 | 22 / 0 / 22 / 0 | F1 · 内置 image_gen 参照正本提取无字底，九宫母图 |
| `pin_city.png` | 18 × 18 | 1,177 | 整图 | F1 · 正本轮廓蒙版 |
| `pizza_tokyo.png` | 219 × 198 | 28,514 | 整图 | F1 · 正本轮廓蒙版 |
| `plate_city.png` | 124 × 107 | 21,569 | 60 / 0 / 60 / 0 | F1 · 正本无字端帽、边条与空白中心九宫取样 |
| `star_off.png` | 71 × 70 | 7,357 | 整图 | F1 · 正本暗星实色轮廓去底 |
| `star_on.png` | 79 × 75 | 9,936 | 整图 | F1 · 正本前景去底 |

## 秘制配料

`assets/bundles/pantry/` 共 30 张，462,113 字节。

| 文件 | 纹理 px | 字节 | 九宫 L / T / R / B | 来源与提取方式 |
|---|---|---|---|---|
| `bar_locked.png` | 46 × 40 | 4,044 | 21 / 0 / 21 / 0 | I4 · 正本无字端帽、边条与空白中心九宫取样 |
| `crate.png` | 335 × 279 | 42,151 | 整图 | I4 · 正本前景去底 |
| `frame_common.png` | 222 × 108 | 13,887 | 24 / 24 / 24 / 24 | I4 · 内置 image_gen 参照正本提取无字底，九宫母图 |
| `frame_legendary.png` | 222 × 108 | 13,230 | 24 / 24 / 24 / 24 | I4 · 内置 image_gen 参照正本提取无字底，九宫母图 |
| `frame_rare.png` | 222 × 108 | 13,652 | 24 / 24 / 24 / 24 | I4 · 内置 image_gen 参照正本提取无字底，九宫母图 |
| `ing_balsamic.png` | 189 × 189 | 11,819 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_basil.png` | 189 × 189 | 17,770 | 整图 | I4 · 正本前景去底 |
| `ing_chili_oil.png` | 189 × 189 | 13,488 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_flour.png` | 189 × 189 | 20,196 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_garlic.png` | 189 × 189 | 17,758 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_mozzarella.png` | 189 × 189 | 16,745 | 整图 | I4 · 正本前景去底 |
| `ing_mushroom.png` | 189 × 189 | 18,027 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_olive_oil.png` | 189 × 189 | 12,109 | 整图 | I4 · 正本前景去底 |
| `ing_onion.png` | 189 × 189 | 17,341 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_oregano.png` | 189 × 189 | 18,779 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_parmesan.png` | 189 × 189 | 21,289 | 整图 | I4 · 内置 image_gen 参考 I4 箱中芝士与锁定剪影补完 |
| `ing_pepper.png` | 189 × 189 | 16,431 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_pesto.png` | 189 × 189 | 21,188 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_saffron.png` | 189 × 189 | 17,020 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_san_marzano.png` | 189 × 189 | 15,480 | 整图 | I4 · 正本前景去底 |
| `ing_sea_salt.png` | 189 × 189 | 13,461 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_tomato.png` | 189 × 189 | 17,613 | 整图 | I4 · 内置 image_gen 按 I4 同系列补画 |
| `ing_truffle.png` | 189 × 189 | 20,852 | 整图 | I4 · 正本前景去底 |
| `ingredient_locked.png` | 174 × 164 | 13,179 | 整图 | I4 · 正本灰色未得轮廓与锁去底 |
| `level_pill.png` | 32 × 36 | 3,087 | 14 / 0 / 14 / 0 | I4 · 正本无字端帽、边条与空白中心九宫取样 |
| `market_card.png` | 61 × 36 | 4,350 | 28 / 16 / 28 / 16 | I4 · 正本九宫分区取空白像素，标题、图标另置 |
| `ribbon_common.png` | 85 × 70 | 11,547 | 40 / 0 / 40 / 0 | I4 · 正本无字端帽、边条与空白中心九宫取样 |
| `ribbon_legendary.png` | 85 × 71 | 11,823 | 40 / 0 / 40 / 0 | I4 · 正本无字端帽、边条与空白中心九宫取样 |
| `ribbon_market.png` | 85 × 72 | 12,070 | 40 / 0 / 40 / 0 | I4 · 正本无字端帽、边条与空白中心九宫取样 |
| `ribbon_rare.png` | 85 × 70 | 11,727 | 40 / 0 / 40 / 0 | I4 · 正本无字端帽、边条与空白中心九宫取样 |

## 城市披萨

`assets/bundles/collection/` 共 6 张，1,050,574 字节。

| 文件 | 纹理 px | 字节 | 九宫 L / T / R / B | 来源与提取方式 |
|---|---|---|---|---|
| `kind_cairo.png` | 929 × 404 | 176,463 | 整图 | 内置 image_gen 参照 kind_tokyo。原画含烘焙纸等比缩至共用 929×404 画布 |
| `kind_istanbul.png` | 929 × 404 | 134,721 | 整图 | 内置 image_gen 参照 kind_tokyo。原画含烘焙纸等比缩至共用 929×404 画布 |
| `kind_mexico.png` | 929 × 404 | 179,794 | 整图 | 内置 image_gen 参照 kind_tokyo。原画含烘焙纸等比缩至共用 929×404 画布 |
| `kind_mumbai.png` | 929 × 404 | 181,207 | 整图 | 内置 image_gen 参照 kind_tokyo。原画含烘焙纸等比缩至共用 929×404 画布 |
| `kind_seoul.png` | 929 × 404 | 190,984 | 整图 | 内置 image_gen 参照 kind_tokyo。原画含烘焙纸等比缩至共用 929×404 画布 |
| `kind_sydney.png` | 929 × 404 | 187,405 | 整图 | 内置 image_gen 参照 kind_tokyo。原画含烘焙纸等比缩至共用 929×404 画布 |

## 现有部件直接复用

| 加载路径 | 纹理 px | 字节 | 九宫 L / T / R / B |
|---|---|---|---|
| popups/bar_task_fill | 49 × 44 | 2,280 | 23 / 2 / 23 / 2 |
| popups/bar_task_track | 49 × 45 | 2,455 | 23 / 2 / 23 / 2 |
| popups/button_gem | 83 × 74 | 3,879 | 40 / 2 / 40 / 2 |
| popups/button_restore | 95 × 80 | 4,599 | 46 / 2 / 46 / 2 |
| popups/icon_ad | 85 × 89 | 3,458 | 整图 |
| popups/icon_gem | 63 × 49 | 2,640 | 整图 |
| popups/icon_recipe_points | 184 × 197 | 13,292 | 整图 |
| popups/scroll_legacy_thumb | 29 × 106 | 2,750 | 10 / 16 / 10 / 16 |
| popups/scroll_legacy_track | 22 × 34 | 1,492 | 7 / 12 / 7 / 12 |
| ui/icon_coin | 97 × 94 | 15,825 | 整图 |

图鉴总览的原有七款由 resources/stage-stall/shaobing_main 与 collection/kind_newyork、kind_chicago、kind_detroit、kind_saopaulo、kind_tokyo、kind_gold 提供。
