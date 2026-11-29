# 第二批动画纹理与锚点

设计宽 720，1 设计 px 对应 1.5 个纹理 px。下面的画布、边距和锚点均以纹理左上角为原点。九宫顺序为左 / 上 / 右 / 下，帧序与正本从左到右一致。

## 顾客脚底与躯干

脚底线指最后一行非零 alpha 像素的下沿。每款四帧共用画布，落地脚下方均留 4 个透明像素。横向按腰部服装两侧的中点配准，遮挡边按衣缝延长估读。站立帧保持原尺寸，步幅加宽的部分向左右等量加画布。接入时保持与站立帧相同的纹理像素缩放，以脚底为垂直定位。

| 角色 | 画布 | 脚底线 y | 下留白 | 腰中线目标 x | 四帧实测 x | 站立头宽 / 四帧头宽 |
|---|---:|---:|---:|---:|---|---|
| office | 117 × 149 | 145 | 4 | 53.5 | 53.76 / 53.49 / 53.22 / 53.74 | 54 / 53, 54, 54, 53 |
| student | 97 × 141 | 137 | 4 | 45 | 44.78 / 45.00 / 44.65 / 44.81 | 60 / 59, 60, 59, 60 |
| auntie | 109 × 163 | 159 | 4 | 50 | 49.67 / 49.59 / 50.36 / 49.72 | 61 / 61, 61, 61, 61 |
| rider | 134 × 163 | 159 | 4 | 54.5 | 54.32 / 54.06 / 54.94 / 54.62 | 49 / 49, 49, 49, 49 |
| granny | 96 × 142 | 138 | 4 | 44.5 | 44.60 / 44.38 / 44.55 / 44.26 | 52 / 52, 52, 52, 52 |
| kid | 78 × 112 | 108 | 4 | 34.5 | 34.16 / 34.93 / 34.72 / 34.43 | 46 / 46, 46, 45, 46 |

## 员工眼位

眼位取两瞳孔暗色像素的中心，再取两眼中点。师傅四帧共同向上加高 32 个纹理像素（21.33 设计 px），保持下沿定位即可对齐柜台。若节点使用中心锚点且按纹理自然尺寸放置，师傅节点中心相对旧画布上移 16 个纹理像素。学徒固定旧画布，统一按第四帧向左递出的纸盒所需空间适配。

| 角色 | 旧画布 → 新画布 | 旧眼位 | 新画布目标眼位 | 四帧 PNG 实测眼位 |
|---|---|---|---|---|
| master | 161 × 141 → 161 × 173 | (59.96, 52.26) | (59.96, 84.26) | (59.52, 83.64) / (60.03, 83.73) / (59.57, 83.86) / (59.98, 83.82) |
| apprentice | 117 × 135 → 117 × 135 | (73.70, 46.09) | (73.70, 46.09) | (73.34, 46.52) / (73.04, 46.62) / (73.36, 46.59) / (73.20, 46.50) |

旧 1、2 帧沿用原 image、texture 和 spriteFrame 的 UUID。师傅两份旧 .meta 中仅尺寸和对应顶点、UV 随高度更新。

## 交付纹理

