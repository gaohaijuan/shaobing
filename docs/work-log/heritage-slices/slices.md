# 传承与金烧饼切图规格

全部路径相对 `assets/resources/`。设计宽 720，原画宽 916，HD 纹理倍率 1.5。页级绝对坐标、各状态示例、文字与混色段见同目录 layout.json。

## 使用尺寸

- `rect` 是可见轮廓或文字墨迹框。摆放 Sprite 使用同项 `spriteRect`，其中已补偿透明留边。以左上角为设计原点换算锚点。
- 九宫采用紧凑母图，优先保留圆角、侧边及标题两侧装饰，中部用于拉伸。下表边距顺序为左、上、右、下，单位为设计像素；SpriteFrame 的 .meta 写入对应的 1.5 倍纹理像素。使用像素单位设置原生切片时，将目标宽高放大 1.5 再以 2/3 整体缩放，使端帽保持表中尺寸。
- R2 确认按钮与 H3 共用 `button_primary`。R2 按钮较高，按目标高度等比放大上下边及两端，只横向拉伸中段。红彩带与橙标题牌的两端包含装饰，应保留左右边距。
- 十二个秘方纹理均为 126×126，三张路线纹理均为 225×195，四边各有 5 个透明像素。节点三种边框共用 142×111 纹理尺寸，三个圆角标共用 52×51。各实例的可见尺寸取 layout.json，锁定两排的图标使用运行时灰度。
- 书页底与列分隔线分开，排版中的细线给出绝对坐标。保留、重置、按钮、名称与数值均由 Label 表示。进度条复用 `ui/progress_track`、`ui/progress_fill`，星光复用 `fx/spark`。
- 饼身与光圈以中心重合。J2 饼身可见宽 115.55、高 79.39 设计像素。光圈设计 200×200，中心透明，运行时旋转与呼吸由表现层处理。

## 文件与边距

