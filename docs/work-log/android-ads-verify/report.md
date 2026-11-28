# Android 调试包与激励广告验收

2026-11-29，Windows 工作站，分支 `android-ads-verify`。构建基线为 workstation-252 的 `439e8b55585b80179a9fa145c29954d536038f93`，含启动修复 `852b79c`。

**构建失败。** Creator 生成了 Android 工程，Gradle 已解析广告和统计依赖。两次 `assembleDebug` 均在 `:CocosGame:processDebugMainManifest` 退出 1。此次构建目录中 APK 数为 0，小米真机 a–f 六项均为 NOT_RUN。上一轮 APK 实测为 50,603,302 字节，本轮大小和增量均无法计算。

## 构建与依赖

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| Cocos Creator 3.8.8 生成 Android 工程 | PASS，退出 36。生成的 main 有 5 个文件，共 838,951 字节，其中 `index.js` 为 835,572 字节，均为打包前大小。 | `cocos.exit.txt`、`cocos.stdout.log`、`cocos.stderr.log`、`generated-bundles.csv` |
| Gradle 解析依赖 | PASS，`debugRuntimeClasspath` 解析到 Ads 23.6.0、UMP 3.1.0、Firebase BoM 33.7.0、Firebase Analytics 22.1.2。项目声明 google-services 插件 4.4.2，构建副本中无 `app/google-services.json`。 | `dependencies.txt`、`build-result.txt` |
| `assembleDebug` | FAIL，首次 30 秒，执行 32 项任务；带 `--stacktrace` 复跑 1 秒，仍是同一冲突。 | `gradle.stdout.log`、`gradle.stderr.log`、`gradle.exit.txt`、`gradle-recheck.log`、`gradle-recheck.exit.txt` |

为隔离上轮 APK 和生成缓存，从该提交导出构建输入到全新的真实路径 `E:/work/android/ads-verify-20261129-004450`。使用上轮的 JDK 17、SDK 36、NDK 28.2.13676358、CMake 3.22.1 和项目生成的 Gradle Wrapper。以下为本轮复现命令，工作目录从仓库根目录开始，`$project` 指向新建空目录。

```powershell
$project = 'E:/work/android/ads-verify-20261129-004450'
New-Item -ItemType Directory -Force "$project" | Out-Null
git archive -o "$project/source.tar" 439e8b5 -- assets native settings package.json tsconfig.json
tar -xf "$project/source.tar" -C $project
$env:JAVA_HOME = 'E:/work/android/jdk/jdk-17.0.21+9'
$env:ANDROID_HOME = 'E:/Android/sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:NDK_ROOT = "$env:ANDROID_HOME/ndk/28.2.13676358"
$env:Path = "$env:JAVA_HOME/bin;$env:Path"
New-Item -ItemType Directory -Force "$project/temp" | Out-Null
$localConfig = "$project/temp/android.local.json"
$config = Get-Content -Raw "$project/settings/android.json" | ConvertFrom-Json
$config.packages.android | Add-Member sdkPath $env:ANDROID_HOME
$config.packages.android | Add-Member ndkPath $env:NDK_ROOT
$config.packages.android | Add-Member javaHome $env:JAVA_HOME
[IO.File]::WriteAllText($localConfig, ($config | ConvertTo-Json -Depth 12), [Text.UTF8Encoding]::new($false))
$creator = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
$arguments = '--project "' + $project + '" --build "configPath=' + $localConfig + '"'
$proc = Start-Process $creator -ArgumentList $arguments -Wait -PassThru -WindowStyle Hidden
if ($proc.ExitCode -ne 36) { throw "Cocos exit $($proc.ExitCode)" }
Set-Location "$project/build/android/proj"
.\gradlew.bat assembleDebug --console=plain
.\gradlew.bat :CocosGame:dependencies --configuration debugRuntimeClasspath --console=plain
.\gradlew.bat assembleDebug --console=plain --stacktrace
```

## 阻塞问题与原始错误

