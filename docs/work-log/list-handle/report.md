# 升级框展开箭头

推荐 **A 顶带凹槽**。白箭头与凹槽一起落在原有顶带点击区内，右侧与 ×1 留出 11 个设计像素，两个操作更容易分辨。[两案对比及切图回贴](compare.png)

起点为工作站 252 的 `master` 提交 `4f5816d08ecae7e2676fc42e292e818dffcaa5d9`，已包含 `dcd8b5c Merge stall-polish`。交付分支为 `list-handle`。制作人视觉、手感及真机均为 **NOT_RUN（待用户）**。

## 效果与接入位置

两张 720×1280 短屏图均以 V3 原图为参考，使用内置 image_gen 生成，整图缩放保存。街景、页签、×1、三行升级和五个底部入口保留原构图及文案。生成器对现有纹理和字缘有轻微重采样。排除箭头编辑区后，两张图相对 V3 的 RGB 通道平均绝对差分别为 6.38、8.42（范围 0–255）。[A 效果图](A_slot.png) · [B 效果图](B_tab.png)

| 方案 | 部件 | 设计矩形（左、上、宽、高） | 相对框体左上 (5,759) |
|---|---|---|---|
| A | 凹槽 | 471, 777, 72, 36 | +466, +18 |
| A | 白箭头 | 489, 785, 38, 20 | +484, +26 |
| B | 把手及合缝区 | 555, 748, 96, 32 | +550, −11 |
| B | 白箭头 | 584, 755, 38, 20 | +579, −4 |

A 采用上暗、下亮的浅槽。B 的上沿从 V3 的 y=764 抬到 y=748，凸起 16 像素。把手完整纹理的左边在木托右界之外 8 像素，上边在 Tech 名牌下界以下 1 像素。金边两端过渡回原框，下部绿色覆盖原横边，批量胶囊绘于把手底部前方。两案共用一张朝上的箭头，六行状态保留向上，全屏只翻转箭头。若选 B，主程接入时需让框沿凸出部分也能响应展开，并保留 ×1 胶囊的独立点击区。[精灵坐标、原稿可见边界及偏移](layout.json)

## 主包切图

三个文件在 `assets/resources/ui/stall/`。A 凹槽和箭头从同一张原生 RGBA 零件图裁切。B 以现有 frame 顶边为材质参考另生成框沿，抠除洋红底，在两肩和底部对接处做透明去边。原框直接参与回贴，本次新增三张普通 SpriteFrame，九宫边距均为零。

| PNG | 设计尺寸 | 纹理尺寸（1.5 倍） | PNG 字节 |
|---|---:|---:|---:|
| handle_slot.png | 72 × 36 | 108 × 54 | 5,241 |
| handle_tab.png | 96 × 32 | 144 × 48 | 3,950 |
| handle_arrow.png | 38 × 20 | 57 × 30 | 2,080 |
| 合计 | | | **11,271** |

三图都经过 pngquant 压缩，包含全透明、部分透明和全不透明像素，去边后的 alpha 边界贴合纹理四边。对比图上方为按 JSON 摆回的 320×92 顶带区域，精确放大到 640×184。它使用真实的九宫框、×1 和 V3 图层，露出的地砖来自游戏素材。下方为两张生成效果图。

## Cocos 3.8.8 验证

| 未压缩构建字节 | 起点 | 两套素材一起入包 | 增量 |
|---|---:|---:|---:|
| 主包（启动文件、引擎、internal、main、resources） | 8,145,643 | 8,159,655 | **+14,012** |
| 其余 11 个本地分包 | 16,666,950 | 16,666,950 | 0 |
| web-mobile 总计 | 24,812,593 | 24,826,605 | +14,012 |

按 40,000 字节预算计，余量为 **25,988 字节**。两份验收项目都在真实 E 盘，从相同提交的 1,713 个构建输入解包。交付项目仅增三张 PNG 及其三份 .meta。两次导入均由编辑器重写自身的 engine.json。原 frame、已有游戏资源和脚本均经输入比对。

