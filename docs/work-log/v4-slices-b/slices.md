# 研发厨房、季票、美食节与王朝的切图规格

四页以设计宽 720 等比布局，左上为原点。`sourceLTRB` 是正本像素，右下边界不含。`rect` 指可见目标，`spriteRect` 含 PNG 透明边。文本独立为 Label，示例英文用于对照。字号、颜色、描边和对齐均登记在对应实例。资源以分包名和资源键定位，加载时在键后追加 `/spriteFrame`。[逐实例版面](layout.json) · [对比排版](compare.png)

纹理密度为每设计像素 1.5 个纹理像素。整图按 spriteRect 显示。九宫图使用 SLICED，固定边距按纹理像素 L/T/R/B 设置，节点先按目标尺寸 ×1.5 布局，再整体缩放至 2/3。九宫母图已压缩的空白中段按目标节点延展。左向翻页箭头用 mirrorX。W1 的标题牌固定端较窄，unscaledNodeSize 与 nodeScaleX 配套使用。D3 竖连线以 unrotatedSize 定节点大小，绕中心顺时针转 90°，spriteRect 给出旋转后的占位。

## 按页复用与状态

| 正本 | 现有资源与用法 |
|---|---|
| K1 研发厨房 | 三页绿金弹窗共用 popups/panel_green_gold、plate_heading 和 panel_clasp。钻石加速与底部关闭共用 popups/button_confirm，钻石用 popups/icon_gems_1，金币用 resources/ui/icon_coin。进度条用 popups/bar_task_track 与 bar_task_fill，时间与金额胶囊用 button_restore。沿用 setting_divider、scroll_legacy_track 和 scroll_legacy_thumb。 |
| K1 研究行 | 进行中在上方 card_current 显示。列表中的进行中、可开始、已完成共用 row_research，状态分别叠时钟与进度条、可开始按钮、绿色对勾。锁定行用 row_locked、灰度研究图标与独立挂锁。行高随信息行数变化，实际行距见 grid。 |
| P5 美食季票 | 解锁高级档共用 popups/button_confirm。宝石用 popups/icon_gems_1，金币堆用 popups/icon_day_reward_coins，香草用 pantry/ing_basil，轨道容器用 popups/card_collection。翻页箭头同一张水平镜像，亮暗圆点单独切出。当前金框为中间全透明的九宫，覆盖两层奖励；等级、经验、金额和锁均可独立更新。 |
| W1 周末美食节 | 倒计时与摊位等级胶囊共用 popups/button_restore。货币摘要、四行摊位和阶段面板共用 events/row_stall。独立的关箱、空开箱可用于状态切换。正本各档有内容的开箱直接切出，第二、第四档共用钻石款。阶段币统一缩放于余额与升级价。 |
| D3 王朝传承 | 侧扣、分隔线与帮助按钮分别复用 popups/panel_clasp、setting_divider 和 button_help。帮助问号为 Label。八个有图节点自带紫金底板；独立 card_node 用于无图状态。价格徽章、勋章及数字均为独立层，连线在节点之前绘制。 |

## 正本与实现取舍

- K1 的十六项研究以展示稿中的四枚彩色徽章作风格参照，统一导出 255×255。锁定的无人机保留彩色母图，界面使用灰度状态。四个实测列表图槽的高宽各异，按正本逐行登记。
- P5 的四个可领取外观按正本补全车体、花饰、整套制服与披萨。第 8 级另有一台花纹烤炉，为还原该示例单切 reward_oven。意大利横幅内含无字缎带，季名、时钟和倒计时独立。亮点按第 3 页展示。
- W1 横幅的城市和彩旗按正本补绘，计时牌与标题位于独立层。四个摊位及四种有内容的宝箱直接去底。正本只展示填满的阶段条，空槽沿用 P5 的米色凹槽材质，金边绿色填充取自 W1。
- D3 正本左下是桂冠，任务单指定金色厨师帽，保留原节点位置和价格 4。城堡无旗。节点共用 382×221 纹理，上部是图案，下部预留价格槽。竖直主干分成三段，相邻两列各有一条横连线。
- 横幅、地图外街景与按钮阴影在拼回图中有可见差别。对比图右侧的街景取现有主场景背景，页面主体由纹理和 Label 从空白重新拼装。

## 新纹理

### lab

共 23 张 PNG，607,824 字节。路径为 `assets/bundles/lab/`。

