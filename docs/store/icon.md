# 应用图标（基线第 48 条，game-studio-pipeline 03 第 8 节）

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
