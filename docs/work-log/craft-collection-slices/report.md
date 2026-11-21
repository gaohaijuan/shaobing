# 手艺与地方烧饼素材验收报告

Cocos Creator 3.8.8 已导入 **20 张**素材，导入错误 **0**。wechatgame 与 web-mobile 均构建成功。微信主包 **4,139,669 字节**，比分支起点构建增加 **89,613 字节**；`collection` 分包 **920,758 字节**。三项预算均通过。[逐文件用途、来源与字节](slices.md)

## 包体

| 微信检查项 | 实测字节 | 上限字节 | 剩余字节 |
|---|---:|---:|---:|
| 主包净增量（对分支起点构建） | 89,613 | 100,000 | 10,387 |
| 主包总量 | 4,139,669 | 4,150,000 | 10,331 |
| collection 分包总量 | 920,758 | 1,000,000 | 79,242 |

起点为 `783f2d4c7807202f3d5934fa216afdd382c8f76d`。在同一台 Windows 机器用同一版 Creator、同一份配置从该提交单独构建，得到微信主包 **4,050,056 字节**。若沿用原任务单历史值 4,043,475，增量为 **96,194 字节**，同样在预算内。

| 包 | 起点 wechatgame | 交付 wechatgame | 交付 web-mobile |
|---|---:|---:|---:|
| 主体 | 4,050,056 | 4,139,669 | 4,233,460 |
| collection | — | 920,758 | 920,758 |
| audio | 489,946 | 489,946 | 489,946 |
| stage-factory | 887 | 887 | 887 |
| stage-global | 883 | 883 | 883 |
| stage-shop | 875 | 875 | 875 |
| **合计** | **4,542,647** | **5,553,018** | **5,646,809** |

微信按 `game.json` 的 `subpackages[].root` 分组，其余文件计入主包。Web 按同名的五个 `assets/<bundle>/` 目录分组，其余文件计入主体。表中为构建目录文件的实际字节总和。

## 正本与源文件

| 输入 | 像素 | SHA256 |
|---|---:|---|
| A1 手艺正本 | 941×1671 | `e9ce1a8ccf6aa0990ab1affb6286acdf24ad251d509f7e03f9280963b44abaee` |
| B2 图鉴正本 | 941×1672 | `c10c4a0af0fb945a36902fd84014318a2e27b9db25114049112b9b77d6a2feba` |
| 原大烧饼 shaobing_main | 929×404 | `93dd66b27f91d133ed24177d8c61da10604f86b9ecd322412757706d18007597` |

A1、B2、M1、I1 四张正本/风格参考的哈希均与 CURRENT 登记一致。20/20 张 PNG 可完整解码，均有全透明和半透明像素。本次复用已有文件。13 张主包 PNG 合计 **78,005 字节**，前次无损重压共节约 4,646 字节；逐张对照保留的前版，20 张的解码 RGBA 和非 IDAT 数据块全部相同。7 张分包 PNG 共 **913,671 字节**，与预算暂停时的版本逐字节一致。六张地方饼均保留 929×404、88 项共用油纸色表和各自 120 项饼身色表。

## 导入、构建与加载

| 检查 | 实际结果 |
|---|---|
| Creator 3.8.8 导入 | 两次构建的 asset-db 均记录 `asset-db:ready`，导入错误 0。20 个 Image、20 个 Texture、20 个 SpriteFrame 已导入，60 个 UUID 唯一。逐张校验库内的原生图片、纹理引用、完整矩形、中心锚点及零偏移。 |
| 分包配置 | `assets/bundles/collection.meta` 的 `isBundle=true`、`bundleName=collection`、`bundleConfigID=wechat-subpackage`、`priority=1` 已生效。微信产物登记了 `subpackages/collection/`。 |
| 双端构建 | 两端均有 `build Task (…) Finished`，退出码均为 36，入口分别为 `game.js` 与 `index.html`。逐张按 SHA256 扫描产物，40/40 个结果各有且仅有一份，均在预期包中。 |
| Web 运行 | 在本机 Edge 和项目既用的 Playwright MCP 无头 Chromium 各跑一遍，视口 360×640、DPR 2。两次均收到 `BOOT_OK`，按运行时路径读入 20/20 张 SpriteFrame，控制台错误均为 0。MCP 输出 720×1280 启动图，记录 4 条 `GPU stall due to ReadPixels` 性能告警。 |
| 同位换饼 | 在隔离浏览器页暂停新手提示的缩放动画，将六张图依次挂在实际 `Shaobing/img` 节点。6/6 次换帧后世界位置、宽高、锚点与世界缩放均一致，最后恢复原饼。 |
| 人工验收 | 用户视觉、手感、微信真机均为 **NOT_RUN（待用户）**。正式游戏界面接入由 Claude 另行完成。 |

构建 stderr 记录既有账号错误 `406: Session Does Not Exist Or Has Expired.`（微信 2 条、Web 1 条），以及平台配置跳过版本迁移、`compression type(undefined) is invalid for this platform!` 回落到 `merge_dep`、`libpng warning: iCCP: cHRM chunk does not match sRGB`。起点微信构建也有上述提示。两个运行检查的首次探测分别遇到 `Page.wait_for_function: Timeout 30000ms exceeded.` 和 `Geometry changed kind_diaolu`。前者因 Sprite 在 `img` 子节点，后者因父节点正播放新手缩放动画；修正探针后重新通过。内置浏览器宿主不可用，已通过项目既用的 Playwright MCP 完成同一产物的独立复核。

