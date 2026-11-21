# 弹窗与突破特效切图交付

微信主包 **4,161,712 字节**，与同一 Git 起点重建结果相同。微信 `popups` 分包 **1,188,637 字节**，低于 1,200,000 字节上限 11,363 字节。主包距 4 MiB 上限还有 32,592 字节。

| 验收项 | 实测 |
|---|---|
| 起点 | 从中心仓库 fetch 后，在 origin/master 的 `2bacd8b18bd84f50710f539a4b1fd41dc1f4649c` 建立 popup-fx-slices。指定祖先检查返回 0。 |
| 入库 | 44 张 PNG 共 1,148,995 字节，44 个图片 .meta 和 1 个 Bundle .meta。Bundle 采用 wechat-subpackage 配置。 |
| Cocos Creator 3.8.8 | 44/44 组 Image、Texture 和 SpriteFrame 均有导入产物，原生纹理逐文件 SHA256 匹配；完整纹理矩形、UUID 与九宫边距逐项核对。asset-db 导入错误 0，工程错误 0，另有 2 条已知账号 406。 |
| 构建 | 两端均有 Finished 日志、入口与成功退出码 36。两端 popups 目录各 44 张纹理均与源 PNG 同哈希，共 88/88。 |
| 网页加载 | Playwright MCP 启动本分支 Web 构建，启动时未加载 popups；随后通过 Cocos Asset Manager 按需加载全部 44 个 SpriteFrame，纹理、尺寸与四侧边距符合规格，控制台错误 0。 |
| 版面 | 五个整页，38 个 Label 框；按压缩成品回拼，含挖师傅整图换位及右下缩略图，共 68 个 Sprite 实例，1080 宽最大四边偏差 1.331 px。 |
| 制作人验收 | 视觉、手感、真机 **NOT_RUN（待用户）**。弹窗和动画的交互接入由 Claude 完成。 |

## 正本

五张正本均为 941×1672，逐张核对 CURRENT 登记的 SHA256。

| 正本 | SHA256 |
|---|---|
| P1.png | `0f38f40cfb9b5db4be7689e9d6867a35900ba3cee50ffff8f10cad0ffe10ecfb` |
| P2.png | `dbde08036aa75947a77050314ad447d8fd8a5fdf33294ec403db495774edd457` |
| P3.png | `966826d633d410c938d5a08872461402686b6fc74ba6d83ef957c37e5fec872f` |
| P4.png | `d8475b794f97ee8dbcd63cfb571837de4d2ecc5b5cf1aa85f01f7ce2d611ae86` |
| F1.png | `f27a59568be94b734f483ddb9c9bac35616e6d71365318933521b50e70ad0a8a` |

## 回拼与美术自检

[对比排版](compare.png) 的五行依次为 P1、P2、P3、P4、F1。左栏用批准原图，右栏用本次入库 PNG、九宫边距和本地微软雅黑模拟 Label。右栏垫底使用同批 S1 的干净主界面，只用于还原弹窗下面的场景；F1 按其升级行位置垂直配准背景，饼身位于光圈前。P2 右下示意也用入库素材重新摆放。

| 页面 | 核对实例 | 1080 宽四边最大偏差 |
|---|---:|---:|
| P1 | 7 | 0.871 px |
| P2 | 6 | 0.580 px |
| P2 / 换图 | 1 | 0.387 px |
| P2 / 缩略 | 5 | 1.258 px |
| P3 | 15 | 1.263 px |
| P4 | 24 | 0.842 px |
| F1 | 10 | 1.331 px |

四边测量比较正本量出的目标框和回拼后的 Alpha 轮廓。普通部件取 Alpha ≥50，渐隐光效取 ≥24，行描边以亮线主体 ≥225 定位。发光范围属于视觉估值。数值描述外接框位置；字体字形、重画纹理内部轮廓、光效亮度另作目视对照。

| ART §4 | 自检 |
|---|---|
| a 元素与位置 | 五页主要部件均有对应素材或 Label；P2 两种插画共框，P4 八个配置 ID 一一对应。五张九宫母图拉到正本尺寸，检查顶棚、报头拼口、行角与边缘连续性。 |
| b 文案 | 深灰与中灰底逐张查看。44 张运行时 PNG 无烘焙文字，包括标题、金额、奖牌名、按钮文字与“突破！”。电视播放三角、绿色对勾保留为图标。 |
| c 烧饼 | P1 原画保留金黄芝麻饼堆；P2 两张插画有摊上烧饼；P3 奖杯顶保留芝麻与酥层。 |
| d 配色 | 对照 P1 绿白雨棚、P2 红报头与金夹、P3 奖杯与红绸、P4 翡翠金边、F1 金色环带。 |
| e 清晰与去边 | 44/44 有真实 Alpha，最外一圈全透明。厨师白帽与麦穗沿正本重取轮廓；对勾保留白边，三道强调光剔除下方横线。两张旋转光芒、细环及行框的中心 Alpha 均为 0。 |
| f 系列一致性 | 挖师傅按 P2 右下参考补成横幅；新增四枚彩色徽章保留双麦穗、金边与对应物件。最终成品已用两种灰底总览和五页回拼复核。 |

