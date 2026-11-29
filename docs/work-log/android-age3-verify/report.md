# Android 三档年龄题、儿童广告与统计事件验收

2026-11-29，红米真机。**矩阵 5 项通过，0 项不通过，1 项未跑（欧洲）。** 上一轮红米缺失的 `tutorial_step tap` 本轮已出现。两档未成年人均能从测试广告获得两小时营业加速，同时游戏统计事件为零。成人统计验收到游戏原生调试日志，Firebase 服务端接收未验证。

## 构建与合并清单

从 252 的 master 取到 `d725cbc056b317b5f11b5ede016ac8d028f0dc08`（`Analytics events handled on the UI thread behind game.consent…`），在独立的 E 盘目录导出该提交构建。报告分支为 `android-age3-verify`。

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| Cocos Creator 3.8.8 | 55.56 秒，退出 36，构建日志记录 Android 任务 Finished。APK 内 `assets/assets/main/index.js` 解压后 1,058,777 字节。Creator 记录了空入口 core-js polyfill 的 Webpack 警告，随后完成导出。 | `cocos.exit.txt`、`cocos.stdout.log`、`cocos.stderr.log`、`apk.txt` |
| Gradle `assembleDebug` | 253.31 秒，退出 0，92 项任务全部执行。UMP 3.2.0。SDK 36、NDK 28.2.13676358、JDK 17.0.21+9，ABI 为 arm64-v8a、armeabi-v7a。ZIP CRC 与 APK v2 签名通过。 | `gradle.exit.txt`、`gradle.stdout.log`、`gradle.stderr.log`、`ump-dependency.txt`、`apksigner.txt` |
| APK 与安装 | **65,392,403 字节**，上轮 64,745,635 字节，增加 646,768 字节（1.00%）。其中 audio 分包在 APK 内由 489,161 增到 1,134,812 字节。红米安装成功，设备 base.apk 与构建产物 SHA-256 相同，均为 `bdffa045ef769f55e43be1acecae067a2d2db3b0205cbee1d36fa7a9b4c24fac`。 | `apk.txt`、`apk-bundles.csv`、`redmi/install.txt`、`redmi/installed-apk.txt` |

`processDebugMainManifest` 检查通过。仅有 `FirebaseInitProvider` 和 `androidx.startup.InitializationProvider`，二者均为 `exported=false`。`MobileAdsInitProvider` 已移除。Firebase 统计、广告 ID 采集及四项默认同意均为 `false`。清单声明了 AD_ID、ACCESS_ADSERVICES_AD_ID、VIBRATE。应用 ID 为 Google 测试 ID `ca-app-pub-3940256099942544~3347511713`，本次营业加速使用激励测试单元 `ca-app-pub-3940256099942544/5224354917`。见 `merged-manifest.xml`、`manifest-check.json`。

## 真机矩阵

| 项 | 结果 | 红米实测与证据 |
| --- | --- | --- |
| a 引导与年龄题 | 通过 | 雇用第一名学徒前显示引导，雇用后弹出“你的年龄”。“12 岁及以下”“13–17 岁”“18 岁及以上”三行等大同色，没有“暂不回答”或关闭钮。直接点灰色“确定”提示“请先选择一项”，点遮罩后仍停在原题。整个未答进程无年龄授权、广告初始化或游戏统计事件日志。见 `a-tutorial.jpg`、`a-hire.jpg`、`a-age.jpg`、`a-confirm-empty.jpg`、`a-outside.jpg`、`a-process.log`。 |
| b 12 岁及以下 | 通过 | 选中第一档，日志为 `analytics allowed=false`、`ads=true mode=child rating=G`、`sdk_ready readback=true`，读回不匹配 0 条。UMP 未弹表。营业加速由 **0:00 增至 1:59:59**。从隐私页返回后点披萨、再次打开加速，122.276 秒观察窗口 0 条 `GameAnalytics: event`，全进程也是 0 条。见 `b-selected.jpg`、`b-ump-*.jpg`、`b-test-ad.jpg`、`b-ad-end.jpg`、`b-boost-before.jpg`、`b-boost-after.jpg`、`b-settings.jpg`、`b-legal.jpg`、`b-process.log`。 |
| c 13–17 岁 | 通过 | 清数据后选中第二档，同样记录 child / G、统计关、SDK 读回成功，读回不匹配 0 条。UMP 未弹表。测试广告完播后，营业加速由 **0:00 增至 1:59:59**。从隐私页返回点披萨、再次打开加速，133.885 秒窗口及全进程均为 0 条游戏事件。见同名 `c-` 前缀证据，包括 `c-selected.jpg`、`c-ad-end.jpg`、`c-boost-after.jpg`、`c-legal.jpg`、`c-process.log`。 |
| d 18 岁及以上 | 通过 | 第三档记录 adult / T，SDK 读回成功。允许统计比 UMP 状态早 **1.048 秒**。回答前 0 条游戏事件，回答后补发全部 7 条指定事件，包括红米上曾缺失的 `tap`。营业加速完播和发奖各一次，顺序正确，时间增加到 1:59:59。见下节原文及 `d-selected.jpg`、`d-boost-before.jpg`、`d-test-ad.jpg`、`d-boost-after.jpg`、`d-process.log`。 |
| e 旧存档 | 通过 | 新建已过引导的测试档，用 `run-as` 写入旧答案。`from16`、补测的 `from13` 各自冷启直接进主页，均为 child / G、统计关、读回成功。`skip` 冷启即在主页上重问三档，确认前无授权或游戏事件日志。重答 13–17 后再冷启直接进主页。见 `e-from16-home.jpg`、`e-from13-home.jpg`、`e-skip-age.jpg`、`e-answered-home.jpg`、对应的 `*-fixture.txt`、`*-process.log`。 |
| f 欧洲路径 | 未跑 | 现场 UMP 写入 `IABTCF_gdprApplies=0`，成人返回 `status=1`、`formNotRequired=true`。本包未配置 UMP 调试地域，现场无欧洲测试出口；沿用原网络，未改代码、未登录后台。欧洲同意、拒绝及撤回均待验证。 |

