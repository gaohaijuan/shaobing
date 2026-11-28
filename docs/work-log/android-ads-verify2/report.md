# Android 调试包与激励视频真机验收（第二轮）

2026-11-29，构建提交 `245523b4e43201fd455c9acac354002255e0208e`，报告分支 `android-ads-verify2`。小米 2312DRAABC 已运行本次 APK。上一轮清单合并冲突已消失，中文主界面正常显示。Google 测试广告完播后增加 2 小时，通过 Android 在播放中关闭广告 Activity 时没有增加时长。测试素材在奖励前的播放器关闭按钮路径仍未验证。

## 构建与包体

| 检查 | 实测结果 | 证据文件 |
| --- | --- | --- |
| Creator 3.8.8 生成 Android 工程 | PASS，退出 36；APK 内 `assets/assets/main/index.js` 解压后 835,577 字节。 | `cocos.exit.txt`、`cocos.stdout.log`、`cocos.stderr.log`、`apk.txt` |
| 清单合并与 Gradle | PASS。`:CocosGame:processDebugMainManifest` 通过，合并结果中 `android.adservices.AD_SERVICES_CONFIG` 只有一项，值为 `@xml/gma_ad_services_config`。`assembleDebug` 退出 0，耗时 3 分 41 秒，执行 92 项任务。 | `merged-check.txt`、`gradle.stdout.log`、`gradle.stderr.log`、`gradle.exit.txt` |
| 通用 debug APK | **57,200,341 字节**。无广告统计的基线为 50,603,302 字节，增加 **6,597,039 字节（13.04%）**。含 arm64-v8a、armeabi-v7a，ZIP CRC 与 APK v2 签名校验通过。 | `CocosGame-debug.apk`、`apk.txt`、`apksigner.txt` |
| 设备上的包 | `adb install -r` 返回 `Success`，保留已有应用数据。已安装 `base.apk` 和本机构建产物 SHA-256 均为 `4e85021ed453f58a1d6560b61d1cff3729fe729fe603b9e1715318dde1f57c4c`。 | `install.txt`、`installed-apk.txt` |
| 主包与各 Bundle | APK 内 `assets/assets/main/` 共 5 项，原始 838,956 字节，ZIP 条目合计 238,551 字节。`resources` 原始 4,172,224 字节，ZIP 条目 4,017,219 字节。14 个目录逐项列在 CSV，包括 `internal` 和本地分包。 | `apk-bundles.csv`、`generated-bundles.csv` |

Creator 输出了账号遥测 406、引擎模块回退、脚本循环依赖及 PNG 色彩配置警告，Gradle 有弃用警告。两次构建步骤均生成预期产物。包体对比的两端均使用通用 debug APK。

## 小米 a–f 验收

| 项目 | 结果 | 真机观察和证据 |
| --- | --- | --- |
| a. 冷启动、主界面、安全区 | PASS | 强停后 `pidof` 无进程，再启动返回 `LaunchState: COLD`、`TotalTime: 845` ms，PID 24342 输出 `BOOT_OK`。1080×2400 全屏图中，大披萨、金币 0、称号“路边小摊”和“手艺 / 设备 / 员工 / 传承”完整可见。系统报告中央挖孔占 x=512–568、y=0–94；顶部数字在其下方。状态栏与底部导航栏均为隐藏，底部标签完整。见 `start-08s.jpg`、`start.txt`、`display.txt`、`logcat-process.txt`。 |
| b. 系统与游戏语言 | PASS | Android 13（API 33），系统 `persist.sys.locale=zh-CN`、`am get-config` 为 `zh-rCN`。启动后即显示“每秒”“路边小摊”“点一下大披萨”等中文，未切换语言。见 `device-before.txt`、`start-08s.jpg`。 |
| c. 欧盟同意弹窗 | PASS，本次未弹 | MIUI 地区为 CN。启动直接进入游戏，UMP 在本次进程写入 `IABTCF_gdprApplies=0`。这是本机本次返回值；无欧盟地区样本。见 `consent-and-ads.txt`、`start-08s.jpg`。 |
| d. 营业加速激励视频 | 完播奖励 PASS；系统中断不发奖 PASS；播放器内提前关闭 NOT_RUN | 启动约 36 秒后点左侧第四个火箭，初值 `0:00 / 8:00:00`。“看广告 +2 小时”播放带“测试广告”标记的 Google 视频。出现“奖励已发放”后点 ×，游戏提示剩余 `2:00:00`，重开面板为 `1:59:58`。另一次播放约 1.9 秒时通过 Android 关闭广告 Activity，收到 `not_done`，面板由 `5:58:20` 自然递减至 `5:58:07`。见下节截图和操作记录。 |
| e. 统计 | PASS，本地脚本事件到达 Java | 收到 `tutorial_step`、`achievement`、`ad_offer`、`ad_click`、`ad_result`；另收到原生展示回调 `ad_impression`。本次所走的营业加速入口发 `ad_offer`，本次进度尚未解锁全球、研发等会发 `panel_open` 的入口，样本中无该事件。构建未配置 `google-services.json`，Firebase 上传关闭，符合本轮条件。见 `analytics-full.txt`。 |
| f. 完整进程 logcat | PASS，已采集；存在 E 级日志 | 同一 PID 24342，从设备时间 00:59:11.328 至 01:04:35.403，共解析 7,801 条。E 级 453 条，F/A 级 0 条，`AndroidRuntime` 全级别 0 条。完整顺序、优先级和时间戳见 `logcat-process.txt`；453 条原文逐行见 `errors-and-AndroidRuntime.txt`。 |

