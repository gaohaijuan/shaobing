# 传承页秘方节点交付与验证

`perk-tiles` 从 `origin/master` 的 `6662bd8182e44705670788157134623f3d71d73f` 分出。交付 12 张有金边和彩色底板的秘方图标及 12 份独立 UUID 的 Cocos 元数据。12 个 SpriteFrame 均在 web-mobile 实际加载通过。传承页仍调用 `perkIcon(p.id)` 取得 `perks/<id>`；由 Claude 接入 `popups` 分包的 `perk_tile_<id>` 后，玩家才能在节点和详情页看到新图。[切图清单](slices.md) · [H4 与成品对比](compare.png)

## 导入与构建

| 检查 | 实测结果 |
|---|---|
| Cocos Creator 3.8.8 编辑器 | 在独立工程副本等待 `asset-db:ready`。asset-db 导入错误 0，工程错误 0。另有 2 条项目已登记的账号遥测错误 `406: Session Does Not Exist Or Has Expired.` |
| 导入库 | 12/12 张均有 Image、Texture 和 SpriteFrame。UUID 引用、全帧尺寸和零九宫边距全部通过校验。12 张源 PNG 与对应 UUID 的 library PNG 逐字节相同。 |
| web-mobile | 对基线和交付副本各构建一次。两次退出码均为 36，日志均含 `build Task (web-mobile) Finished`，均生成 `index.html`。最终 popups 目录有全部 12 个 SpriteFrame 键，12 个对应 UUID 的发布 PNG 与源 PNG 哈希全部一致。 |
| 浏览器 | Playwright MCP，Chromium，360 × 640、DPR 2。通过游戏 Boot 启动后，用 Cocos 的 Bundle API 逐个加载 `perk_tile_<id>/spriteFrame`，核对 UUID、宽高及纹理有效性。最终 12/12 通过，控制台错误 0、警告 4。 |

首次浏览器核验的 12 次资源加载均返回，但控制台记录 1 条 `Failed to load resource: net::ERR_NO_BUFFER_SPACE`。将本地证据服务器切到 HTTP/1.1 长连接后重新验证了全部资源，最终结果见表。构建标准错误流还记录了 Chromium 缓存 `Unable to create cache`、配置使用默认 `merge_dep` 及 PNG 色彩配置警告，两次构建均完成。

## Web 包体

按构建目录内文件的实际长度求和。主包包含启动文件、引擎和 internal、main、resources 三个目录。独立分包只有 popups 增长。

| 分区 | 基线字节 | 交付字节 | 增量 |
|---|---:|---:|---:|
| 主包 | 6,112,704 | 6,112,704 | 0 |
| popups | 2,100,738 | 2,276,536 | +175,798 |
| audio | 489,946 | 489,946 | 0 |
| collection | 881,556 | 881,556 | 0 |
| stage-shop | 314,683 | 314,683 | 0 |
| stage-factory | 596,072 | 596,072 | 0 |
| stage-global | 599,933 | 599,933 | 0 |
| 总计 | 11,095,632 | 11,271,430 | +175,798 |

## 美术自检与取舍

| ART.md §4 | 核对结果 |
|---|---|
| a 元素与位置 | 逐项核对了清单里的 12 个主体。按 H4 已登记的 spriteRect 将前三张拼回原稿，在局部匹配中三张的水平偏差均为 0，垂直偏差绝对值均为 1.15 px（1080 宽基准）。九张新图沿用巧手的 184 × 160 完整框。 |
| b 文字 | 放大检查了画面和证据图。12 张游戏纹理均无文字、数字或伪字；钟面用点位，食谱用披萨插图，木店招牌面留白。对比图里的说明仅用于验收。 |
| c 披萨 | “全天候出炉”的披萨切片有金黄厚边、带高光的芝士、下垂芝士和圆形红配料；“传家手册”以简化披萨图案表现食谱用途。 |
| d 配色与底板 | 逐项沿用指定底色。夜班与通宵同用深蓝，主要靠月亮厨师帽与亮窗店面来区分。12 张均为正视圆角方底、亮金上缘、暖橙下缘。 |
| e 轮廓与清晰度 | 全部具有全透明、半透明和实心像素，透明边距各 2 px。用深浅两种底色逐张核对圆角、金边和主体轮廓，未见串格或残底。 |
| f 成套与辨识 | 三张直接复制，九张在同一轮生成中共用 H4 和三张切图作参考。按单图核对了主体剪影，火焰铲、亮窗小店、剪刀红绸与双人头像等在成品尺寸可区分；未做独立玩家盲测。 |

参考的 H4 原件 SHA256 为 `3282ebc1e6f625e4a066da186fa3f940653a5b69d9e246cdab0d9f0a055769d6`。九张新图用内置 image_gen 一次生成，提示要求严格复用 H4 的金边比例、圆角、暖色高光和对正视角，按逐项底色排列九个无字主体。新图的金边高光较规整，石窑和小店的细节比原稿金星、四叶草更多。H4 仅画出了三个节点，其余九个的具体造型为本次延展。锁定灰化沿用现有逻辑。

制作人视觉、手感、真机 **NOT_RUN（待用户）**。游戏内新图的节点排列与锁定效果待接入后验收。此次未运行玩法单测与 Android、iOS 构建。

## 证据与复核

Windows 过程目录 `C:/work/evidence/perk-tiles-20261123-145956/` 含完整生成提示 `prompt.txt`、原始九格 `atlas.png`、深浅底 `edge-check.png`、H4 原位拼回图 `h4-putback.png` 及导入、构建、浏览器核验记录。对比图已传至中心机 `/tmp/perk-tiles_20261123-145956/compare.png`。本地与中心机核对均为 840,733 字节，SHA256 为 `95b4f72cf438c5e2d943cddfd94368a2f0f7ad53371b742ff4126c4fd1ae110a`。

以下命令在项目根目录运行。基线脚本从上述基线提交解包工程，交付核验脚本在 `accepted` 副本调用 `CocosCreator.exe --project <工程>` 导入，再以 `--build configPath=<工程>/settings/web-mobile.json` 构建。

```powershell
$e = 'C:/work/evidence/perk-tiles-20261123-145956'
git fetch origin master
git switch --no-track -c perk-tiles origin/master
python "$e/baseline.py"
python "$e/prepare.py"
python "$e/verify_accepted.py" all
python "$e/compare.py"
python "$e/smoke.py"
python "$e/finalcheck.py"
```
