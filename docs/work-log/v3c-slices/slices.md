# v3c 场景、外卖员与界面切图

交付 29 张运行时素材，共 **2,145,554 字节**。新增 25 张，原路径覆盖 4 张。纹理表列出成品尺寸，九宫边距均按纹理像素的左、上、右、下排列。

| 资源路径 | 纹理 px | 九宫边距 px | 字节 | 来源与处理 |
|---|---:|---|---:|---|
| `assets/bundles/popups/button_help.png` | 85 × 82 | — | 4,989 | image_gen · H4 无字帮助按钮；问号为 Label |
| `assets/bundles/popups/button_start.png` | 222 × 147 | 96 / 71 / 96 / 71 | 13,930 | image_gen · H4 橙金开始按钮 |
| `assets/bundles/popups/card_legacy_info.png` | 248 × 232 | 109 / 103 / 109 / 103 | 23,837 | image_gen · H4 空卡底，中段九宫压缩 |
| `assets/bundles/popups/card_legacy_node.png` | 212 × 182 | 91 / 78 / 91 / 78 | 18,827 | image_gen · H4 空卡底，中段九宫压缩 |
| `assets/bundles/popups/card_legacy_restart.png` | 250 × 254 | 110 / 114 / 110 / 114 | 24,917 | image_gen · H4 空卡底，中段九宫压缩 |
| `assets/bundles/popups/icon_node_clover.png` | 184 × 162 | — | 15,648 | H4 正本节点图标去边 |
| `assets/bundles/popups/icon_node_hands.png` | 184 × 160 | — | 14,996 | H4 正本节点图标去边 |
| `assets/bundles/popups/icon_node_star.png` | 184 × 162 | — | 15,240 | H4 正本节点图标去边 |
| `assets/bundles/popups/icon_recipe_points.png` | 184 × 197 | — | 13,292 | H4 正本卷轴轮廓 |
| `assets/bundles/popups/icon_recipe_price.png` | 75 × 70 | — | 3,427 | H4 正本价格卷轴 |
| `assets/bundles/popups/scroll_legacy_thumb.png` | 29 × 106 | 10 / 16 / 10 / 16 | 2,750 | H4 滑块轮廓 |
| `assets/bundles/popups/scroll_legacy_track.png` | 22 × 34 | 7 / 12 / 7 / 12 | 1,492 | H4 槽下端与直边，对称端帽 |
| `assets/bundles/stage-factory/bg_factory.jpg` | 1080 × 2340 | — | 298,325 | image_gen · S3 |
| `assets/bundles/stage-factory/bg_flagship.jpg` | 1080 × 2340 | — | 295,015 | image_gen · S2 |
| `assets/bundles/stage-global/bg_solar.jpg` | 1080 × 2340 | — | 297,927 | image_gen · S4 |
| `assets/bundles/stage-global/bg_space.jpg` | 1080 × 2340 | — | 299,298 | image_gen · S5 |
| `assets/bundles/stage-shop/bg_shop.jpg` | 1080 × 2340 | — | 275,602 | image_gen · S1 |
| `assets/bundles/stage-shop/shop_counter.png` | 318 × 58 | — | 7,175 | S1 柜台正面与无人遮挡的台沿窄条 |
| `assets/bundles/stage-shop/shop_line.png` | 128 × 102 | — | 6,351 | I2 → 已入库 icons/line，按店内位置重采样 |
| `assets/bundles/stage-shop/shop_mixer.png` | 106 × 84 | — | 5,203 | I2 → 已入库 icons/mixer，按店内位置重采样 |
| `assets/bundles/stage-shop/shop_stoneOven.png` | 128 × 102 | — | 7,902 | I2 → 已入库 icons/stoneOven，按店内位置重采样 |
| `assets/bundles/stage-shop/shop_tunnel.png` | 128 × 102 | — | 6,369 | I2 → 已入库 icons/tunnel，按店内位置重采样 |
| `assets/resources/stage-stall/bg_street.jpg` | 1080 × 2340 | — | 275,237 | image_gen · W2 |
| `assets/resources/stage-stall/customer_rider_stand.png` | 102 × 163 | — | 7,113 | image_gen · C1 双帧稿 |
| `assets/resources/stage-stall/customer_rider_walk.png` | 102 × 163 | — | 7,730 | image_gen · C1 双帧稿 |
| `assets/resources/stage-stall/pizza_box.png` | 826 × 317 | — | 159,345 | image_gen · S1 空盒，按现有大披萨纸托深度缩放 |
| `assets/resources/ui/list_chevron.png` | 49 × 30 | — | 1,924 | image_gen · E1 朝下箭头 |
| `assets/resources/ui/list_frame.png` | 302 × 258 | 127 / 108 / 127 / 108 | 35,173 | image_gen · E1 空外框，中段九宫压缩 |
| `assets/resources/ui/list_handle.png` | 178 × 65 | — | 6,520 | image_gen · E1 无字把手 |

## 背景与通行

设计原点在左上，向右、向下为正。六张 JPEG 的完整框均为 B(0, −210.4, 720, 1560)，即 1080×2340。纹理横坐标为 1.5x，纵坐标为 1.5(y+210.4)。场景、纸盒、员工、队位与红绳随原有底部锚点移动。页面的 Sprite 与 Label 沿用 v3b 的 width / height 字段。[完整接入数据](layout.json)

