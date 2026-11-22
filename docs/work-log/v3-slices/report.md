# 玩法 v3 切图交付与验证

分支 `v3-slices` 从中心仓库最新抓取的 `origin/master` 提交 `8ccbd30469a2a8cbce93b26c2b9180506d6f405f` 建立，指定祖先检查通过。已交付 **57 张 PNG，1,254,840 字节**，其中 44 张新增、13 张原位替换。13 份原有 .meta 与起点的 Git 内容一致；新增 44 份图片 .meta 和 2 份目录 .meta。被替换的旧图共 100,737 字节，仓库内 PNG 净增 1,154,103 字节。文件与来源见 [切图规格](slices.md)。

## 素材与正本

| 类别 | 张数 | 合计字节 | 最大单张字节 |
|---|---:|---:|---:|
| 行图标和老板 | 29 | 648,699 | 28,986 |
| 升级类别 | 6 | 140,531 | 26,770 |
| 卡条、价格、大星 | 10 | 219,904 | 31,590 |
| 成就徽章 | 8 | 129,061 | 18,265 |
| 无人机和礼盒 | 4 | 116,645 | 43,050 |

图标按 30,000 字节、UI 与礼盒无人机按 60,000 字节检查，57/57 通过。全部正本位于 art/approved/v3，五份 SHA256 均与 CURRENT.md 的登记值一致。

| 正本 | 像素 | SHA256 |
|---|---:|---|
| U1.png | 941×1671 | `9c404d821ab7abacadca42f137dcd66d6e4ef11a96f81e7710c0f33fc9db74a8` |
| U2.png | 941×1671 | `9e8b21944f1a1b048eef1b909b2e6b448f18027ec2334830d5f8a52fc5d86b50` |
| I2.png | 941×1672 | `14d37ff0517d6bb1f62cc734cb53cc80827c5a8d84c34484c0968e334c1ae3e7` |
| I3.png | 941×1672 | `170b62a0e9572b56f0ed3d8c520dfc5fc065b675c08c14b67c269c1cfba6aff4` |
| D1.png | 941×1672 | `6e9b58a055d24116aae5c342bde69371d3d562315b0dec74c81f13d2f5001e93` |

## 排版与自检

[五行正本与拼回对照](compare.png) 左侧为批准原图，右侧读取最终 PNG、九宫边距和 [布局坐标](layout.json)，以 Arial Bold 及 Segoe UI Symbol 模拟 55 个 Label。U1 和 D1 保留任务区外的原场景；I2、I3 以图集纸色为底；U2 使用现有 P4 外框与弹窗部件。测量针对每个 Sprite 放入画布后的透明度边界，旋翼取 24/255，新纹理取 48/255，既有素材取 40/255。误差为可见四边与正本目标框的最大差，按 1080/941 换算。

| 页面 | 可见 Sprite 实例 | 1080 基准最大偏差 |
|---|---:|---:|
| U1 | 25 | 1.148 px |
| U2 | 39 | 1.148 px |
| I2 | 16 | 1.148 px |
| I3 | 22 | 1.148 px |
| D1 | 5 | 1.148 px |

107/107 个可见实例在 4 px 内。测量覆盖外接框，材质、字体笔画及局部轮廓的差异见下表。第五张卡的右半和价签位于裁口外，未作为可见实例计数。对比图 855,847 字节。

| ART §4 与追加项 | 核对结果 |
|---|---|
| a 数量与位置 | 13 张设备改图、10 名员工、6 款老板、6 个类别、5 个空框、4 张卡条部件、1 颗大星、8 枚徽章和 4 张无人机／礼盒纹理齐全。U1 卡条至披萨和首行的间距、U2 外框局部坐标与四列格距、D1 挂点均已登记。 |
| b 文字与角色 | 最终纹理逐张放大查验，没有发现烘焙文字。10 名员工和 6 款老板全部直接取 I3 原画，肤色、面部、发型、服饰与职业道具均可对应。 |
| c 食物 | 传送带、流水线、太阳烤场、员工盒内和披萨徽章中的食物与正本相符；番茄、罗勒、芝士和饼边可辨。交付批次未发现烧饼图案。 |
| d 配色 | 铜、银、金、翡翠、紫水晶分别配对应顶钻。U2 彩色徽章分金绿与银蓝两组，广告盒为金色红缎带，普通盒用牛皮纸。 |
| e 清晰度与边缘 | 57/57 有真透明边缘和半透明抗锯齿像素。35/35 个行／类别图标四边各留 5 px；5/5 个卡框中央测试区 alpha 全零。以浅、深底复核帽沿、太阳板、徽章外圈、无人机旋翼和打开礼盒。 |
| f 成套 | 53 件取批准原图，4 件以 U1 为参考用内置 image_gen 生成干净单件。P4 衬底、按钮与其余既有上下文按场景复用。 |

## 工程与包体

