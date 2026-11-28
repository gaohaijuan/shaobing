# Android 原生调试构建

2026-11-28，Windows 工作区 `C:\Users\Administrator\orca\workspaces\shaobing\android-native`。分支 `android-native`，基线 `f40add6`，取自 workstation-252。

## 环境

| 项目 | 实测版本与位置 |
| --- | --- |
| Cocos Creator | `C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe`，含 Android 构建扩展、Android 与 common 模板、原生引擎和两个 ARM ABI 的预编译依赖 |
| JDK | Eclipse Temurin OpenJDK `17.0.21+9`，`E:/work/android/jdk/jdk-17.0.21+9` |
| 已有 SDK | `E:/work/android/sdk`，平台 35、36，Build Tools 35.0.0、36.0.0、36.1.0 |
| 本次构建 SDK | `E:/Android/sdk`，从已有 SDK 复用 Android 36（修订 2）、Build Tools 35.0.0 和 36.0.0、Platform Tools 37.0.1、Command-line Tools 12.0 和已有许可证。实际编译使用 Build Tools 36.0.0 |
| NDK | Google SDK Manager 新装 r28c（28.2.13676358），`E:/Android/sdk/ndk/28.2.13676358` |
| CMake / Ninja | Google SDK Manager 新装 `E:/Android/sdk/cmake/3.22.1`，CMake 3.22.1，随附 Ninja 1.10.2 |
| Gradle | Creator 随工程生成 Gradle Wrapper 8.11.1，Android Gradle Plugin 8.10.1 |

## 复现

在仓库根目录用 PowerShell 执行。使用工作区真实路径。首次准备工具链时，在已有 JDK 和 Android 命令行工具的环境下，用 `sdkmanager.bat --sdk_root=E:/Android/sdk "ndk;28.2.13676358" "cmake;3.22.1"` 安装缺失的两项。

```powershell
$env:JAVA_HOME = 'E:/work/android/jdk/jdk-17.0.21+9'
$env:ANDROID_HOME = 'E:/Android/sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:NDK_ROOT = "$env:ANDROID_HOME/ndk/28.2.13676358"
$env:Path = "$env:JAVA_HOME/bin;$env:Path"

$root = (Get-Location).Path
$local = Join-Path $root 'temp/android.local.json'
New-Item -ItemType Directory -Force (Split-Path $local) | Out-Null
$config = Get-Content -Raw settings/android.json | ConvertFrom-Json
$config.packages.android | Add-Member sdkPath $env:ANDROID_HOME
$config.packages.android | Add-Member ndkPath $env:NDK_ROOT
$config.packages.android | Add-Member javaHome $env:JAVA_HOME
[IO.File]::WriteAllText($local, ($config | ConvertTo-Json -Depth 12), [Text.UTF8Encoding]::new($false))

$creator = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
$arguments = '--project "' + $root + '" --build "configPath=' + $local + '"'
$proc = Start-Process $creator -ArgumentList $arguments -Wait -PassThru -WindowStyle Hidden
if ($proc.ExitCode -ne 36) { throw "Cocos exit $($proc.ExitCode)" }

Push-Location build/android/proj
try {
    .\gradlew.bat assembleDebug --console=plain
    if ($LASTEXITCODE -ne 0) { throw "Gradle exit $LASTEXITCODE" }
} finally { Pop-Location }
```

## 配置与取舍

- `settings/android.json` 与 web-mobile 共用 Boot 场景和项目引擎裁剪配置。Android 使用 GLES3。生成的 `cfg.cmake` 启用音频，关闭 Vulkan、PhysX、WebView、视频和 Spine。
- 参考工程与本机都支持 API 36，compileSdk 和 targetSdk 均选 36。Creator 3.8.8 生成的 `gradle.properties` 默认 minSdk 21，Android 插件未提供对应构建选项。在入库的 `native/engine/android/app/build.gradle` 将应用 minSdk 固定为 24，重新生成 `build/` 时无需手改。
- 使用模板的启动图标及调试签名，包名为 `com.example.pizzabillionaire`。保留 Creator 生成的 `instantapp/` 模板，构建配置关闭 Instant App 和 Input SDK。SDK、NDK 和 JDK 路径只在本机参数中传入。

## 首次构建与真机故障

在 `f40add6` 上，Creator 正常退出（36），Gradle 首次构建显示 `BUILD SUCCESSFUL in 6m 45s`，执行 92 项任务。再次执行 `assembleDebug` 退出 0。APK 为 50,603,302 字节，`assets/assets/main/index.js` 为 833,878 字节，含 `MainScreen`、`shaobing.save`、`game.init` 和 `MISSING_FRAMES`。

