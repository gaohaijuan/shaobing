# 两个过渡街景入包与试玩缓存验收

分支 `stage-steps-slices` 的起点为 252 上的 `5492d13f60438136c67be13d2179e67448fe378c`（Register transition scenes S3A and S4B）。S3A 和 S4B 已入 `stage-shop`。整包实增 **621,087 字节**，比 700,000 字节上限少 78,913 字节。MD5 开启后的首页启动到 `BOOT_OK`，浏览器控制台错误为 0。

## 交给场景接入的坐标

[layout.json](layout.json) 以完整背景 720 × 1560 的左上为原点，同时给出可直接用于 `scene.ts` 的底锚坐标（y 减 210.4）。建筑测量容差约 2 设计像素。两张摆放图使用入包 JPEG，街面裁区上方单设标题带，标题没有进入纹理。

| 项目 | 两间门脸 S3A | 中型餐厅 S4B |
|---|---|---|
| 窗口或门 | 净开口 (142, 614, 292, 91)，台面 y 705 | 净开口 (390, 660, 60, 80)，门中线 x 420，门槛 y 740 |
| 前景与动线 | 挡板从 (128, 705) 至 (444, 741)，包括窗下绿墙和石基。递盒帧的盒心 (418.14, 691.54)，接盒顾客脚点 (445, 755) | 两侧立面延伸出画，画内边界 x 0–720。屋顶弧形招牌 (257, 471, 207, 58)。进门脚点 (420, 737)，相对街边摊原尺寸 0.54 倍 |
| 等候 | 第一人 (459, 755)，向右间距 57，街边摊原尺寸的 0.80 倍 | 第一人 (468, 755)，向右间距 37.5，街边摊原尺寸的 0.68 倍。门内人物为等候人物的 0.794 倍 |
| 路沿与车辆 | 路沿外缘 y 741 | 路沿外缘 y 744；摩托车身 x 280–355.6，轮底 y 755 |

S3A 的隧道炉和流水线共用左侧机位，均按一间门脸设备框的 **1.4 倍**、水平翻转绘制。炉、线、师傅、学徒的自然轮廓中心 x / 下缘 y 分别为 196.38 / 718.23、196 / 718.23、296 / 719.5、392.31 / 714.45。先画设备和员工，再盖回原纹理挡板，最后画顾客。净开口里只显示到 y 705。逐帧按 Alpha ≥ 16 合并可见外框，两种设备各自与两名员工组合均无相交。完整精灵框、遮挡后的框及前景纹理裁框见 JSON。[两间门脸摆放图](place_shop2.png)

S4B 按原车身的 0.90 倍摆放，双轮采用现有 `VEHICLES.scooter` 的轮心和直径。车在门左，七人从门右排起，门内另放行走帧。所有顾客共用各自位置的缩放倍率，保留小孩和成人的身高差。[中型餐厅摆放图](place_diner.png)

**长屏顶边有一处限制。** 对成品 JPEG 解码后逐行检查最上面 3 行。S3A 三行中树叶的纹理 x 区间分别约为 [0,141)、[0,141)、[0,142)，合计涉及设计 x [0,94.67)。整宽上拉会延出黄绿色竖纹，设计 x ≥ 96 可取纯天空。S4B 三行都是微渐变蓝天，RGB 各通道范围为 3–10、135–143、251–255，两端均无云或树叶。两幅保留批准稿构图。

## 压缩与包体

选用上一单 `deliver/originals` 的 852 × 1846 原生 PNG，核对原件及登记 JPG 哈希。整幅以 Pillow 10.4.0 Lanczos 缩到 1080 × 2340。从该结果按上一单 Q95、4:4:4 重编码后，两张的解码 RGB 分别与仓库批准 JPG 逐像素相同。本次从 PNG 直接生成渐进 JPEG，启用 optimize、4:2:0，省去一次有损转码。`bg_shop.jpg` 为 275,602 字节。

| 成品 | 尺寸 | 质量 | 字节 | SHA256 |
|---|---|---:|---:|---|
| bg_shop2.jpg | 1080 × 2340 | 74 | 314,770 | `7cf0f552a7966a452cf26a584931367f3282afb5bc41a7e4540d539352c4feeb` |
| bg_diner.jpg | 1080 × 2340 | 82 | 303,930 | `4fb590e4ac14ea21c850fed7be3da56d9cebd1e9025afc161c971d8c7447c19d` |

| 未压缩文件字节合计 | 起点 | 新图、MD5 关 | 新图、MD5 开 |
|---|---:|---:|---:|
| stage-shop 源媒体，不含 .meta | 390,738 | 1,009,438 | 1,009,438 |
| web-mobile 的 stage-shop 整包 | 407,112 | 1,027,542 | 1,028,199 |
| 主包，含引擎、internal、main、resources | 7,969,425 | 7,969,425 | 7,980,902 |

两幅图共增加 618,700 字节。新图已经入包时，再开启 MD5 使 stage-shop 的资源索引等文件增加 657 字节。其余各包三个版本的字节数在证据 `build-audit.json` 中。主包统计扣除了试玩更新时另配的 favicon。

## Creator 3.8.8 与试玩更新

在 E 盘以起点导出的 assets、native、settings、package.json、tsconfig.json 建验收工程，各自在 E 盘导入或生成缓存。另在起点工程增添新素材，比较同一批素材的两种缓存设置。

