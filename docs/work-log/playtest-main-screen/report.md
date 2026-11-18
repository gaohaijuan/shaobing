# 主界面首个可玩版本验证

Cocos Creator 3.8.8 完成脚本导入，TypeScript 严格检查为 0 错误。编辑器预览与 web-mobile 构建均出现 BOOT_OK。19 张游戏截图在 BOOT_OK 后均录得 0 错误，均未出现 MISSING_FRAMES。另交付 1 张 M1 对比排版。

| 场景 | 结论 |
|---|---|
| A 新开局 | 普通点击、暴击、烤糊、买炉、自动收益、长按和三次标签提示均复现 |
| B M1 版面 | 15 个部件中购买按钮偏差最大，中心 1.515、外缘 1.521 个设计像素 |
| C 金烧饼 | 正常出现并可点击，本次触发产量 ×5 |
| D 离线 | 收益到账，首屏提示被数值单位新闻覆盖（13） |
| E 升级与滚动 | 购买升级及双向滚动均成功；顶栏大数格式错误（14–17） |
| F 世界首富 | 给定存档在 30 秒内未达到门槛，首富新闻和轨道工厂均未出现（18、19）；每秒速率显示少了两个零 |
| G 短屏 | 新闻与摊车分开，四个底部按钮被截断（20） |

## 编译与运行

验证版本 ab18a27 包含 eb46466。编辑器完成导入并写出 19 个新脚本的 .meta。项目控制台仅有 CURRENT.md 登记的两条账号 406，其他编辑器 error 和 warning 均为 0。另用 Creator 附带的 TypeScript 5.8.2 和 tools/test/tsconfig.view.json 的严格配置检查全部游戏脚本，声明搜索路径指向本机 3.8.8 安装目录。noEmit 退出码 0。

使用从当前工作树复制的 assets、settings 和工程配置分别构建 web-mobile 和 wechatgame，供编辑器预览同时运行。两次 CLI 构建成功码均为 36。完成后分别将产物放入工作树 build/web-mobile 和 build/wechatgame，并与受测构建逐文件校验 SHA256。

编辑器预览端口 7460，参数 scene 指定 Boot.scene 的 UUID。独立无头 Playwright MCP 能打开预览并读到 BOOT_OK。清空存档并刷新后，编辑器工具栏会切换设备尺寸，一次 360 × 675 测试实际画布为 720 × 625 CSS 像素。最终 A–G 均在 web-mobile 构建重跑。各场景通过 browser_evaluate 清空同源 localStorage，按任务单写入 shaobing.save 并刷新，新开局留空。每张正式截图均核实 canvas 原点 (0,0)、宽高覆盖指定视口、DPR 2。

定时连点与长按通过 MCP 向 canvas 的 DOM 触摸监听器派发触摸起止事件，按浏览器单调时钟计时。其余购买和标签点击使用 Playwright 触屏，拖动经 Chromium 触摸输入完成。金币、事件、界面文字和节点投影只读采样。

## 逐图观察

