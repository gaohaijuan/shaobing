# L3 首页切图清单

新纹理位于 `assets/resources/ui/`。正本为 `art/approved/main-redo/L3.png`，画风参考为 `art/approved/pizza/W2.png`。按可见原图宽高乘以 1080/941，四舍五入到纹理像素。九宫边距单位为纹理 px，顺序是左 / 上 / 右 / 下。每张底图的 .meta、layout.json 和导入后的 SpriteFrame 使用同一套边距。

## 新增纹理

| 文件 | 部位 | 纹理 px | 字节 | 九宫 L/T/R/B | 来源 |
|---|---|---:|---:|---|---|
| `hud_panel.png` | 顶部米色面板、绿色外沿 | 1080 × 193 | 41,967 | 42/32/42/32 | 重画 · image_gen |
| `tile_button.png` | 商店、每日与设置的米色托底 | 160 × 171 | 10,374 | 32/32/32/32 | 重画 · image_gen |
| `tile_settings.png` | 橙色设置按钮 | 135 × 132 | 6,425 | 27/27/27/27 | 重画 · image_gen |
| `icon_gear.png` | 带镂空的金色齿轮 | 102 × 101 | 6,374 | — | 切出 · L3 |
| `icon_gem.png` | 蓝钻，深蓝轮廓 | 64 × 50 | 2,941 | — | 切出 · L3 |
| `icon_daily.png` | 绿勾日历，补齐右上角 | 90 × 90 | 4,924 | — | 重画 · image_gen |
| `icon_crown.png` | 称号冠冕 | 91 × 72 | 4,898 | — | 切出 · L3 |
| `pill_boost.png` | 红色营业加速胶囊 | 248 × 52 | 5,069 | 25/19/25/19 | 重画 · image_gen |
| `icon_boost.png` | 闪电 | 37 × 52 | 2,344 | — | 切出 · L3 |
| `entry_bar.png` | 四入口绿色托盘 | 1080 × 146 | 24,041 | 53/41/53/41 | 重画 · image_gen |
| `entry_pill.png` | 入口米色胶囊 | 271 × 118 | 8,988 | 45/42/45/42 | 重画 · image_gen |
| `icon_world.png` | 地球 | 99 × 98 | 6,417 | — | 切出 · L3 |
| `icon_lab.png` | 实验烧瓶 | 88 × 102 | 6,043 | — | 切出 · L3 |
| `icon_pantry.png` | 番茄酱玻璃罐 | 77 × 96 | 5,409 | — | 切出 · L3 |
| `icon_pass.png` | 季票 | 119 × 102 | 6,872 | — | 切出 · L3 |
| `next_bar.png` | 下一步米色底 | 1074 × 129 | 30,017 | 43/36/43/36 | 重画 · image_gen |
| `card_slot.png` | 单张升级卡底 | 356 × 143 | 14,704 | 41/38/41/38 | 重画 · image_gen |
| `blaze_base.png` | 金边深色火力全开底 | 230 × 230 | 18,469 | — | 重画 · image_gen |
| `blaze_track.png` | 暗青色完整冷却环 | 204 × 204 | 9,084 | — | 重画 · image_gen |
| `blaze_ring.png` | 金色完整进度环 | 204 × 204 | 12,538 | — | 重画 · image_gen |
| `blaze_flame.png` | 独立火焰 | 118 × 127 | 7,576 | — | 切出 · L3 |
| `blaze_glow.png` | 可用状态的外圈柔光 | 269 × 269 | 9,779 | — | 重画 · image_gen |
| `shop_buy_pill.png` | 商店黄色按钮 | 164 × 64 | 3,947 | 31/24/31/24 | 重画 · image_gen |
| `icon_delivery_bike.png` | 配送自行车，旧 rider 图是骑手半身 | 157 × 117 | 10,587 | — | 切出 · L3 |

24 张共 259,787 字节。10 张以正本像素蒙版去边，14 张以内置 image_gen 分别生成，均使用 L3 和 W2 作参考。重画面板保持连续空白内面。日历另补足红点挡住的角，两张环按相同内外径对生成纹理作径向缩放。PNG 使用索引色与 tRNS 分级透明度。

商店黄底 `shop_buy_pill` 和第四行 `icon_delivery_bike` 是正本中需要补出的两项。主包内 rider 画的是骑手半身。分包的 `popups/icon_gem` 在切面高光和轮廓上与 L3 有别，HUD 蓝钻直接从 L3 裁出。

## 复用纹理

路径相对 `assets/resources/`，下列均为复用，新增字节为 0。显示矩形详见 [layout.json](layout.json)。大披萨的原有资源键名为 `stage-stall/shaobing_main`。