用户视觉验收与真机手感均为 **NOT_RUN（待用户）**。

### 完播与中断证据

| 操作 | 证据 |
| --- | --- |
| 首次打开、播放、等到 SDK 发奖、关闭后查看计时 | `boost-before.jpg` → `ad-playing-2.jpg` → `ad-late.jpg` → `after-watched.jpg` → `boost-after-watched.jpg` |
| 提前结束一次真实播放，核实无额外时长 | `interrupt-before.jpg` → `interrupt-video.jpg` → `interrupt-activity.txt` → `interrupt-after-timer.jpg`。Android 窗口焦点由 `com.google.android.gms.ads.AdActivity` 回到原有 `com.cocos.game.AppActivity`，游戏 PID 相同。 |
| 播放器自身的提前退出入口 | 提前按系统返回后，素材继续播放；一次暂停尝试也最终收到 `done`。独立复查时，在约 2.6、5.4、8.2 秒的可访问性节点中未见关闭 / 跳过按钮，按返回最终收到 `done`。因此这几次均按 SDK 的完播结果记账。见 `early-back.jpg`、`third-paused.jpg`、`sdk-early-controls.txt`、`actions.txt`。 |

本轮共 5 次展示，4 次 `done`、1 次 `not_done`。第四次使用 `am start -W --activity-clear-top` 回到已有游戏 Activity，验证中断后不发奖。该次没有强停进程或伪造回调。Google 测试素材在本机显示的标识为中文“测试广告”。

### GameAnalytics 和 UMP 原文节选

```text
11-29 00:59:11.960 24342 24342 W GameAnalytics: No Firebase app (google-services.json missing): analytics off
11-29 00:59:14.904 24342 24433 D UserMessagingPlatform: Writing to storage: [IABTCF_gdprApplies] 0
11-29 00:59:15.744 24342 24380 D GameAnalytics: event tutorial_step {"step":"tap"}
11-29 00:59:47.681 24342 24380 D GameAnalytics: event ad_offer {"placement":"boost"}
11-29 00:59:56.946 24342 24380 D GameAnalytics: event ad_click {"placement":"boost"}
11-29 00:59:57.196 24342 24342 D GameAnalytics: ad_impression 0.0 USD boost Reservation campaign
11-29 01:00:24.807 24342 24380 D GameAnalytics: event ad_result {"placement":"boost","result":"done"}
11-29 01:02:08.254 24342 24380 D GameAnalytics: event ad_click {"placement":"boost"}
11-29 01:02:08.428 24342 24342 D GameAnalytics: ad_impression 0.0 USD boost Reservation campaign
11-29 01:02:10.144 24342 24380 D GameAnalytics: event ad_result {"placement":"boost","result":"not_done"}
11-29 01:04:32.954 24342 24380 D GameAnalytics: event achievement {"id":"firstSale"}
11-29 01:04:33.701 24342 24380 D GameAnalytics: event tutorial_step {"step":"upgrade"}
```

`analytics-full.txt` 和 `ads-full.txt` 从连续采集的进程日志按标签提取，覆盖整个窗口。`analytics-tags.txt`、`ads-tags.txt` 是末尾直接运行 `adb logcat -d -s` 的结果；届时设备环形缓冲区已滚动。

## E 级日志与问题

下表合并完全相同的消息，次数总和为 453。包含原始 URL、原始包名清单及每次重复的完整行均在 `errors-and-AndroidRuntime.txt`。

| 标签 | 条数 | 消息与判断 |
| --- | ---: | --- |
| GPUAUX | 392 | `[AUX]GuiExtAuxCheckAuxPath:670: Null anb`。本轮最频繁，未观察到与其对应的游戏退出。 |
| FA | 20 | `Missing google_app_id. Firebase Analytics disabled.` 19 次，`Uploading is not possible. App measurement disabled` 1 次。构建没有 Firebase 配置。 |
| ContentCatcherManager | 17 | `failed to get ContentCatcherService.` |
| izzabillionaire | 8 | `No package ID 6b found for ID 0x6b0b0013.` 7 次，`FI open fail: No such file or directory` 1 次。日志未给出具体缺失文件。 |
| Cocos | 3 | `Failed to accquire interfaces, error: Permission denied`、`Re-select port after 37000`、`failed to get addresses Permission denied` 各 1 次。随后同一启动段出现 `Debugger listening` 和 `BOOT_OK`。 |
| send_data_to_xlog | 3 | `send_video_play_to_xlog, start`。 |
| Ads | 2 | `JS: Refused to get unsafe header "X-Afma-Gcache-IsGcacheHit"`。本轮仍有 5 次展示回调。 |
| QT | 2 | `[QT]file does not exist`。 |
| SurfaceSyncer | 2 | `Failed to find sync for id=0`。 |
| libEGL | 2 | `pre_cache appList` 后跟应用列表，两行相同。 |
| Zygote | 1 | `process_name_ptr:24342 com.example.pizzabillionaire`。 |
| libMiGL | 1 | `libmigl:This GPU version is note support Variable Shading Rate`。 |

