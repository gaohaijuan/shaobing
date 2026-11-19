# 传承面板、路线弹窗与金烧饼交付

微信主包 **3,909,949 字节**，距本任务上限 3,920,000 字节还有 10,051 字节。与任务基线 3,587,236 字节相比增加 322,713 字节。46 张新增运行时 PNG 共 **280,490 字节**，距源素材预算 330,000 字节还有 49,510 字节。

## 验证结果

| 检查 | 实测 |
|---|---|
| 起点与原图 | 任务分支起点 19fc437，含 7f7577f。H3、H1、R2、J2、J2_sprite 的 SHA256 逐项与任务单一致，5/5 通过。 |
| 源 PNG | 29 张 UI、12 张秘方、3 张路线、2 张特效，46/46 均为带真实透明度的索引色 PNG。 |
| 单张预算 | 秘方最大 8,290 字节，路线最大 12,998 字节，UI 最大 7,611 字节。饼身 14,911 字节，光圈 A 16,987 字节，B 16,102 字节。 |
| 去边与压缩 | 在 #8A8A8A 和 #282A2E 两个底色上检查全组。文字未烘入素材，轮廓无明显残底；光圈中心透明，金色向两侧平滑渐隐。 |
| 导入 | Cocos Creator 3.8.8 的 asset-db 已就绪，46/46 个图片、纹理与 SpriteFrame 均已导入。逐个核对完整纹理矩形、UUID、纹理引用、九宫边距及导入后 PNG。资源导入错误 0，工程错误 0，另有 2 条已知 406。 |
| 构建 | wechatgame 与 web-mobile 均有完成日志、可用入口文件与成功退出码 36。两项构建各 46 张原生纹理与源 PNG 逐字节相同，合计 92/92。 |
| 布局 | H3 共 99 项，R2 共 24 项，J2 饼身 1 项。38 处 Label 有墨迹框、字号估值、字色、对齐、粗细与描边；混色数字另给字色。 |
| 自检 | 原图哈希、项目导入、文件格式、透明留边、预算、坐标及回拼均通过。视觉、手感、真机为 NOT_RUN（待用户）。 |

## 美术取舍与拼回

H3 的 12 个秘方图标均以原图轮廓为参考，经内置 image_gen 补成独立全彩素材。后两排补色的六个为好运连连（四叶草）、通宵营业（月下炉灶）、传家手册（麦穗封面）、火候大师（火焰）、全天候出饼（钟表）、老店新开（条纹篷店铺）。前两排为巧手、祖传炉灶、开张大吉、福星高照、夜班师傅、老客户。福星保留招财猫，开张大吉、创业挂招牌与路线招牌留空，猫币和书面以图案代字。

三个列头取 H1 的绿色和胶囊尺寸，居中放到 H3 三列。实业列头首先用现有 `ui/tab_facility` 拼回，实际显示为带雨篷的绿色摊车。最终换为参考 H3 单独补画的橙色提手炉灶 `ui/header_industry`。秘方节点的锁定态只在对比排版里转灰，源素材保持全彩。三张路线主体、H3 卷轴和金色短连线直接取原图。饼身从 J2_sprite 抠出，去掉了原有星星、灰底和周围辉光。

H3 和 R2 各由原图、切图拼回、50% 叠加三栏组成。原图受遮区域用同版 G2 场景垫底，按 layout.json 的位置放入实际逐张索引色纹理。书页与卡内独立分隔线沿用原图细线，文字使用本地字体模拟 Label。截图比较以可见外接矩形为准；对每个摆放实例取 Alpha ≥64 的轮廓，与原画测量框的四边比较后乘以 1080/916。

| 页 | 实例 | 1080 宽四边最大偏差 | 阈值 |
|---|---:|---:|---:|
| H3 | 68 | 1.18 px | 4 px |
| R2 | 14 | 1.18 px | 4 px |
| J2 饼身 | 1 | 0.00 px | 4 px |

主要可见差异为 H1 绿列头、重画图标的表情与高光、空白招牌与麦穗书封。九宫外框的圆角和书页厚度与原画有细微差异，H3 进度槽使用已有的浅色底；R2 确认按钮沿用 H3 的金色双边。文字笔形取决于游戏实际字体，几何偏差统计只覆盖 Sprite 外框。金烧饼预览显示 J2 原图、A 和 B 的完整场景与原位局部，两个候选均叠加现有 spark；暂选 A，待 Claude 复核。光圈动画由 Claude 接入。

## 构建体积

| 包 | 字节 |
|---|---:|
| 主包 | 3,909,949 |
| audio | 855 |
| stage-factory | 887 |
| stage-global | 883 |
| stage-shop | 875 |
| 合计 | 3,913,449 |

## 命令、日志与证据

使用独立工程副本运行编辑器与构建，保留工作树中的既有文件。对新增 SpriteFrame 设置 trimType 为 none 并保留源 PNG 调色板。

```powershell
git fetch origin
git merge-base --is-ancestor 7f7577f origin/master
git switch -c heritage-slices origin/master
Get-ChildItem art/approved/heritage/*.png | Get-FileHash -Algorithm SHA256
Start-Process 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe' -ArgumentList '--project','C:/work/evidence/heritage-slices_20261119-1330/import-final' -WindowStyle Hidden
& 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe' --project 'C:/work/evidence/heritage-slices_20261119-1330/build-final' --build 'configPath=C:/work/evidence/heritage-slices_20261119-1330/build-final/settings/wechatgame.json'
& 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe' --project 'C:/work/evidence/heritage-slices_20261119-1330/build-final' --build 'configPath=C:/work/evidence/heritage-slices_20261119-1330/build-final/settings/web-mobile.json'
python 'C:/work/evidence/heritage-slices_20261119-1330/audit.py'
```

审计输出为

```text
inputs=5/5 sprites=46/46 nativeMatches=92/92 placements=83/83 max1080=1.18
importErrors=0 known406=2 PNGbytes=280490 mainBytes=3909949
```

已知账号日志原文为

```text
2026-11-19 13:46:49 - error: getData: sud status check failed: Error: 406: Session Does Not Exist Or Has Expired.
2026-11-19 13:46:59 - error: getData: sud status check failed: Error: 406: Session Does Not Exist Or Has Expired.
```

字节统计使用 Git 暂存区相对起点的新增 PNG，以及构建产物 game.json 登记的分包根目录。

```powershell
$base = git merge-base HEAD 19fc437
$files = @(git diff --cached --name-only --diff-filter=A $base -- 'assets/resources/*.png')
if (!$files.Count) { throw 'No staged new PNGs' }
(Get-Item -LiteralPath $files | Measure-Object Length -Sum).Sum
$d = (Resolve-Path 'C:/work/evidence/heritage-slices_20261119-1330/build-final/build/wechatgame').Path
$roots = @((Get-Content -Raw -LiteralPath (Join-Path $d 'game.json') | ConvertFrom-Json).subpackages | ForEach-Object { $_.root.TrimEnd('/') + '/' })
(Get-ChildItem -LiteralPath $d -Recurse -File -Force | Where-Object {
    $rel = $_.FullName.Substring($d.Length + 1).Replace('\','/')
    -not ($roots | Where-Object { $rel.StartsWith($_) })
} | Measure-Object Length -Sum).Sum
```

依次输出 280490 和 3909949。本地证据在 `C:/work/evidence/heritage-slices_20261119-1330/`，内含逐项位置 positions.json、灰底和深色底总览、构建及导入日志。中心机器的证据目录为 `/tmp/heritage-slices_20261119-1330/`，包含报告、切图规格、版面 JSON、两张回拼、两组预览与棋盘格总览。
