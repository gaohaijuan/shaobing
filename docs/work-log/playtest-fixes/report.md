# 主界面修复回归

验证提交为 `905827482b67d2666be784f10c73ea74b8acf4e9`。7 项中 6 项符合；R6 的标签栏已完整入屏，新闻条仍遮住摊车顶篷。Cocos Creator 3.8.8 脚本编译错误 0，TypeScript 5.8.2 严格检查错误 0，web-mobile 构建成功。

## 复测结果

所有画布均为 DPR 2。R1–R4 和 R7 使用 390 × 844 刘海屏；R5、R6 使用 360 × 640。各场景在独立浏览器上下文清空 localStorage 后按任务单写入 shaobing.save 并刷新，新开局保持空存储。截图、触摸和只读测量通过 Playwright MCP 完成。

| 项 | 结果 | 观察 | 证据 |
|---|---|---|---|
| R1 离线新闻队列 | 符合 | 首屏为“你离开的2小时里，店里卖出了2.88万个烧饼。”；相隔 4.529 秒后为“财务第一次见到「万」这个字。”。 | r1a、r1b |
| R2 短间隔刷新 | 符合 | 从写入时间到刷新导航开始约 70 ms。首屏显示“隔壁摊主开始研究你的烟囱。”，继续观察约 2.2 秒亦无秒级离线提示。 | r2 |
| R3 大数与设施价格 | 符合 | 顶栏实际显示“100万”。逐行价格见下表，双层大烤房的个位 0、中央烧饼工厂的万位系数末尾 0 均保留。 | r3 |
| R4 首富及轨道工厂 | 符合 | 更新后的场景 5 从 2.9999 万亿累计收入开始。加载后约 7.856 秒观测到“你成为了世界首富。记者问你有什么秘诀，你说：趁热卖。”，产量栏为“每秒 1600万”。拖到底部后可见“轨道烧饼工厂”行。 | r4a、r4b |
| R5 普通 16:9 手机 | 符合 | 新闻条下缘与摊车上缘相隔 2.15 CSS 像素。四组按钮和文字的外框均在视口内，最低边为 y=633.30。 | r5 |
| R6 短屏刘海模式 | 不符合 R5 的无重叠项；入屏项符合 | 新闻条在 y=119.70–149.20，摊车在 y=103.85–217.80。两者在摊车所在宽度重叠 29.50 CSS 像素高，截图可见顶篷被新闻条覆盖。四组按钮和文字均完整，最低边为 y=601.80。 | r6 |
| R7 飘字 | 符合 | 8 次快速触摸后按半秒节奏触摸 20 次。本轮产生 28 个飘字，逐动画帧投影其文字节点，最右界 x=388.91，距屏幕右缘 1.09 CSS 像素，所有文字框在视口内。 | r7 六帧拼图 |

R3 按游戏实际列表顺序读取每行价格 Label。截图显示列表首屏；屏幕下方的值也取自此次加载的列表节点。

| 设施 | 已有 | 价格原文 |
|---|---:|---:|
| 小烤炉 | 30 | 1987 |
| 烧饼师傅 | 20 | 1964 |
| 双层大烤房 | 10 | 5260 |
| 自动烤饼流水线 | 5 | 3.01万 |
| 烧饼连锁店 | 2 | 23.8万 |
| 中央烧饼工厂 | 0 | 220万 |
| ？？？ | — | 锁定行，无价格 |

## 截图与控制台

每次加载均出现 `BOOT_OK`，全部正式取证均未出现 `MISSING_FRAMES`。R7 在第一次点击后按 250 ms 间隔取六帧，采集开始时刻依次为 257 ms、508 ms、760 ms、1010 ms、1257 ms、1506 ms。六帧覆盖区间的 BOOT_OK 后错误均为 0，观察边界覆盖了完整的 28 次触摸。