小米 2312DRAABC，Android 13（API 33），1080×2400，使用 arm64-v8a。MIUI 的 USB 安装确认框超时会返回 `INSTALL_FAILED_USER_RESTRICTED: Install canceled by user`。对该应用选择“继续安装”后，ADB 返回 `Success`。冷启动进入 `com.cocos.game.AppActivity`，`am start -W` 耗时 1,220 ms。logcat 显示 Boot 场景已加载，但启动 12 秒后的截图只有蓝色背景。大披萨与四个标签检查失败。

```text
ReferenceError: URLSearchParams is not defined
    at Object.safeInsets (assets/main/index.js:15185:64)
    at Boot.start (assets/main/index.js:1319:35)
```

对应源码为该基线的 `assets/scripts/platform/Platform.ts:198` 和 `assets/scripts/Boot.ts:36`。JSB 提供了 `location`，执行到浏览器预览参数解析时缺少 `URLSearchParams`。已将堆栈回报脚本负责人。失败截图、进程 logcat 和首次 APK 清单见证据目录 `baseline-f40add6/`。

构建日志另有 Creator 账号遥测 406、Android 自动移除不支持的 WebGL 模块、空 core-js polyfill 输入和 `core/lab.ts` 与 `core/rules.ts` 循环依赖提示。Gradle 另有引擎 Java API 和旧 C++ 类型特性弃用警告。

## APK 包体

双 ABI 调试 APK 共 **50,603,302 字节**（50.60 MB，48.26 MiB）。SHA-256 为 `6cbcc636bbadb9da7ed211dd728b447a7e6ee88092bc3b05a397893f9b6bfb87`。按 APK 的 ZIP 中央目录统计，各条目压缩后长度不含 ZIP 头、签名与对齐开销。

| 资源包或原生库 | 文件数 | 解压后字节 | ZIP 中字节 |
| --- | ---: | ---: | ---: |
| audio | 30 | 491,861 | 489,161 |
| collection | 42 | 1,943,775 | 1,932,276 |
| dynasty | 54 | 550,219 | 535,151 |
| events | 120 | 908,251 | 874,695 |
| internal | 3 | 218,285 | 41,614 |
| lab | 72 | 640,752 | 620,111 |
| main | 5 | 837,257 | 237,838 |
| pantry | 93 | 503,768 | 477,749 |
| popups | 525 | 3,690,670 | 3,546,476 |
| resources | 564 | 4,172,224 | 4,017,219 |
| stage-factory | 9 | 593,721 | 591,588 |
| stage-global | 51 | 702,970 | 688,402 |
| stage-shop | 21 | 317,703 | 312,263 |
| world | 63 | 645,455 | 628,261 |
| 引擎及其他启动文件 | 10 | 2,887,610 | 661,931 |
| **assets/ 合计** | 1,662 | 19,104,521 | 15,654,735 |
| `lib/arm64-v8a/libcocos.so` | 1 | 65,061,640 | 19,191,011 |
| `lib/armeabi-v7a/libcocos.so` | 1 | 41,562,012 | 14,952,300 |

APK 内 `assets/assets/main/index.js` 为 833,878 字节（压缩后 236,275 字节）。从 APK 直接读取并核对了游戏启动、主界面和存档标识。ZIP 全部条目 CRC 校验通过，`apksigner verify` 通过，签名为 Android Debug（v2）。`aapt dump badging` 核实应用名、占位包名、minSdk 24、targetSdk/compileSdk 36、竖屏标记、debuggable 和两个 ABI。

此 APK 的文件大小低于项目 AAB 基础包 150 MB 硬线。本次构建产物是通用 debug APK，正式 release AAB 基础包及 Play 按设备交付大小仍待实测。

## 证据与验收

本机证据位于 `E:/work/evidence/android-native_20261128_205503/`，回传位置为 `dev@192.168.1.252:/tmp/android-native_20261128_205503/`。根目录存放调试 APK、Gradle 构建日志和工具链清单。`baseline-f40add6/` 存放第一次真机安装、启动、错误日志、蓝屏截图与 APK 检查结果。APK 在接收端用 `sha256sum` 复核。

| 验收项 | 结果 |
| --- | --- |
| Cocos 生成工程、Gradle 编译、APK 签名与包内检查 | PASS |
| Android 13 安装、冷启动 Activity、加载 Boot 场景 | PASS |
| 大披萨与底部四标签 | FAIL，详见首次构建与真机故障 |
| 用户视觉验收、真机手感 | NOT_RUN（待用户） |