| 文件 | 用途 | 纹理像素 | 九宫边距（设计像素） | 字节 | 来源 |
|---|---|---:|---|---:|---|
| `ui/badge_check.png` | 已拥有对勾 | 52×51 | — | 1,605 | 内置 image_gen 参考 H3 |
| `ui/badge_corner_check.png` | 路线选中折角对勾 | 108×74 | — | 2,531 | 内置 image_gen 参考 R2 |
| `ui/badge_lock.png` | 锁定小锁 | 52×51 | — | 1,746 | 内置 image_gen 参考 H3 |
| `ui/badge_plus.png` | 可购买加号 | 52×51 | — | 1,584 | 内置 image_gen 参考 H3 |
| `ui/box_keep.png` | 保留浅绿框 | 74×76 | 20.67 / 20 / 20.67 / 20 | 3,623 | 内置 image_gen 参考 H3 |
| `ui/box_reset.png` | 重置浅粉框 | 74×76 | 20.67 / 20 / 20.67 / 20 | 3,602 | 内置 image_gen 参考 H3 |
| `ui/button_close.png` | 红底白叉关闭按钮 | 94×90 | — | 3,499 | 内置 image_gen 参考 H3 |
| `ui/button_primary.png` | 橙红主按钮 | 137×89 | 39.33 / 26.67 / 39.33 / 26.67 | 4,724 | 内置 image_gen 参考 H3 |
| `ui/button_secondary.png` | 奶油次按钮 | 175×141 | 53.33 / 43.33 / 53.33 / 43.33 | 6,339 | 内置 image_gen 参考 R2 |
| `ui/card_restart.png` | 重新创业卡底 | 106×104 | 28.67 / 28 / 28.67 / 28 | 5,519 | 内置 image_gen 参考 H3 |
| `ui/card_route.png` | 普通路线卡 | 115×115 | 32 / 32 / 32 / 32 | 6,917 | 内置 image_gen 参考 R2 |
| `ui/card_route_selected.png` | 选中路线卡 | 115×115 | 32 / 32 / 32 / 32 | 6,006 | 内置 image_gen 参考 R2 |
| `ui/chip_column.png` | H1 薄荷绿列头 | 80×49 | 22 / 14 / 22 / 14 | 1,998 | 内置 image_gen 参考 H1 |
| `ui/header_craft.png` | 手艺烧饼铲 | 94×74 | — | 2,134 | 内置 image_gen 参考 H3 |
| `ui/header_industry.png` | 实业炉灶 | 94×74 | — | 2,754 | 内置 image_gen 参考 H3 炉灶局部 |
| `ui/header_venture.png` | 创业挂式空招牌 | 94×74 | — | 2,464 | 内置 image_gen 参考 H3 |
| `ui/icon_scroll.png` | 红带卷轴 | 108×126 | — | 4,377 | H3 彩带左端原图轮廓蒙版 |
| `ui/node_buyable.png` | 可购买绿光框 | 142×111 | — | 5,427 | 内置 image_gen 参考 H3 |
| `ui/node_locked.png` | 锁定银灰框 | 142×111 | — | 6,573 | 内置 image_gen 参考 H3 |
| `ui/node_owned.png` | 已拥有金框 | 142×111 | — | 5,499 | 内置 image_gen 参考 H3 |
| `ui/panel_dialog.png` | 奶油路线弹窗底 | 222×222 | 66 / 66 / 66 / 66 | 6,317 | 内置 image_gen 参考 R2 |
| `ui/panel_heritage.png` | 奶油橙边传承主面板 | 170×170 | 46.67 / 46.67 / 46.67 / 46.67 | 7,338 | 内置 image_gen 参考 H3 |
| `ui/panel_tree.png` | 无分隔线书页底 | 128×120 | 34.67 / 32.67 / 34.67 / 32.67 | 6,129 | 内置 image_gen 参考 H3 |
| `ui/pill_bonus.png` | 产量加成胶囊 | 90×61 | 24 / 18 / 24 / 18 | 2,671 | 内置 image_gen 参考 H3 |
| `ui/pill_points.png` | 秘方点胶囊 | 89×61 | 24 / 18 / 24 / 18 | 2,807 | 内置 image_gen 参考 H3 |
| `ui/pill_route_name.png` | 路线名称胶囊 | 110×82 | 30.67 / 23.33 / 30.67 / 23.33 | 3,852 | 内置 image_gen 参考 R2 |
| `ui/plate_title.png` | 两端带圆钉的标题牌 | 260×158 | 77.33 / 46 / 77.33 / 46 | 7,611 | 内置 image_gen 参考 R2 |
| `ui/ribbon_title.png` | 麦穗红彩带 | 542×112 | 164 / 30.67 / 164 / 30.67 | 7,057 | 内置 image_gen 参考 H3 |
| `ui/tree_link.png` | 节点间金色短连线 | 12×26 | — | 552 | H3 第一列两排之间的原图蒙版 |
| `perks/craft_hands.png` | 巧手 | 126×126 | — | 7,309 | 内置 image_gen 参考 H3 |
| `perks/craft_long.png` | 好运连连 | 126×126 | — | 7,876 | 内置 image_gen 参考 H3 |
| `perks/craft_luck.png` | 福星高照 | 126×126 | — | 7,763 | 内置 image_gen 参考 H3 |
| `perks/craft_zone.png` | 火候大师 | 126×126 | — | 6,649 | 内置 image_gen 参考 H3 |
| `perks/ind_allday.png` | 全天候出饼 | 126×126 | — | 7,578 | 内置 image_gen 参考 H3 |
| `perks/ind_late.png` | 通宵营业 | 126×126 | — | 6,316 | 内置 image_gen 参考 H3 |
| `perks/ind_night.png` | 夜班师傅 | 126×126 | — | 7,443 | 内置 image_gen 参考 H3 |
| `perks/ind_stove.png` | 祖传炉灶 | 126×126 | — | 7,001 | 内置 image_gen 参考 H3 |
| `perks/ven_manual.png` | 传家手册 | 126×126 | — | 7,721 | 内置 image_gen 参考 H3 |
| `perks/ven_open.png` | 开张大吉 | 126×126 | — | 6,519 | 内置 image_gen 参考 H3 |
| `perks/ven_regulars.png` | 老客户 | 126×126 | — | 8,290 | 内置 image_gen 参考 H3 |
| `perks/ven_reopen.png` | 老店新开 | 126×126 | — | 6,575 | 内置 image_gen 参考 H3 |
| `routes/export.png` | 货轮与海浪 | 225×195 | — | 12,389 | R2 原图轮廓蒙版 |
| `routes/heritage.png` | 老字号空招牌 | 225×195 | — | 12,910 | R2 原图轮廓蒙版 |
| `routes/takeout.png` | 外卖保温箱 | 225×195 | — | 12,998 | R2 原图轮廓蒙版 |
| `fx/golden.png` | 无星光饼身 | 184×131 | — | 14,911 | J2_sprite 原图饼身蒙版 |
| `fx/golden_halo.png` | 柔光细芒 A | 300×300 | — | 16,987 | 内置 image_gen 参考 J2，纯黑底转亮度蒙版 |

两张光圈候选均为 300×300 索引色透明 PNG。A 有细密光芒，外缘渐隐，旋转时没有突出的方向；B 的光束更宽、间距更大。运行时文件与 A 字节一致。