| 文件（相对 assets/） | 纹理 px | 字节 | 九宫边距 | 来源 |
|---|---:|---:|---|---|
| `resources/stage-stall/customer_office_walk1.png` | 117 × 149 | 6,586 | — | 切出 · K1_office |
| `resources/stage-stall/customer_office_walk2.png` | 117 × 149 | 5,871 | — | 切出 · K1_office |
| `resources/stage-stall/customer_office_walk3.png` | 117 × 149 | 6,673 | — | 切出 · K1_office |
| `resources/stage-stall/customer_office_walk4.png` | 117 × 149 | 6,117 | — | 切出 · K1_office |
| `resources/stage-stall/customer_student_walk1.png` | 97 × 141 | 6,352 | — | 切出 · K1_student |
| `resources/stage-stall/customer_student_walk2.png` | 97 × 141 | 6,033 | — | 切出 · K1_student |
| `resources/stage-stall/customer_student_walk3.png` | 97 × 141 | 6,551 | — | 切出 · K1_student |
| `resources/stage-stall/customer_student_walk4.png` | 97 × 141 | 5,934 | — | 切出 · K1_student |
| `resources/stage-stall/customer_auntie_walk1.png` | 109 × 163 | 7,568 | — | 切出 · K1_auntie |
| `resources/stage-stall/customer_auntie_walk2.png` | 109 × 163 | 7,179 | — | 切出 · K1_auntie |
| `resources/stage-stall/customer_auntie_walk3.png` | 109 × 163 | 7,098 | — | 切出 · K1_auntie |
| `resources/stage-stall/customer_auntie_walk4.png` | 109 × 163 | 6,837 | — | 切出 · K1_auntie |
| `resources/stage-stall/customer_rider_walk1.png` | 134 × 163 | 7,489 | — | 切出 · K1_rider |
| `resources/stage-stall/customer_rider_walk2.png` | 134 × 163 | 6,535 | — | 切出 · K1_rider |
| `resources/stage-stall/customer_rider_walk3.png` | 134 × 163 | 7,093 | — | 切出 · K1_rider |
| `resources/stage-stall/customer_rider_walk4.png` | 134 × 163 | 6,610 | — | 切出 · K1_rider |
| `resources/stage-stall/customer_granny_walk1.png` | 96 × 142 | 5,868 | — | 切出 · K1_granny |
| `resources/stage-stall/customer_granny_walk2.png` | 96 × 142 | 5,418 | — | 切出 · K1_granny |
| `resources/stage-stall/customer_granny_walk3.png` | 96 × 142 | 5,921 | — | 切出 · K1_granny |
| `resources/stage-stall/customer_granny_walk4.png` | 96 × 142 | 5,595 | — | 切出 · K1_granny |
| `resources/stage-stall/customer_kid_walk1.png` | 78 × 112 | 4,426 | — | 切出 · K1_kid |
| `resources/stage-stall/customer_kid_walk2.png` | 78 × 112 | 4,027 | — | 切出 · K1_kid |
| `resources/stage-stall/customer_kid_walk3.png` | 78 × 112 | 4,483 | — | 切出 · K1_kid |
| `resources/stage-stall/customer_kid_walk4.png` | 78 × 112 | 4,141 | — | 切出 · K1_kid |
| `resources/stage-stall/staff_master_1.png` | 161 × 173 | 7,726 | — | 切出 · K2_master |
| `resources/stage-stall/staff_master_2.png` | 161 × 173 | 8,458 | — | 切出 · K2_master |
| `resources/stage-stall/staff_master_3.png` | 161 × 173 | 9,294 | — | 切出 · K2_master |
| `resources/stage-stall/staff_master_4.png` | 161 × 173 | 8,420 | — | 切出 · K2_master |
| `resources/stage-stall/staff_apprentice_1.png` | 117 × 135 | 6,591 | — | 切出 · K2_apprentice |
| `resources/stage-stall/staff_apprentice_2.png` | 117 × 135 | 6,178 | — | 切出 · K2_apprentice |
| `resources/stage-stall/staff_apprentice_3.png` | 117 × 135 | 5,643 | — | 切出 · K2_apprentice |
| `resources/stage-stall/staff_apprentice_4.png` | 117 × 135 | 6,062 | — | 切出 · K2_apprentice |
| `resources/fx/crumb_cheese.png` | 63 × 65 | 3,095 | — | 切出 · K3B_parts |
| `resources/fx/crumb_basil.png` | 60 × 55 | 3,252 | — | 切出 · K3B_parts |
| `resources/fx/crumb_tomato.png` | 53 × 55 | 3,078 | — | 切出 · K3B_parts |
| `resources/fx/crumb_crust.png` | 66 × 63 | 3,488 | — | 切出 · K3B_parts |
| `resources/fx/crumb_flour.png` | 57 × 52 | 3,172 | — | 切出 · K3B_parts |
| `resources/fx/sheen.png` | 132 × 150 | 6,534 | — | 切出 · K4A 右端亮带，深色底反解为 alpha |
| `resources/fx/frenzy_ring.png` | 725 × 314 | 40,575 | — | 切出 · K5B_parts，去除热浪与星点并配准饼沿 |
| `resources/fx/frenzy_wisp.png` | 57 × 77 | 2,485 | — | 切出 · K5B_parts，中上热浪 |
| `resources/fx/frenzy_edge.png` | 180 × 180 | 5,457 | 74/74/74/74 | 切出 · K5B_parts 左上内侧光晕，镜像对齐四角 |
| `resources/ui/pill_frenzy.png` | 224 × 49 | 4,825 | 32/17/32/17 | 重画 · 内置 image_gen，参照 K5B |
| `bundles/popups/rank_panel.png` | 600 × 626 | 138,465 | 110/110/110/110 | 重画 · 内置 image_gen，参照 K6B |
| `bundles/popups/rank_portrait.png` | 461 × 331 | 43,482 | — | 重画 · 内置 image_gen，参照 K6B |
| `bundles/popups/rank_ribbon.png` | 662 × 159 | 29,547 | — | 重画 · 内置 image_gen，参照 K6B |
| `bundles/popups/rank_confetti_gold.png` | 29 × 36 | 1,757 | — | 切出 · K6B，上方金纸；红、绿沿用现有彩纸 |