| 文件 | 纹理 px | 已有字节 | 九宫 L/T/R/B | 使用位置或状态 |
|---|---:|---:|---|---|
| `icons/apprentice.png` | 150 × 120 | 28,586 | — | `row3Icon` |
| `icons/boss_1.png` | 150 × 120 | 27,942 | — | `row1Icon` |
| `icons/mixer.png` | 150 × 120 | 7,168 | — | `card2Icon` |
| `icons/stoneOven.png` | 150 × 120 | 28,332 | — | `stoneOvenInStall`、`row2Icon` |
| `stage-stall/bg_street.jpg` | 1080 × 2340 | 275,237 | — | `street` |
| `stage-stall/customer_auntie_stand.png` | 91 × 163 | 5,881 | — | `customer_auntie` |
| `stage-stall/customer_office_stand.png` | 97 × 146 | 5,230 | — | `customer_office` |
| `stage-stall/customer_rider_stand.png` | 102 × 163 | 7,113 | — | `customer_rider` |
| `stage-stall/customer_student_stand.png` | 85 × 140 | 4,861 | — | `customer_student` |
| `stage-stall/pizza_box.png` | 826 × 317 | 159,345 | — | `pizzaBox` |
| `stage-stall/scene_rope.png` | 369 × 89 | 6,104 | — | `queueRope` |
| `stage-stall/shaobing_main.png` | 665 × 288 | 89,036 | — | `pizza`、`card3Icon` |
| `stage-stall/staff_apprentice_1.png` | 117 × 135 | 6,258 | — | `apprentice` |
| `stage-stall/staff_master_1.png` | 161 × 141 | 7,244 | — | `master` |
| `stage-stall/stall_cart.png` | 364 × 342 | 77,709 | — | `stall`、`counterLip` |
| `ui/button_buy.png` | 223 × 96 | 26,666 | 50/24/50/24 | `nextBuy`、`row1Buy`、`row2Buy`、`row3Buy`、`row4Buy` |
| `ui/button_buy_disabled.png` | 223 × 96 | 24,592 | 50/24/50/24 | 买不起时替换绿色购买按钮。L3 示例全部可买。 |
| `ui/card_price.png` | 129 × 57 | 7,892 | — | `card1PricePill`、`card2PricePill`、`card3PricePill` |
| `ui/card_row.png` | 1045 × 121 | 3,286 | 39/32/39/32 | 四条升级行底、商店钻石槽、卡条到升级行之间的平面底色（底色用中央无字区域）。 |
| `ui/divider.png` | 6 × 71 | 891 | — | `coinDivider`、`rankDivider`、`row1Divider`、`row2Divider`、`row3Divider`、`row4Divider` |
| `ui/dot_red.png` | 36 × 36 | 3,393 | — | `dailyDot`、`worldDot`、`labDot`、`pantryDot`、`passDot` |
| `ui/entry_label.png` | 116 × 46 | 7,184 | 23/0/23/0 | 火力全开文字牌。请求名 `blaze_label` 直接映射到此文件。 |
| `ui/icon_coin.png` | 97 × 94 | 15,825 | — | `coin`、`card1Coin`、`card2Coin`、`card3Coin`、`row1Coin`、`row2Coin`、`row3Coin`、`row4Coin` |
| `ui/icon_oven_small.png` | 150 × 120 | 24,469 | — | `card1Icon`、`ovensTabIcon` |
| `ui/pill_rate.png` | 292 × 88 | 28,279 | 48/21/48/21 | `rate` |
| `ui/progress_fill.png` | 640 × 42 | 2,663 | 24/0/24/0 | `rankFill`、`nextFill` |
| `ui/progress_track.png` | 793 × 47 | 35,706 | 24/0/24/0 | `rankTrack`、`nextTrack` |
| `ui/tab_button.png` | 256 × 192 | 6,246 | 57/53/57/53 | `ovensTab`、`staffTab`、`legacyTab` |
| `ui/tab_button_selected.png` | 256 × 192 | 51,405 | 57/53/57/53 | `craftTab` |
| `ui/tab_craft.png` | 161 × 105 | 6,254 | — | `craftTabIcon` |
| `ui/tab_heritage.png` | 136 × 94 | 20,027 | — | `legacyTabIcon` |
| `ui/tab_staff.png` | 135 × 111 | 6,733 | — | `staffTabIcon` |
| `ui/tabbar_bg.png` | 1080 × 321 | 8,097 | 63/0/63/0 | `tabBar` |

沿用四个底部标签的现有底纹与按钮，烤炉标签使用烤炉图标。进度填充沿用现有 `progress_fill`，以精灵颜色乘算为绿、按可见长度裁切。未点亮入口的红点有坐标，可按业务状态控制显隐。两名员工与四名顾客的姿态均取主包现有站立帧，设备、牌价和角色姿态与 L3 的差异见 [验收报告](report.md)。
