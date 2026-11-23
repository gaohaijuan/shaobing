# 月球顾客切图规格

14 张 PNG 共 **90,203 字节**。全部位于 `assets/bundles/stage-global/`。每种顾客的两帧使用同一个完整纹理框。下表字节数为入库文件的实际长度。

| 角色 | 文件 | 纹理宽 × 高 px | 字节 |
|---|---|---:|---:|
| 上班族 | `customer_astro_office_stand.png` | 98 × 152 | 7,037 |
| 上班族 | `customer_astro_office_walk.png` | 98 × 152 | 7,492 |
| 妈妈 | `customer_astro_mom_stand.png` | 92 × 152 | 6,785 |
| 妈妈 | `customer_astro_mom_walk.png` | 92 × 152 | 7,439 |
| 奶奶 | `customer_astro_granny_stand.png` | 90 × 143 | 6,079 |
| 奶奶 | `customer_astro_granny_walk.png` | 90 × 143 | 6,849 |
| 外卖员 | `customer_astro_rider_stand.png` | 110 × 158 | 6,833 |
| 外卖员 | `customer_astro_rider_walk.png` | 110 × 158 | 7,355 |
| 绿色独眼 | `customer_alien_green_stand.png` | 92 × 113 | 4,539 |
| 绿色独眼 | `customer_alien_green_walk.png` | 92 × 113 | 4,672 |
| 紫色果冻 | `customer_alien_purple_stand.png` | 160 × 119 | 7,616 |
| 紫色果冻 | `customer_alien_purple_walk.png` | 160 × 119 | 7,665 |
| 青色持盘 | `customer_alien_teal_stand.png` | 94 × 158 | 4,755 |
| 青色持盘 | `customer_alien_teal_walk.png` | 94 × 158 | 5,087 |

## 脚底点与加载

纹理左上角为原点。脚底点为 `(纹理宽 / 2, 纹理高 − 4)`，设计宽高为完整纹理宽高除以 1.5。每张底部 4 行全部透明，上一行可见。切图取 Alpha ≥ 16 的可见高度，用底部鞋底或触手的水平中点对齐两帧。两帧的脚底测量结果、可见高度与完整框见[版面数据](layout.json)。

Cocos 导入类型为 SpriteFrame，`trimType = none`。从 `stage-global` 分包按 `customer_<id>_<pose>/spriteFrame` 加载即可保留脚底留边。实际构建加载记录见[验证报告](report.md)。