合计 46 张、493,989 字节，含覆盖的 4 张员工旧帧。

## 复用与接入

| 文件（相对 assets/） | 纹理 px | 已有字节 | 九宫边距 | 来源与位置 |
|---|---:|---:|---|---|
| `bundles/popups/rays_tycoon.png` | 1166 × 1166 | 102,112 | — | 复用 · 暖金放射光，置于面板后层，对应 rank_rays |
| `resources/ui/icon_crown.png` | 91 × 72 | 4,898 | — | 复用 · 金冠 |
| `bundles/popups/confetti_a.png` | 38 × 29 | 1,180 | — | 复用 · 红纸 |
| `bundles/popups/confetti_b.png` | 34 × 25 | 1,157 | — | 复用 · 绿金纸 |
| `bundles/popups/button_confirm.png` | 151 × 125 | 31,506 | 74/0/74/0 | 复用 · 确认按钮，使用原九宫 |
| `resources/icons/boss_3.png` | 150 × 120 | 28,783 | — | 复用 · K6B 示例头像，运行时取当前 boss_N |
| `resources/stage-stall/shaobing_main.png` | 665 × 288 | 89,036 | — | 复用 · 默认披萨；爆单光环定位基准 |
| `resources/stage-stall/pizza_board.png` | 647 × 326 | 111,024 | — | 复用 · 现行无柄圆木底托 |

六款旧 `customer_*_stand`、`customer_*_walk` 合计 12 张保留作切换和对比。预览 GIF 按每位顾客约 150 px 的可见高度等比输出，每帧 150 ms。员工预览按原纹理尺寸输出，每帧 450 ms。

爆单光环与 665×288 的披萨共用中心锚点和缩放。725×314 的纹理按披萨比例取整，横向多 30 px/侧，纵向多 13 px/侧。按高 314 等比计算的宽度为 725.035 px。层序为木板、披萨、光环、热浪。边光按九宫拉满屏，边距 74 纹理 px，约 49.33 设计 px。扫光高 150 纹理 px，由按钮面裁剪，Label 在上层。

称号弹窗层序、14 片彩纸的单片范围、三个 Label 的字体和颜色估值见 [layout.json](layout.json)。金纸来自 K6B 的独立浅金纸片；红、绿纸、金冠、光芒和按钮从已有素材加载。