| 图 | CSS 视口 | 观察 | 最近 BOOT_OK 后错误 |
|---|---|---|---:|
| 01_fresh.png | 390 × 844 | 金币 0、小烤炉 0，购买价 30。炉具展示位为空，四个标签可见。 | 0 |
| 02_taps.png | 390 × 844 | 10 次点击后金币从 0 到 10，出现普通 +1 飘字。 | 0 |
| 03_crit.png | 390 × 844 | 以 100 ms 间隔点 8 次，金币到 22；随后 10 次按 500 ms 间隔点击，金币到 52，其中 10/10 次暴击，每次 +3。截图有较大的 +3 和黄色光屑。 | 0 |
| 04_burnt.png | 390 × 844 | 以 50 ms 间隔再点 6 次后烤糊，烧饼转深褐，新闻为“烤糊了！火太旺，歇口气再点。” | 0 |
| 05_first_oven.png | 390 × 844 | 等待 4 秒后已有 63 金币。购买扣除 30，小烤炉从 0 到 1。新炉出现，新闻为“你终于腾出了双手，可以认真研究怎么赚更多钱。” | 0 |
| 06_idle.png | 390 × 844 | 放置 5.016 秒，实际金币 33.401 → 34.405，增加 1.003，每秒 0.2。 | 0 |
| 07_hold.png | 390 × 844 | 长按 3.005 秒，金币 34.71 → 44.102，增加 9.392（含首按和自动收入）。179 次动画帧观察仅见普通 +1 或无飘字，未见暴击大字。 | 0 |
| 08_tabs.png | 390 × 844 | 依次点击升级、图鉴、传承，新闻依次为“升级即将开放”“图鉴即将开放”“传承即将开放”。 | 0 |
| 09_s1_mockup.png | 360 × 675 | 静置后截图为 720 × 1350。显示 1.23万、每秒 1.6、隔壁烧饼王、8 台小烤炉、目标 8/10。新闻为“你离开的2秒里，店里卖出了1.7个烧饼。” | 0 |
| 10_s1_vs_M1.png | 360 × 675 | 由 09 派生的对比排版。依次为 M1、运行画面、50% 叠加、逐像素差异热图。 | 0，沿用 09 |
| 11_golden.png | 390 × 844 | 约 3 秒后出现缩小的金烧饼，新闻为“金烧饼出现了！快点它！” | 0 |
| 12_golden_clicked.png | 390 × 844 | 点击后金饼消失，新闻为“大家突然决定，今天早餐只吃烧饼。全部产量×5！”。点击前每秒 0.6，点击后每秒 3；第 0 至 10 秒逐秒记录均为 3。 | 0 |
| 13_offline.png | 390 × 844 | 离线收益已入账。起始存档 100 金币，截图时余额 28,920.1。期望离线收益新闻，实际为“财务第一次见到「万」这个字。” | 0 |
| 14_s4.png | 390 × 844 | 目标为“「熟能生巧」点击产量翻倍”，进度已满。顶栏将约一百万金币显示为“1万”。 | 0 |
| 15_s4_bought.png | 390 × 844 | 点击后获得升级 click_1，新闻为“已购买「熟能生巧」：点击产量翻倍”，目标换为“「多炉同烤」小烤炉产量翻倍”。 | 0 |
| 16_s4_scrolled.png | 390 × 844 | 列表上拖约 200 CSS 像素，滚动偏移 369.23 设计像素，出现烧饼连锁店、中央烧饼工厂与待解锁行。 | 0 |
| 17_s4_top.png | 390 × 844 | 下拖回顶部，滚动偏移 0.000，首两行恢复为小烤炉、烧饼师傅。 | 0 |
| 18_tycoon.png | 390 × 844 | 观察约 30 秒，未出现世界首富新闻。累计收入 2,990,524,160,000，tycoonAt 为空。截图新闻为“多国早餐时间开始向你看齐。” | 0 |
| 19_orbital.png | 390 × 844 | 拖至底部，滚动偏移 73，仍为沙漠太阳烤场和锁定提示，未出现轨道烧饼工厂。 | 0 |
| 20_short.png | 360 × 640 | 新闻条底部 y=79.70，摊车顶部 y=173.35，间隔 93.65 CSS 像素。四个标签均被屏幕底边截断，标签文字不可见。 | 0 |

## 与 M1 的位置偏差

M1 由 916 × 1717 缩放至 720 × 1350。参考框取之前对原图实测的 layout.json，纵向按 1350 高同步换算。实测框取 09 同帧的 UITransform 经活动相机投影、画布及 DPR 换算后的四边。单位为对比画布的设计像素。Δx、Δy 为实测左上减参考左上，中心列为欧氏距离，外缘列为四边绝对差最大值。动态文字不参与几何测量。热图保留实际画面逐像素 Lab 欧氏差异，0–55 从暗到亮显示。

