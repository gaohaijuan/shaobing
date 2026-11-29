# Android 年龄题、统计、广告与振动验收

2026-11-29。按主程最后一次改单验收提交 `7bc4587241c34208e6df2cf259562c36177ae9e8`（含 `5f112106a23f4f2a2277273c7d70d46c0f358cf7`）。红米实测的六项中，a、b、f、g、h 通过。e 的成人启动顺序、广告完播和中断均通过；教学事件补发有一处不通过：红米两次清数据复测都缺第一步 `tutorial_step {"step":"tap"}` 的调试行。模拟器同包有这行。真机振动系统记录覆盖全部要求的动作。

## 构建与合并清单

| 检查 | 实测 | 证据 |
| --- | --- | --- |
| Creator 3.8.8 | 退出 36，70.61 秒。主包 `index.js` 解压后 1,057,579 字节。 | `cocos.exit.txt`、`cocos.stdout.log`、`cocos.stderr.log`、`apk.txt` |
| Gradle 通用 debug | `assembleDebug` 退出 0，410.69 秒，92 项任务均执行。解析到 UMP 3.2.0。APK 含 arm64-v8a 和 armeabi-v7a，ZIP CRC 与 APK v2 签名校验通过。 | `gradle.*`、`ump-dependency.txt`、`apksigner.txt` |
| 包体 | **64,745,635 字节**，较上轮 57,200,341 增加 **7,545,294 字节（13.19%）**。按 APK 内 ZIP 条目，collection 由 1,932,276 增至 6,082,232 字节，resources 从 4,017,219 增至 5,534,171。各 Bundle 原始与压缩大小见 CSV。 | `apk.txt`、`apk-bundles.csv` |
| 安装核对 | 红米 `adb install -r` 成功，已安装 base.apk 与本机产物 SHA-256 均为 `2413a50cd1bcde1ad24fa3d280bcf2b8351ccf0bef1944b9af59a54af9b43ff7`。 | `redmi/install.txt`、`redmi/installed-apk.txt` |
| `processDebugMainManifest` | **通过**。仅两个 provider，均为 `exported=false`，详见下表。没有 `com.google.android.gms.ads.MobileAdsInitProvider`。 | `merged-manifest.xml`、`manifest-check.json` |

| 合并后的 provider | authorities |
| --- | --- |
| `com.google.firebase.provider.FirebaseInitProvider` | `com.example.pizzabillionaire.firebaseinitprovider` |
| `androidx.startup.InitializationProvider` | `com.example.pizzabillionaire.androidx-startup` |

`firebase_analytics_collection_enabled=false`、`google_analytics_adid_collection_enabled=false`；四项默认存储／个性化同意均为 `false`。`com.google.android.gms.permission.AD_ID`、`android.permission.ACCESS_ADSERVICES_AD_ID`、`android.permission.VIBRATE` 三项权限均存在。启动时 FirebaseInitProvider 会尝试初始化默认 FirebaseApp，因缺配置而失败，原文为 `FirebaseApp initialization unsuccessful`。以下分别记录了这个自动 provider、游戏侧允许统计的时点以及 FA 日志。

## 验收矩阵

主设备为 Redmi 2312DRAABC，序列号 `o7wsgup77px47dea`，中文界面，1080×2400。红米起初停在安全锁屏，后续曾由其他应用使用，恢复空闲后安装并核对新版。英文对照使用 API 34 的 `claude_qa_34` 原配置独立实例 `emulator-5572`，全新数据盘、`-gpu host`，保留原实例供其他会话使用。以下无前缀的真机证据文件均在 `redmi/`；`rc-process.log` 是第一轮**成人**进程，`re-repeat-process.log` 是第二轮成人复测。

