# 披萨素材重画与构建验证

分支 `pizza-redraw`，基线 `238c09805eab22b2f0d64617a1ef8ef53d36caad`，美术提交 `e5ac0f827d6bc6b344ffe02390d3c2e331ac0583`。实测离线一小时后重进游戏，“欢迎回来”弹窗显示盒装玛格丽特和星币。

逐图审查 304 张运行时 PNG/JPEG。19 张原路径覆盖，6 张城市图鉴各有新 PNG 与 .meta，6 张旧烧饼和对应 .meta 已移除。25 张成品共 **1,403,584 字节**，较对应旧图减少 **24,770 字节**。其余 279 张图片与基线逐字节相同。

## 导入、构建与实机前检查

| 检查 | 实测结果 |
|---|---|
| Cocos Creator 3.8.8 编辑器 | asset-db 导入错误 0，工程错误 0。另有已登记的账号遥测错误 2 条，原文为 `406: Session Does Not Exist Or Has Expired.` |
| 图像导入 | 25/25 张 Image、Texture 和 SpriteFrame 均已导入。逐张核对 UUID、纹理尺寸、完整帧框、九宫边距与可见像素。19 张原路径覆盖的 .meta 与基线相同。 |
| web-mobile | 干净基线与最终工程使用同一构建配置。两次退出码均为 36，日志均含 Finished，均生成 index.html。最终 25/25 张发布纹理哈希与导入库相同，且位于指定 Bundle。 |
| 浏览器资源加载 | Playwright MCP，Chromium，360 × 640 逻辑像素、DPR 2。25/25 个最终资源键逐个加载 SpriteFrame，纹理有效，帧尺寸和九宫边距全部匹配。 |
| 欢迎回来 | 在隔离浏览器中预置 2 级烤炉、上次活跃时间为一小时前的存档，刷新后走 Boot 的离线结算入口。弹窗插画节点实际使用原 UUID 的新 670 × 435 纹理，布局 450 × 293.33。浏览器报错 0。截图为 `welcome-screen.png`。 |
| 制作人验收 | 视觉、手感、真机 **NOT_RUN（待用户）**。Android、iOS、玩法单测未运行。 |

## Web 包体实测

按构建目录逐文件计算字节。主包包含引擎、入口文件及 internal、main、resources。

| 分区 | 基线字节 | 最终字节 | 增量 |
|---|---:|---:|---:|
| 主包 | 6,090,405 | 6,112,346 | +21,941 |
| audio | 489,946 | 489,946 | +0 |
| collection | 920,758 | 881,556 | -39,202 |
| popups | 2,107,584 | 2,100,738 | -6,846 |
| stage-shop | 314,683 | 314,683 | +0 |
| stage-factory | 596,072 | 596,072 | +0 |
| stage-global | 599,933 | 599,933 | +0 |
| 总计 | 11,119,381 | 11,095,274 | -24,107 |

主包内三个引擎 Bundle 的发布目录明细如下。

| Bundle | 基线字节 | 最终字节 |
|---|---:|---:|
| internal | 222,498 | 222,498 |
| main | 245,876 | 245,876 |
| resources | 3,847,413 | 3,869,354 |

## 素材自检

| ART.md §4 | 实际复核 |
|---|---|
| a 元素与位置 | 25/25 张画布和 Alpha 大于零的像素外接框与配对旧图逐像素一致。图鉴均为 929 × 404，完整披萨与浅色衬纸同角度展示。 |
| b 文字 | 放大观察 25 张成品，均无烘焙文字、伪字或品牌。铸铁吊牌牌面留空。 |
| c 食物表现 | 纽约薄底芝士切片、芝加哥高边红酱、底特律矩形焦边、圣保罗黄玉米与白奶酪、东京照烧鸡肉配海苔和美乃滋、金箔玛格丽特均可由轮廓或配料辨识。制作提示和成品核对均排除猪肉款。 |
| d 配色与风格 | 弹窗保留原构图、绿白雨篷和暖金色。徽章保留底色、月桂与金边；手艺图标采用 I3 的宽披萨铲。 |
| e 边缘 | 25/25 张有透明、半透明和实心像素。深浅两种底色核对轮廓、披萨衬纸、蒸汽和吊链；挖角插画的外缘已去除半透明底色。 |
| f 成套 | 六张图鉴沿用 W2 食物渲染、同一视角和衬纸。每个部件独立用内置 image_gen 生成，以原图及批准稿 W2、I3 为参考。 |

最终 304 张运行时图像中，逐图检查未见烧饼、芝麻饼、包子、蒸笼、汉字及中式牌楼或服饰。生面团出现在和面动作中，保留为披萨制作原料。实心披萨铲与 W2 一致；其余开槽煎铲改为宽面披萨铲。

## 取舍与接入差距

- 招财猫替换为单颗带尾迹的金色幸运星；瓦檐木匾替换为酒红色空牌面与卷曲铸铁支架。原方孔钱换为与主界面一致的实心星币；仍在资源目录中的旧金饼换为金色披萨。金箔的面积在复查后扩大，辅助技能里的学徒重新出图以贴合原版位。最常重画的单个部件共 4 个候选。

- 图鉴以 160 色透明 PNG 入库，其余 19 张用 256 色。六款图鉴较 256 色试样合计少 155,059 字节。重新检查了玉米、海苔、金箔褶皱、披萨边和透明衬纸。

- **图鉴接入待 Claude。** 基线 `assets/scripts/config/collection.ts` 第 28–33 行仍向 Bundle 请求六个旧键，并保有 Pepperoni、Hawaiian 及火腿文案。本分支依任务删除了旧文件。浏览器独立加载六个新键已通过；游戏内按原配置开图鉴或换肤不能取到这些新图。接入时须同步资源键、名称与旧存档的收藏/外观 ID。

- 工具取证早期按弹窗容器名直接寻找 Sprite，返回 `page.waitForFunction: Timeout 65000ms exceeded.`；改为容器的 `img` 子节点后，首次取布局组件返回 `Cannot read properties of null (reading 'width')`。按 Cocos 组件注册名读取父容器，离线启动、插画 UUID、布局尺寸和截图均已复验。

## 证据与复核

Windows 过程目录 `C:/work/evidence/pizza-redraw-20261123-140718/`。中心机证据目录 `/tmp/pizza-redraw_20261123-140718/`。对照图 1,693,615 字节，SHA256 为 `f0c52fad4fd15ffe2735a173a0893ab2462d60d82019b57122a78d59a42319e4`。实测欢迎弹窗截图为 301,387 字节。对照图、截图和 5 个核验 JSON 已回传，中心机 sha256sum -c SHA256SUMS 复核 7/7 一致。

[逐图审查](audit.md) · [变更文件与字节](slices.md) · [左右对照图](compare.png)

以下命令在项目根目录执行，编辑器和构建使用独立工程副本。

```powershell
$e='C:/work/evidence/pizza-redraw-20261123-140718'
git fetch origin master
git merge-base --is-ancestor 238c098 origin/master
git switch -c pizza-redraw origin/master
python "$e/baseline.py"
python "$e/prepare_compact.py" install
python "$e/compare.py"
python "$e/verify_accepted.py" all
python "$e/checks.py"
python "$e/smoke_accepted.py"
```

`verify_accepted.py` 先以 CocosCreator.exe --project 打开 accepted，再以 --build configPath=<accepted>/settings/web-mobile.json 构建。文件验证与浏览器测试记录最终提交的 25 张纹理。
