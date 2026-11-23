# v3b 切图与版面验证

分支 `v3b-slices` 从 fetch 后的 origin/master `e2489718d382a50e6483eb25a1661da5b9d59d4f` 建立。提交包含新增的 54 张 PNG（707,718 字节）、54 个图片 .meta（160,926 字节）、四页坐标和回拼图。起点及交付均使用 Cocos Creator 3.8.8 的同一份 web-mobile 配置。

Web 主包 5,810,007 字节，popups 1,943,647 字节，较同起点增加 755,010 字节，距上报线尚有 244,990 字节。所有新增图均随本地 popups 分包加载。

## 正本

| 页面 | 尺寸 px | SHA256 |
|---|---:|---|
| A1.png | 941×1672 | `09c1b13395c9bab9fcd6d8d122f4581cee05ed95d7e97744424c570555321ae7` |
| B1.png | 941×1672 | `81a0677d5e117fc6d4bc01af83e0a7a6389beb7beebd093b14b1239865e6652c` |
| G1.png | 941×1672 | `ec3aad4dab97521c2a68db35e546813a2761e3d0c41533d66bb463eab255f038` |
| T1.png | 941×1672 | `df450fcbec38e8fd9c67f2b120faddd9a662ef6440f4487461e844e0515faa61` |

四个哈希均与 CURRENT 的 2026-11-23 登记一致。

## 验证结果

| 检查 | 结果 |
|---|---|
| 导入 | 54/54 张的 Image、Texture、SpriteFrame、完整纹理框与 capInsets 全部核对。asset-db 错误 0，工程错误 0。另有 2 条 CURRENT 已登记的账号 406。 |
| 构建 | web-mobile 退出码 36，日志含 Finished，存在 index.html。54/54 张源图、library 原生纹理与构建内 popups PNG 的 SHA256 一致。 |
| 浏览器 | Playwright MCP，360×640 逻辑视口、DPR 2。启动后 popups 尚未加载；按需取出全部 54 个 SpriteFrame，尺寸和四边距均匹配，控制台错误 0。 |
| 静态布局 | 140 个 Sprite、69 个 Label。收录原稿尺寸的 B1 侧栏另计 19 次 Sprite 复核。Alpha ≥50 的可见边界，1080 基准最大偏差 1.934 px。 |
| 验收范围 | 切图导入、可加载性、静态复原与包体验证通过。玩法交互待 Claude 接入。制作人视觉、手感、真机均为 **NOT_RUN（待用户）**。 |

## 正本回拼

[四页对比排版](compare.png)每行左侧为正本，右侧使用提交中的纹理、真实九宫边距和本地 Trebuchet MS Bold 模拟 Label。A1、B1 的底图使用批准的 W2，按街面、柜台、升级行和底栏的高度配准。G1、T1 的边缘用现有无字街景。底图、字体均为对照用。源框与触控修订见[版面数据](layout.json)。

| 页面 | Sprite | Label | 四边最大偏差（1080 px） |
|---|---:|---:|---:|
| A1 | 8 | 5 | 1.440 |
| B1 | 19 | 7 | 1.934 |
| G1 | 53 | 32 | 1.129 |
| T1 | 60 | 25 | 1.481 |

B1 的四个按钮依任务放大并基于现有齿轮重新定位。表中 B1 对照交付目标框；同套素材另按正本的 referenceRect 回拼，最大偏差 1.934 px。测量比较正本量出的框与渲染后、遮挡前各层的实测 Alpha 外接框。字号、颜色及描边为目测估值。

## 美术自检

| 项 | 检查结果 |
|---|---|
| a 元素与位置 | 礼盒、四个侧栏按钮、三项消耗品、三张执照、双大卡、五档钻石、七日格、五条任务与周宝箱逐项复核。B1 四个按钮的 hitRect 均为 60×60。 |
| b 无字 | 在深浅底总览及四页回拼上复核 54 张成品。标题、数字、价格、倍率、计时、日期与按钮文字全部在 Label 层。关闭叉、日历勾和电视三角保留为图形。 |
| c 披萨 | 日历披萨保留完整金黄饼边、芝士、番茄和罗勒；任务圆章内披萨直接从 T1 取轮廓。 |
| d 色彩 | 金币为金黄圆币，钻石为亮青蓝多面体，金钱袋和钻石袋可从袋口内容区分。核对紫卡、绿色按钮、翡翠外框与红金标题牌。 |
| e 边缘与九宫 | 54/54 张带半透明过渡，最外一圈 Alpha 全为零。12 张新增九宫及 1 张已有九宫按实际显示尺寸展开检查。母图与成品检查图保存在 nine-review.jpg。 |
| f 同组风格 | 对照正本的圆角、金边、高光与色相，使用同一套电视、标题牌、价格钮、蓝钻与任务进度条跨页复核。 |

## 差距与处理

雨棚分条与叶片、礼盒星币、火箭烟团、日历披萨配料和补绘卡片的光泽与原图有细节差异；复用的 P4 整页框保留其成对金箍。G1 与 T1 的边框反光、字体及背景建筑轮廓也有差别。B1 侧栏和计时底为触控要求主动放大。P1 的按钮颜色与本次正本不同，广告钮沿用同批 G1 的绿色金边，电视图标继续复用 P1。T1 任务行对照后另取空底，保留其奶油色凸边。

自动去底首轮把执照卷轴分成碎片，已沿正本重取三张卷轴完整轮廓。随后修正侧栏相邻角标碎边、日历空格文字残影，补出被勾遮住的小礼盒和披萨，保留原始加速条渐变。首轮构建核对脚本把发布目录误写成 assets/bundles/popups，触发 `AssertionError`；修正为实际 assets/popups 后，在独立工程复核。构建 stderr 中的账号状态、Electron 缓存和既有构建配置提示见原始日志。资源验证没有失败项。

## Web 包体

主包以 web-mobile 全目录减去项目注册的六个可选 Bundle 汇总；internal、main、resources 和引擎启动文件均计入主包。

| 分区 | 起点字节 | 交付字节 | 增量 |
|---|---:|---:|---:|
| 主包 | 5,810,007 | 5,810,007 | 0 |
| popups | 1,188,637 | 1,943,647 | 755,010 |
| audio | 489,946 | 489,946 | 0 |
| collection | 920,758 | 920,758 | 0 |
| stage-shop | 446,738 | 446,738 | 0 |
| stage-factory | 887 | 887 | 0 |
| stage-global | 231,790 | 231,790 | 0 |
| 合计 | 9,088,763 | 9,843,773 | 755,010 |

## 复核与证据

Windows 过程目录为 `C:/work/evidence/v3b-slices-20261123-091727/`，中心证据目录为 `/tmp/v3b-slices_20261123-091727/`。中心目录包含比较图、两张材质检查图、四页回拼、B1 原尺寸回拼、启动截图、包体和导入审计、逐项位置以及原始日志。源纹理、元数据与使用别名见[切图规格](slices.md)。

```powershell
git fetch origin master
git merge-base --is-ancestor e248971 origin/master
git switch -c v3b-slices origin/master
Get-FileHash art/approved/v3/[ABGT]1.png
$e='C:/work/evidence/v3b-slices-20261123-091727'
$creator='C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
& $creator --project "$e/baseline" --build "configPath=$e/baseline/settings/web-mobile.json"
& $creator --project "$e/release"
& $creator --project "$e/release" --build "configPath=$e/release/settings/web-mobile.json"
python "$e/smoke.py"
python "$e/compose.py"
python "$e/audit.py"
```

本任务仅增补资源与版面数据，没有运行玩法逻辑单测、Android 或 iOS 构建。