两张未成年人设置页均无修改年龄入口。两张“隐私与帮助”页均有隐私政策、用户协议、联系我们、恢复购买、删除存档和版本 1.0.0，均无“隐私选项”“数据统计”。两档回答后到 SDK 就绪期间有窗口采样、六帧截图与完整日志。UMP 返回 `status=1`、`privacy=false`，采样中始终是游戏主页。

对儿童请求，源码把 `child` 传入 `setTagForUnderAgeOfConsent`，配置读回会同时比较广告分级和儿童标记。标记对两档未成年人为 TRUE、对成人为 FALSE。启动条件中 `child` 为真时跳过 TCF 第 1 项判断。本次红米实际日志均为 `tcf=true`，TCF 第 1 项为拒绝时的运行行为未取得样本。见 `request-config-source.txt`。两次未成年人完播各有一条调试用 `GameAnalytics: ad_impression`，两次的 `rewarded_ad_complete`、`reward_granted` 及其他 `GameAnalytics: event` 均为 0 条。

迁移只在已强停的调试包中进行。用 `adb exec-out run-as com.example.pizzabillionaire cat databases/jsb.sqlite` 把二进制数据库读到 Windows。通过 SQLite 参数化更新表 `data` 中 `key='shaobing.settings'` 的 JSON `age` 字段，保留其他字段及游戏存档。每次提交后执行 `PRAGMA integrity_check`，用 `run-as` 复制到数据库目录的临时文件再改名，回读字节须逐字一致才冷启。每个 `e-*-fixture.txt` 记有改前改后值、保留的存档摘要和设备数据库哈希。

## 成人事件顺序

`d-process.log` 原文节选。下列行均在红米进程 5251 的主线程 5251 上。最后两行时间戳相同，顺序按原文件；两条各出现一次。

```text
11-29 22:50:29.079  5251  5251 D GameAnalytics: AGE analytics allowed=true
11-29 22:50:29.080  5251  5251 D GameAds : AGE eligibility ads=true mode=adult rating=T
11-29 22:50:29.096  5251  5251 D GameAnalytics: event tutorial_step {"step":"tap"}
11-29 22:50:29.096  5251  5251 D GameAnalytics: event tutorial_begin {}
11-29 22:50:29.097  5251  5251 D GameAnalytics: event level_start {"level_name":"stall","restarts":0}
11-29 22:50:29.097  5251  5251 D GameAnalytics: event tutorial_step {"step":"upgrade"}
11-29 22:50:29.098  5251  5251 D GameAnalytics: event tutorial_step {"step":"hire"}
11-29 22:50:29.098  5251  5251 D GameAnalytics: event tutorial_step {"step":"done"}
11-29 22:50:29.098  5251  5251 D GameAnalytics: event tutorial_complete {}
11-29 22:50:30.127  5251  5251 D GameAds : UMP status=1 canRequestAds=true tcf=true privacy=false
11-29 22:50:33.915  5251  5251 D GameAds : ADS sdk_ready readback=true
11-29 22:51:03.996  5251  5251 D GameAnalytics: event rewarded_ad_complete {"placement":"boost"}
11-29 22:51:03.996  5251  5251 D GameAnalytics: event reward_granted {"placement":"boost","reward":"boost","vip":"0"}
```