`play-services-ads-lite:23.6.0` 和 `play-services-measurement-api:22.1.2` 在清单中声明了同名的 `android.adservices.AD_SERVICES_CONFIG`，分别指向 `gma_ad_services_config` 和 `ga_ad_services_config`。当前应用清单没有指定覆盖值。已读取两份 AAR 的原始资源，前者声明 Attribution 和 Topics，后者仅声明 Attribution，详见 `dependency-xml.txt`。Claude 修复点为 `native/engine/android/app/AndroidManifest.xml`，应由主程确定要采用的资源并显式处理合并，然后重跑本轮验收。

首次 `assembleDebug` 完整标准错误如下。

```text
E:\work\android\ads-verify-20261129-004450\native\engine\android\app\AndroidManifest.xml:109:13-59 Error:
	Attribute property#android.adservices.AD_SERVICES_CONFIG@resource value=(@xml/gma_ad_services_config) from [com.google.android.gms:play-services-ads-lite:23.6.0] AndroidManifest.xml:109:13-59
	is also present at [com.google.android.gms:play-services-measurement-api:22.1.2] AndroidManifest.xml:32:13-58 value=(@xml/ga_ad_services_config).
	Suggestion: add 'tools:replace="android:resource"' to <property> element at AndroidManifest.xml to override.

FAILURE: Build failed with an exception.

* What went wrong:
Execution failed for task ':CocosGame:processDebugMainManifest'.
> Manifest merger failed : Attribute property#android.adservices.AD_SERVICES_CONFIG@resource value=(@xml/gma_ad_services_config) from [com.google.android.gms:play-services-ads-lite:23.6.0] AndroidManifest.xml:109:13-59
    is also present at [com.google.android.gms:play-services-measurement-api:22.1.2] AndroidManifest.xml:32:13-58 value=(@xml/ga_ad_services_config).
    Suggestion: add 'tools:replace="android:resource"' to <property> element at AndroidManifest.xml to override.

* Try:
> Run with --stacktrace option to get the stack trace.
> Run with --info or --debug option to get more log output.
> Run with --scan to get full insights.
> Get more help at https://help.gradle.org.

BUILD FAILED in 30s
```

## 小米真机逐项结果

ADB 已连接小米 2312DRAABC，Android 13（API 33），物理分辨率 1080×2400。`adb shell getprop persist.sys.locale` 返回 `zh-CN`，`adb shell am get-config` 含 `zh-rCN`。设备上已有同包名应用，最后更新时间为 2026-11-28 21:10:46。本轮没有可供安装的 APK，故没有本版本的屏幕或运行日志。

| 项目 | 结果 | 核实情况与证据 |
| --- | --- | --- |
| a. 冷启动、主界面与安全区 | NOT_RUN | 未安装或冷启动本版本。大披萨、金币、称号、四标签和两端遮挡情况均待验；无本次全屏截图。见 `build-result.txt`。 |
| b. 语言 | NOT_RUN | 已核实手机使用简体中文，游戏内文案未验。见 `device.txt`。 |
| c. UMP 同意弹窗 | NOT_RUN | 本次没有进入应用，弹窗是否出现未知。见 `build-result.txt`。 |
| d. 营业加速激励视频 | NOT_RUN | 测试广告标记、完整观看后增加 2 小时、中途关闭不增加时长均待验。见 `build-result.txt`。 |
| e. GameAnalytics | NOT_RUN | 没有本版本的事件原文；无法核实教程、面板、广告或展示收入事件。未配置 Firebase 属本轮预期。见 `build-result.txt`。 |
| f. 完整进程 logcat、E 级和 AndroidRuntime | NOT_RUN | 本次构建未产生可启动的新进程，无法采集对应 PID 的 logcat 或统计错误数。见 `build-result.txt`。 |

用户视觉验收与真机手感均为 **NOT_RUN（待用户）**。

本机证据目录为 `E:/work/evidence/android-ads-verify_20261129_004450/`，回传目录为 `dev@192.168.1.252:/tmp/android-ads-verify_20261129_004450/`。其中 `SHA256SUMS` 列出报告和各原始证据的校验值。