| 实测项 | 结果 |
|---|---|
| 起点，无新图 | 全新导入，web-mobile 日志 Finished，stage-shop 407,112 字节。此轮未采集进程退出码 |
| 新图，MD5 关 | 原配置，无 md5Cache 字段。退出 36，Finished，assets 下 733 张图片和 14 个 JS 都用无哈希文件名 |
| 新图，MD5 开 | 验收工程从空 library 导入，退出 36，Finished。assets 下 733/733 张图片、14/14 个 JS 带五位哈希 |
| 新图元数据 | 2/2 通过。独立 UUID；与 bg_shop 共用 importer、线性过滤、clamp-to-edge 和无裁边的设置。library 内的完整 SpriteFrame 记录仅名称、UUID 有别。导入缓存及分包的原生 JPEG 均与提交文件 SHA256 相同 |
| 导入与诊断 | 新图及项目资源导入错误 0。编辑器另记账号服务 `406: Session Does Not Exist Or Has Expired.`；构建日志另有插件无版本、merge_dep 配置回落、lab.ts / rules.ts 循环依赖、libpng iCCP、计时器缺起点或脚本子进程 SIGTERM 调试行 |
| 浏览器 | 无头 Chrome，360 × 640、DPR 2，打开 index.html，收到 BOOT_OK。internal、main、resources 和 11 个业务包全部出现于资源管理器。按路径抽查 14/14 项，含两幅新背景、两个弹窗 SpriteFrame、音频。控制台错误、页面异常、失败请求均为 0；截图时有 WebGL ReadPixels 性能提示。独立 MCP 另以 720 × 1280 打开同一首页 |

试玩脚本从 `E:/work/shaobing-play/src/settings/web-mobile.json` 读取配置；这是试玩源码检出的仓库文件。本分支将该配置从缺省改为 `"md5Cache": true`。实际产物的 `index.html` 引用 `index.07ac4.js`，该脚本引用 `application.797c8.js`。新图的包内文件名分别以 `.f4914.jpg`、`.d5c78.jpg` 结尾。

另修正仓库外的 `E:/work/shaobing-play/更新试玩包.ps1` 入口检查。原检查硬编码 index.html、index.js、application.js，带哈希的成品会在发布前检查处报缺文件。现在从 index.html 读实际引用的 index，再从 index 读实际引用的 application，检查文件存在及非空。修改前后脚本 SHA256 分别为 `4fa3650637346e96ec327494e2022c894d3a37667563fcba29c89bdc4523dde2`、`951633db15e14b76a3e8227d363ca01d2dd4959b986d360de1ff3d2c2f3ad6a8`；逐行改动见证据 `update-entry.diff`。只提取该检查函数独立执行，普通包与哈希包均通过，实际被引用的 application 为空或缺失均正确拒绝，即使目录中还留有旧 application.js。未执行更新脚本、未切换当前试玩包。

## 美术自检

| ART §4 | S3A | S4B |
|---|---|---|
| a 元素与位置 | 两间共用雨棚，三站及五人队列均已摆回 | 一家两层餐厅、正门、七人队列和摩托均已摆回 |
| b 字符 | 放大检查，全景无烘字 | 放大检查，招牌和门窗无烘字 |
| c 披萨 | 徽章与陈列披萨的金黄饼边、番茄和罗勒清楚 | 屋顶切片徽章保留饼边、芝士和配料 |
| d 配色 | 绿金色门面、暖色窗口与批准图一致 | 深绿窗框与暖光内堂保持批准图配色 |
| e 边缘与压缩 | 2 倍检查顶边、天空、徽章、窗台。细叶有轻微色度软化，未见明显色带或块状，整图 RGB PSNR 34.66 dB | 同尺度检查天空、徽章、门框、室内陈设，未见明显色带或块状，RGB PSNR 38.23 dB |
| f 系列 | 保留正立面、横向路沿和前广场 | 同机位，拱窗与徽章体现经营面积扩大 |
| g 入口 | 出餐窗右端接盒 | 顾客从本楼门洞进入，停车和队列避开门内通道 |

**与原小店并排有高度差。** 原小店店脚约 y 752、路沿外缘约 y 766。S3A 绿挡板下沿约 y 729、石基外沿 y 741；S4B 门槛 y 740、路沿外缘 y 744。同基准并排，路沿从旧店切换到 S3A / S4B 会分别上移约 25 / 22 设计像素，两新图之间相差 3。压缩缩放未另引入位移，保留制作人授权选用的整幅构图。并排同高裁区见证据 `street-edges.jpg`。阶段接入及实际切换由主程处理；未运行玩法单测。视觉、手感、真机均为 **NOT_RUN（待用户）**。

## 复核与证据

本地验收目录为 `E:/work/evidence/stage-steps-slices_20261129-175953/`，252 回传目录为 `/tmp/stage-steps-slices_20261129-175953/`，含 SHA256SUMS、构建日志、实测 JSON、桌面交付图及脚本差异。桌面图位于 `披萨游戏参考图/2026-11-29 过渡场景（两间门脸 中型餐厅）/入包与摆放/`。

```powershell
git -c core.sshCommand="ssh -i C:/Users/Administrator/.ssh/orca_claude_251 -o BatchMode=yes" fetch ssh://dev@192.168.1.252:2222/home/dev/orca/projects/claude-work/shaobing master
git checkout -B stage-steps-slices FETCH_HEAD
$q = 'E:/work/evidence/stage-steps-slices_20261129-175953'
$engine = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
# base 使用原配置；verify 使用同批素材和 md5Cache=true
foreach ($kind in 'base','verify') {
    $p = "$q/$kind"
    Start-Process $engine -ArgumentList "--project $p --build configPath=$p/settings/web-mobile.json" -WindowStyle Hidden -Wait
}
python "$q/layout.py"
python "$q/audit.py"
# 验收 HTTP 服务启动后单独运行浏览器取证
python "$q/runtime.py"
```