| 加载键 | 纹理像素 | 字节 | 九宫 L/T/R/B | 来源 |
|---|---:|---:|---|---|
| `button_research_start` | 103 × 100 | 17,840 | 49/0/49/0 | K1 · 正本无字边角、边条和空白中段九宫采样 |
| `card_current` | 220 × 208 | 21,863 | 78/72/78/72 | K1 · 内置 image_gen 补绘无字底，保留目标像素密度的四角、压缩九宫中段 |
| `icon_check` | 121 × 101 | 15,739 | 整图 | K1 · 正本前景分割、透明去边 |
| `icon_clock` | 70 × 69 | 10,765 | 整图 | K1 · 正本椭圆或圆角轮廓裁切 |
| `icon_lock` | 96 × 115 | 17,615 | 整图 | K1 · 正本前景分割、透明去边 |
| `research_cheese_cave` | 255 × 255 | 39,416 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_cold_chain` | 255 × 255 | 23,351 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_drone_nav` | 255 × 255 | 26,674 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_express` | 255 × 255 | 28,834 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_flavor_lab` | 255 × 255 | 29,780 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_frozen_dough` | 255 × 255 | 29,507 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_golden_crust` | 255 × 255 | 37,982 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_herb_blend` | 255 × 255 | 33,199 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_oven_control` | 255 × 255 | 29,197 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_pizza_ai` | 255 × 255 | 34,610 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_robot_arms` | 255 × 255 | 31,624 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_smart_orders` | 255 × 255 | 25,028 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_solar_bake` | 255 × 255 | 27,430 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_sourdough` | 255 × 255 | 29,541 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_space_yeast` | 255 × 255 | 28,328 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `research_vacuum_pack` | 255 × 255 | 36,382 | 整图 | K1 · 内置 image_gen 按正本补绘，透明去边 |
| `row_locked` | 186 × 168 | 17,020 | 61/52/61/52 | K1 · 内置 image_gen 补绘无字底，保留目标像素密度的四角、压缩九宫中段 |
| `row_research` | 186 × 168 | 16,099 | 61/52/61/52 | K1 · 内置 image_gen 补绘无字底，保留目标像素密度的四角、压缩九宫中段 |

### events

共 39 张 PNG，854,553 字节。路径为 `assets/bundles/events/`。

| 加载键 | 纹理像素 | 字节 | 九宫 L/T/R/B | 来源 |
|---|---:|---:|---|---|
| `arrow_page` | 53 × 62 | 6,174 | 整图 | P5 · 正本分割后以表壳或箭头外轮廓精修，清除相邻底牌像素 |
| `badge_level` | 250 × 202 | 24,109 | 整图 | P5 · 内置 image_gen 无字徽章，主体蒙版去光晕 |
| `banner_istanbul` | 980 × 250 | 112,309 | 整图 | W1 · 内置 image_gen 按正本补绘，透明去边 |
| `banner_italian_summer` | 976 × 365 | 143,373 | 整图 | P5 · 内置 image_gen 按正本补绘，透明去边 |
| `bar_stage_fill` | 31 × 37 | 1,448 | 整图 | W1 · W1 金边绿光阶段条无遮挡截面，两端藏于独立圆点之下 |
| `bar_stage_track` | 44 × 49 | 4,728 | 19/0/19/0 | W1 · 未填活动条取 P5 同系未填凹槽截面，按 W1 高度缩放 |
| `bar_xp_fill` | 83 × 76 | 10,699 | 39/0/39/0 | P5 · 正本无字边角、边条和空白中段九宫采样 |
| `bar_xp_track` | 115 × 102 | 18,863 | 55/0/55/0 | P5 · 正本无字边角、边条和空白中段九宫采样 |
| `button_stall` | 298 × 158 | 17,889 | 51/46/51/46 | W1 · 内置 image_gen 按正本补绘，透明去边 |
| `cell_free` | 67 × 69 | 7,731 | 31/32/31/32 | P5 · 正本无字边角、边条和空白中段九宫采样 |
| `cell_premium` | 155 × 281 | 23,793 | 整图 | P5 · 内置 image_gen 补全无字日芒底格，轮廓裁切 |
| `chest_closed` | 149 × 127 | 34,935 | 整图 | W1 · 内置 image_gen 按正本补绘，透明去边 |
| `chest_flour` | 150 × 158 | 14,736 | 整图 | W1 · 正本前景分割、透明去边 |
| `chest_gems` | 150 × 158 | 13,643 | 整图 | W1 · 正本前景分割、透明去边 |
| `chest_open` | 149 × 156 | 13,096 | 整图 | W1 · 内置 image_gen 按正本补绘，透明去边 |
| `chest_produce` | 150 × 158 | 14,028 | 整图 | W1 · 正本前景分割、透明去边 |
| `chest_shop` | 150 × 158 | 13,443 | 整图 | W1 · 正本前景分割、透明去边 |
| `clock_festival` | 60 × 68 | 9,736 | 整图 | W1 · 正本前景分割、透明去边 |
| `clock_season` | 83 × 100 | 15,790 | 整图 | P5 · 正本分割后以表壳或箭头外轮廓精修，清除相邻底牌像素 |
| `coin_festival` | 142 × 139 | 38,201 | 整图 | W1 · 正本椭圆或圆角轮廓裁切 |
| `dot_page_off` | 29 × 30 | 2,250 | 整图 | P5 · 正本椭圆或圆角轮廓裁切 |
| `dot_page_on` | 30 × 30 | 2,552 | 整图 | P5 · 正本椭圆或圆角轮廓裁切 |
| `frame_current` | 164 × 491 | 8,356 | 34/35/34/35 | P5 · 正本金色选中框内外轮廓去底，内芯透明 |
| `link_level` | 37 × 18 | 799 | 整图 | P5 · 正本无遮挡横向截面，保留上下高光和透明边 |
| `lock_premium` | 44 × 56 | 5,290 | 整图 | P5 · 正本前景分割、透明去边 |
| `node_milestone` | 41 × 41 | 4,200 | 整图 | W1 · 正本椭圆或圆角轮廓裁切 |
| `reward_cart_skin` | 148 × 165 | 13,569 | 整图 | P5 · 内置 image_gen 按正本补绘，透明去边 |
| `reward_oven` | 138 × 141 | 36,971 | 整图 | P5 · 正本前景分割、透明去边 |
| `reward_pizza_skin` | 149 × 148 | 16,584 | 整图 | P5 · 内置 image_gen 按正本补绘，透明去边 |
| `reward_shop_deco` | 130 × 162 | 12,805 | 整图 | P5 · 内置 image_gen 按正本补绘，透明去边 |
| `reward_staff_outfit` | 134 × 203 | 13,602 | 整图 | P5 · 内置 image_gen 按正本补绘，透明去边 |
| `row_stall` | 198 × 184 | 18,541 | 67/60/67/60 | W1 · 内置 image_gen 补绘无字底，保留目标像素密度的四角、压缩九宫中段 |
| `stall_baklava` | 310 × 231 | 36,766 | 整图 | W1 · 正本前景分割、透明去边 |
| `stall_pizza` | 303 × 227 | 34,299 | 整图 | W1 · 正本前景分割、透明去边 |
| `stall_potato` | 305 × 230 | 33,298 | 整图 | W1 · 正本前景分割、透明去边 |
| `stall_simit` | 279 × 215 | 32,799 | 整图 | W1 · 正本前景分割、透明去边 |
| `tag_free` | 80 × 90 | 11,961 | 38/0/38/0 | P5 · 正本无字边角、边条和空白中段九宫采样 |
| `tag_premium` | 172 × 102 | 21,497 | 44/0/44/0 | P5 · 内置 image_gen 无字档位标签，单独分割去光晕 |
| `token_level` | 83 × 81 | 9,690 | 整图 | P5 · 内置 image_gen 空白等级章，轮廓裁切 |