| 截图 | 尺寸（物理像素） | 最近 BOOT_OK 后错误数 |
|---|---:|---:|
| r1a.png | 780 × 1688 | 0 |
| r1b.png | 780 × 1688 | 0 |
| r2.png | 780 × 1688 | 0 |
| r3.png | 780 × 1688 | 0 |
| r4a.png | 780 × 1688 | 0 |
| r4b.png | 780 × 1688 | 0 |
| r5.png | 720 × 1280 | 0 |
| r6.png | 720 × 1280 | 0 |
| r7.png | 942 × 1434（合成） | 0 |

## 工程目录与试玩说明

用户工程 `C:/Users/Administrator/orca/shaobing` 的 `git status --porcelain` 最初为空。在原 master 执行 `git pull --ff-only origin master`，从 ae3bf02 快进至 `905827482b67d2666be784f10c73ea74b8acf4e9`。再次用 git status 确认工作树干净，与 origin/master 同步。编辑器和构建都运行在独立验证副本。

桌面说明文件为 `C:/Users/Administrator/Desktop/烧饼试玩说明.txt`，全文如下。

```text
《卖烧饼成为世界首富》试玩说明

1. 打开工程
启动 Cocos Dashboard，在“项目”页点击“添加”或“打开”，选择 C:/Users/Administrator/orca/shaobing。用 Cocos Creator 3.8.8 打开。首次导入可能需要几分钟。导入结束后，在编辑器的“资源管理器”里双击 assets/scenes/Boot.scene。

2. 运行浏览器预览
在编辑器顶部中间，展开预览按钮旁的菜单，选择“浏览器”，再点三角形运行按钮。浏览器会自动打开本地预览。本次实测端口为 7462，对应 http://localhost:7462/ 。如果你打开时端口不同，沿用浏览器自动打开的地址。

3. 模拟手机
浏览器按 F12，再按 Ctrl+Shift+M 开启设备模拟，选择 iPhone 14 Pro 等竖屏机型，或自定义 360×640 模拟普通 16:9 手机。若预览页上方还有 Cocos 设备工具栏，可在其设备菜单选择“网页全屏”，使游戏画布跟随当前视口。
刘海屏模式用 device=notch，普通 16:9 安卓模式用 device=classic。看地址栏里有没有问号：没有问号，就在末尾加 ?device=notch 或 ?device=classic；已经有 ?scene=… 等参数，就加 &device=notch 或 &device=classic。若已有 device 参数，直接替换它的值。按回车或刷新后生效。
例如：http://localhost:7462/?device=classic

4. 怎样卖饼
点中央的大烧饼卖饼。先把火候指针推到金黄区，再按每秒约两下的节奏点，容易连续暴击。点得太快会烤糊，歇几秒再点。按住烧饼可以连续出饼。
攒够 30 金币后，在下方设施列表点“购买”买第一台小烤炉，它会自动赚钱。接着可以购买更多设施。目标卡片显示可购买的升级且进度已满时，点卡片即可买下升级。

5. 想从头开始
在当前预览标签页按 F12，进入 Application（应用）→ Local Storage（本地存储），选中地址栏中同一主机和端口，找到 shaobing.save，删除该键后立即刷新页面。
```

## 验证环境与回传

编辑器资源库进入 asset-db:ready，项目控制台仅有两次已登记的 `406: Session Does Not Exist Or Has Expired`。正式取证使用本次构建的 `http://127.0.0.1:7489/`；编辑器预览的 `http://localhost:7462/` 以 Boot 场景 UUID 实测出现 BOOT_OK。

```powershell
$ev = 'C:/work/evidence/playtest-fixes-20261118-2320'
$creator = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
Start-Process $creator -ArgumentList @('--project', (Join-Path $ev 'editor-project')) -WindowStyle Hidden
node 'C:/ProgramData/cocos/editors/Creator/3.8.8/resources/app.asar.unpacked/node_modules/typescript/lib/tsc.js' --pretty false -p (Join-Path $ev 'tsconfig.view.local.json')
Push-Location (Join-Path $ev 'build-project')
python (Join-Path $ev 'build.py') web-mobile
Pop-Location
```

报告与九张 PNG 回传至 `/tmp/playtest-fixes_20261118-2320/`，逐文件核对 SHA256。真机试玩及制作人视觉验收为 NOT_RUN。
