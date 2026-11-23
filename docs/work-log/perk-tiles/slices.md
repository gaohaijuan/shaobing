# 传承页秘方节点切图

12 张 PNG 共 **165,132 字节**。以下文件均位于 `assets/bundles/popups/`，每张均随附同名 `.png.meta`。颜色按派单逐项取值。成品横排与 H4 的三个原节点见[对比排版](compare.png)。

| 文件 | 秘方 | 主体与底色 | 纹理 px | PNG 字节 |
|---|---|---|---:|---:|
| `perk_tile_craft_hands.png` | 巧手 | 揉面双手，绿底 | 184 × 160 | 14,996 |
| `perk_tile_craft_luck.png` | 福星高照 | 金星，紫底 | 184 × 162 | 15,240 |
| `perk_tile_craft_long.png` | 好运连连 | 四叶草，绿底 | 184 × 162 | 15,648 |
| `perk_tile_craft_zone.png` | 火候大师 | 火焰与披萨铲，橙底 | 184 × 160 | 13,035 |
| `perk_tile_ind_stove.png` | 祖传炉灶 | 有炉火的砖砌圆顶石窑，红棕底 | 184 × 160 | 12,587 |
| `perk_tile_ind_night.png` | 夜班师傅 | 弯月与白厨师帽，深蓝底 | 184 × 160 | 13,114 |
| `perk_tile_ind_late.png` | 通宵营业 | 星光下亮灯的小店，深蓝底 | 184 × 160 | 11,676 |
| `perk_tile_ind_allday.png` | 全天候出炉 | 模拟时钟与披萨切片，青底 | 184 × 160 | 13,928 |
| `perk_tile_ven_open.png` | 开张大吉 | 金剪刀剪红绸，红底 | 184 × 160 | 14,781 |
| `perk_tile_ven_regulars.png` | 老客户 | 两位微笑顾客，黄底 | 184 × 160 | 14,532 |
| `perk_tile_ven_manual.png` | 传家手册 | 展开食谱与披萨插图，棕底 | 184 × 160 | 12,563 |
| `perk_tile_ven_reopen.png` | 老店新开 | 挂链与空白木店招，绿底 | 184 × 160 | 13,032 |

前三张分别复制 `icon_node_hands.png`、`icon_node_star.png`、`icon_node_clover.png`，逐字节相同。其余九张从内置 image_gen 生成的同一张透明九格母图切出，独立去边、缩放与调色板压缩。全部成品在四边保留 2 px 透明余量，SpriteFrame 使用完整纹理、中心锚点、零九宫边距。
