# 秘方 v5 图标交付验证

三个分支各新增 4 张图标。Cocos Creator 3.8.8 导入错误为 0，web-mobile 中 12/12 张均能按路径加载。popups 分包增加 170,571 字节，低于 250 KB。当前传承页仍按配置显示旧图，待主程移除 12 项临时 `tile` 映射。[对比排版](compare.png) · [切图清单](slices.md)

## 来源与切图

接手时工作区位于 `fd9732f`，有未提交的 12 张 PNG、12 份元数据、切图清单和对比图。已从 252 直接取得 `master` 的 `405a1f96e3f96b4762283a18fd8ce052a4f3346c`，以此为任务分支基线。这 26 份文件全部保留。上一轮的基线和构建结果未用于本次测量。

母图为内置 image_gen 的第二轮输出，RGBA，1536 × 1024，4 列 × 3 行。留存的母图与生成目录中的 `exec-bf31f662-42d7-4409-ba1a-9981d6ae5181.png` 的 SHA256 均为 `19a92a153a0c93cc4dc2215f6dd87375e62b110da37e79def14ecd72eb9c395b`。已在独立目录从母图重新按 Alpha 连通区域去边、缩到 180 × 156、补 2 px 透明边、做 256 色调色板压缩。12 张成品和 36 图对比排版均与工作区文件逐字节一致。

逐张检查了 184 × 160 纹理、中心实心区域、四边 2 px 透明余量和抗锯齿边缘。元数据逐字段与 `perk_tile_craft_hands` 模板核对，12 个主 UUID 各自唯一，帧使用完整纹理、中心锚点 (0.5, 0.5)、零九宫边距。切片放回母图后的 Alpha 轮廓最大偏差折合 1080 宽为 0.703 px。

## 导入、构建与运行

| 检查 | 实测结果 |
|---|---|
| 编辑器 | 在 E 盘真实路径打开交付副本，收到 `asset-db:ready`。asset-db 导入错误 0，工程内容错误 0。编辑器另有 2 条账号会话错误 `406: Session Does Not Exist Or Has Expired.` |
| 导入与打包 | 12/12 组 Image、Texture、SpriteFrame 均导入成功。源 PNG、library PNG 与 web-mobile 的 popups 原生 PNG 逐张 SHA256 相同。 |
| web-mobile | 从同一 Git 基线分别构建原版与交付版，均使用仓库的 `settings/web-mobile.json`，两次 CLI 退出码均为 36，生成 `index.html` 并记录 `build Task (web-mobile) Finished`。两侧均出现 `lab.ts → rules.ts → lab.ts` 循环依赖、`libpng warning: iCCP: cHRM chunk does not match sRGB` 和编辑器服务的 `getData: sud status check failed`。 |
| 浏览器 | 在 360 × 640、DPR 2 的无头 Chromium 中启动游戏，等 Boot 创建主界面后，从 popups 逐张加载 `perk_tile_<id>/spriteFrame`。12/12 帧通过 UUID、184 × 160 尺寸和有效纹理检查。控制台错误 0，WebGL 读回性能警告 4。 |

按两次 web-mobile 输出目录内的文件长度求和，单位为字节。主包包含引擎、启动文件、internal、main 和 resources。

| 分区 | 基线 | 交付 | 增量 |
|---|---:|---:|---:|
| 主包 | 6,481,339 | 6,481,332 | −7 |
| **popups** | **3,436,610** | **3,607,181** | **+170,571** |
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
| **合计** | **17,133,347** | **17,303,911** | **+170,564** |

popups 增量中，12 张 PNG 占 159,891 字节，其余构建数据占 10,680 字节。主包的 7 字节差异来自生成的 `assets/main/index.js`。

## 美术自检

| ART.md §4 | 逐项核对 |
|---|---|
| a 元素与位置 | 按清单逐格查看原图与切片。排队的四位顾客依次变小，单指托饼，奖杯顶有星。炉门圆窗可见火焰，烤厂有双烟囱与传送带，厨房同一台烟机下有三口锅。 |
| b 文字 | 放大核对了全部 12 张。小票仅有横线，白板仅有披萨分切线，币面光滑，印章为披萨图案。未见文字、字母、数字、货币符号、水印或品牌标志。 |
| c 披萨 | 排队与烤厂用金黄饼边、芝士和绿色罗勒。飞饼为制作中的生面，奖杯与印章使用切片图案。新图未见猪肉或香肠。 |
| d 配色 | 新 12 张按清单区分底色。两种红分别用珊瑚红和深红，烤厂和培训白板分别用琥珀橙与偏红的橙。金边保留上方亮线及下方暖色阴影。 |
| e 清晰与轮廓 | 深浅背景均检查了全部切片，圆角、金边与中央物件完整。虚线航迹、教鞭和票夹在交付尺寸仍可辨认。 |
| f 成套与去重 | 对比图以相同显示尺寸排满 36 张，圆角比例、金边与光泽一致，36 份 PNG 哈希各异。单指转饼区别于旧双手抛饼，烤厂传送带区别于三联店与金色楼群，白板和握手分别代表培训与招聘。 |
| g 场景常识 | 工厂用工业炉口向传送带送饼，炉门有铰链和圆窗，锅、灶火与烟机上下对齐。环球物流采用简化陆地与航迹，未画国界。 |

小尺寸下，排队顾客以衣色和前后遮挡辨认，精工炉门与工具占据了大部分钢灰底板。培训白板上的披萨只用圆形分切线表示，以符合无字要求。锁定状态沿用游戏灰化。

传承页的 `tileOf` 优先取 `tile`，缺省才使用秘方 ID。基线已有 36 项，但新增 12 项仍指定旧图标。本次核实了独立资源加载，12 张图在传承页中的实际显示、锁定态待主程接入后复核。制作人视觉、手感、真机均为 **NOT_RUN（待用户）**。玩法单测、Android 和 iOS 构建未运行。

## 复核与证据

252 证据目录为 `/tmp/perk-tiles-v5_20261128-203002/`，已回传并核对 `compare.png`、`import-audit.json`、`baseline-audit.json`、`build-audit.json`、`roundtrip.json`、`web-audit.json` 与 `web-console.txt`。对比图为 2550 × 955、1,252,776 字节，两端 SHA256 均为 `8890373d27bd1730b4c8ebdd44698816a8d1fb3ad263b7a93b03e0e6ca16e4c6`。

Windows 验证目录存有原始日志、生成提示、透明母图、重切结果与浏览器截图。以下命令从任务分支根目录运行。两次构建均调用 Cocos Creator 3.8.8 的 `CocosCreator.exe --project <真实路径> --build configPath=<真实路径>/settings/web-mobile.json`。

```powershell
$e = 'E:/work/evidence/perk-tiles-v5-20261128-203002'
python "$e/source_audit.py"
python "$e/roundtrip.py"
python "$e/baseline.py"
python "$e/verify_accepted.py" all
$env:PATH = "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin;$env:PATH"
python "$e/smoke.py"
```
