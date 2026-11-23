# v4-slices-a 交付与验证

新增 94 张纹理、94 份图片 .meta 和两份本地分包目录 .meta。工作分支为 v4-slices-a，从 fetch 后的 origin/master `1b28e8f65553c94ef8072dcdfef9e57c7ebd8303`（Approve the v4 mockups）建立。11 张正本与 CURRENT.md 的 SHA256 均相符。素材规格见[切图清单](slices.md)。

## 导入和运行

| 检查 | 实测结果 |
|---|---|
| Cocos Creator 3.8.8 编辑器 | 94/94 张源图、Texture 和 SpriteFrame 均已导入。asset-db 错误 0，工程错误 0。另有 CURRENT 已登记的账号遥测 406 共 2 条。 |
| 分包配置 | world 与 pantry 的 isBundle 均为 true、priority 均为 1，除 bundleName 外与 popups 的 userData 一致。构建内分别生成 assets/world 与 assets/pantry。 |
| web-mobile | 基线与最终构建均退出 36，日志记录 Finished 且存在 index.html。94/94 张源 PNG、library 原生图和目标分包里的 PNG 的 SHA256 三方相符。 |
| Playwright MCP | 360×640、DPR 2。启动后 world、pantry、collection、popups 均未加载。逐包调用 loadBundle 并加载 94 张 SpriteFrame，纹理有效、尺寸与四边距均相符，控制台错误 0。 |
| 制作人验收 | 视觉、手感、真机均为 NOT_RUN（待用户）。新页面交互待主程接入。本单验证范围为资源、版面、导入、构建与加载。 |

## 包体

以下为相同 web-mobile 配置的本地构建文件字节数。主包汇总引擎、启动文件、internal、main 及 resources。主包实增 213,830 字节，距 300,000 字节上限余 86,170 字节。world 和 pantry 均低于各自 2,500,000 字节上限。

| 包 | 起点字节 | 交付字节 | 变化字节 |
|---|---|---|---|
| main | 6,117,865 | 6,331,695 | +213,830 |
| world | 0 | 635,682 | +635,682 |
| pantry | 0 | 489,177 | +489,177 |
| popups | 2,276,536 | 3,270,852 | +994,316 |
| collection | 881,556 | 1,937,378 | +1,055,822 |
| audio | 489,946 | 489,946 | +0 |
| stage-shop | 314,683 | 314,683 | +0 |
| stage-factory | 592,636 | 592,636 | +0 |
| stage-global | 695,127 | 695,127 | +0 |
| 合计 | 11,368,349 | 14,757,176 | +3,388,827 |

增长较多的既有分包是 collection 的六张大披萨和 popups 的四张事件横画及弹窗部件，具体增量见表。

## 版面核对

七个界面与四张独立横画均按最终 PNG 拼回。布局共 233 个 Sprite 与 105 个 Label。各实例取渲染后 alpha ≥ 40 的包围盒，与正本上记录的目标四边比较。1080 基准最大差 1.5 px。此指标测位置与可见边界，字体笔形、补画细节和阴影的差异保留在图中。[逐页对比排版](compare.png)

| 正本 | Sprite 数 | Label 数 | 1080 基准最大差 px |
|---|---|---|---|
| M2 | 11 | 5 | 0.5 |
| F1 | 81 | 27 | 1.5 |
| I4 | 66 | 34 | 1.5 |
| R5 | 25 | 11 | 1.184 |
| R6 | 22 | 13 | 0.5 |
| R7 | 6 | 5 | 1.0 |
| R8 | 18 | 10 | 1.0 |
| p2/E3 | 1 | 0 | 0.12 |
| p2/E4 | 1 | 0 | 0.153 |
| p2/E5 | 1 | 0 | 0.411 |
| p2/E6 | 1 | 0 | 0.153 |

对比图为 1008×7602 PNG，2,245,613 字节。左栏为批准原图，右栏按 layout.json 放置切图，文字以本机 Segoe UI Black 模拟。只展示入口的 M2 保留任务区外的正本街景，入口下方取相同构图的 R7 街景作对照底。其他页面保留外围场景，在弹窗目标区域清除原控件后拼回。末两行一次排开 13 款披萨与 18 种配料。

## ART 第 4 节与本单自检

