# 场景流水动画纹理与锚点

坐标原点为完整 PNG 画布的左上角，x 向右、y 向下。1 设计像素对应 1.5 个纹理像素。所有运行时 PNG 均使用透明底、关闭自动裁边和居中锚点。

## 外卖盒

白盒绿边 B 入库。两款都取三分之四俯视角，能看到前侧与右侧盒壁；都缩至 30 × 20 设计像素，按上班族和小孩当前持盒位置摆回。A 的牛皮纸下沿在小孩橙色衣服前较接近，B 的绿色盒沿在两人衣服前都能连续辨认。入库画布 45 × 30 纹理像素，绿色披萨图形和闭合盖缝在缩小后仍可见。候选原图 `box-sheet.png` 左 A 右 B。

## 员工接入

学徒直接按朝右使用。r1 从左接盒，r2 捧在身前，二者作待机；到取餐点显示 r3，交出后短显空手 r4。r3 的纹理可见右界 x=108，距画布右边 9 像素。师傅 pack1–4 为取饼、入盒、合盖、向右送盒；下一轮取新饼。师傅画布从旧 161 × 173 顶部去掉 32 纹理像素，下缘和旧画布的比例位置保持一致。小店参考矩形按旧放缩为 (319, 445.0, 83, 73.0) 设计像素，学徒沿用 (401, 452, 63, 72.7)。

学徒以现有 1 帧水平翻转后的眼睛中点 (42.65, 46.49) 配准。师傅以现有 1 帧眼睛中点 (59.49, 83.76) 减去顶部 32 px 得到 (59.49, 51.76)。这两行都使用有非零 alpha 的上色眼部暗像素质心。

## 四帧实测眼位

月球人的步行画布相对站立画布左右等量加宽，有需要时在顶部留余量。绿色独眼量单瞳，紫色果冻量三瞳平均，奶奶量两条笑眼的暗弧。其余取两瞳平均。极差列为同组任意两帧的最大欧氏距离，单位为设计像素。

| 角色 | 画布（纹理 px） | 目标眼位 | 第 1 至 4 帧 PNG 实测眼位 | 最大距离（设计 px） |
|---|---|---|---|---|
| apprentice | 117 × 135 | (42.65, 46.49) | (42.29, 46.19) / (42.33, 46.15) / (42.13, 46.15) / (42.25, 46.10) | 0.133 |
| master | 161 × 141 | (59.49, 51.76) | (59.16, 51.62) / (59.09, 51.64) / (59.17, 51.62) / (59.04, 51.58) | 0.090 |
| astro_office | 124 × 152 | (56.20, 34.77) | (56.03, 34.71) / (56.16, 34.60) / (56.08, 34.65) / (56.12, 34.56) | 0.114 |
| alien_green | 92 × 116 | (35.42, 42.53) | (34.76, 42.62) / (34.70, 42.46) / (34.69, 42.50) / (34.72, 42.57) | 0.111 |
| astro_mom | 104 × 152 | (43.01, 38.64) | (42.50, 38.70) / (42.45, 38.81) / (42.26, 38.70) / (42.26, 38.83) | 0.182 |
| alien_teal | 96 × 158 | (42.21, 24.30) | (42.07, 24.83) / (42.04, 24.82) / (42.01, 24.82) / (41.92, 24.78) | 0.100 |
| astro_rider | 112 × 158 | (49.94, 37.65) | (49.35, 37.48) / (49.17, 37.46) / (49.05, 37.70) / (49.02, 37.51) | 0.251 |
| alien_purple | 182 × 122 | (81.08, 37.87) | (80.62, 38.09) / (80.70, 38.01) / (80.69, 38.05) / (80.55, 38.09) | 0.118 |
| astro_granny | 102 × 147 | (45.83, 36.40) | (45.51, 36.04) / (45.50, 36.07) / (45.73, 36.08) / (45.62, 36.10) | 0.154 |

## 月球步行锚点

