# v4-slices-b 交付与验证

研发厨房、美食季票、周末美食节和王朝传承共交付 79 张无字 PNG、79 份图片 .meta 和 3 份本地 Asset Bundle 配置。布局记录 186 个精灵实例和 75 个 Label。分支从中心仓库 origin/master 的 `25026c4f4015f744884aca9d3cb82c7e681d19ab` 建立，起点提交为 Merge v4-slices-a。四张正本的 SHA256 均与 CURRENT.md 登记相符。[切图规格](slices.md) · [版面数据](layout.json) · [对比排版](compare.png)

## 导入、构建和加载

| 检查 | 实测 |
|---|---|
| Cocos Creator 3.8.8 | 79/79 张图片、Texture、SpriteFrame 正常导入。asset-db 错误 0，工程错误 0。编辑器另记 2 条已在 CURRENT 登记的账号遥测与 im-plugin 错误，原文为 `406: Session Does Not Exist Or Has Expired`。 |
| 分包配置 | lab、events、dynasty 均设 isBundle=true、priority=1，bundleName 分别与目录名相同。最终构建逐一生成三个本地分包。 |
| web-mobile | 基线和最终构建均退出 36，日志记录 build Task (web-mobile) Finished。输出 index.html 有效。79 张源图、Cocos library 原生图与构建内目标分包 PNG 的 SHA256 逐项相同。 |
| Playwright MCP | 360×640，DPR 2。启动至 Boot 后三个新包均未加载。逐包 loadBundle 后 79/79 张 SpriteFrame 可加载，纹理有效，尺寸以及上下左右边距匹配 .meta。控制台错误 0，另有 4 条 Chromium WebGL ReadPixels 性能提示。 |
| 制作人验收 | 视觉、手感、真机均为 NOT_RUN（待用户）。实际游戏页面交互待主程接入。本单范围未运行玩法单测、Android 和 iOS 构建。 |

## 构建文件字节

主包按引擎、启动文件、internal、main、resources 汇总。基线与交付均从干净工程副本用同一份 settings/web-mobile.json 构建。每个新分包的上限按 2,000,000 字节核对。

| 包 | 基线字节 | 交付字节 | 变化字节 |
|---|---:|---:|---:|
| main | 6,337,720 | 6,337,091 | -629 |
| lab | 0 | 629,535 | +629,535 |
| events | 0 | 889,340 | +889,340 |
| dynasty | 0 | 541,894 | +541,894 |
| audio | 489,946 | 489,946 | +0 |
| collection | 1,937,378 | 1,937,378 | +0 |
| pantry | 489,177 | 489,177 | +0 |
| popups | 3,270,852 | 3,270,852 | +0 |
| stage-factory | 592,636 | 592,636 | +0 |
| stage-global | 695,127 | 695,127 | +0 |
| stage-shop | 314,683 | 314,683 | +0 |
| world | 635,682 | 635,682 | +0 |
| 合计 | 14,763,201 | 16,823,341 | +2,060,140 |

首轮构建三个分包名使 src/settings.json 增加 25 字节，主包到 6,337,745 字节。将已有研发入口 resources/ui/entry_lab.png 无损重压，从 27,585 降至 26,931 字节。尺寸、.meta 与解码 RGBA 全部相同，逐像素 SHA256 为 `17a3ff3b207b6cfe5bfcdaa814ab74823c7d694185c67edccc54df6748e543c4`。最终主包比基线减少 629 字节。assets/scripts/ 无修改。

## 版面核对

逐项以正本像素记录 sourceLTRB，再将目标四边按宽度换算到 1080 基准。按最终纹理、九宫和镜像设置拼回后，测量 alpha ≥ 40 的可见边界，相对目标四边取最大绝对差。此项覆盖精灵的位置和外轮廓。文字的字形与补画细节另行目检。

| 正本 | 精灵 | Label | 最大边界偏差，1080 基准 px |
|---|---:|---:|---:|
| K1 | 42 | 21 | 1.303 |
| P5 | 52 | 14 | 1.489 |
| W1 | 48 | 25 | 0.499 |
| D3 | 44 | 15 | 0.498 |