| 项 | 结果 | 实际观察与证据 |
| --- | --- | --- |
| a 引导期间 | 通过 | 两次清数据冷启，先见点披萨提示，完成升级，再进入员工页。首轮回答前 1,587 条、复测 1,572 条进程日志，均无 AGE、UserMessagingPlatform、MobileAds、Ads 标签、FA 标签或 GameAnalytics event。见 `rc-start.jpg`、`ra-upgrade.jpg`、`ra-hire.jpg` 和两份成人进程日志。 |
| b 提问时点与文案 | 通过 | 雇用第一名学徒后才显示五个选项。中文题目为“请选择你的年龄段，以便提供适合你的游戏体验。”仅有选项和确定按钮。英文图同样没有 agree、条款或链接。见 `rb-age.jpg`、`re-repeat-age.jpg`、`emulator/e-pre-hire.jpg`、`emulator/e-age.jpg`。另用模拟器已过引导的存档，仅去掉年龄字段，冷启进入主页即见题目，见 `emulator/legacy-age.jpg`。 |
| c、d 年龄档 | 未跑：规则即将改为三档，另单验收 | 这是最后改单的验收口径。此前已经采样的旧五档分支不作本次结论，收到改单即停止继续跑旧档。 |
| e 成人统计、广告 | **不通过（红米教学首步缺行）** | 两轮均先见 AGE analytics allowed=true，再见 UMP 处理结果和 ADS sdk_ready readback=true；有 tutorial_begin、level_start、upgrade/hire/done、tutorial_complete。两轮均缺 tap 步，见下节。完播顺序为 rewarded_ad_complete → reward_granted，中断为 rewarded_ad_skipped 且没有第二次 reward_granted。 |
| f 统计开关 | 通过 | 默认“数据统计：开”。点关后出现 allowed=false，从操作前到观察结束 74.44 秒，跨越点披萨与再次打开营业加速，0 条 GameAnalytics event，0 条开启采集的 FA 日志。切换触发了 UMP 刷新，formNotRequired=true 仍有打印。再点开见 allowed=true。见 `rf-legal-on.jpg`、`rf-legal-off.jpg`、`rf-restored.jpg`、`gate-counts.txt`、`rg-off-process.log`。没有 google-services.json，本单核验设置与脚本／Java 调试日志，未测服务器接收。 |
| g 重启持久化 | 通过 | 分别保留“关”和“开”后强停再冷启，两次均直接进主页，没有再问年龄；重新打开隐私页，分别显示“关”和“开”，与各自启动日志一致。见 `rg-off-home.jpg`、`rg-legal-off.jpg`、`rg-on-home.jpg`、`rg-legal-on.jpg`、`rg-*-start.txt`。 |
| h 隐私与帮助 | 通过 | 列表含数据统计、隐私政策、用户协议、联系我们、恢复购买、删除存档、版本 1.0.0。政策及协议均实际拉起 Chrome，收件人通过邮件应用 Intent 核实。恢复购买在本档提示无需要恢复的购买。删除先二次确认，点取消返回，手艺等级、金币仍在。见 `rf-legal-on.jpg`、`rh-*-intent.txt`、`rh-restore.jpg`、`rh-delete-confirm.jpg`、`rh-cancel-retained.jpg`。 |

Chrome 收到的完整地址为 `https://tengda-games-studio.pages.dev/games/pizza-billionaire/privacy/zh/` 与 `https://tengda-games-studio.pages.dev/games/pizza-billionaire/terms/zh/`。未测 HTTP 状态码。邮件应用 `com.android.email` 收到 `mailto:tengdagames@gmail.com?subject=Pizza%20Billionaire%201.0.0`，没有发送邮件。现场两设备 UMP 对成人均返回 NOT_REQUIRED，未取得欧洲同意表样本。

### e 的日志与差异

以下为红米首轮原文节选。两条 UMP 结果出自同一回调，`formNotRequired` 的调试行紧挨着 `UMP status` 之前；二者均晚于允许统计的 AGE 行。

```text
11-29 22:12:24.079 21824 21824 D GameAnalytics: AGE analytics allowed=true
11-29 22:12:24.079 21824 21854 D GameAnalytics: event tutorial_begin {}
11-29 22:12:24.080 21824 21854 D GameAnalytics: event level_start {"level_name":"stall","restarts":0}
11-29 22:12:24.080 21824 21824 D GameAds : AGE eligibility ads=true
11-29 22:12:24.080 21824 21854 D GameAnalytics: event tutorial_step {"step":"upgrade"}
11-29 22:12:24.080 21824 21854 D GameAnalytics: event tutorial_step {"step":"hire"}
11-29 22:12:24.081 21824 21854 D GameAnalytics: event tutorial_step {"step":"done"}
11-29 22:12:24.081 21824 21854 D GameAnalytics: event tutorial_complete {}
11-29 22:12:25.371 21824 21824 D GameAnalytics: UMP analytics formNotRequired=true
11-29 22:12:25.371 21824 21824 D GameAds : UMP status=1 canRequestAds=true tcf=true privacy=false
11-29 22:12:27.969 21824 21824 D GameAds : ADS sdk_ready readback=true
11-29 22:13:31.243 21824 21854 D GameAnalytics: event rewarded_ad_complete {"placement":"boost"}
11-29 22:13:31.244 21824 21854 D GameAnalytics: event reward_granted {"placement":"boost","reward":"boost","vip":"0"}
11-29 22:14:01.247 21824 21854 D GameAnalytics: event rewarded_ad_skipped {"placement":"boost"}
11-29 22:14:26.965 21824 21824 D GameAnalytics: AGE analytics allowed=false
```

