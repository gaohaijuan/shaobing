# 弹窗与突破切图规格

44 张独立 PNG 共 1,148,995 字节。下表文件均位于 `assets/bundles/popups/`。通过 `assetManager.loadBundle('popups')` 加载后，用 `<文件基名>/spriteFrame` 取得 SpriteFrame。

## 尺寸与使用方式

- 设计尺寸 720×1280，左上为原点。每个 `rect` 对应效果图中的部件轮廓或 Label 版面；实际放图取同一项的 `spriteRect`，其尺寸计入透明留边。页面顺序就是绘制顺序。正本示意数值与文字留在布局数据，接入时由游戏状态与 Label 提供。
- PNG 以设计纹理倍率 1.5 入库，边缘保留透明保护像素。九宫使用紧凑母图，以 Cocos 的 SLICED 模式设置目标宽高到 `spriteRect × 1.5`，整体缩放 2/3。左右或上下边距分别固定，顶边的雨棚、夹子和底边装饰各自保留高度。五项九宫的 `.meta` 均已写入纹理像素边距，下表顺序为左、上、右、下。
- P1 雨棚与外框共用 `panel_welcome`；正文衬底共用 `row_achievement`。P2 金夹和折角留在 `panel_news`，红报头单放 `plate_news`，两图按整页坐标对齐。两种事件共用卡片布局。`referenceThumbnail` 仅给出原画右下换图示意的复现位置。
- P3 依次放琥珀色衬底、旋转光芒、左右彩带、奖杯、红绸标题和奖励区。七个金币实例共用一张图，方向及位置在 JSON 里；两种碎片用于飘落动画。P4 全部徽章入库为彩色，示例后四行由显示层灰化，已达成行单放对勾。
- F1 行锚点按 `MAIN_LAYOUT.list`、`rowHeight=106`、`rowGap=6` 定位，第一行在布局原图坐标 (11.8,782)，宽 696.4。各特效的 `rowLocalRect` 从运行时行左上起算；四角用同一张光环镜像。饼后两张方形光纹以中心为旋转锚点，在父节点上压成 `spriteRect` 对应的椭圆，`breadRelativeRect` 从大烧饼左上起算。绘制时大烧饼盖住光圈下半部。

## 文件、字节与边距