清单合并和旧版蓝屏均未复现。剩余验收缺口是测试素材内的提前关闭控件、触发条件尚未达到的 `panel_open` 样本及用户手感。GPUAUX、资源 ID 和引擎权限等 E 级输出保留给主程排查；本轮没有定位其根因。

## 复现命令与交付位置

工作目录从仓库根目录开始。实际构建使用 E 盘真实路径、新导出目录和项目自带 Gradle Wrapper。SDK 36、NDK 28.2.13676358、JDK 17.0.21+9。以下命令省略了构建标准输出与标准错误的文件重定向；两套原始日志随证据交付。

```powershell
$project = 'E:/work/android/ads-verify2-20261129-005326'
New-Item -ItemType Directory $project | Out-Null
git archive -o "$project/source.tar" 245523b -- assets native settings package.json tsconfig.json
tar -xf "$project/source.tar" -C $project
$env:JAVA_HOME = 'E:/work/android/jdk/jdk-17.0.21+9'
$env:ANDROID_HOME = 'E:/Android/sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:NDK_ROOT = "$env:ANDROID_HOME/ndk/28.2.13676358"
$env:Path = "$env:JAVA_HOME/bin;$env:Path"
New-Item -ItemType Directory -Force "$project/temp" | Out-Null
$config = Get-Content -Raw "$project/settings/android.json" | ConvertFrom-Json
$config.packages.android | Add-Member sdkPath $env:ANDROID_HOME
$config.packages.android | Add-Member ndkPath $env:NDK_ROOT
$config.packages.android | Add-Member javaHome $env:JAVA_HOME
$localConfig = "$project/temp/android.local.json"
[IO.File]::WriteAllText($localConfig, ($config | ConvertTo-Json -Depth 12), [Text.UTF8Encoding]::new($false))
$creator = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
$argsBuild = '--project "' + $project + '" --build "configPath=' + $localConfig + '"'
$proc = Start-Process $creator -ArgumentList $argsBuild -Wait -PassThru -WindowStyle Hidden
if ($proc.ExitCode -ne 36) { throw "Cocos exit $($proc.ExitCode)" }
Set-Location "$project/build/android/proj"
.\gradlew.bat assembleDebug --console=plain --stacktrace
```

真机命令中的 `$adb` 为 `E:/Android/sdk/platform-tools/adb.exe`，`$serial` 为此小米设备的 ADB 序列号。启动前取设备时间，等 PID 出现后按该起点回读并持续抓取所有缓冲区，覆盖了整个冷启动。广告窗口与游戏入口同属该 PID。

```powershell
$pkg = 'com.example.pizzabillionaire'
$activity = "$pkg/com.cocos.game.AppActivity"
& $adb -s $serial install -r "$project/build/android/proj/build/CocosGame/outputs/apk/debug/CocosGame-debug.apk"
& $adb -s $serial shell am force-stop $pkg
$start = (& $adb -s $serial shell date '+%s.%3N').Trim()
& $adb -s $serial shell am start -W -n $activity
$appPid = (& $adb -s $serial shell pidof -s $pkg).Trim()
& $adb -s $serial logcat -b all "--pid=$appPid" -v threadtime -T $start '*:V'
# 以下操作在另一终端执行，完整操作顺序和截图时间见 actions.txt。
& $adb -s $serial shell input tap 80 655       # 左侧火箭
& $adb -s $serial shell input tap 540 1360     # 看广告 +2 小时
& $adb -s $serial shell input tap 1014 157     # 完播并出现 × 后
& $adb -s $serial shell am start -W --activity-clear-top -n $activity  # 另一次未完播时
& $adb -s $serial logcat -b all -d "--pid=$appPid" -v threadtime -T $start -s GameAnalytics:D
& $adb -s $serial logcat -b all -d "--pid=$appPid" -v threadtime -T $start -s GameAds:D Ads:D
```

本机交付目录为 `E:/work/evidence/android-ads-verify2_20261129_005326/delivery/`，接收端为 `dev@192.168.1.252:/tmp/android-ads-verify2_20261129_005326/`。两端的 `SHA256SUMS` 覆盖 APK、报告、全屏截图和原始日志。报告分支只提交本文件。