以站立帧的缩放和脚底接地线放置。画布按本表除以 1.5 计算 stepW / stepH，月球场景再乘现有 0.72。每帧落地部位以下留 4 个全透明像素。躯干按衣带或身体中线配准，再以局部图案匹配复核编码纹理。紫色果冻用裙缘上方的躯干与下方软足；足叶向左伸展、收拢、向后拖曳、回中。

| 角色 | 站立画布 | 步行画布 | 落脚下界 y | 第 1 至 4 帧腰中线 x | 眼部横截面宽，站立 / 步行 |
|---|---|---|---|---|---|
| astro_office | 98 × 152 | 124 × 152 | 148 | 60.01 / 59.98 / 60.00 / 60.05 | 61 / 61, 60, 61, 60 |
| alien_green | 92 × 113 | 92 × 116 | 112 | 43.97 / 43.92 / 43.95 / 43.99 | 39 / 40, 38, 40, 40 |
| astro_mom | 92 × 152 | 104 × 152 | 148 | 52.02 / 52.00 / 52.01 / 52.02 | 72 / 72, 72, 72, 72 |
| alien_teal | 94 × 158 | 96 × 158 | 154 | 49.96 / 49.88 / 49.98 / 50.01 | 46 / 46, 46, 46, 46 |
| astro_rider | 110 × 158 | 112 × 158 | 154 | 56.99 / 56.99 / 57.00 / 56.97 | 65 / 65, 65, 65, 65 |
| alien_purple | 160 × 119 | 182 × 122 | 118 | 90.92 / 91.01 / 91.04 / 91.00 | 78 / 79, 78, 78, 78 |
| astro_granny | 90 × 143 | 102 × 147 | 143 | 50.99 / 51.01 / 50.99 / 50.99 | 63 / 63, 63, 63, 63 |

## 文件与来源

下列 37 张均来自内置 image_gen 原始出图。帧表按从左到右切取，组内使用同一画布；`*-sheet.png` 原图、`*-registered.png` 等格浅灰底排版和校验值见回传目录。