## E 级日志与验证边界

9 个冷启动进程共解析 **19,814 条**日志，其中 E 级 489 条，F 级 0 条。`process-counts.json` 按进程和标签汇总，`error-lines.txt` 保留全部 E 级原文，`matrix-counts.json` 和 `game-gates-and-events.txt` 给出各轮观察时间、事件数和授权顺序。

- 八个已作答进程各有一条 FA 的 `Missing google_app_id`。成人进程另有 W 级 `No Firebase app (google-services.json missing): analytics off`。两档未成年人还有 `App measurement disabled via the manifest` 和 `Event not sent since app measurement is disabled`。本包无 Firebase 配置，线上入库未跑。
- 在 12 岁及以下档的进程中，广告 WebView 有三条相同的 Ads E 级抓取错误。该档观看到了奖励，计时增加。另有 Chromium TLS、MIUI 图形驱动、Cocos 获取网络接口等 E 级记录。全程未见 GameAds、GameAnalytics、UMP 的 E 级异常或 `ADS readback mismatch`。

```text
11-29 22:43:17.557 32620  2706 E FA      : Missing google_app_id. Firebase Analytics disabled. See https://goo.gl/NAOOOI
11-29 22:43:25.880 32620 32620 E Ads     : JS: Uncaught (in promise) TypeError: Failed to fetch (https://www.googletagservices.com/activeview/js/current/lidar.js?cache=r20110914:25)
```

本轮设备矩阵全部使用指定红米。模拟器未跑。**玩家视觉、手感：NOT_RUN（待用户）。**

## 复现与证据

红米 Redmi 2312DRAABC（`o7wsgup77px47dea`），Android 13 / API 33，中文界面，1080×2400。a 至 e 各从本包清数据冷启，使用游戏界面点披萨、买手艺、雇学徒。迁移子项在 e 的同一份已过引导存档上分别改年龄并强停冷启。所有 logcat 都按当轮游戏 PID 采集 `-b all`、全级别，起点取启动前的设备时间。各轮 `*-start.txt` 带冷启动结果和 PID，`actions.txt`、`phases.tsv` 记操作与设备时间，`*-process.log` 是连续进程日志，`*-tail.log` 如存在为另存的环形缓冲尾部。计数使用连续日志，每次事件只计一次。

```powershell
git -c 'core.sshCommand=ssh -i C:/Users/Administrator/.ssh/orca_claude_251 -o BatchMode=yes' fetch ssh://dev@192.168.1.252:2222/home/dev/orca/projects/claude-work/shaobing master
git checkout -B android-age3-verify FETCH_HEAD
$project = 'E:/work/android/age3-20261129_223622'
git archive -o "$project/source.tar" d725cbc -- assets native settings package.json tsconfig.json
tar -xf "$project/source.tar" -C $project
# 从 settings/android.json 生成 temp/android.local.json，增加本机 sdkPath、ndkPath、javaHome。
& 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe' --project $project --build "configPath=$project/temp/android.local.json"
Set-Location "$project/build/android/proj"
.\gradlew.bat assembleDebug --console=plain --stacktrace
.\gradlew.bat :CocosGame:dependencyInsight --dependency user-messaging-platform --configuration debugRuntimeClasspath --console=plain
$adb = 'E:/Android/sdk/platform-tools/adb.exe'
$serial = 'o7wsgup77px47dea'
$pkg = 'com.example.pizzabillionaire'
& $adb -s $serial install -r "$project/build/android/proj/build/CocosGame/outputs/apk/debug/CocosGame-debug.apk"
& $adb -s $serial shell pm clear $pkg
& $adb -s $serial shell am force-stop $pkg
$epoch = (& $adb -s $serial shell date '+%s.%3N').Trim()
& $adb -s $serial shell am start -W -n "$pkg/com.cocos.game.AppActivity"
$appPid = (& $adb -s $serial shell pidof -s $pkg).Trim()
& $adb -s $serial logcat -b all "--pid=$appPid" -v threadtime -T $epoch '*:V'
```

证据在 `dev@192.168.1.252:/tmp/android-age3-verify_20261129_223622/`，目录自带 `SHA256SUMS`。图与进程日志文件名均相对其 `redmi/` 子目录，构建证据位于根目录。APK 保存在 `E:/work/android/age3-20261129_223622/build/android/proj/build/CocosGame/outputs/apk/debug/CocosGame-debug.apk`。