各页 grid 分别给出研究行间的实际净距、季票两排每个奖励格及列距、美食节摊位与五个节点中心、王朝两列四排节点与七段连线。D3 原第七格桂冠按任务单换为金厨师帽。比较图最后一排展示两组共 24 枚图标。[对比排版](compare.png)

## 美术自检

| ART 第 4 节 | 结果 |
|---|---|
| a 要素与位置 | 四页全量布局、16 项研究、4 个指定外观、4 个摊位和 8 个王朝节点齐全，布局内全部加载键可解析。186 个精灵的位置偏差均在 4 px 以内。 |
| b 文字 | 逐张检查最终纹理。研究名、金额、等级、时间、问号和按钮操作均使用 Label。时钟为刻线，芯片、包装和接单屏幕使用图形。79 张图均含可见像素与真透明像素。 |
| c 食物 | 披萨切片有上色起泡饼边与拉丝芝士，整饼、烤土豆、芝麻圈、果仁酥按正本保留各自外形。 |
| d 配色 | 研发、季票与美食节沿用绿金奶油色，王朝节点、标题、按钮沿用紫金色。 |
| e 边缘 | 逐张核对透明导出与拼回轮廓。首稿摊位升级按钮金边出现断层，王朝大框采样处有接缝，最终改用完整无字补绘母图。首稿王朝地球仪偏窄，最终以原树局部重绘，保留圆形与下方价格空间。 |
| f 同套性 | 16 枚研究均为 255×255 金边研究图标，8 枚王朝均为 382×221 紫金节点。免费档和高级档图标按各自用途留透明边。 |
| g 场景合理性 | 伊斯坦布尔横幅保留穹顶、海岸和彩旗，四个临时摊位保留可操作的售卖窗口，城堡无旗。意大利夏季街景与店面装饰均为临街小店。 |

## 取舍与差距

布局按四张静态正本测量。K1 研究行高度随状态不同，未画出的进行中列表行复用普通行与时钟。P5 与 W1 横幅遮挡处由内置 image_gen 补全，锁、徽章、等级与倒计时独立。W1 槽底未在满进度正本单独出现，使用 P5 未填段的材质。D3 勋章卡和说明卡共用九宫，节点价格可独立填写。右栏街景、字体字重、转角阴影、横幅建筑与个别补画图案与正本有差异。模拟 Label 使用本机 Segoe UI Black。视觉 NOT_RUN（待用户）。

## 证据与复核

本机证据位于 `C:/work/evidence/v4-slices-b_20261123-235656`，中心机证据目录为 `/tmp/v4-slices-b_20261123-235656/`。compare.png 为 1166×4714，1,633,364 字节。目录另含逐页对照图、导入日志、逐资源 SHA256、逐实例位置、构建清单与浏览器截图。

实际执行的验证命令如下，脚本随中心机证据回传。脚本在任务分支根目录运行。

```powershell
$evidence = 'C:/work/evidence/v4-slices-b_20261123-235656'
git -c core.sshCommand="ssh -i C:/Users/Administrator/.ssh/orca_claude_251 -o BatchMode=yes" fetch origin master
python "$evidence/baseline.py"
python "$evidence/final_import.py" import
python "$evidence/final_import.py" build
python "$evidence/final_smoke.py"
python "$evidence/audit.py"
```

脚本调用 C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe。导入使用 --project 工程副本，构建增加 --build configPath=工程副本/settings/web-mobile.json。每页正本指纹如下。

| 正本 | 像素 | SHA256 |
|---|---|---|
| K1 | 941 × 1672 | `5b7201337c090dde08499275f8de0cd19f7c55d485c189c54880b1ef4e2ba13c` |
| P5 | 941 × 1672 | `3d3e10808458c6343c4e40f0ddb9b38eaadee30edcb833e941fd1c679d902e89` |
| W1 | 941 × 1672 | `f318957a1dd10a55bfd4e7ad36c1a6a845bd8d0535f70a7d329e1d4882a02ce3` |
| D3 | 941 × 1672 | `49169a5d2a4414975487a06e602c2f5ef189fbf04155726f3bf06411283a6978` |
