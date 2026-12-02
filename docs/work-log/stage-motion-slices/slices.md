# 阶段运转纹理与接入坐标

设计宽 720，完整背景为 720 × 1560。下列纹理表、轮心、车厢槽和设备机身框均以纹理左上角为原点，1.5 纹理 px = 1 设计 px。矩形右、下为开区间。门、站位和行驶方向使用 [layout.json](layout.json) 的设计坐标。

## 车辆装配

| 车身 | 车身画布 | 轮心 (x, y)，从左向右 | 轮径 | 叠放顺序 |
|---|---|---|---:|---|
| truck_body | 225 × 107 | (48, 106)、(183, 106) | 35 | 轮 → 车身 → 当前车厢状态 |
| scooter_body | 126 × 102 | (16.5, 100)、(97.5, 100) | 28 | 轮 → 车身和前叉 |
| rover_body | 222 × 71 | (27, 67)、(95, 67)、(159, 67)、(199, 67) | 23 | 车身与货斗 → 四轮 |

货车车身的贴图槽为 **x 69、y 4、宽 149、高 80**。空、半满和满载均原尺寸放到此槽，关闭状态直接显示车身。三种状态的银色边框占同一矩形，车身原有轮拱保留在槽下方。开启的深色车厢内缘约为 x 76–212、y 14–80。轮的旋转锚点取各自纹理中心。货车含轮外廓约为 150 × 82.33 设计 px，停车用车身上沿到地面 123.5 纹理 px。摩托为 114，牵引车为 78.5。

沙漠运输在进入阶段时显式加载本地 stage-factory 的货车、轮、车厢、箱与滑槽，飞艇取 stage-global。两包都随安装产物提供，构建后的跨包取图验证见[报告](report.md)。飞艇吊架上摆回 V2_parts 的披萨箱。月球车挂钩、拖斗及后部纸箱已对齐在一张车身纹理中。

## 设备位置

机身框按 (左，上，右，下) 记录。小烤炉以固定手提把和炉脚为界，蒸汽可在此框以上出现。流水线以机架、前后滚轴及机腿为固定机身，机械臂在其上方运动。其余设备按固定外廓配准。误差为最终 PNG 上固定细节在三帧间的最大两两距离。

| 设备 | 旧画布 → 三帧共用画布 | 固定机身框 | 取样点数 | 最大位移（设计 px） |
|---|---|---|---:|---:|
| oven_small | 141 × 143 → 141 × 143 | (3, 3, 138, 140) | 6 | 0.250 |
| tool_double_oven | 149 × 162 → 149 × 162 | (3, 3, 146, 159) | 6 | 0.264 |
| shop_mixer | 106 × 84 → 106 × 84 | (2, 2, 104, 82) | 6 | 0.417 |
| shop_stoneOven | 128 × 102 → 128 × 102 | (2, 2, 126, 100) | 6 | 0.083 |
| shop_tunnel | 128 × 102 → 128 × 102 | (2, 2, 126, 100) | 6 | 0.250 |
| shop_line | 128 × 102 → 128 × 126 | (2, 26, 126, 124) | 7 | 0.425 |

流水线共同向上扩 24 纹理 px，即 16 设计 px。接入时沿用旧机身底边和横向中心，节点高度改为 84 设计 px。若以中心定位，节点中心相对旧节点上移 8 设计 px。小烤炉把手以上的蒸汽收进旧画布顶部 3 px，其余机身保持旧画布的位置。每个同名 GIF 按 1× 设计大小取整，三帧各 250 ms，无限循环。

## 纹理清单