同包模拟器在 `emulator/e-process.log` 明确打印 `11-29 22:20:14.621 12812 12837 D GameAnalytics: event tutorial_step {"step":"tap"}`。红米两份完整成人进程日志中搜索 `event tutorial_step` 各只有 upgrade、hire、done 三行。该差异可复现于调试日志；缺少 Firebase 配置，无法据此判定线上丢失率。给主程的排查位置为 `GameBridge.java` 的 game.consent 与 game.log 监听，它们分别在 UI 与游戏线程上执行。

两次广告均使用 Google 官方测试单元 `ca-app-pub-3940256099942544/5224354917`。首个视频显示“测试广告”和“奖励已发放”，点关闭钮后营业加速从 0 增至 1:59:59。第二个视频播放中，沿上一轮步骤通过 Android `am start -W --activity-clear-top` 结束 AdActivity；计时由 1:59:45 自然降到 1:59:29。播放器素材内部的提前关闭按钮未验。两次付费回调各有一条 `GameAnalytics: ad_impression` 调试行，0 条 `GameAnalytics: event ad_impression`。见 `re-test-ad.jpg`、`re-ad-end.jpg`、`re-watched-boost.jpg`、`re-skip-{before,video,after}.jpg`。

## 振动

**红米系统记录通过。** `initial.txt` 的控制器报告 `mCapabilities=[]`、`mCapabilities flags=0`。下表取 `opPkg: com.example.pizzabillionaire` 的新增记录，以 originalEffect 的请求时长为准。红米原始力度均为 `amplitude=-1.0`（系统默认），解析后的 effect 为 `amplitude=1.0`。这台手机用时长区分强弱。每个前缀均对应 `-before.txt` 和 `-after.txt` 两份原始 dumpsys，新增包记录原文汇总于 `vibration-diff.txt`。

| 情况 | 结果和系统记录 | 文件前缀 |
| --- | --- | --- |
| 点披萨、连点 | 独立一次为 40 ms，系统历时 42 ms。12 次间隔点击各有一次 40 ms。更快的 32 次输入留下 14 次 40 ms 脉冲，相邻开始时间相差 110–174 ms，未连成连续请求。首次点披萨与首售成就会同窗出现两个轻振。 | `steady-tap`、`rapid`、`fast`、`tap` |
| 买升级 | 一条 40 ms。 | `upgrade` |
| 暴击 | 高级手艺档关闭双倍和连击技能，只保留十倍暴击。在 60 次手动输入的系统历史尾部可辨认 48 条 40 ms 与 3 条 60 ms。历史有容量上限，此处只计保留记录。 | `crit` |
| 点中无人机 | 成功捕获后 90 ms 重振，系统历时 91 ms；533 ms 后另有一条 40 ms。截图显示团购奖励。 | `drone2`、`drone2-seen.jpg`、`drone2-result.jpg` |
| 传承 | 成功重新开张并获得 2 秘方点，出现一条 400 ms，系统历时 402 ms。随后另有两条 40 ms 请求。 | `prestige`、`prestige-confirm.jpg`、`prestige-result.jpg` |
| 长按、火力全开自动点击 | 4.2 秒长按只有手指按下时的一条 60 ms，此档允许手动暴击。启动火力全开只有技能按钮的一条 60 ms，接下来 8 秒自动点击没有追加脉冲。普通档另一轮长按中首按与“点击数”成就都产生轻振，详见操作时间及日志。 | `steady-hold`、`blast`、`blast-running.jpg`、`hold` |
| 设置关闭后 | 通过设置 UI 将振动从开切为关。92 次输入的手工销售增加 67,278.26，包含十倍收益；买升级、长按、火力全开、无人机、传承依次复测，每个窗口本包新增 **0 条**。无人机计数由 1 变 2，传承后获得 2 秘方点。 | `vibration-{on,off}.jpg`、`silent-{crit,buy,hold,blast,drone,prestige}`、`silent-data-{before,after}.json`、`silent-drone-{start,finish}.json`、`silent-prestige-result.jpg` |