| 部件 | M1 左上 | 实测左上 | Δx | Δy | Δ宽 | Δ高 | 中心 | 外缘 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 金币胶囊 | (24.37, 149.39) | (24.40, 149.30) | +0.033 | -0.088 | -0.013 | +0.017 | 0.084 | 0.088 |
| 每秒胶囊 | (251.53, 149.39) | (251.50, 149.30) | -0.028 | -0.088 | -0.034 | +0.031 | 0.086 | 0.088 |
| 身份徽章 | (458.25, 143.10) | (458.30, 143.10) | +0.047 | +0.001 | -0.000 | +0.010 | 0.047 | 0.047 |
| 新闻条 | (25.15, 218.58) | (25.20, 218.50) | +0.047 | -0.079 | +0.034 | +0.031 | 0.090 | 0.081 |
| 摊车 | (54.24, 279.12) | (54.20, 279.40) | -0.036 | +0.280 | +0.026 | -0.114 | 0.224 | 0.280 |
| 小烤炉 | (365.50, 366.39) | (365.50, 366.70) | -0.002 | +0.305 | -0.015 | -0.046 | 0.283 | 0.305 |
| 大烧饼及油纸 | (37.73, 506.35) | (37.70, 506.60) | -0.029 | +0.252 | +0.011 | -0.086 | 0.210 | 0.252 |
| 火候槽 | (45.59, 776.82) | (45.60, 777.00) | +0.010 | +0.180 | -0.021 | +0.021 | 0.190 | 0.201 |
| 目标卡 | (11.79, 843.65) | (11.80, 843.80) | +0.010 | +0.148 | -0.019 | -0.059 | 0.119 | 0.148 |
| 设施第一行 | (11.79, 956.87) | (11.80, 955.40) | +0.010 | -1.473 | -0.019 | +1.015 | 0.965 | 1.473 |
| 首行购买按钮 | (546.29, 965.52) | (546.30, 964.00) | +0.012 | -1.521 | +0.041 | +0.013 | 1.515 | 1.521 |
| 设施标签 | (26.73, 1147.15) | (26.70, 1147.20) | -0.025 | +0.054 | +0.032 | -0.059 | 0.026 | 0.054 |
| 升级标签 | (202.79, 1149.51) | (202.80, 1149.60) | +0.005 | +0.095 | +0.009 | -0.028 | 0.082 | 0.095 |
| 图鉴标签 | (363.93, 1149.51) | (363.90, 1149.60) | -0.030 | +0.095 | -0.021 | -0.028 | 0.091 | 0.095 |
| 传承标签 | (529.00, 1149.51) | (529.00, 1149.60) | +0.004 | +0.095 | +0.004 | -0.028 | 0.082 | 0.095 |

## 异常与复现条件

1. **离线提示被覆盖（13）**。场景 3 每秒基础产量为 8，两小时按 50% 离线倍率应入账约 28,800。余额证实已结算。首屏却提示“财务第一次见到「万」这个字。”。根据 Boot.start 与 MainScreen.update 的调用顺序，离线结算同时触发的 newUnit 消息可以覆盖刚设置的离线提示。

2. **给定存档距首富门槛尚远（18、19）**。起始累计 2,990,000,000,000，距 3,000,000,000,000 尚差 10,000,000,000。200 座沙漠太阳烤场实际产速为每秒 16,000,000，按此速率需约 625 秒。30 秒后仍未触发。19 的列表底部显示“买下第一台小烤炉后解锁”；该存档只设置了太阳烤场的数量。

3. **大数缩写丢失整数尾零（14–19）**。14 的实际金币为 1,002,650.635，HUD 显示“1万”。18、19 的真实每秒产量 16,000,000 显示为“每秒 16万”，应为“每秒 1600万”。core/format.ts 中 trimDecimals 在格式化零位小数的整数时也会删除尾零。

4. **短屏底栏裁切（20）**。实际可见高度为 1280 设计像素，notch 模拟传给 MainScreen 的高度为 1558。设施标签底边在 CSS y=671.30，超出视口 31.30 像素，其余三项底边约 670.55。上下安全带也受高度偏差影响。

5. **刚写存档即提示离线（09、14、20）**。装载耗时两秒左右，进入场景即显示这段时间的离线收益。可滚动列表还会露出下一行上缘（09、14）。其余设施图标复用厨师剪影，属于已登记的占位素材。

真机手感、持续帧率和制作人视觉验收为 NOT_RUN。

## 微信包体

按 game.json 的 subpackages.root 递归统计实际文件字节数，其余均计入主包，包括 project.config.json。配置 portrait，默认 AppID 为 wx6ac3f5090a6b99c5。

| 包 | 文件数 | 字节数 |
|---|---:|---:|
| main | 123 | 3,371,971 |
| audio | 2 | 855 |
| stage-factory | 2 | 887 |
| stage-global | 2 | 883 |
| stage-shop | 2 | 875 |

总计 3,375,471 字节。主包 3,371,971 字节，低于 4 MB。

## 命令与日志原文

