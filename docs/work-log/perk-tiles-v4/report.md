# 秘方树 v4 图标交付验证

手艺、实业、创业三个分支各新增 4 张图标和 4 份 Cocos 元数据。编辑器导入通过，web-mobile 成品中 12/12 张能按各自的 SpriteFrame 路径加载。[对比排版](compare.png) · [文件与尺寸](slices.md)

## 导入与构建

| 检查 | 实测结果 |
|---|---|
| 基线 | 任务分支 `perk-tiles-v4` 从派单时最新的 `origin/master`（`5bd765702e66747b3426ddacc10221aa5fd14691`）分出。基线从此提交单独解包，交付副本使用同一构建配置。 |
| Cocos Creator 3.8.8 | 编辑器收到 `asset-db:ready`。asset-db 导入错误 0，工程错误 0。编辑器另有 2 条已登记的账号遥测错误 `406: Session Does Not Exist Or Has Expired.` |
| 导入产物 | 12/12 组 Image、Texture、SpriteFrame 元数据及引用核对通过，主 UUID 在工程内各自唯一。导入后的帧均为 184 × 160，源 PNG、library PNG、web-mobile 的 popups 原生 PNG 逐张 SHA256 一致。 |
| web-mobile | 基线与交付构建均生成 `index.html`，均记录 `build Task (web-mobile) Finished`，两次 CLI 退出码均为 36。构建日志含既有的 `lab.ts → rules.ts → lab.ts` 循环依赖警告，交付日志也有 `libpng warning: iCCP: cHRM chunk does not match sRGB`。 |
| 浏览器资源加载 | Playwright MCP，Chromium，360 × 640，DPR 2。游戏 Boot 启动后，用 Cocos 的 popups Bundle 逐个加载 `perk_tile_<id>/spriteFrame`。12/12 帧的 UUID、尺寸、纹理有效性核对通过，控制台 0 错误、4 警告。 |

## 构建字节

按两次独立 web-mobile 构建目录内的文件长度求和。主包包括启动文件、引擎、internal、main 和 resources。

| 分区 | 基线字节 | 交付字节 | 增量字节 |
|---|---:|---:|---:|
| 主包 | 6,445,605 | 6,445,603 | -2 |
| popups | 3,270,852 | 3,436,610 | +165,758 |
| audio | 489,946 | 489,946 | 0 |
| collection | 1,937,378 | 1,937,378 | 0 |
| dynasty | 541,894 | 541,894 | 0 |
| events | 889,340 | 889,340 | 0 |
| lab | 629,535 | 629,535 | 0 |
| pantry | 489,177 | 489,177 | 0 |
| stage-factory | 592,636 | 592,636 | 0 |
| stage-global | 695,127 | 695,127 | 0 |
| stage-shop | 314,683 | 314,683 | 0 |
| world | 635,682 | 635,682 | 0 |
| **总计** | **16,931,855** | **17,097,611** | **+165,756** |

popups 增加 165,758 字节，包含 155,022 字节的 PNG 及 10,736 字节的其余构建数据。两次主包内文件长度的 2 字节差异出自生成的 `assets/main/index.js`。

## 美术自检

| ART.md §4 | 逐项核对结果 |
|---|---|
| a 元素与位置 | 逐格核对了切图清单的 12 种题材、底色和位置。旋转面饼与双手之间留空，礼盒在无人机下方，罩内金铲和楼顶披萨招牌均完整。 |
| b 文字 | 放大检查全部新纹理。卡面为披萨插图，店面、货车、纸盒及面袋无字，菜单只有三条横线。12 张均无文字、字母、数字及伪字。 |
| c 披萨 | 招牌卡与楼顶招牌采用金黄饼边、芝士和绿色罗勒。翻饼图表现制作中的生面，不带熟制配料。新图未见猪肉、香肠或肉片。 |
| d 配色与底板 | 12 张均采用指定底色。两张红棕底分别采用砖红和栗棕；金色升级卡以蓝绿卡面区隔金黄底。亮金上缘、琥珀色下缘延续旧图用色。 |
| e 轮廓 | 在深浅两种背景核对圆角及金边，四边透明余量均为 2 px；中心区域实心，轮廓有抗锯齿过渡。窄缝、旗绳及披萨铲柄在原尺寸可辨。 |
| f 成套与去重 | 在同一张对比图逐一核对 24 张的正视角、圆角、金边、浮雕光泽和主体比例。24 张文件 SHA256 各异。旧揉面对应腾空抛面，旧暖火石窑对应蓝白火焰，旧夜间单店对应三联店或彩旗新店，旧翻页书对应卷轴。 |
| g 场景常识 | 条纹篷只出现在街边小店。高楼群有独立塔楼和屋顶招牌，货箱落地、披萨盒堆在货斗内，两顶厨师帽用大小表示师徒。 |

内置 image_gen 以现有 12 张图标的排版与已批准的 H4 为参考，生成一张 4 列 × 3 行的透明母图。按独立 Alpha 区域切图并去边，缩至 180 × 156 px 后以 2 px 透明边补足纹理，再做调色板压缩。所有游戏纹理均取自母图。

## 差距与验收边界

新图的金属高光较整齐，三联店、招牌卡和金色楼群在小尺寸下以外轮廓、罗勒和底色辨认。披萨盒采用无标记纸盒，蓝色货车用于和黄色底板分开。锁定态沿用游戏灰化。

此次构建基线的 `assets/scripts/config/perks.ts` 实际仅有旧 12 项，`PERK_TILE_FRAMES` 由该表生成。新图已在构建中按路径加载；24 节点传承页的实际显示和锁定态仍待含新增配置的集成版本复核。制作人视觉、手感、真机均为 **NOT_RUN（待用户）**。本次未运行玩法单测或原生包构建。

## 证据与复核

Windows 证据目录为 `C:/work/evidence/perk-tiles-v4-20261124-234810/`。其中 `prompt.txt` 是完整生成提示，`atlas.png` 是生成原图，`edge-check.png` 为深浅底对比。导入、构建及浏览器读数分别见 `import-audit.json`、`baseline-audit.json`、`build-audit.json`、`web-audit.json` 和 `web-console.txt`。

中心机已收齐 `/tmp/perk-tiles-v4_20261124-234810/compare.png`（820,072 字节），两端 SHA256 均为 `9ad686b4fa893fac5fe9c63699d573faa8f0b76cdd5b4991c155a91cd9db97db`。

以下命令从任务分支根目录执行。两次构建实际均调用 Cocos Creator 3.8.8 的 `CocosCreator.exe --project <副本> --build configPath=<副本>/settings/web-mobile.json`。

```powershell
$e = 'C:/work/evidence/perk-tiles-v4-20261124-234810'
python "$e/baseline.py"
python "$e/prepare.py"
python "$e/verify_accepted.py" all
python "$e/compare.py"
python "$e/smoke.py"
```
