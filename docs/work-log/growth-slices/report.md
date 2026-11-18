# 成长界面素材与包体验证

最终微信主包 **3,586,076 字节**，比交付门槛 3,900,000 字节低 313,924 字节，较任务单基线 3,374,964 字节增加 211,112 字节。新增运行时 PNG 共 142,539 字节，低于 350,000 字节预算。

## 构建与导入

| 检查 | 实测 |
|---|---|
| 选定原图 | 2/2 SHA256 匹配，原样登记于提交 a414505，分支起点 8b2f803 |
| 仓库 PNG | 19/19 索引色 PNG，带透明调色板；16/16 行图标四边各留 5 px；行图标最大 9,911 字节，标签与角标最大 8,036 字节 |
| 灰底检查 | 逐项以 #878787 灰底查看，边缘、衣帽、炉脚、烟团、金属与橙色渐变均可辨，导出尺寸下未见明显毛边或色带；棋盘格见 contact.png |
| Cocos Creator 3.8.8 | 编辑器 asset-db 就绪，19/19 图片、纹理和 SpriteFrame 导入成功；资源导入错误 0，已核对尺寸、UUID 关联与完整纹理矩形 |
| 项目日志 | 工程错误 0；账号组件出现 2 条项目标准登记的 406 |
| 导出 | wechatgame、web-mobile 均有构建完成日志、入口文件与成功退出码 36 |
| 微信资源包 | 19/19 个资源均在 resources/native 中；以 UUID 找到纹理并核对全部 alpha 及有覆盖像素的 RGBA 与仓库源图一致 |
| 板式 | 两张卡片、六行效率文字、四个底部标签、目标描述和进度文字均已测量，见 layout.json |

两条已知账号日志的原文如下。

```text
2026-11-19 06:14:30 - error: getData: sud status check failed: Error: 406: Session Does Not Exist Or Has Expired.
2026-11-19 06:14:41 - error: getData: sud status check failed: Error: 406: Session Does Not Exist Or Has Expired.
```

## 拼回测量

在相同 G2 底图上清空下列五处的原有图案，填入相邻空白卡面或未挂角标的按钮，再按 layout.json 放置实际导出的 SpriteFrame 纹理。重组图保留标签层；突破角标留空以展示干净底图。位置表比较 G2 目标边界与合成图中透明度至少为 64/255 的纹理边界，换算为 1080 宽使用系数 1080/916。

| 放置位置 | G2 边界（916 基准） | 拼回边界（916 基准） | 四边最大偏差（1080 基准） |
|---|---|---|---:|
| icon_oven_small | 60, 1216, 187, 1317 | 62, 1217, 186, 1317 | 2.36 px |
| doubleOven | 63, 1333, 181, 1430 | 63, 1335, 182, 1429 | 2.36 px |
| tab_craft | 74, 1474, 210, 1566 | 75, 1475, 209, 1565 | 1.18 px |
| tab_staff | 525, 1466, 615, 1576 | 524, 1466, 615, 1576 | 1.18 px |
| badge_breakthrough | 829, 1318, 903, 1361 | 829, 1318, 902, 1360 | 1.18 px |

5/5 处满足 4 px 位置门槛。叠加图保留了 I1 双层炉的提手和员工标签面部的造型差异。其余 15 个新行图标在 G2 画面外，按 I1 对照收录于 contact.png。

## 微信分包

| 包 | 字节 |
|---|---:|
| 主包 | 3,586,076 |
| audio | 855 |
| stage-factory | 887 |
| stage-global | 883 |
| stage-shop | 875 |
| 全部文件 | 3,589,576 |

## 命令与证据

在 growth-slices 工作树使用下列 PowerShell 命令。构建使用工程副本隔离编辑器的自动写入。

```powershell
git fetch origin
git merge-base --is-ancestor 8b2f803 origin/master
git switch -c growth-slices origin/master
Get-FileHash C:/work/evidence/growth-art-20261119-0432/delivery/G2.png,C:/work/evidence/growth-art-20261119-0432/delivery/I1.png -Algorithm SHA256
Start-Process 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe' -ArgumentList '--project','C:/work/evidence/growth-slices_20261119-0555/final-editor' -WindowStyle Hidden
& 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe' --project 'C:/work/evidence/growth-slices_20261119-0555/final-build' --build 'configPath=C:/work/evidence/growth-slices_20261119-0555/final-build/settings/wechatgame.json'
& 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe' --project 'C:/work/evidence/growth-slices_20261119-0555/final-build' --build 'configPath=C:/work/evidence/growth-slices_20261119-0555/final-build/settings/web-mobile.json'
(Get-ChildItem -File assets/resources/icons/*.png,assets/resources/ui/tab_craft.png,assets/resources/ui/tab_staff.png,assets/resources/ui/badge_breakthrough.png | Measure-Object Length -Sum).Sum
$d = (Resolve-Path 'C:/work/evidence/growth-slices_20261119-0555/final-build/build/wechatgame').Path
$roots = @((Get-Content -Raw -LiteralPath (Join-Path $d 'game.json') | ConvertFrom-Json).subpackages | ForEach-Object { $_.root.TrimEnd('/') + '/' })
(Get-ChildItem -LiteralPath $d -Recurse -File -Force | Where-Object { $rel = $_.FullName.Substring($d.Length + 1).Replace('\','/'); -not ($roots | Where-Object { $rel.StartsWith($_) }) } | Measure-Object Length -Sum).Sum
```

统计输出依次为 142539 和 3586076。分包归属按构建产物 game.json 的 root 前缀逐文件确定，其余文件全部计入主包。

Windows 证据目录为 `C:/work/evidence/growth-slices_20261119-0555`；其中 gray.png 为逐张灰底检查，wechatgame.out、web-mobile.out 为构建日志，import.json 和 audit.json 记录逐项核对结果。Claude 机器回传目录为 `/tmp/growth-slices_20261119-0555/`，含 report.md、slices.md、layout.json、recompose.png、contact.png。

制作人视觉验收、操作手感与微信真机试玩为 NOT_RUN（待制作人）。