- 基线复跑和交付版的 asset-db 导入错误均为 **0**，builder 错误均为 **0**，两个 web-mobile 均生成完整启动页和主脚本。三张新纹理的构建 native 文件与源图 alpha 及所有可见 RGBA 像素完全一致。
- Chrome 360×640、DPR 2，实测 Boot、BOOT_OK、ListHeader 及三张 SpriteFrame。纹理尺寸和零边距通过 **3/3**，最终控制台错误、页面异常和请求失败均为 **0**。该启动检查读取新增资源。两案接入后的交互及真机手感待制作人选案后验证。
- 首次基线构建在脚本压缩阶段报 `[build-script]Error: spawn UNKNOWN`、`execute-task buildSystemJsCommand failed with code -1!`，没有生成启动页。用同一输入重新解包到 base2，构建通过。通过的两次编辑器日志另有账号服务 `406: Session Does Not Exist Or Has Expired.`。
- 本地 HTTP 服务器前两次运行分别记录 7 条和 5 条 `net::ERR_CONNECTION_REFUSED`。将测试服务器的监听队列增至 256，并等待读取请求结束后复测，最终检查通过。

## ART 第 4 节自检

| 项 | A 顶带凹槽 | B 框沿把手 |
|---|---|---|
| a 元素与位置 | 槽位于 Staff、×1 之间，箭头居中向上。 | 低拱位于 Tech 下方，避开木托，凸高 16 ≤ 18。 |
| b 英文与数字 | 放大核对 V3 的 HUD、播报、Next、页签、等级与价格，三张切图均无文字、数字或货币符号。 | 同项复核，原金箭头位置留空，×1 胶囊独立可见。 |
| c 披萨 | 起泡金黄饼边、亮面芝士、罗勒与木托清楚。 | 饼边与木托轮廓完整。 |
| d 色彩与材质 | 深青绿槽、细薄荷亮边、奶油白箭头。 | 青绿面与原顶带衔接，暖金弧线随框沿上抬。 |
| e 清晰与边缘 | 1× 短屏及 2× 切图回贴均能辨认上箭头，透明拐角干净。 | 回贴看两侧金边与底部盖缝，白箭头与顶线之间有绿色间隔。 |
| f 同批一致 | 共用白箭头，维持柔和的 V3 材质。 | 使用同一箭头与原框顶带色，无铆钉。 |
| g 场景合理 | 临街披萨摊使用条纹棚，员工在柜后，顾客在右侧排队。 | 保留同一摊位和排队关系。 |

## 证据与复查

桌面副本在 `C:/Users/Administrator/Desktop/披萨游戏参考图/2026-11-29 升级框箭头融合（A凹槽 B把手）/`。252 证据目录为 `/tmp/list-handle_20261129_1935/`，含 SHA256SUMS、采用的生成原图、切图、日志、包体核算和浏览器实测。构建复查使用以下命令，工作目录为本分支工作树。

```powershell
$q = 'E:/work/evidence/list-handle_20261129_1935'
$creator = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
git archive --format=tar -o "$q/inputs.tar" 4f5816d08ecae7e2676fc42e292e818dffcaa5d9 -- assets settings native package.json tsconfig.json
tar -xf "$q/inputs.tar" -C "$q/base2"
tar -xf "$q/inputs.tar" -C "$q/final"
Copy-Item 'assets/resources/ui/stall/handle_*' "$q/final/assets/resources/ui/stall/"
Start-Process $creator -ArgumentList '--project',"$q/base2",'--build',"configPath=$q/base2/settings/web-mobile.json" -WindowStyle Hidden -Wait
Start-Process $creator -ArgumentList '--project',"$q/final",'--build',"configPath=$q/final/settings/web-mobile.json" -WindowStyle Hidden -Wait
python -X utf8 "$q/audit.py"
python -X utf8 "$q/runtime.py"
```