| 文件（相对 assets/） | 纹理 px | 字节 | 来源 |
|---|---:|---:|---|
| `bundles/stage-factory/bg_flagship.jpg` | 1080 × 2340 | 255,770 | 内置 image_gen 重画 · V3、原阶段背景、W2，宽景版裁切缩放 |
| `bundles/stage-factory/bg_factory.jpg` | 1080 × 2340 | 255,598 | 内置 image_gen 重画 · V1B、原阶段背景、W2，宽景版裁切缩放 |
| `bundles/stage-global/bg_solar.jpg` | 1080 × 2340 | 255,022 | 内置 image_gen 重画 · V2、原阶段背景、W2，宽景版裁切缩放 |
| `bundles/stage-global/bg_space.jpg` | 1080 × 2340 | 252,580 | 内置 image_gen 重画 · M1、原阶段背景、W2，宽景版裁切缩放 |
| `bundles/stage-factory/truck_body.png` | 225 × 107 | 11,041 | 正本切出 · V1_parts |
| `bundles/stage-factory/truck_wheel.png` | 35 × 35 | 2,158 | 正本切出 · V1_parts（独立轮，依 V1_wheel 核对） |
| `bundles/stage-factory/truck_cargo_empty.png` | 149 × 80 | 6,401 | 正本切出 · V1_parts |
| `bundles/stage-factory/truck_cargo_half.png` | 149 × 80 | 6,303 | 正本切出 · V1_parts |
| `bundles/stage-factory/truck_cargo_full.png` | 149 × 80 | 7,188 | 正本切出 · V1_parts |
| `bundles/stage-factory/crate_stack.png` | 27 × 26 | 1,760 | 正本切出 · V1_parts |
| `bundles/stage-factory/chute.png` | 89 × 52 | 3,057 | 正本切出 · V1_parts |
| `bundles/stage-global/airship.png` | 156 × 115 | 6,152 | 正本切出 · V2_parts（艇身、吊架和货箱对齐） |
| `bundles/stage-factory/scooter_body.png` | 126 × 102 | 6,836 | 正本切出 · V3_parts |
| `bundles/stage-factory/scooter_wheel.png` | 28 × 28 | 1,825 | 正本切出 · V3_wheel |
| `bundles/stage-global/rover_body.png` | 222 × 71 | 7,012 | 正本切出 · M1_parts（牵引车与货斗挂钩对齐）；2026-12-02 货斗上的箱子拆到 rover_cargo，车身变空车（tools/art/split_rover.py） |
| `bundles/stage-global/rover_cargo.png` | 85 × 33 | — | 2026-12-02 从 rover_body (132,21)–(217,54) 拆出：月球小车空车开来，到气闸门前箱子落上货斗（制作人：过来是空车，到门前才装满） |
| `bundles/stage-global/rover_wheel.png` | 23 × 23 | 1,619 | 正本切出 · M1_wheel |
| `resources/stage-stall/oven_small_1.png` | 141 × 143 | 7,798 | 正本切出 · E1_oven |
| `resources/stage-stall/oven_small_2.png` | 141 × 143 | 8,220 | 正本切出 · E1_oven |
| `resources/stage-stall/oven_small_3.png` | 141 × 143 | 7,846 | 正本切出 · E1_oven |
| `resources/stage-stall/tool_double_oven_1.png` | 149 × 162 | 9,987 | 正本切出 · E1_doubleOven |
| `resources/stage-stall/tool_double_oven_2.png` | 149 × 162 | 9,470 | 正本切出 · E1_doubleOven |
| `resources/stage-stall/tool_double_oven_3.png` | 149 × 162 | 9,820 | 正本切出 · E1_doubleOven |
| `bundles/stage-shop/shop_mixer_1.png` | 106 × 84 | 5,639 | 正本切出 · E1_mixer |
| `bundles/stage-shop/shop_mixer_2.png` | 106 × 84 | 5,684 | 正本切出 · E1_mixer |
| `bundles/stage-shop/shop_mixer_3.png` | 106 × 84 | 5,624 | 正本切出 · E1_mixer |
| `bundles/stage-shop/shop_stoneOven_1.png` | 128 × 102 | 8,340 | 正本切出 · E1_stoneOven |
| `bundles/stage-shop/shop_stoneOven_2.png` | 128 × 102 | 8,314 | 正本切出 · E1_stoneOven |
| `bundles/stage-shop/shop_stoneOven_3.png` | 128 × 102 | 8,111 | 正本切出 · E1_stoneOven |
| `bundles/stage-shop/shop_tunnel_1.png` | 128 × 102 | 6,745 | 正本切出 · E1_tunnel |
| `bundles/stage-shop/shop_tunnel_2.png` | 128 × 102 | 6,611 | 正本切出 · E1_tunnel |
| `bundles/stage-shop/shop_tunnel_3.png` | 128 × 102 | 6,660 | 正本切出 · E1_tunnel |
| `bundles/stage-shop/shop_line_1.png` | 128 × 126 | 6,704 | 正本切出 · E1_line |
| `bundles/stage-shop/shop_line_2.png` | 128 × 126 | 6,971 | 正本切出 · E1_line |
| `bundles/stage-shop/shop_line_3.png` | 128 × 126 | 6,733 | 正本切出 · E1_line |
