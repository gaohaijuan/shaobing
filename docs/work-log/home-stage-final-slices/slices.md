# 首页舞台与科技弹窗切图清单

本单新增 9 张透明 PNG。主包 4 张共 161,171 字节，popups 分包 5 张共 87,288 字节。每张新增纹理均带独立 Cocos SpriteFrame 元数据。正本是 home-stage 下的 C_folded、C_expanded、B_folded 和 S3A，重画以 L3 与 W2 校准风格。

## 新增

| 文件（相对 assets/） | 纹理 px | 字节 | 九宫 L/T/R/B | 来源与用途 |
|---|---:|---:|---|---|
| `resources/stage-stall/pizza_board.png` | 647 × 326 | 111,024 | — | 重画 · image_gen，B 的浅蜂蜜色木纹、圆边与侧壁，去柄，保留贴地软影。 |
| `resources/ui/skill_tile.png` | 161 × 156 | 10,721 | 35/34/35/34 | 重画 · image_gen，C 右侧两格共用。 |
| `resources/ui/list_window.png` | 436 × 212 | 37,220 | 53/67/53/36 | 重画 · image_gen，B 的细金平框与通栏绿条，按 C 收起态压低标题。 |
| `resources/ui/list_chevron_gold.png` | 54 × 39 | 2,206 | — | 切出 · C_folded，去除箭头周围的绿底，展开态上下翻转。 |
| `bundles/popups/tech_panel.png` | 366 × 330 | 32,339 | 76/76/76/76 | 重画 · image_gen，S3A 的绿金圆角外框，现有 panel_green_gold 内缘有卷纹。 |
| `bundles/popups/tech_close.png` | 154 × 151 | 12,269 | — | 切出 · S3A，沿红钮的金色外缘去底，保留白色关闭图形。 |
| `bundles/popups/tech_owned.png` | 376 × 61 | 8,822 | 36/23/36/23 | 重画 · image_gen，S3A 计数胶囊。 |
| `bundles/popups/tech_row.png` | 378 × 170 | 22,680 | 40/39/40/39 | 重画 · image_gen，S3A 单档科技的米色卡片。 |
| `bundles/popups/tech_icon_tile.png` | 204 × 161 | 11,178 | 33/32/33/32 | 重画 · image_gen，S3A 卡片左侧的浅金色图标底。 |

纹理单位以 1080 宽为基准，1.5 纹理 px 对应 1 设计 px。list_window、tech_panel 和 tech_row 在量化前缩短了可拉伸的空白区，四角及边线按目标密度保留。应用九宫时可在 1.5 倍设计尺寸的节点上设 SLICED，再整体缩放到 2/3。列表外框的上边距 67 纹理 px 囊括通栏标题与金色分界线，下边距 36 px 保护底角，左右各 53 px。两态使用同一 SpriteFrame。

## 复用

以下文件新增字节均为 0。资源键、状态和每页的显示矩形见 [layout.json](layout.json)。