### dynasty

共 17 张 PNG，525,905 字节。路径为 `assets/bundles/dynasty/`。

| 加载键 | 纹理像素 | 字节 | 九宫 L/T/R/B | 来源 |
|---|---:|---:|---|---|
| `badge_price` | 67 × 75 | 8,541 | 31/0/31/0 | D3 · 正本无字边角、边条和空白中段九宫采样 |
| `button_close` | 195 × 139 | 11,437 | 95/0/95/0 | D3 · 正本无字边角、边条和空白中段九宫采样 |
| `button_dynasty` | 506 × 130 | 17,683 | 73/0/73/0 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `card_medals` | 106 × 101 | 15,613 | 50/48/50/48 | D3 · 正本无字边角、边条和空白中段九宫采样 |
| `card_node` | 379 × 218 | 39,244 | 82/72/82/72 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `dynasty_castle` | 382 × 221 | 36,469 | 整图 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `dynasty_crown` | 382 × 221 | 38,270 | 整图 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `dynasty_globe` | 382 × 221 | 31,023 | 整图 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `dynasty_golden_key` | 382 × 221 | 39,814 | 整图 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `dynasty_golden_oven` | 382 × 221 | 34,026 | 整图 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `dynasty_golden_peel` | 382 × 221 | 37,732 | 整图 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `dynasty_golden_toque` | 382 × 221 | 37,101 | 整图 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `dynasty_golden_truck` | 382 × 221 | 32,406 | 整图 | D3 · 内置 image_gen 按正本补绘，透明去边 |
| `icon_medal` | 168 × 193 | 19,513 | 整图 | D3 · 正本前景分割、透明去边 |
| `link_gold` | 20 × 23 | 738 | 整图 | D3 · D3 正本金边连线的横向净段，两侧拉伸、竖向旋转 |
| `panel_dynasty` | 461 × 518 | 88,508 | 173/175/173/175 | D3 · 内置 image_gen 补绘无字底，保留目标像素密度的四角、压缩九宫中段 |
| `plate_dynasty` | 679 × 145 | 37,787 | 196/0/196/0 | D3 · 内置 image_gen 按正本补绘，透明去边 |