| 文件 | 用途 | 纹理 px | 九宫（设计 px） | 九宫（纹理 px） | 字节 | 来源 |
|---|---|---:|---|---|---:|---|
| `panel_welcome.png` | 含绿白雨棚、木柱与金色底脚的欢迎外框 | 838×416 | 56/224.67/56/44.67 | 84/337/84/67 | 52,156 | image_gen · welcome |
| `plate_welcome.png` | 欢迎标题牌 | 492×145 | — | — | 19,810 | image_gen · welcome |
| `art_welcome.png` | 烧饼、钱袋与街景插画 | 670×435 | — | — | 114,746 | P1 原图 · 弧拱与插画轮廓蒙版 |
| `button_welcome_collect.png` | 收下按钮 | 274×114 | — | — | 8,655 | image_gen · welcome |
| `button_welcome_ad.png` | 广告按钮 | 419×113 | — | — | 16,047 | image_gen · welcome |
| `icon_ad.png` | 电视图标 | 85×89 | — | — | 3,458 | P1 原图 · 轮廓蒙版 |
| `panel_news.png` | 金夹、纸张外框与右上折角 | 814×312 | 54.67/152/54.67/48 | 82/228/82/72 | 22,527 | image_gen · news 纸背、夹子与折角 |
| `plate_news.png` | 红色报头与两侧双线 | 728×118 | — | — | 17,840 | image_gen · news 红色报头 |
| `art_influencer.png` | 网红、环灯与摊主插画 | 726×336 | — | — | 76,620 | P2 原图 · 主插画轮廓蒙版 |
| `art_poach.png` | 邀请师傅与钱袋插画 | 726×336 | — | — | 82,953 | image_gen · P2 右下挖师傅插画 |
| `button_news_accept.png` | 快讯主按钮 | 489×114 | — | — | 8,031 | P2 原图 · 右下无字按钮 |
| `button_news_decline.png` | 快讯次按钮 | 259×103 | — | — | 7,416 | P2 原图 · 右下无字按钮 |
| `rule_news.png` | 正文下细分隔线 | 751×9 | — | — | 1,469 | P2 原图 · 正文下分隔线 |
| `veil_tycoon.png` | 登顶琥珀色氛围底 | 1303×1442 | — | — | 107,867 | image_gen · veil |
| `trophy_tycoon.png` | 金烧饼奖杯 | 671×553 | — | — | 125,986 | image_gen · trophy |
| `rays_tycoon.png` | 奖杯后旋转光芒 | 1166×1166 | — | — | 102,112 | image_gen · sun |
| `ribbon_tycoon_left.png` | 左侧卷曲彩带 | 246×591 | — | — | 20,629 | image_gen · celebration |
| `ribbon_tycoon_right.png` | 右侧卷曲彩带 | 277×600 | — | — | 22,930 | image_gen · celebration |
| `plate_tycoon.png` | 带月桂枝的红绸标题 | 1084×293 | — | — | 61,272 | image_gen · celebration |
| `coin_fall.png` | 方孔金币 | 99×94 | — | — | 4,683 | P3 原图 · 右下方孔金币 |
| `confetti_a.png` | 红绸碎片 | 38×29 | — | — | 1,180 | image_gen · particles |
| `confetti_b.png` | 绿金绸碎片 | 34×25 | — | — | 1,157 | image_gen · particles |
| `plate_tycoon_reward.png` | 奶油金边奖励说明牌 | 750×157 | — | — | 22,217 | image_gen · celebration |
| `button_tycoon.png` | 继续经营按钮 | 553×156 | — | — | 17,848 | image_gen · celebration |
| `panel_achievements.png` | 成就列表翠绿金边外框 | 207×456 | 60/130/60/163.33 | 90/195/90/245 | 22,626 | image_gen · achievements |
| `plate_achievements.png` | 绿底麦穗标题牌 | 495×112 | — | — | 17,194 | image_gen · controls |
| `pill_achievement_progress.png` | 已达成计数底 | 355×63 | — | — | 7,678 | image_gen · controls |
| `row_achievement.png` | 列表行底；欢迎弹窗正文底共用 | 92×62 | 22.67/16.67/22.67/16.67 | 34/25/34/25 | 3,227 | image_gen · controls |
| `check_achievement.png` | 完成白边绿对勾 | 69×59 | — | — | 2,297 | P4 原图 · 轮廓蒙版 |
| `button_achievements.png` | 知道了按钮 | 409×122 | — | — | 11,251 | image_gen · controls |
| `glow_row.png` | 升级行发光描边 | 124×96 | 34/28/34/28 | 51/42/51/42 | 3,937 | image_gen · fx |
| `halo_corner.png` | 行角三道弧光与星点 | 90×65 | — | — | 2,565 | image_gen · particles |
| `rays_breakthrough.png` | 饼后放射光 | 735×735 | — | — | 48,508 | image_gen · fx |
| `ring_breakthrough.png` | 饼后独立椭圆光圈 | 816×816 | — | — | 34,684 | image_gen · fx |
| `emblem_breakthrough.png` | 金色爆炸徽记 | 139×112 | — | — | 6,449 | image_gen · fx |
| `ticks_breakthrough.png` | 升级行上沿三道强调光 | 66×37 | — | — | 1,715 | F1 原图 · 行上沿三道金光蒙版 |
| `badge_firstSale.png` | 今天的早饭钱 | 168×126 | — | — | 9,991 | P4 原图 · 徽章逐枚轮廓蒙版 |
| `badge_clicks.png` | 铲子还没热 | 168×123 | — | — | 8,272 | P4 原图 · 徽章逐枚轮廓蒙版 |
| `badge_firstAuto.png` | 老板终于坐下了 | 168×128 | — | — | 8,521 | P4 原图 · 徽章逐枚轮廓蒙版 |
| `badge_autoCps.png` | 隔壁已经闻到了 | 168×119 | — | — | 8,407 | P4 原图 · 徽章逐枚轮廓蒙版 |
| `badge_lifetime.png` | 我真的只卖烧饼 | 168×112 | — | — | 8,687 | image_gen · badges |
| `badge_global.png` | 这饼有点全球化 | 168×113 | — | — | 8,185 | image_gen · badges |
| `badge_heritage.png` | 祖传的是方法 | 168×114 | — | — | 7,557 | image_gen · badges |
| `badge_tycoon.png` | 财经记者不敢相信 | 168×115 | — | — | 7,635 | image_gen · badges |
