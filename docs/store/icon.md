# 应用图标（基线第 48 条，game-studio-pipeline 03 第 8 节）

> **2026-12-02 新定稿（制作人“通过”）：手指点披萨、无皇冠、三枚金币扇形扫开**——art/approved/icon/icon_v5_tap_final_source.png（1254×1254，SHA-256 4ad775a2…c18e1）。制作人看了无皇冠版后说“金币扫开的效果没有 icon5_a 的好，优化一下”，Codex 在无皇冠版上局部重画金币：两枚大币甩向左右上方、一枚小币飞高，各带白金拖尾（对应提示词 art/prompts/icon5_b3.prompt.txt）；上一版无皇冠图留作 icon_v5_tap_nocrown_r1_source.png。来历：按 Cookie Clickers 的设计思路重做（docs/store/promo-redesign.md），第 1 轮出 icon5_a（戴冠大披萨）、icon5_b（手点披萨 + 小冠）；制作人选 B 方向，先要求“把皇冠做大，戴在披萨右上角”（icon5_b2，提示词 art/prompts/icon5_b2.prompt.txt），看后定“皇冠很突兀，去掉，定版”，由 Codex 在 icon5_b2 上局部去掉皇冠并补回饼边和背景。画面：薄荷青放射光底，老板藏青条纹袖口、金袖扣的手从左上伸进来点在玛格丽特披萨中心，触点一圈白金光，三枚金币带拖尾扇形扫开，两个白色“+”。
> 已换进工程（2026-12-02，tools/art/make_icon_set.py 一次生成）：store/icon/icon_1024.png、icon_play_512.png、pizza_baron.ico，自适应三层 store/icon/adaptive/（前景、背景、单色由 Codex 照定稿分层画：提示词 art/prompts/icon_v5_fg / icon_v5_bg / icon_v5_mono，前景最远不透明点 0.581 边长 < 安全圆 0.611），native/engine/android/res 各密度 ic_launcher 与三层已替换，随 1.1 新包生效。商店 512 图标要和 1.1 新包同一次换（动 Play 后台前先问制作人）。下面是 11-30 的旧定稿，1.0 线上仍是它。

> 2026-11-30 定稿：**主人选「点披萨」A 街景虚化**（大总管转达）。经过：第 1 轮 A/B/C（披萨飞金币、石窑、皇冠披萨塔）主人否；第 2 轮大亨半身像定过 3 号小金冠，主人又嫌手里披萨太小；最后主人看中上架图 1 号「Tap Pizzas, Earn Coins!」的画面，改成方形图标三种背景，选 A。作废的几版都留在 art/approved/icon/ 备用。

## 画面一句话
上架图 1 号的同一位小金冠老板（深棕头发、浓密八字胡、大笑、藏青条纹西装、金领带），食指点在木板上一张大玛格丽特披萨的正中，指尖一小圈白金色光，四五枚金币往两边弹；后景是虚化压暗的意式街景。

## 自查（03 第 5 节、8.4）
| 项 | 结果 |
|---|---|
| 贴切 | 一眼是“点披萨赚金币的老板”，就是游戏的核心动作 |
| 质感 | 与锚图、上架图 1 号同一画法 |
| 看得清 | 48 像素彩色、黑底、灰度都认得出 |
| 规格 | 母版 1024 满版不透明；Play 512 32 位 PNG 478 KB；自适应前景整组缩进安全圆（最远不透明点 0.58 边长 < 0.61），圆形下披萨和指尖完整；单色层是 Codex 画的简化实心剪影（头 + 金冠 + 披萨圆） |

## 文件
| 文件 | 说明 |
|---|---|
| art/approved/icon/icon_tap_source.png | 定稿原图（提示词 art/prompts/icon4_a.prompt.txt） |
| art/approved/icon/icon_tap_fg_source.png / _bg_source.png / _mono_source.png | 自适应三层原图（提示词 icon_tap_fg / icon_tap_bg / icon_tap_mono） |
| store/icon/icon_1024.png | 母版 = iOS 1024（RGB 无透明） |
| store/icon/icon_play_512.png | Google Play 高分辨率图标 |
| store/icon/adaptive/ | 432×432 三层 + crop_preview.png（圆形 / 圆角方形 / 小圆角 / 单色 / 48px）；tools/art/make_icon_layers.py 生成 |
| native/engine/android/res/mipmap-*/ | 已换进安卓工程（旧式 48–192 + 自适应三层 108–432 + mipmap-anydpi-v26/ic_launcher.xml） |

图标这身打扮（小金冠 + 西装）游戏里还没有：更新时补进标题页和首富弹窗（不卡送审）。