| 验证 | 实测结果 |
|---|---|
| Cocos Creator 3.8.8 导入 | 最终隔离工程 57/57 组 Image、Texture、SpriteFrame 导入成功，完整纹理矩形与 UUID 链均核对；两份九宫 capInsets 与 .meta 一致。asset-db 导入错误 0，工程错误 0，另有项目标准登记的账号 406 共 2 条。 |
| web-mobile | 构建完成日志、index.html、成功退出码 36 均已核对。构建内 57/57 张原生纹理 SHA256 与编辑器导入库一致。按源图和导入库逐像素检查 alpha 与所有可见 RGBA。 |
| 网页启动 | 360×640、DPR 2 的 Playwright MCP 启动实际构建，通过 Cocos resources.load 加载全部 57 个 SpriteFrame，纹理有效、尺寸匹配。最终控制台错误 0，警告 4。 |
| 用户验收 | 视觉、交互手感与真机均为 **NOT_RUN（待用户）**。本单为素材分支，v3 页面动态接入与玩法单测、Android / iOS 构建未运行。 |

| web-mobile 包 | 同一起点字节 | 交付字节 | 变化 |
|---|---:|---:|---:|
| 主包 | 4,112,443 | 5,792,294 | +1,679,851 |
| audio | 489,946 | 489,946 | +0 |
| collection | 920,758 | 920,758 | +0 |
| popups | 1,188,637 | 1,188,637 | +0 |
| stage-factory | 887 | 887 | +0 |
| stage-global | 231,790 | 231,790 | +0 |
| stage-shop | 446,738 | 446,738 | +0 |
| 全部文件 | 7,391,199 | 9,071,050 | +1,679,851 |

主包包含引擎、入口与三个内置 Bundle。交付的 resources 目录 3,622,681 字节，internal 222,498 字节，main 172,497 字节。主包较同一 Git 起点增加 1,679,851 字节，全部来自 resources 中的构建 PNG（+1,641,702）和 JSON（+38,149）。可选 Bundle 的文件字节均与基线相同。

## 取舍与差距

- I2 前三档的正式纹理与 .meta 均经起点比对。第一档实际键为 ui/icon_oven_small，第二、第三档分别为 icons/doubleOven 和 icons/mixer。用这些既有纹理按 I2 对位时，炉门、搅拌机和光泽仍有参考造型差异。I3 原画头身比例由 rowSpriteRect 复原，接入方若将每张图强制铺满同一个 100×80 行框，较窄的人像会横向变宽。
- U1 的卡条在最后一排卡底以下 18 个正本像素独立收口；正本桃色背景一直延伸到设备行。空卡条、气泡、价格底片及正本截断的紫框由 image_gen 还原。生成件的桂叶形状、阴影、框面反光与原画略有差异。第五张卡的完整宽度与隐藏角标按前四张估算，价格原值不可见。
- U2 正本第三排前两枚另有紫、金档次。这批八张采用任务单指定的彩色类别与圆框，拼回时重复使用类别图并叠加灰化和锁。进度填充复用游戏中绿色无字按钮，P4 外框、叶形和按钮高光与 U2 有细节差异。
- D1 飞行示例的挂包印有披萨标志，独立普通礼盒样例是牛皮纸盒。拼回用牛皮纸盒挂到正本吊点；红金打开盒保留浮盖、金币和星星，外部环境光线与落地投影已去掉。旋翼采用静态半透明拖影。
- 首次浏览器取证时，HTTP/1.0 临时服务在读取既有 craft/skill_blaze 时记录一条 `net::ERR_NO_BUFFER_SPACE`。启用本地 HTTP/1.1 复用连接后重新加载通过。构建 stderr 含 Chromium 缓存及既有 PNG 的 iCCP 警告，构建正常完成。

## 复核命令与证据

Windows 过程目录为 `C:/work/evidence/v3-slices-20261123-024610/`，中心机证据目录为 `/tmp/v3-slices_20261123-024610/`。registration.json 保存 107 个实例的阈值与四边实测值，audit.json 记录每张源图字节及 SHA256，import-audit.json 与 build-audit.json 记录实际导入物与构建物。alpha-review.jpg 用两种底色展示所有纹理。

以下命令在 v3-slices 工作树执行，过程脚本位于证据目录。Cocos 验证使用独立副本 delivery-build；同一配置另从起点 git archive 构建 baseline。

```powershell
$env:GIT_SSH_COMMAND='ssh -i C:/Users/Administrator/.ssh/orca_claude_251 -o BatchMode=yes'
git fetch origin master
git merge-base --is-ancestor 8ccbd30 origin/master
git switch -c v3-slices origin/master
$env:PYTHONUTF8='1'
$ev='C:/work/evidence/v3-slices-20261123-024610'
python "$ev/cut.py"
python "$ev/ui.py"
python "$ev/prepare.py"
python "$ev/verify.py" all
python "$ev/baseline.py"
python "$ev/webcheck.py"
python "$ev/layout.py"
python "$ev/compose.py"
python "$ev/audit.py"
```

实际构建参数为 `CocosCreator.exe --project <证据目录>/delivery-build --build configPath=<证据目录>/delivery-build/settings/web-mobile.json`。