| 项 | 结果 |
|---|---|
| a 要素与位置 | 七页、四张横画、十二城、十三款披萨、十八种配料齐全。布局实例的资源路径均可解析。 |
| b 文字 | 逐张检视新增运行时纹理。入口名、开关字、城市名、按钮名、价格、倒计时、稀有度与等级均为独立 Label。面粉袋无印字，香醋瓶无酒精标识。 |
| c 食物 | 逐行查看披萨烘焙色、芝士与配料。Pide 为尖头船形，Feteer 为层酥饼，海鲜、烤肉与 Paneer 的主配料可辨。 |
| d 配色 | 界面采用奶油色、翡翠绿和金边。普通、稀有、传奇对应绿、蓝、金。地图目检仅保留地形与海洋，无国界、国旗、地名或锁。 |
| e 边缘 | 94 张 PNG 全有透明像素与可见像素，透明边可独立加载。四幅插画沿用既有透明圆角，尺寸均为 726×336。 |
| f 同套 | 新增六款披萨与既有城市披萨纹理均为 929×404，俯视倾角和光向参照 kind_tokyo。18 张配料使用统一 189×189 画布，保留瓶、香草、芝士等自然宽高比。 |
| g 场景合常理 | 街头摊位、经典披萨店、外卖保温箱、货船及城市铺面均按批准稿检查。图中未新增生产阶段或入口。 |

## 接入取舍与差距

M2 的小标签遮住圆钮下半部，Pantry 还被红点遮挡，整枚按钮以 M2 为参考补绘。I4 有五种完整彩色配料可切，Parmesan 仅见剪影，取箱中芝士和剪影作参考补完，另十二种按同套画风生成。I4 仍按正本拼回传奇段的锁定示例，运行时稀有度以配料表为准。正本未画后续列表行，I4 续行净间距采用 10 设计 px。F1 的 Tokyo 以金色进度圈中心取点。关态开关、图鉴米色小按钮和未展示的城市使用清单所列状态资源。

静态回拼可见字体字重、圆角、阴影与正本略异。地图被城市遮住的海岸与地形属于补绘区域。图鉴默认两款按 R6 的立式底座单切，游戏中切换大披萨仍用 collection 与主包内的独立披萨。玩法单测、Android、iOS 与真机视觉未运行。

## 中间复核与修正

一次浏览器复核打开了旧构建，报错原文为 `popups/row_settings [222,108,24,24,24,24]`。最终复核将编辑器导入、构建、浏览器和哈希审计固定到同一个 accepted 副本，94 项全部通过。中间稿的入口圆钮在标签下方有重边，最终改用完整补绘圆钮，重新导入与构建后的主包增量为 213,830 字节。

## 复核命令与证据

本机过程及验证脚本位于 `C:/work/evidence/v4-slices-a_20261123-231430`。中心机证据目录为 `/tmp/v4-slices-a_20261123-231430/`，其中包括原始导入审计、最终构建统计、逐实例位置、浏览器检查与截图。

```powershell
git -c core.sshCommand="ssh -i C:/Users/Administrator/.ssh/orca_claude_251 -o BatchMode=yes" fetch origin master
git merge-base --is-ancestor 1b28e8f65553c94ef8072dcdfef9e57c7ebd8303 HEAD
$evidence = 'C:/work/evidence/v4-slices-a_20261123-231430'
python "$evidence/baseline.py"
python "$evidence/verify_release.py" import
python "$evidence/verify_release.py" build
python "$evidence/smoke_release.py"
python "$evidence/compose.py"
python "$evidence/compare.py"
python "$evidence/qa_release.py"
```

脚本实际调用 C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe，构建参数为 --project 工程目录 --build configPath=工程目录/settings/web-mobile.json。基线和交付在不同的工程副本运行，构建日志与编辑器错误逐条留存。

## 正本指纹

| 正本 | 尺寸 px | SHA256 |
|---|---|---|
| M2 | 941 × 1670 | `fe52fd315bfd8d7c1ef5907456dbb485d3466bc9898ffc77164a3fb9e3806097` |
| F1 | 942 × 1670 | `526f0988d1f1a65c4fc7a2a91f5aa5af8050c2e7eb219f1b59863cde658c1b48` |
| I4 | 941 × 1671 | `6c248a5524061cc0546f272e920b096b643a708022c2ea3d630a3401c9486f60` |
| R5 | 941 × 1672 | `585f3e1ad04fa227fef0dff8310af37c11543a5f5dcf478c73e8b3ae1b6ef1c1` |
| R6 | 941 × 1672 | `d95c4dbf813c855cf3b09e983662bdddb210ecbe2e2700e658b06b07b3db1a1d` |
| R7 | 941 × 1672 | `7c7dc33105fa442499e004865d559c6586f85683183b86a7606713d16860d6dd` |
| R8 | 941 × 1672 | `b6dcec0cdd5286459d3de344c761282f2872da931c3915d5ef08602bbfd28e7a` |
| p2/E3 | 1839 × 855 | `8d11241f101338a994e3824460382ff8d55be60c5848c5dcf4181b19ca8f4227` |
| p2/E4 | 1840 × 855 | `bad81d3801470cdfa7a355ed8f40ef530a159bc059c0fbd1b74ba9aa1f0eadf7` |
| p2/E5 | 1844 × 853 | `b13ba8aceec2ddcc017fe8f8955687a0f7a09e60894460d90558831c21ce3db1` |
| p2/E6 | 1840 × 855 | `c7b89fcb7e593abf32b7d0c9996faee2c52416f548aa8f30f2f6770730422662` |