## 对位与视觉差距

1. **手艺图标。** 9 张在 110×88 下逐项检查。双饼铲、火炉、喇叭、金铲、点按手、学徒、金手指、热气饼、星尾连饼可分辨。主体在 165×132 纹理四边均留 5 像素，未见卡底、名签或文字。按 A1 原位回摆，13 个中心的最大单轴偏差为 0.50 个正本像素，折合 1080 宽为 0.58 像素。受横向图标框影响，学徒等竖向主体比正本显矮，白色饼香在浅底上对比较低。[A1、B2 原位对比及设计尺寸预览](compare.png)
2. **按钮。** 三态共用 144×144、实体目标框 124×120、中心 (72, 72)，叠图中按钮位置对齐。就绪和冷却的 Alpha≥128 外框均为 (10, 12)–(134, 132)，运行态含光为 (9, 11)–(134, 134)。沿纹理中心横纵轴取 Alpha≥220，运行态上沿较就绪下移 3 px、右沿内收 1 px。运行态金色亮边与外光均收于画布内，切换的节点矩形一致。
3. **烧饼。** 六款均能看到暖色受光、酥层或各自的芝麻、馅口、烤纹，未见文字。以饼身蒙版 Alpha≥128 的半开外框测量，原饼和五款圆饼均为 (101, 0)–(842, 380)。牛舌饼为 (103, 27)–(840, 353)，窄 4 px、矮 54 px。六款中心均为 (471.5, 190)，与原饼偏差 0 px。[六款与原饼同位叠加](alignment.png)
4. **油纸。** 在原饼和六款均露纸的两侧及前沿采样（x < 95、x ≥ 850 或 y ≥ 382）。原纸 Alpha≥128 的采样外框为 (1, 220)–(928, 404)，六款均为 (1, 217)–(928, 404)，左、右、下三边偏差 0 px，上边向上 3 px。六款图中未被饼身遮挡的纸层共抽出 327,863 个像素，与公共纸层逐点核对，RGBA 差异为 0。每款与原图相比，采样带内有 235 个像素跨过 Alpha 128 阈值。
5. **图鉴回摆。** 卡片按 B2 三列原位摆回，7 个饼身中心的最大单轴偏差折合 1080 宽为 0.54 px。锁定四格按 `#3B2B22` 正片叠底。完整油纸须与饼身一起等比缩放，卡中饼身较 B2 矮，锁定时纸的轮廓也可见。现有 `card_route` 系列的卡底较素、绿框较细，`badge_check` 为圆形对勾，B2 为右上角折角对勾。对比图沿用这三张既有 UI，图文标注仅用于核对版面。

## 复核命令与证据

从本工作区运行以下命令。交付构建在独立目录中使用工作区的 `assets`、`settings`、`package.json` 和 `tsconfig.json`；基线使用 `git archive 783f2d4` 的工程输入。两个平台分别传入各自的 `settings/<平台>.json`。

```powershell
$evidence = 'C:/work/evidence/craft-collection-slices-20261121-131624'
$editor = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
& $editor --project "$evidence/project" --build "configPath=$evidence/project/settings/wechatgame.json"
& $editor --project "$evidence/project" --build "configPath=$evidence/project/settings/web-mobile.json"
& $editor --project "$evidence/baseline-783f2d4" --build "configPath=$evidence/baseline-783f2d4/settings/wechatgame.json"
python "$evidence/web_smoke.py"
python "$evidence/verify_mcp.py"
python "$evidence/audit_delivery.py"
```

本机生成源图、裁框、压前素材与测量脚本在 `C:/work/evidence/craft-collection-slices-20261121-083555/`。本次干净构建、运行截图和可复核的包体数据在 `C:/work/evidence/craft-collection-slices-20261121-131624/`。中心机器证据目录为 `/tmp/craft-collection-slices_20261121-131624/`，已用 `sha256sum -c SHA256SUMS` 验证构建日志、测量数据和下列图件。

| 回传图件 | 字节 | SHA256 |
|---|---:|---|
| `compare.png`，A1/B2 原位回摆 | 2,359,589 | `bf10d9d1d8375bf2dedb08d236ee549c48a9c0ef9a0b686552cb7347f6ea7c77` |
| `alignment.png`，六款静态叠图 | 1,337,956 | `136eec3999cdc2abd5a417fefe3bd4767fac7a4511ad335a6f7c74a436a5f93e` |
| `alignment-cycle.png`，12 帧 APNG 同位轮换 | 2,414,302 | `238d18927155173eb5d7c469cf378866cc6827604108c3dbf20349727011a8c1` |
| `web-boot.png`，浏览器启动截图 | 1,033,255 | `cef3369fa42f2aefd97e88575a8aea6f2a68fd1b389d2e6dcc15cb2a3c83fd07` |
| `web-mcp.png`，Playwright MCP 启动截图 | 1,033,821 | `908394a9be1a5f04b0f6461e16448c18f38e3a39e3ea087a861d19fe8ca52b5a` |
