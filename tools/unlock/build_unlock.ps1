# 全解锁测试包（制作人 2026-11-30）：网页试玩版 + 桌面一个双击即玩的快捷方式（图标是定版 logo A），
# 安卓 APK（包名 .unlock、测试广告位、没有 Firebase）只放交接目录，不放桌面（制作人：“不要给我 apk 包”）。UnlockDebug.ts 只拷进这份导出，正式包和 QA 包的源码里没有它。
#   powershell -ExecutionPolicy Bypass -File tools\unlock\build_unlock.ps1 -Ref master
param(
    [string]$Ref = 'master',
    [string]$Repo = 'ssh://dev@192.168.1.252:2222/home/dev/orca/projects/claude-work/shaobing',
    [string]$SshKey = 'C:/Users/Administrator/.ssh/orca_claude_251',
    [string]$Root = 'C:\work\android',
    [string]$Creator = 'C:\ProgramData\cocos\editors\Creator\3.8.8\CocosCreator.exe',
    [string]$Sdk = 'C:\Android\sdk',
    [string]$Ndk = 'C:\Android\sdk\ndk\28.2.13676358',
    [string]$Jdk = 'C:\work\android\jdk\jdk-17.0.21+9',
    [string]$PlayRoot = 'C:\work\shaobing-play',
    [string]$GameName = '披萨首富',
    [string]$ApkDir = 'C:\work\pizza-store\release\unlock',
    [switch]$SkipApk,
    [switch]$SkipWeb
)
# 本进程降为 BelowNormal。打包锁（制作人 2026-11-30 设、后来取消）：C:\work\_tools 下有锁脚本才排队，没有就直接打。
$lockTool = 'C:\work\_tools\buildlock.ps1'
$useLock = Test-Path $lockTool
(Get-Process -Id $PID).PriorityClass = 'BelowNormal'
if ($useLock) {
    # 等锁的子进程可能被别的会话误杀；没真拿到锁就退出，不能接着打包（2026-11-30 曾因此在 candy-house 持锁时开打）。
    $lockOut = powershell -NoProfile -ExecutionPolicy Bypass -File $lockTool acquire pizza | Out-String
    if ($lockOut -notmatch 'ACQUIRED by pizza') { Write-Output $lockOut; Write-Output 'BUILD_ERROR lock not acquired'; exit 2 }
}
try {
$ErrorActionPreference = 'Continue'
$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$run = Join-Path $Root "pizza-unlock-$stamp"
$src = Join-Path $run 'src'
$out = Join-Path $run 'out'
New-Item -ItemType Directory -Force $out | Out-Null
$desktop = [Environment]::GetFolderPath('Desktop')
function Fail([string]$m) { Write-Host "UNLOCK_ERROR $m"; throw $m }
function Run-Cocos([string]$cfg, [string]$tag) {
    $p = Start-Process -FilePath $Creator -ArgumentList @('--project', ($src -replace '\\', '/'), '--build', "configPath=$($cfg -replace '\\', '/')") -Wait -PassThru -NoNewWindow `
        -RedirectStandardOutput (Join-Path $out "cocos-$tag.stdout.log") -RedirectStandardError (Join-Path $out "cocos-$tag.stderr.log")
    Write-Host "COCOS $tag exit $($p.ExitCode)"
    if ($p.ExitCode -ne 0 -and $p.ExitCode -ne 36) { Fail "Cocos $tag build failed ($($p.ExitCode))" }
}

$env:GIT_SSH_COMMAND = "ssh -i $SshKey -o StrictHostKeyChecking=accept-new"
git clone --quiet --depth 1 --branch $Ref $Repo $src
if ($LASTEXITCODE -ne 0) { Fail 'git clone failed' }
Remove-Item Env:GIT_SSH_COMMAND
$commit = (git -C $src rev-parse --short HEAD).Trim()
$appTs = Get-Content (Join-Path $src 'assets\scripts\config\app.ts') -Raw
$version = [regex]::Match($appTs, "version:\s*'([0-9.]+)'").Groups[1].Value
Write-Host "SOURCE $Ref $commit VERSION $version"

Copy-Item (Join-Path $src 'tools\unlock\UnlockDebug.ts') (Join-Path $src 'assets\scripts\view\UnlockDebug.ts')
New-Item -ItemType Directory -Force (Join-Path $src 'temp') | Out-Null

if (-not $SkipWeb) {
    Run-Cocos (Join-Path $src 'settings\web-mobile.json') 'web'
    $build = Join-Path $src 'build\web-mobile'
    if (-not (Test-Path (Join-Path $build 'index.html'))) { Fail 'web build has no index.html' }
    $webDir = Join-Path $PlayRoot 'web_unlock'
    # 旧的网页版直接永久删除（主人规矩：不留待删除目录）。
    if (Test-Path $webDir) { Remove-Item $webDir -Recurse -Force }
    Copy-Item $build $webDir -Recurse
    # 测试窗口标题写游戏名（基准 01：Windows 试玩窗口要标清是哪个游戏），不用 Cocos 默认的“Cocos Creator | shaobing”。
    $index = Join-Path $webDir 'index.html'
    [IO.File]::WriteAllText($index, ([IO.File]::ReadAllText($index) -replace '<title>[^<]*</title>', "<title>$GameName 全解锁测试</title>"), (New-Object Text.UTF8Encoding $false))
    # 全解锁网页版用自己的端口（8766），存档和普通试玩版（8765）互不影响。
    $launch = (Get-Content (Join-Path $PlayRoot 'launch.ps1') -Raw -Encoding UTF8) -replace "Join-Path \`$root 'web'", "Join-Path `$root 'web_unlock'" -replace '8765', '8766'
    [IO.File]::WriteAllText((Join-Path $PlayRoot 'launch_unlock.ps1'), $launch, (New-Object Text.UTF8Encoding $true))
    # 双击不弹命令行：快捷方式指向 wscript，VBS 以隐藏窗口跑启动脚本（起服务 + 开浏览器）。
    $vbs = "Set sh = CreateObject(`"WScript.Shell`")`r`nsh.Run `"powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"`"$PlayRoot\launch_unlock.ps1`"`"`", 0, False`r`n"
    [IO.File]::WriteAllText((Join-Path $PlayRoot 'start_unlock.vbs'), $vbs, (New-Object Text.UnicodeEncoding $false, $true))
    $ico = Join-Path $PlayRoot 'pizza_baron.ico'
    Copy-Item (Join-Path $src 'store\icon\pizza_baron.ico') $ico -Force
    # 桌面上披萨只留这一个快捷方式：旧的全解锁、旧的“卖烧饼”试玩都挪到待删除。
    Get-ChildItem $desktop -Filter '*.lnk' | Where-Object { $_.Name -like "$GameName*" -or $_.Name -like '卖烧饼*' } | Remove-Item -Force
    $ws = New-Object -ComObject WScript.Shell
    $lnk = $ws.CreateShortcut((Join-Path $desktop "$GameName $version 全解锁.lnk"))
    $lnk.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
    $lnk.Arguments = "`"$PlayRoot\start_unlock.vbs`""
    $lnk.WorkingDirectory = $PlayRoot
    $lnk.IconLocation = "$ico,0"
    $lnk.Save()
    ie4uinit.exe -show
    Write-Host "WEB_OK $webDir"
}

if (-not $SkipApk) {
    $gradleFile = Join-Path $src 'native\engine\android\app\build.gradle'
    $g = Get-Content $gradleFile -Raw -Encoding UTF8
    if ($g -notmatch "applicationIdSuffix '\.qa'") { Fail 'debug applicationIdSuffix not found' }
    [IO.File]::WriteAllText($gradleFile, ($g -replace "applicationIdSuffix '\.qa'", "applicationIdSuffix '.unlock'"), (New-Object Text.UTF8Encoding $false))
    $cfg = Get-Content (Join-Path $src 'settings\android.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    $cfg.name = 'Pizza Baron (全解锁)'
    $a = $cfg.packages.android
    $a | Add-Member -Force sdkPath ($Sdk -replace '\\', '/')
    $a | Add-Member -Force ndkPath ($Ndk -replace '\\', '/')
    $a | Add-Member -Force javaHome ($Jdk -replace '\\', '/')
    $cfgPath = Join-Path $src 'temp\android.unlock.json'
    [IO.File]::WriteAllText($cfgPath, ($cfg | ConvertTo-Json -Depth 20), (New-Object Text.UTF8Encoding $false))
    Run-Cocos $cfgPath 'android'
    $env:JAVA_HOME = $Jdk
    $env:ANDROID_HOME = $Sdk
    Push-Location (Join-Path $src 'build\android\proj')
    cmd /c "gradlew.bat assembleDebug --no-daemon --console=plain > `"$out\gradle.log`" 2>&1"
    $ge = $LASTEXITCODE
    Pop-Location
    if ($ge -ne 0) { Fail 'gradle assembleDebug failed; see gradle.log' }
    $apk = Get-ChildItem (Join-Path $src 'build\android\proj\build') -Recurse -Filter *-debug.apk | Select-Object -First 1
    if (-not $apk) { Fail 'APK not found' }
    $aapt = Get-ChildItem (Join-Path $Sdk 'build-tools') -Recurse -Filter aapt2.exe | Sort-Object FullName -Descending | Select-Object -First 1
    $badge = & $aapt.FullName dump badging $apk.FullName | Out-String
    if ($badge -notmatch "package: name='com\.tengdagames\.pizza\.unlock'") { Fail 'package is not .unlock' }
    if ($badge -match '9619339310682073') { Fail 'unlock APK carries the real AdMob id' }
    # 交接目录只留最新一个全解锁包，旧的直接永久删除。
    New-Item -ItemType Directory -Force $ApkDir | Out-Null
    Get-ChildItem $ApkDir -Filter '*.apk' | Remove-Item -Force
    $name = "$GameName $version 全解锁.apk"
    Copy-Item $apk.FullName (Join-Path $ApkDir $name)
    $hash = (Get-FileHash (Join-Path $ApkDir $name) -Algorithm SHA256).Hash.ToLower()
    Write-Host "APK_OK $ApkDir\$name $((Get-Item (Join-Path $ApkDir $name)).Length) bytes sha256 $hash"
}
Write-Host "UNLOCK_DONE commit $commit out $out"

} catch {
    Write-Host "UNLOCK_ERROR $($_.Exception.Message)"
} finally {
    if ($useLock) { powershell -NoProfile -ExecutionPolicy Bypass -File $lockTool release pizza }
}