高级动作使用本次 APK 自己生成的调试存档。游戏强停后以 `run-as` 读写该包的 `databases/jsb.sqlite`，只准备手艺 60、暴击 20、火力全开 1、有可领取传承点、无人机到达时间等前置条件；重新进游戏后实际点击。振动开关通过设置操作；振动桥、广告回调及系统振动服务均由原 APK 调用。最后一轮重新清数据走成人引导，设备上的测试进度已脱离高级存档。模拟器支持 AMPLITUDE_CONTROL，另采到轻振 15 ms / 0.3529412、中振 25 ms / 0.6666667、长振 400 ms / 1.0，见 `emulator/vibration-diff.txt`。**玩家视觉、手感及实际触觉强弱为 NOT_RUN（待用户）。**

## E 级日志

交付的完整进程日志中，红米解析 15,897 条，其中 E 级 282 条；模拟器 3,672 条，其中 E 级 24 条，两端 F 级均为 0。逐进程计数在各设备 `process-counts.json`，逐行原文在 `error-lines.txt`。红米的四个成人进程各有一条以下 FA 消息（包括保存统计为关的冷启动，广告资格仍为开）；模拟器成人进程有一条。未见游戏广告／统计桥抛出 E 级异常。另有模拟器 Ads 两条 WebView 响应头错误。

```text
11-29 22:12:28.303 21824 22776 E FA      : Missing google_app_id. Firebase Analytics disabled. See https://goo.gl/NAOOOI
11-29 22:20:25.615 12812 12812 E Ads     : JS: Refused to get unsafe header "X-Afma-Gcache-IsGcacheHit" (https://www.gstatic.com/mysidia/5ce6e7161ac3453d7543f07da196ef3f.js?tag=addon/rewarded_video:478)
```

## 复现与交付

从 252 直接 fetch master 并在任务分支固定到 `7bc4587`。首次导出的 `8595126` 已被改单取代，所有上述结论采用新版。构建使用 `E:/work/android/consent-20261129_220244` 的独立源码导出，Creator 3.8.8、SDK 36、NDK 28.2.13676358、JDK 17.0.21+9；本地 Android 配置在仓库 `settings/android.json` 上添加 sdkPath、ndkPath、javaHome，保留 debug、Boot 场景和两种 ARM ABI。

```powershell
git archive -o "$project/source.tar" 7bc4587 -- assets native settings package.json tsconfig.json
tar -xf "$project/source.tar" -C $project
& 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe' --project $project --build "configPath=$project/temp/android.local.json"
Set-Location "$project/build/android/proj"
.\gradlew.bat assembleDebug --console=plain --stacktrace
.\gradlew.bat :CocosGame:dependencyInsight --dependency user-messaging-platform --configuration debugRuntimeClasspath --console=plain
# 下列命令中的 $pkg 为 com.example.pizzabillionaire，$serial 选择上列设备
adb -s $serial shell pm clear $pkg
adb -s $serial shell am force-stop $pkg
$start = (adb -s $serial shell date '+%s.%3N').Trim()
adb -s $serial shell am start -W -n "$pkg/com.cocos.game.AppActivity"
$appPid = (adb -s $serial shell pidof -s $pkg).Trim()
adb -s $serial logcat -b all "--pid=$appPid" -v threadtime -T $start '*:V'
adb -s $serial shell dumpsys vibrator_manager
```

证据目录为 `dev@192.168.1.252:/tmp/android-consent-verify_20261129_220244/`，根目录含报告和 `SHA256SUMS`。设备目录均含操作时间、截图、PID 全级别日志和分析结果。APK 大于证据总包预算，实包保留在 Windows `E:/work/android/consent-20261129_220244/build/android/proj/build/CocosGame/outputs/apk/debug/CocosGame-debug.apk`，交付目录含 APK 哈希、CRC、签名和真机安装比对。任务分支只提交本报告。
