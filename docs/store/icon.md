# 应用图标（基线第 48 条，game-studio-pipeline 03 第 8 节）

> 2026-11-30。第 1 轮（A 披萨飞金币 / B 石窑出炉 / C 皇冠披萨塔）主人否了：“和游戏主题关系不强……这类游戏的头像肯定是一个穿着像大亨的人物手里拿个披萨，另一个手里都是金币”。
> 第 2 轮三种造型，**主人定 3 号「小金冠男爵」**（中途一度定 2 号厨师帽，随即改回 3 号；1 号高礼帽不用）。

## 画面一句话
默认老板的脸（深棕头发、浓密八字胡、得意大笑），斜戴升称号用的那顶小金冠，藏青条纹西装、金领带、胸袋插罗勒叶；左手把整张玛格丽特披萨托到肩高，右手抓满金币往下撒、底部堆成一堆；翠绿渐变底 #3FE08F → #0E9F62。

## 自查（03 第 5 节、8.4）
| 项 | 结果 |
|---|---|
| 贴切 | 一眼是“有钱的披萨老板”：披萨 + 金币 + 皇冠 |
| 质感 | 与锚图同一画法（亮面软 3D、左上光、小白高光、无粗描边） |
| 看得清 | 48×48 彩色、黑底、灰度都认得出（桌面 披萨游戏参考图\2026-11-30-图标第2轮） |
| 不撞脸 | 无白胡子 / 燕尾服 / 鸭舌帽 / 背带裤 / 雪茄 |
| 规格 | 母版 1024 满版不透明；Play 512 32 位 PNG 407 KB；自适应前景主体（人物、披萨、抓金币的手）在圆形裁切内完整，只有底部金币堆在圆形下会切掉一点 |

## 文件
| 文件 | 说明 |
|---|---|
| art/approved/icon/icon_crown_source.png | Codex 原图 1254×1254（提示词 art/prompts/icon2_crown.prompt.txt） |
| art/approved/icon/icon_crown_fg_source.png / _bg_source.png | 自适应前景（品红底）/ 背景原图（提示词 icon_crown_fg / icon_crown_bg） |
| store/icon/icon_1024.png | 母版 = iOS 1024（RGB 无透明） |
| store/icon/icon_play_512.png | Google Play 高分辨率图标 |
| store/icon/adaptive/ic_foreground.png、ic_background.png、ic_monochrome.png | 432×432 三层；tools/art/make_icon_layers.py 生成（前景按品红混合比例还原边、内部不透明） |
| store/icon/adaptive/crop_preview.png | 裁切预览：自适应圆形、自适应圆角方形、旧式图标圆形、圆角方形 |
| native/engine/android/res/mipmap-*/ | 已换进安卓工程：ic_launcher（旧式 48–192）+ 自适应三层（108–432）+ mipmap-anydpi-v26/ic_launcher.xml |

图标里这身打扮游戏里还没有：更新时补进标题页和首富弹窗（不卡送审）。