| 文件（相对 assets/） | 纹理 px | 字节 | 九宫 L/T/R/B | 来源与用途 |
|---|---:|---:|---|---|
| `bundles/collection/kind_cairo.png` | 929 × 404 | 176,463 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_chicago.png` | 929 × 404 | 131,162 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_detroit.png` | 929 × 404 | 155,474 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_gold.png` | 929 × 404 | 142,319 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_istanbul.png` | 929 × 404 | 134,721 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_mexico.png` | 929 × 404 | 179,794 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_mumbai.png` | 929 × 404 | 181,207 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_newyork.png` | 929 × 404 | 160,111 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_saopaulo.png` | 929 × 404 | 144,482 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_seoul.png` | 929 × 404 | 190,984 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_sydney.png` | 929 × 404 | 187,405 | — | 复用 · 图鉴更换大披萨 |
| `bundles/collection/kind_tokyo.png` | 929 × 404 | 139,975 | — | 复用 · 图鉴更换大披萨 |
| `bundles/popups/plate_heading.png` | 570 × 127 | 29,018 | 152/0/152/0 | 复用 · tech_plate；两端麦穗、金纽和轮廓与 S3A 对应，左右边距保护麦穗。 |
| `resources/cards/recipe.png` | 150 × 120 | 26,770 | — | 复用 · skill1Icon、skill2Icon、tech1Icon、tech2Icon、tech3Icon |
| `resources/icons/apprentice.png` | 150 × 120 | 28,586 | — | 复用 · row3Icon |
| `resources/icons/boss_1.png` | 150 × 120 | 27,942 | — | 复用 · row1Icon |
| `resources/icons/stoneOven.png` | 150 × 120 | 28,332 | — | 复用 · row2Icon、stoneOvenInStall |
| `resources/stage-stall/bg_street.jpg` | 1080 × 2340 | 275,237 | — | 复用 · street |
| `resources/stage-stall/customer_auntie_stand.png` | 91 × 163 | 5,881 | — | 复用 · customer_auntie |
| `resources/stage-stall/customer_office_stand.png` | 97 × 146 | 5,230 | — | 复用 · customer_office |
| `resources/stage-stall/customer_rider_stand.png` | 102 × 163 | 7,113 | — | 复用 · customer_rider |
| `resources/stage-stall/customer_student_stand.png` | 85 × 140 | 4,861 | — | 复用 · customer_student |
| `resources/stage-stall/scene_rope.png` | 369 × 89 | 6,104 | — | 复用 · queueRope |
| `resources/stage-stall/shaobing_main.png` | 665 × 288 | 89,036 | — | 复用 · pizza |
| `resources/stage-stall/staff_apprentice_1.png` | 117 × 135 | 6,258 | — | 复用 · apprentice |
| `resources/stage-stall/staff_master_1.png` | 161 × 141 | 7,244 | — | 复用 · master |
| `resources/stage-stall/stall_cart.png` | 364 × 342 | 77,709 | — | 复用 · counterLip、stall |
| `resources/ui/blaze_base.png` | 230 × 230 | 18,469 | — | 复用 · blazeBase |
| `resources/ui/blaze_flame.png` | 118 × 127 | 7,576 | — | 复用 · blazeFlame |
| `resources/ui/blaze_glow.png` | 269 × 269 | 9,779 | — | 复用 · blazeGlow |
| `resources/ui/blaze_ring.png` | 204 × 204 | 12,538 | — | 复用 · blazeRing |
| `resources/ui/blaze_track.png` | 204 × 204 | 9,084 | — | 复用 · blazeTrack |
| `resources/ui/button_buy.png` | 223 × 96 | 26,666 | 50/24/50/24 | 复用 · nextBuy、row1Buy、row2Buy、row3Buy、row4Buy、tech1Buy、tech2Buy |
| `resources/ui/button_buy_disabled.png` | 223 × 96 | 24,592 | 50/24/50/24 | 复用 · tech3Buy |
| `resources/ui/card_row.png` | 1045 × 121 | 3,286 | 39/32/39/32 | 复用 · row_plain；收起/展开升级行，细线包含在底图下沿。另取无字中心色作列表后衬。 |
| `resources/ui/divider.png` | 6 × 71 | 891 | — | 复用 · coinDivider、rankDivider、row1Divider、row2Divider、row3Divider、row4Divider、tech1Divider、tech2Divider、tech3Divider |
| `resources/ui/dot_red.png` | 36 × 36 | 3,393 | — | 复用 · dailyDot、labDot、pantryDot、passDot、skill1Dot、skill2Dot、worldDot |
| `resources/ui/entry_bar.png` | 1080 × 146 | 24,041 | 53/41/53/41 | 复用 · entryBar |
| `resources/ui/entry_label.png` | 116 × 46 | 7,184 | 23/0/23/0 | 复用 · 火力全开文字牌；配套五张 blaze 纹理另列。 |
| `resources/ui/entry_pill.png` | 271 × 118 | 8,988 | 45/42/45/42 | 复用 · labPill、pantryPill、passPill、worldPill |
| `resources/ui/hud_panel.png` | 1080 × 193 | 41,967 | 42/32/42/32 | 复用 · hud |
| `resources/ui/icon_boost.png` | 37 × 52 | 2,344 | — | 复用 · bolt |
| `resources/ui/icon_coin.png` | 97 × 94 | 15,825 | — | 复用 · coin、row1Coin、row2Coin、row3Coin、row4Coin、skill1Coin、skill2Coin、tech1Coin、tech2Coin、tech3Coin |
| `resources/ui/icon_crown.png` | 91 × 72 | 4,898 | — | 复用 · crown |
| `resources/ui/icon_daily.png` | 90 × 90 | 4,924 | — | 复用 · calendar |
| `resources/ui/icon_delivery_bike.png` | 157 × 117 | 10,587 | — | 复用 · row4Icon |
| `resources/ui/icon_gear.png` | 102 × 101 | 6,374 | — | 复用 · gear |
| `resources/ui/icon_gem.png` | 64 × 50 | 2,941 | — | 复用 · gem |
| `resources/ui/icon_lab.png` | 88 × 102 | 6,043 | — | 复用 · labIcon |
| `resources/ui/icon_oven_small.png` | 150 × 120 | 24,469 | — | 复用 · ovensTabIcon |
| `resources/ui/icon_pantry.png` | 77 × 96 | 5,409 | — | 复用 · pantryIcon |
| `resources/ui/icon_pass.png` | 119 × 102 | 6,872 | — | 复用 · passIcon |
| `resources/ui/icon_world.png` | 99 × 98 | 6,417 | — | 复用 · worldIcon |
| `resources/ui/next_bar.png` | 1074 × 129 | 30,017 | 43/36/43/36 | 复用 · nextPanel |
| `resources/ui/pill_boost.png` | 248 × 52 | 5,069 | 25/19/25/19 | 复用 · boost |
| `resources/ui/pill_rate.png` | 292 × 88 | 28,279 | 48/21/48/21 | 复用 · rate |
| `resources/ui/progress_fill.png` | 640 × 42 | 2,663 | 24/0/24/0 | 复用 · nextFill、rankFill |
| `resources/ui/progress_track.png` | 793 × 47 | 35,706 | 24/0/24/0 | 复用 · nextTrack、rankTrack |
| `resources/ui/shop_buy_pill.png` | 164 × 64 | 3,947 | 31/24/31/24 | 复用 · shopButton |
| `resources/ui/tab_button.png` | 256 × 192 | 6,246 | 57/53/57/53 | 复用 · legacyTab、ovensTab、staffTab |
| `resources/ui/tab_button_selected.png` | 256 × 192 | 51,405 | 57/53/57/53 | 复用 · craftTab |
| `resources/ui/tab_craft.png` | 161 × 105 | 6,254 | — | 复用 · craftTabIcon |
| `resources/ui/tab_heritage.png` | 136 × 94 | 20,027 | — | 复用 · legacyTabIcon |
| `resources/ui/tab_staff.png` | 135 × 111 | 6,733 | — | 复用 · staffTabIcon |
| `resources/ui/tabbar_bg.png` | 1080 × 321 | 8,097 | 63/0/63/0 | 复用 · tabBar |
| `resources/ui/tile_button.png` | 160 × 171 | 10,374 | 32/32/32/32 | 复用 · dailyTile、settingsTile、shopTile |
| `resources/ui/tile_settings.png` | 135 × 132 | 6,425 | 27/27/27/27 | 复用 · settingsFace |

## 与正本的对应

火力全开保持 L3 的圆底、顶端起算的金色亮环、暗青环、三瓣火焰和独立文字牌。C 的圆底从正本约 200 px 缩到 183 px，整体下移到铺石地面。暗环可见弧长随冷却状态改变。放大对照未见需要新增的零件。

科技卡片和技能键里的书使用现有 cards/recipe。它的封面角度、颜色和图案与 S3A 的食谱书有差异。购买按钮继续共用 ui/button_buy 和 ui/button_buy_disabled。科技窗口的标题、数量、描述、效果、价格及首页的“+3”均为独立 Label。