| 文件（相对 assets/） | 纹理 px | 字节 | 来源 |
|---|---|---|---|
| `resources/stage-stall/takeaway_box.png` | 45 × 30 | 1,876 | `box-sheet.png` 右侧 B |
| `resources/stage-stall/staff_apprentice_r1.png` | 117 × 135 | 3,652 | `apprentice-sheet.png` 第 1 格 |
| `resources/stage-stall/staff_apprentice_r2.png` | 117 × 135 | 3,444 | `apprentice-sheet.png` 第 2 格 |
| `resources/stage-stall/staff_apprentice_r3.png` | 117 × 135 | 3,836 | `apprentice-sheet.png` 第 3 格 |
| `resources/stage-stall/staff_apprentice_r4.png` | 117 × 135 | 3,678 | `apprentice-sheet.png` 第 4 格 |
| `resources/stage-stall/staff_master_pack1.png` | 161 × 141 | 6,113 | `master-sheet.png` 第 1 格 |
| `resources/stage-stall/staff_master_pack2.png` | 161 × 141 | 6,281 | `master-sheet.png` 第 2 格 |
| `resources/stage-stall/staff_master_pack3.png` | 161 × 141 | 5,554 | `master-sheet.png` 第 3 格 |
| `resources/stage-stall/staff_master_pack4.png` | 161 × 141 | 5,692 | `master-sheet.png` 第 4 格 |
| `bundles/stage-global/customer_astro_office_walk1.png` | 124 × 152 | 6,309 | `astro_office-sheet.png` 第 1 格 |
| `bundles/stage-global/customer_astro_office_walk2.png` | 124 × 152 | 5,472 | `astro_office-sheet.png` 第 2 格 |
| `bundles/stage-global/customer_astro_office_walk3.png` | 124 × 152 | 5,747 | `astro_office-sheet.png` 第 3 格 |
| `bundles/stage-global/customer_astro_office_walk4.png` | 124 × 152 | 5,880 | `astro_office-sheet.png` 第 4 格 |
| `bundles/stage-global/customer_alien_green_walk1.png` | 92 × 116 | 3,803 | `alien_green-sheet.png` 第 1 格 |
| `bundles/stage-global/customer_alien_green_walk2.png` | 92 × 116 | 3,629 | `alien_green-sheet.png` 第 2 格 |
| `bundles/stage-global/customer_alien_green_walk3.png` | 92 × 116 | 3,631 | `alien_green-sheet.png` 第 3 格 |
| `bundles/stage-global/customer_alien_green_walk4.png` | 92 × 116 | 3,510 | `alien_green-sheet.png` 第 4 格 |
| `bundles/stage-global/customer_astro_mom_walk1.png` | 104 × 152 | 5,834 | `astro_mom-sheet.png` 第 1 格 |
| `bundles/stage-global/customer_astro_mom_walk2.png` | 104 × 152 | 5,096 | `astro_mom-sheet.png` 第 2 格 |
| `bundles/stage-global/customer_astro_mom_walk3.png` | 104 × 152 | 5,745 | `astro_mom-sheet.png` 第 3 格 |
| `bundles/stage-global/customer_astro_mom_walk4.png` | 104 × 152 | 5,328 | `astro_mom-sheet.png` 第 4 格 |
| `bundles/stage-global/customer_alien_teal_walk1.png` | 96 × 158 | 4,348 | `alien_teal-sheet.png` 第 1 格 |
| `bundles/stage-global/customer_alien_teal_walk2.png` | 96 × 158 | 4,117 | `alien_teal-sheet.png` 第 2 格 |
| `bundles/stage-global/customer_alien_teal_walk3.png` | 96 × 158 | 4,174 | `alien_teal-sheet.png` 第 3 格 |
| `bundles/stage-global/customer_alien_teal_walk4.png` | 96 × 158 | 4,140 | `alien_teal-sheet.png` 第 4 格 |
| `bundles/stage-global/customer_astro_rider_walk1.png` | 112 × 158 | 6,148 | `astro_rider-sheet.png` 第 1 格 |
| `bundles/stage-global/customer_astro_rider_walk2.png` | 112 × 158 | 5,676 | `astro_rider-sheet.png` 第 2 格 |
| `bundles/stage-global/customer_astro_rider_walk3.png` | 112 × 158 | 5,902 | `astro_rider-sheet.png` 第 3 格 |
| `bundles/stage-global/customer_astro_rider_walk4.png` | 112 × 158 | 5,861 | `astro_rider-sheet.png` 第 4 格 |
| `bundles/stage-global/customer_alien_purple_walk1.png` | 182 × 122 | 6,158 | `alien_purple-sheet.png` 第 1 格 |
| `bundles/stage-global/customer_alien_purple_walk2.png` | 182 × 122 | 5,935 | `alien_purple-sheet.png` 第 2 格 |
| `bundles/stage-global/customer_alien_purple_walk3.png` | 182 × 122 | 6,045 | `alien_purple-sheet.png` 第 3 格 |
| `bundles/stage-global/customer_alien_purple_walk4.png` | 182 × 122 | 5,866 | `alien_purple-sheet.png` 第 4 格 |
| `bundles/stage-global/customer_astro_granny_walk1.png` | 102 × 147 | 5,546 | `astro_granny-sheet.png` 第 1 格 |
| `bundles/stage-global/customer_astro_granny_walk2.png` | 102 × 147 | 5,018 | `astro_granny-sheet.png` 第 2 格 |
| `bundles/stage-global/customer_astro_granny_walk3.png` | 102 × 147 | 5,651 | `astro_granny-sheet.png` 第 3 格 |
| `bundles/stage-global/customer_astro_granny_walk4.png` | 102 × 147 | 5,104 | `astro_granny-sheet.png` 第 4 格 |

主包 PNG 9 张，共 40,126 字节。stage-global PNG 28 张，共 145,673 字节。每张配有独立的 Cocos image / texture / spriteFrame 元数据。