| 阶段 | 退场脚点 x / y | 终点缩放 | 右侧地面保守起线 y | 接待位置 |
|---|---:|---:|---:|---|
| street | 384.1 / 563.91 | 0.58 | 556 | 从摊车后淡出 |
| S1 | 460 / 540 | 0.68 | 558 | 店面右端取餐口 |
| S2 | 506 / 518 | 0.64 | 546 | 旗舰店双扇玻璃门 |
| S3 | 496 / 530 | 0.63 | 544 | 冷链车右方有篷取餐窗 |
| S4 | 487 / 534 | 0.62 | 543 | 玻璃烤场正门 |
| S5 | 510 / 543 | 0.64 | 550 | 穹顶右侧接驳窗口 |

六张沿用相同蛇形队列。进入点 (759.79, 581.51) 在屏右，付款点 (480.51, 581.51) 位于右侧排队带。前四席从左到右，后四席从右向左，后排缩放 0.95。两段绳取现有 scene_rope 的左右柱和中跨，分段与绘制顺序见 ropes。摊位退场在 (456.03, 573.86) ×0.76 经过车后，再缩小至表内终点。其他阶段朝表内窗口或门槛缩小淡出。

## 小店和纸盒

店内从后至前绘制空店、当前设备、员工两帧之一、柜台前景。四种设备居中于 x=286，Alpha≥16 的共用脚底为 y=510。柜台上沿压住设备下沿和两名员工胸部以下。静态对照选石窑。

| 部件 | 完整 spriteRect，x / y / w / h |
|---|---|
| shop_mixer | 250.6667 / 455.3333 / 70.6667 / 56.0 |
| shop_stoneOven | 243.3333 / 443.3333 / 85.3333 / 68.0 |
| shop_tunnel | 243.3333 / 443.3333 / 85.3333 / 68.0 |
| shop_line | 243.3333 / 443.3333 / 85.3333 / 68.0 |
| staff_master_1 / staff_master_2 | 319 / 445 / 83 / 73 |
| staff_apprentice_1 / staff_apprentice_2 | 401 / 452 / 63 / 72.7 |
| shop_counter | 246 / 500 / 224 / 44 |
| pizza_box | 75.9 / 585.0 / 550.6666666666666 / 211.33333333333334 |
| shaobing_main | 129.6 / 591.6 / 443.33 / 192 |

纸盒在大披萨下面一层，盒内衬纸承托现有玛格丽特披萨。盒子左上相对大披萨位移为 -53.7 / -6.6。两种骑手姿势都朝左，共用 102×163 纹理，帽顶及鞋底各留 4 px，保持原顾客动画的脚锚。

## E1 展开与命中

收起视口 B(11.8, 782, 696.4, 352.8)。展开时取屏高的一半作视口上沿，720×1280 示例取 y=640，底端保持 y=1134.8。外框相对视口外扩 11.8 / 8 / 11.8 / 10。收起、展开的把手框分别为 (302, 764, 116, 41)、(302, 622, 116, 41)。朝下箭头用于展开态，收起时围绕中心垂直翻转。

为避开把手，内容上留 27、下留 8 设计 px。触控采用两态各自的 hitHandle 及 frameHitRects 四边，底边截至底栏上沿。原 E1 位置另列于 sourceReference，可独立复核。

## H4 复用与九宫

| 控件 | 实际 popups SpriteFrame 基名 | 用法 |
|---|---|---|
| 整页与标题 | panel_achievements、plate_achievements | 共用 P4 翡翠金框和金穗标题牌，标题由 Label 绘制 |
| 分支选中 / 未选 | button_gem、button_restore | 两张现有空底，按选中态切换 |
| 价格徽章 | button_vip | 上放 icon_recipe_price 和数字 Label |
| 关闭 | button_achievements | H4 底部绿色长按钮，上放 Close Label |
| 进度条 | bar_task_track、bar_task_fill | 填充从左侧按实际数值展开 |
| 分隔线 / 节点连线 | rule_news、rule_popup_vertical | 原横线、竖线；节点连接使用竖线 |
| 信息、重开、节点卡 | card_legacy_info、card_legacy_restart、card_legacy_node | 三种九宫底；节点首框 (57, 720, 584, 124)，中心行距约 137 |
| 开始 / 帮助 | button_start、button_help | 橙色大按钮、黄色圆底，各自用 Label 放文案或问号 |
| 滚动条 | scroll_legacy_track、scroll_legacy_thumb | 两个九宫共用中心轴，按内容滚动 |

复用九宫纹理边距如下，普通 Sprite 按完整框显示。新增九宫和复用九宫的设计边距均为纹理边距除以 1.5。Cocos SLICED 节点可取 spriteRect 尺寸的 1.5 倍，再将节点整体缩放 2/3，以固定边缘厚度。

| 复用图 | 九宫纹理 px |
|---|---|
| panel_achievements | 90 / 195 / 90 / 245 |
| bar_task_track | 23 / 2 / 23 / 2 |
| bar_task_fill | 23 / 2 / 23 / 2 |
| button_gem | 40 / 2 / 40 / 2 |
| button_restore | 46 / 2 / 46 / 2 |
| button_vip | 49 / 2 / 49 / 2 |

pages.H4.elements 按绘制顺序记录 33 个 Sprite 和 20 个 Label，示例包括秘方点数、增产、重开收益、下一点、分支与节点价格。字号、填色、描边和对齐为正本估值。正式文案取项目文案表。
