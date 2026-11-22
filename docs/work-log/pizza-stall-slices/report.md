# W2 摊位阶段交付与验证

从中心仓库最新 `origin/master` 的 `e3d22e6674f9f11ce250608393def454da148ec3` 建立 `pizza-stall-slices`，已验证起点包含 `57908ef`。正本为 `art/approved/pizza/W2.png`，941×1672，SHA256 为 `526ec9f3283a750ea572b97c543e0d744c87002cfd440349d10fcf71a127d837`。

23 张素材共 **575,883 字节**，同路径旧图合计 683,302 字节，减少 **107,419 字节**。单图硬预算全部通过。保留全部 Image、Texture、SpriteFrame UUID 与导入选项，22 份 PNG 的 .meta 由 Cocos 刷新纹理尺寸与顶点。逐项路径、规格和字节见 [slices.md](slices.md)。

## 木台与拼回

背景保持 1080×2340 及原有锚点。以 W2 和街景裁区为参考，用内置 image_gen 生成无人街道。按屋檐、商铺檐口和门槛对齐后，以蒙版贴回旧图下段。JPEG 编码复用下部原始 DCT 系数。最终两张 JPEG 解码后，纹理第 1170 至 2339 行全部 **1,263,600 像素差异为 0**。最后一行差异位于 y=1168。

| 1080 宽度检查 | 测量基准 | 四边最大绝对偏差 |
|---|---|---:|
| W2 原位对照，15 个部件 | 含 W2 的五名可辨认顾客，使用原图脚点 | 2.51 px |
| 最终拼回，10 个固定部件 | 正本的车、员工首帧、两炉、两绳、披萨、两个图标 | 0.82 px |
| 最终拼回，16 个可见实例 | 最终 layout.json，含四前两后共六个顾客实例与两个图标 | 1.21 px |

原图预留给石板路的纵深比旧木台实际留下的空间更大。若在 W2 原脚点排队，右侧顾客会踩到保留木台。按任务单的队位适配规则，前排移到 W2 等效 y=760，后排学生移到 y=750，新增小孩站在两人之间的后排。相对 W2 原图四个前排顾客的绝对边框变化为 17.48–17.75 px，后排学生为 27.48 px。这些变化计入队位调整，逐项保留了原位测量及交付坐标。右侧下半区单列两帧与图标样张。[对比排版](compare.png) · [两组测量坐标](layout.json)

旧队位和旧付款点落在新店面上。使用新队位检验 8 席 × 6 款 × 2 帧，共 **96/96** 种组合的鞋底在铺装一侧。进入、前移、付款和离开的 25 段路径取 6,879 个屏内脚点样本，距实测木台边最小 **5.14 纹理 px**。近侧边界按旧图连续木色像素测量，远侧以 W2 等效 y=725 作为门槛外的保守边界。屏外进场点是人行道的延长线。前排 z=60、后排 z=50、红绳 z=70，离开时 z=10。保留跳步 3 设计 px 后，8 席各角色最低的头顶 y 数值为 463.51，目标卡底边为 444。

## 工程验证

| 检查 | 结果 |
|---|---|
| 编辑器 | Cocos Creator 3.8.8。23/23 个 Image、Texture、SpriteFrame 导入成功，完整 rect 与源图逐一相符。asset-db 错误 0，工程错误 0。已知账号遥测 406 共 2 条。 |
| 构建 | web-mobile 完成，退出码 36，入口 index.html 有效。23/23 张构建原生纹理 SHA256 与导入库一致。18/23 张与源文件逐字节相同；另 5 张按原导入选项补透明边缘颜色，可见像素逐点一致。 |
| 启动 | Playwright MCP，360×640、DPR 2。Boot 正常，从 resources 实际加载 23/23 个 SpriteFrame，纹理尺寸全部通过。控制台错误 0，警告 4。 |
| 视觉、手感、真机 | **NOT_RUN（待用户）**。构建启动图展示起点脚本读取新纹理的状态。新布局的街景及队位已静态回拼，游戏坐标与裁带由 Claude 接入。 |
| 其他 | 本单未运行玩法单测、Android AAB 或 iOS 构建。 |

