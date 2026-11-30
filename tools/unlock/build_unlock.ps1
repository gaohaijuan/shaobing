# 全解锁测试包（制作人 2026-11-30）：安卓 APK（包名 .unlock、测试广告位、没有 Firebase）+ 网页试玩版，
# 放到桌面。UnlockDebug.ts 只拷进这份导出，正式包和 QA 包的源码里没有它。
#   powershell -ExecutionPolicy Bypass -File tools\unlock\build_unlock.ps1 -Ref master
param(
    [string]$Ref = 'master',
    [string]$Repo = 'ssh://dev@192.168.1.252:2222/home/dev/orca/projects/claude-work/shaobing',
    [string]$SshKey = 'C:/Users/Administrator/.ssh/orca_claude_251',
    [string]$Root = 'E:\work\android',
    [string]$Creator = 'C:\ProgramData\cocos\editors\Creator\3.8.8\CocosCreator.exe',
    [string]$Sdk = 'E:\Android\sdk',
    [string]$Ndk = 'E:\Android\sdk\ndk\28.2.13676358',
    [string]$Jdk = 'E:\work\android\jdk\jdk-17.0.21+9',
    [string]$PlayRoot = 'E:\work\shaobing-play',
    [string]$GameName = '披萨首富',
    [switch]$SkipApk,
    [switch]$SkipWeb
)
$ErrorActionPreference = 'Continue'
$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$day = Get-Date -Format 'yyyy-MM-dd'
$run = Join-Path $Root "pizza-unlock-$stamp"
$src = Join-Path $run 'src'
$out = Join-Path $run 'out'
$trash = "E:\_待删除\$day"
New-Item -ItemType Directory -Force $out | Out-Null
$desktop = [Environment]::GetFolderPath('Desktop')
function Fail([string]$m) { Write-Host "UNLOCK_ERROR $m"; exit 1 }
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
    if (Test-Path $webDir) { New-Item -ItemType Directory -Force $trash | Out-Null; Move-Item $webDir (Join-Path $trash "web_unlock_$stamp") }
    Copy-Item $build $webDir -Recurse
    # 全解锁网页版用自己的端口（8766），存档和普通试玩版（8765）互不影响。
    $launch = (Get-Content (Join-Path $PlayRoot 'launch.ps1') -Raw -Encoding UTF8) -replace "Join-Path \`$root 'web'", "Join-Path `$root 'web_unlock'" -replace '8765', '8766'
    [IO.File]::WriteAllText((Join-Path $PlayRoot 'launch_unlock.ps1'), $launch, (New-Object Text.UTF8Encoding $true))
    $bat = "@echo off`r`npowershell -NoProfile -ExecutionPolicy Bypass -File `"%~dp0launch_unlock.ps1`"`r`n"
    [IO.File]::WriteAllText((Join-Path $PlayRoot 'start_unlock.bat'), $bat, (New-Object Text.ASCIIEncoding))
    Get-ChildItem $desktop -Filter "$GameName*全解锁*试玩.lnk" | ForEach-Object { New-Item -ItemType Directory -Force $trash | Out-Null; Move-Item $_.FullName $trash -Force }
    $ws = New-Object -ComObject WScript.Shell
    $lnk = $ws.CreateShortcut((Join-Path $desktop "$GameName $version 全解锁 试玩.lnk"))
    $lnk.TargetPath = Join-Path $PlayRoot 'start_unlock.bat'
    $lnk.WorkingDirectory = $PlayRoot
    $lnk.IconLocation = Join-Path $PlayRoot 'shaobing.ico'
    $lnk.Save()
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
    cmd /c "gradlew.bat assembleDebug --console=plain > `"$out\gradle.log`" 2>&1"
    $ge = $LASTEXITCODE
    Pop-Location
    if ($ge -ne 0) { Fail 'gradle assembleDebug failed; see gradle.log' }
    $apk = Get-ChildItem (Join-Path $src 'build\android\proj\build') -Recurse -Filter *-debug.apk | Select-Object -First 1
    if (-not $apk) { Fail 'APK not found' }
    $aapt = Get-ChildItem (Join-Path $Sdk 'build-tools') -Recurse -Filter aapt2.exe | Sort-Object FullName -Descending | Select-Object -First 1
    $badge = & $aapt.FullName dump badging $apk.FullName | Out-String
    if ($badge -notmatch "package: name='com\.tengdagames\.pizza\.unlock'") { Fail 'package is not .unlock' }
    if ($badge -match '9619339310682073') { Fail 'unlock APK carries the real AdMob id' }
    # 桌面只留披萨最新一个包，旧的挪到 E:\_待删除\<日期>\。
    Get-ChildItem $desktop -Filter "$GameName*.apk" | ForEach-Object { New-Item -ItemType Directory -Force $trash | Out-Null; Move-Item $_.FullName $trash -Force }
    $name = "$GameName $version 全解锁.apk"
    Copy-Item $apk.FullName (Join-Path $desktop $name)
    Copy-Item $apk.FullName (Join-Path $out $name)
    $hash = (Get-FileHash (Join-Path $desktop $name) -Algorithm SHA256).Hash.ToLower()
    Write-Host "APK_OK $desktop\$name $((Get-Item (Join-Path $desktop $name)).Length) bytes sha256 $hash"
}
Write-Host "UNLOCK_DONE commit $commit out $out"