```powershell
$creator = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
$project = (Get-Location).Path
$ev = 'C:/work/evidence/playtest-main-screen-20261118-2255'
Start-Process $creator -ArgumentList @('--project', $project) -WindowStyle Hidden
Push-Location (Join-Path $ev 'build-project')
python (Join-Path $ev 'build.py') web-mobile wechatgame
Pop-Location
node 'C:/ProgramData/cocos/editors/Creator/3.8.8/resources/app.asar.unpacked/node_modules/typescript/lib/tsc.js' --pretty false -p (Join-Path $ev 'tsconfig.view.local.json')
python -m http.server 7488 --bind 127.0.0.1 --directory (Join-Path $ev 'build-project/build/web-mobile')
```

预览与构建的控制台标记均为 `BOOT_OK`。下列分来源列出警告和诊断，完全相同的行合并。编辑器的已知 406 除外。CLI 的原生缓存和 libpng 消息单列于此，两次构建都成功结束。

**preview2.log**

```text
[WARNING] [.WebGL-0x6574001f7400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels @ http://127.0.0.1:7460/?scene=9e31c0dd-c6df-4f1e-a952-d758231c85db&device=notch:0
[WARNING] [.WebGL-0x6574001f7400]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat) @ http://127.0.0.1:7460/?scene=9e31c0dd-c6df-4f1e-a952-d758231c85db&device=notch:0
[WARNING] '%s' is deprecated. (Please use Label.outlineColor instead.) LabelOutline.color @ http://127.0.0.1:7460/scripting/engine/bin/.cache/dev/preview/bundled/index.js:168804
[WARNING] '%s' is deprecated. (Please use Label.outlineWidth instead.) LabelOutline.width @ http://127.0.0.1:7460/scripting/engine/bin/.cache/dev/preview/bundled/index.js:168804
```

**01_fresh.log**

```text
[WARNING] [.WebGL-0x7a04001f3600]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels @ http://127.0.0.1:7488/?device=notch:0
[WARNING] [.WebGL-0x7a04001f3600]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat) @ http://127.0.0.1:7488/?device=notch:0
```

**build-project/temp/logs/project.log**

```text
2026-11-18 22:57:43 - warn: wechatgame 插件构建配置无版本号，将跳过数据迁移
2026-11-18 22:57:44 - warn: 构建参数 mainBundleCompressionType (merge_dep) 校验失败,  compression type(undefined) is invalid for this platform!, 将会使用默认值 "merge_dep"
```

**web-mobile-final.out**

```text
2026-11-18 22:57:30 - debug: Error: Exit process with code:null, signal:SIGTERM in task build-script
```

**web-mobile-final.err**

```text
[49688:1118/225700.997:ERROR:cache_util_win.cc(20)] Unable to move the cache: 拒绝访问。 (0x5)
[49688:1118/225700.998:ERROR:cache_util_win.cc(20)] Unable to move the cache: 拒绝访问。 (0x5)
[49688:1118/225701.004:ERROR:disk_cache.cc(208)] Unable to create cache
[49688:1118/225701.004:ERROR:gpu_disk_cache.cc(711)] Gpu Cache Creation failed: -2
[49688:1118/225731.626:ERROR:cache_util_win.cc(20)] Unable to move the cache: 拒绝访问。 (0x5)
[49688:1118/225731.628:ERROR:disk_cache.cc(208)] Unable to create cache
[49688:1118/225731.628:ERROR:gpu_disk_cache.cc(711)] Gpu Cache Creation failed: -2
libpng warning: iCCP: cHRM chunk does not match sRGB
```

**wechatgame-final.out**

```text
2026-11-18 22:57:52 - debug: Error: Exit process with code:null, signal:SIGTERM in task build-script
```

**wechatgame-final.err**

```text
[61884:1118/225736.826:ERROR:cache_util_win.cc(20)] Unable to move the cache: 拒绝访问。 (0x5)
[61884:1118/225736.826:ERROR:disk_cache.cc(208)] Unable to create cache
[61884:1118/225736.826:ERROR:gpu_disk_cache.cc(711)] Gpu Cache Creation failed: -2
libpng warning: iCCP: cHRM chunk does not match sRGB
```

本机原始日志、每张截图对应的控制台与采样记录保存在 `C:/work/evidence/playtest-main-screen-20261118-2255`。报告与 20 张 PNG 回传至 `/tmp/playtest-main-screen_20261118-2255/`，逐文件核对 SHA256。
