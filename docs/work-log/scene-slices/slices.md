# S3 街景切图规格

运行时目录为 `assets/resources/stage-stall/`。本批含一张替换 JPEG、19 张新增索引色 PNG 及其编辑器生成的 .meta。新 PNG 均以 1.5 倍设计尺寸入库。

| 文件 | 用途 | 纹理像素 | 透明边距（左、上、右、下） | 字节 | 内置 image_gen 来源 |
|---|---|---:|---|---:|---|
| `bg_street.jpg` | 横向马路和前侧人行道 | 1080×2340 | — | 182,759 | 第 1 轮，旧 bg_street、S3、M1；保留原木台，bg.png |
| `customer_office_stand.png` | 上班族，站立 | 63×145 | 5 / 5 / 5 / 5 | 4,534 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，office2.png |
| `customer_office_walk.png` | 上班族，向左迈步 | 63×145 | 5 / 5 / 5 / 5 | 4,700 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，office2.png |
| `customer_student_stand.png` | 背书包学生，站立 | 61×145 | 5 / 5 / 5 / 5 | 4,447 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，student2.png |
| `customer_student_walk.png` | 背书包学生，向左迈步 | 61×145 | 5 / 5 / 5 / 5 | 4,620 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，student2.png |
| `customer_auntie_stand.png` | 大妈，站立 | 68×145 | 5 / 5 / 5 / 5 | 4,589 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，auntie2.png |
| `customer_auntie_walk.png` | 大妈，向左迈步 | 68×145 | 5 / 5 / 5 / 5 | 4,655 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，auntie2.png |
| `customer_rider_stand.png` | 蓝盔外卖骑手，站立 | 74×145 | 5 / 5 / 5 / 5 | 4,962 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，rider2.png |
| `customer_rider_walk.png` | 蓝盔外卖骑手，向左迈步 | 74×145 | 5 / 5 / 5 / 5 | 5,092 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，rider2.png |
| `customer_granny_stand.png` | 白发奶奶，站立 | 70×145 | 5 / 5 / 5 / 5 | 4,748 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，granny2.png |
| `customer_granny_walk.png` | 白发奶奶，向左迈步 | 70×145 | 5 / 5 / 5 / 5 | 4,975 | 第 2 轮，S3、M1 与第 1 轮同角色双帧，收短步幅，granny2.png |
| `customer_kid_stand.png` | 黄帽小孩，站立 | 63×115 | 5 / 5 / 5 / 5 | 3,534 | 第 1 轮，S3 队列与 M1，kid.png |
| `customer_kid_walk.png` | 黄帽小孩，向左迈步 | 63×115 | 5 / 5 / 5 / 5 | 3,916 | 第 1 轮，S3 队列与 M1，kid.png |
| `staff_apprentice_1.png` | 学徒揉面 | 78×102 | 4 / 4 / 5 / 4 | 4,219 | 第 1 轮，S3 摊车与 M1，apprentice.png |
| `staff_apprentice_2.png` | 学徒擀饼 | 78×102 | 4 / 4 / 4 / 4 | 4,123 | 第 1 轮，S3 摊车与 M1，apprentice.png |
| `staff_master_1.png` | 师傅持饼对准纸袋 | 82×102 | 5 / 4 / 4 / 4 | 4,182 | 第 1 轮，S3 打包厨师与 M1，master.png |
| `staff_master_2.png` | 师傅将饼收入纸袋 | 82×102 | 4 / 4 / 4 / 4 | 4,079 | 第 1 轮，S3 打包厨师与 M1，master.png |
| `scene_rope.png` | 柜前红绳与三根金属立柱 | 369×89 | 5 / 5 / 5 / 5 | 6,104 | 第 1 轮，S3 三维立柱、红绳与 M1，rope.png |
| `tool_double_oven.png` | 双层烤箱，第二台设备 | 151×176 | 5 / 5 / 5 / 5 | 8,781 | 第 1 轮，S3 摊车左侧第二台炉、M1、oven_small，oven.png |
| `tool_mixer.png` | 自动和面机，第三台预留设备 | 122×123 | 5 / 5 / 5 / 5 | 5,496 | 第 1 轮，S3 设备行、G2、现有 mixer 行图标、M1 与 oven_small，mixer.png |

## 摆放与换帧

设计坐标原点为 720×1280 画面左上角。S3 源像素乘以 720/941。背景纹理像素为 x×1.5、(y+210.4)×1.5。`layout.json` 同时记录原图测量框、游戏建议位置以及每张素材的可见框与 `spriteRect`。直接使用完整 SpriteFrame 并保留其透明留边。

顾客每款两帧共用纹理尺寸。脚底点取可见框下边中点，前排成人高 90、小孩高 70 设计像素，后排缩放至 0.82。起步、进场、付款和退场点均在 JSON 内。退场顾客切换至摊车后方图层。

两名员工每款两帧共用同一 spriteRect。先画整张摊车，再画员工，最后从同一张原版摊车纹理复用篷顶与台沿两个前景区域。此顺序使手和牛皮纸袋位于原有饼盘前面，台沿可遮住胸像底边。前景裁框以原纹理像素列于 cartForeground。

小烤炉和双层烤箱在示例中同时显示。和面机的第三席位在左后方，启用后部分轮廓会被靠前的小炉遮挡。前后两排顾客都在三柱红绳后。