web-mobile 全目录共 **7,390,978 字节**。主包包含引擎、入口、internal、main、resources。下表按磁盘文件字节求和。

| 包 | 字节 |
|---|---:|
| 主包 | 4,112,222 |
| audio | 489,946 |
| collection | 920,758 |
| popups | 1,188,637 |
| stage-factory | 887 |
| stage-global | 231,790 |
| stage-shop | 446,738 |

主包内三个 Cocos Bundle 目录分别为 resources 1,942,830、internal 222,498、main 172,276 字节，其余为入口、引擎与运行时文件。构建 stderr 仍记录 Chromium 缓存访问及既有 PNG 的 iCCP 警告。

## 美术自检与差距

| ART §4 | 实测或目检 |
|---|---|
| a 元素与摆放 | 五间欧式店面，中央为闭合卷帘门。摊车绿白篷、车上成品披萨、双人双帧、双炉、两侧红绳、六种顾客、整张大披萨及两个底栏图标齐全。 |
| b 文字 | 已检查背景各店标、货架、盒子、人物服装和图标。运行时图片内没有文字、数字或 UI 标签。 |
| c 食物 | 大披萨直接从 W2 取轮廓，保留焦斑、番茄、发亮的芝士和三组罗勒叶，整张无切口。垫纸、木板、外投影已去除。 |
| d 配色 | 咖啡杯、冰淇淋和书架定位左右商铺，车、围裙、炉壳和五名原型顾客对应 W2 配色。已检查本批图像中的地域与食物元素。 |
| e 边缘与动作 | 22/22 张 PNG 有透明与半透明像素，纹理最外圈 Alpha 全为 0。已在深、浅底色检查边缘。6/6 对顾客鞋底基线差 0 px。师傅面饼由空中回到手里，学徒盒盖由开启到闭合。 |
| f 成套 | 顾客与员工使用同一正本、同一风格的高分辨率单人画格缩小；六名顾客的站立与迈步均独立生成。 |

街景建筑、推车、设备和人物由 image_gen 根据正本还原，窗格、炉火与面部细节和 W2 有差异。W2 队伍中清楚可辨五人，第六名小孩采用深肤色、卷发、青色上衣和橙色短裤。红绳复用现有纹理，绳垂和金属脚座的形状略异。木台前缘比 W2 更靠近车轮，也没有 W2 的垫纸。大披萨移至 W2 位置后，旧列表会遮住其底部约 6.64 设计 px，已记录正本列表顶边。现存脚本仍使用上一版的队位、员工位置、绳和列表，动画与动态遮挡待接入后验收。

制作人于 2026-11-22 取消金披萨玩法。已核实 golden 与 golden_halo 的图片和 .meta 均与起点一致。美术复核中修正了披萨左边缘、背景屋顶高度、车台盖住围裙的范围及木台前的脚点。早期重复使用导入副本时，旧缓存令车图哈希校验失败；最终验证使用全新的 `verified` 副本。

## 复核与证据

Windows 过程目录为 `C:/work/evidence/pizza-stall-slices-20261122-221210/`，中心机目录为 `/tmp/pizza-stall-slices_20261122-221210/`。其中 w2-registration.jpg 为原脚点对照，composition.jpg 为最终游戏队位静态图，web-boot.png 为旧坐标下的真实构建启动图。提示词在 prompts.json，逐项原生纹理和包体字节在 import-audit.json 与 build-audit.json。

```powershell
git fetch origin
git merge-base --is-ancestor 57908ef origin/master
git switch -c pizza-stall-slices origin/master
$ev = 'C:/work/evidence/pizza-stall-slices-20261122-221210'
python "$ev/source_cut.py"
python "$ev/background.py"
python "$ev/make_assets.py"
python "$ev/verify.py" all
python "$ev/compose.py" --reference
python "$ev/compose.py"
python "$ev/alpha_review.py"
python "$ev/webcheck.py"
python "$ev/audit.py"
```

构建实际调用 `CocosCreator.exe --project <证据>/verified --build configPath=<证据>/verified/settings/web-mobile.json`。编辑器导入使用相同工程副本，未修改游戏脚本。