**差距与取舍。** P1 雨棚的褶数、P2 报头夹子与折角、P3 奖杯酥层、绸带卷曲和局部光泽、P4 补色图标与原画的细节有差别。P3 的金属字面以系统字体加描边模拟，P4 的未达成行灰化模拟，F1 光线强弱和弧纹圈数以分层素材近似。静态图只展示正本的落币位置，彩纸粒子与旋转时序留给运行时。文字字号、描边宽度与软光半径均为估值。

## 构建字节

| 微信包 | 起点 | 交付 |
|---|---:|---:|
| 主包 | 4,161,712 | 4,161,712 |
| popups | 0 | 1,188,637 |
| audio | 489,946 | 489,946 |
| collection | 920,758 | 920,758 |
| stage-factory | 887 | 887 |
| stage-global | 231,790 | 231,790 |
| stage-shop | 446,738 | 446,738 |

两次都按 game.json 的 subpackages 根目录汇总文件长度。最终微信全包 7,440,468 字节；Web 全目录 7,534,157 字节，其中 assets/popups 为 1,188,637 字节。

注册新分包使主包 `game.json` 增加 93 字节，`src/settings.json` 增加 18 字节。为抵消这 111 字节，已有主包纹理 `assets/resources/stage-stall/tool_double_oven.png` 从 8,781 字节无损重压至 8,670 字节。仅重编码 PNG 的 IDAT；解压后的扫描行及 RGBA 像素逐字节相同，RGBA SHA256 为 `d612966c9f059d681c862e42a878d96fc093df386978de19f83ff4e03ca29609`。对整套主包按相对路径和哈希核对，变化文件恰为这三项。起点构建包含 CURRENT 中上一轮包体登记以后的代码，字节基线以本次同条件重建为准。

## 复测记录

首轮主包复核测得 4,161,823 字节。起先选取的行图标在 Cocos 导入时会重新编码，源文件的 111 字节节省没有进入构建；该图标已还原。最终从起点主包的原生文件哈希反查，选中双层烤炉，重新进行一次独立工程导入和双端构建，取得上表字节数。

Web 首次启动在本地静态服务器上有一条 `Failed to load resource: net::ERR_NO_BUFFER_SPACE`，涉及已有 resources 纹理。取证服务器改用 HTTP/1.1 和更大的连接队列后，用新浏览器会话重测同一份构建；正常启动、按需加载 44 张图，控制台 0 错误、4 条软件 WebGL 读屏性能警告。构建 stderr 另记录既有 `libpng warning: iCCP: cHRM chunk does not match sRGB`，两端均正常完成。

## 复核命令与证据

Windows 证据目录为 `C:/work/evidence/popup-fx-slices-20261122-072557/`，中心机器目录为 `/tmp/popup-fx-slices_20261122-072557/`。下列脚本保存在 Windows 证据目录。最终编辑器导入、基线及双端构建使用独立工程副本。

```powershell
git fetch origin master
git merge-base --is-ancestor 2bacd8b origin/master
git switch -c popup-fx-slices origin/master
Get-FileHash -Algorithm SHA256 art/approved/popups/*.png
$ev = 'C:/work/evidence/popup-fx-slices-20261122-072557'
$creator = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
& $creator --project "$ev/baseline" --build "configPath=$ev/baseline/settings/wechatgame.json"
& $creator --project "$ev/import-final"
& $creator --project "$ev/verified" --build "configPath=$ev/verified/settings/wechatgame.json"
& $creator --project "$ev/verified" --build "configPath=$ev/verified/settings/web-mobile.json"
python "$ev/compose.py"
python "$ev/audit_delivery.py" audit
python "$ev/smoke.py"
```

原生素材使用 Codex 内置 image_gen 参考各页正本补画，以及从 P1、P2、P3、P4、F1 正本直接切出。素材索引和全部九宫边距见[切图规格](slices.md)，各页排版、混色文案、行局部坐标见[版面数据](layout.json)。过程原图、原始提示与蒙版保存在 Windows。中心证据包含静态回拼、深浅底总览、逐项外框、包体与导入审计、两端构建日志及 Web 启动截图。未运行玩法单测；本单验证范围为美术、导入、构建和按需加载。
