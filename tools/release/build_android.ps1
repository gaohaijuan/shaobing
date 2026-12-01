# Pizza Baron 安卓打包：同一份源码出 QA 包（.qa、测试广告位、调试签名）和正式 AAB（真实广告位、上传密钥签名）。
# 工作室 06、10b 第 13 节。Codex 或 Claude 在 Windows 跑：
#   powershell -ExecutionPolicy Bypass -File tools\release\build_android.ps1 -Ref master
# 做法：从中心仓库导出到 C:\work\android\pizza-release-<时间>（C:\work 是真文件夹；E 盘已停用）；
# google-services.json 只拷进这份导出，不进仓库；签名密码只在本进程环境变量里，结束即删。
param(
    [string]$Ref = 'master',
    [string]$Repo = 'ssh://dev@192.168.1.252:2222/home/dev/orca/projects/claude-work/shaobing',
    [string]$SshKey = 'C:/Users/Administrator/.ssh/orca_claude_251',
    [string]$Root = 'C:\work\android',
    [string]$Creator = 'C:\ProgramData\cocos\editors\Creator\3.8.8\CocosCreator.exe',
    [string]$Sdk = 'C:\Android\sdk',
    [string]$Ndk = 'C:\Android\sdk\ndk\28.2.13676358',
    [string]$Jdk = 'C:\work\android\jdk\jdk-17.0.21+9',
    [string]$GoogleServices = 'C:\work\secrets\pizza-baron\google-services.json',
    [string]$Vault = 'C:\Vault\TengdaGames-PlayUpload\com.tengdagames.pizza',
    [string]$Alias = 'pizza-upload',
    [string]$Bundletool = 'C:\work\android\tools\bundletool-all-1.18.3.jar',
    [string]$Handoff = 'C:\work\pizza-store\release',
    [switch]$SkipSymbols,
    # QA 包改用真实 AdMob 应用 ID（广告位仍是 Google 测试位，不产生真实流量）：
    # 欧洲同意表单按应用 ID 取，测试示例 ID 只会弹 Google 的示例表单，验不到我们在 AdMob 里建的那份。
    [switch]$QaRealAppId,
    # 已打好的导出目录（C:\work\android\pizza-release-<时间>）：跳过导出、Cocos 和 Gradle，只重新签名核包、交接。
    [string]$ReuseRun = ''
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
$ErrorActionPreference = 'Stop'
$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$run = Join-Path $Root "pizza-release-$stamp"
$src = Join-Path $run 'src'
$out = Join-Path $run 'out'
New-Item -ItemType Directory -Force $out | Out-Null
Start-Transcript -Path (Join-Path $out 'build.log') | Out-Null
$checks = New-Object System.Collections.ArrayList
function Check([string]$name, [bool]$ok, [string]$detail) {
    [void]$checks.Add([pscustomobject]@{ Check = $name; Result = $(if ($ok) { 'PASS' } else { 'FAIL' }); Detail = $detail })
    Write-Host ("[{0}] {1} {2}" -f $(if ($ok) { 'PASS' } else { 'FAIL' }), $name, $detail)
}
$java = Join-Path $Jdk 'bin\java.exe'
$keytool = Join-Path $Jdk 'bin\keytool.exe'
$readelf = Join-Path $Ndk 'toolchains\llvm\prebuilt\windows-x86_64\bin\llvm-readelf.exe'
try {
    foreach ($p in @($Creator, $Sdk, $Ndk, $Jdk, $GoogleServices, $Bundletool, (Join-Path $Vault 'pizza-upload.p12'), (Join-Path $Vault 'passphrase.dpapi'))) {
        if (-not (Test-Path $p)) { throw "Missing: $p" }
    }

    # 外部工具（git、Gradle、bundletool、keytool）会往 stderr 写进度；PowerShell 5 在 Stop 下把它当致命错误，
    # 所以从这里起改 Continue，每一步都看退出码或核对结果。
    $ErrorActionPreference = 'Continue'

    if ($ReuseRun) {
        $src = Join-Path $ReuseRun 'src'
        $proj = Join-Path $src 'build\android\proj'
        $commit = (git -C $src rev-parse HEAD).Trim()
        $appTs = Get-Content (Join-Path $src 'assets\scripts\config\app.ts') -Raw
        $version = [regex]::Match($appTs, "version:\s*'([0-9.]+)'").Groups[1].Value
        $code = [regex]::Match($appTs, 'versionCode:\s*(\d+)').Groups[1].Value
        Write-Host "REUSE $ReuseRun ($commit, $version/$code)"
    } else {
    # 1. 导出源码（只认这次的提交）。
    $env:GIT_SSH_COMMAND = "ssh -i $SshKey -o StrictHostKeyChecking=accept-new"
    git clone --quiet --depth 1 --branch $Ref $Repo $src
    if ($LASTEXITCODE -ne 0) { throw "git clone failed ($LASTEXITCODE)" }
    $commit = (git -C $src rev-parse HEAD).Trim()
    Write-Host "SOURCE $Ref = $commit"
    $appTs = Get-Content (Join-Path $src 'assets\scripts\config\app.ts') -Raw
    $version = [regex]::Match($appTs, "version:\s*'([0-9.]+)'").Groups[1].Value
    $code = [regex]::Match($appTs, 'versionCode:\s*(\d+)').Groups[1].Value
    Write-Host "VERSION $version ($code)"

    # 2. Firebase 配置只进这份导出。
    $gs = Get-Content $GoogleServices -Raw
    Check 'google-services has both packages' (($gs -match '"com\.tengdagames\.pizza"') -and ($gs -match '"com\.tengdagames\.pizza\.qa"')) ''
    Copy-Item $GoogleServices (Join-Path $src 'native\engine\android\app\google-services.json')

    if ($QaRealAppId) {
        $gf = Join-Path $src 'native\engine\android\app\build.gradle'
        $gt = Get-Content $gf -Raw -Encoding UTF8
        $gt = $gt -replace "admobAppId: 'ca-app-pub-3940256099942544~3347511713'", "admobAppId: 'ca-app-pub-9619339310682073~9743619804'"
        [IO.File]::WriteAllText($gf, $gt, (New-Object Text.UTF8Encoding $false))
        Write-Host 'QA uses the real AdMob app id (test ad units kept)'
    }

    # 3. Cocos 构建（非调试脚本），本机 SDK 路径只写进导出里的临时配置。
    $cfg = Get-Content (Join-Path $src 'settings\android.json') -Raw | ConvertFrom-Json
    $cfg.debug = $false
    $a = $cfg.packages.android
    $a | Add-Member -Force sdkPath ($Sdk -replace '\\', '/')
    $a | Add-Member -Force ndkPath ($Ndk -replace '\\', '/')
    $a | Add-Member -Force javaHome ($Jdk -replace '\\', '/')
    New-Item -ItemType Directory -Force (Join-Path $src 'temp') | Out-Null
    $cfgPath = Join-Path $src 'temp\android.release.json'
    [IO.File]::WriteAllText($cfgPath, ($cfg | ConvertTo-Json -Depth 20))
    $srcFwd = $src -replace '\\', '/'
    $t0 = Get-Date
    $p = Start-Process -FilePath $Creator -ArgumentList @('--project', $srcFwd, '--build', "configPath=$($cfgPath -replace '\\', '/')") -Wait -PassThru -NoNewWindow `
        -RedirectStandardOutput (Join-Path $out 'cocos.stdout.log') -RedirectStandardError (Join-Path $out 'cocos.stderr.log')
    Write-Host ("COCOS exit {0}, {1:N0}s" -f $p.ExitCode, ((Get-Date) - $t0).TotalSeconds)
    if ($p.ExitCode -ne 0 -and $p.ExitCode -ne 36) { throw "Cocos build failed ($($p.ExitCode)); see cocos.*.log" }
    $mainJs = Get-ChildItem (Join-Path $src 'build\android\data') -Recurse -Filter index.js | Where-Object { $_.FullName -match '\\assets\\main\\' } | Select-Object -First 1
    Check 'main bundle has scripts' ($mainJs -and $mainJs.Length -gt 100000) $(if ($mainJs) { "$($mainJs.Length) bytes" } else { 'index.js not found' })

    # 4. 去掉 Cocos 写进 gradle.properties 的调试密钥，改由环境变量给上传密钥。
    $proj = Join-Path $src 'build\android\proj'
    $gp = Join-Path $proj 'gradle.properties'
    (Get-Content $gp) | Where-Object { $_ -notmatch '^\s*RELEASE_(STORE_FILE|STORE_PASSWORD|KEY_ALIAS|KEY_PASSWORD)\s*=' } | Set-Content -Encoding ASCII $gp
    $pass = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR((Get-Content (Join-Path $Vault 'passphrase.dpapi') | ConvertTo-SecureString)))
    $env:ORG_GRADLE_PROJECT_RELEASE_STORE_FILE = (Join-Path $Vault 'pizza-upload.p12') -replace '\\', '/'
    $env:ORG_GRADLE_PROJECT_RELEASE_STORE_PASSWORD = $pass
    $env:ORG_GRADLE_PROJECT_RELEASE_KEY_ALIAS = $Alias
    $env:ORG_GRADLE_PROJECT_RELEASE_KEY_PASSWORD = $pass
    $pass = $null
    $env:JAVA_HOME = $Jdk
    $env:ANDROID_HOME = $Sdk

    # 5. Gradle：正式 AAB + QA 包。
    Push-Location $proj
    $t0 = Get-Date
    cmd /c "gradlew.bat bundleRelease assembleDebug --no-daemon --max-workers=4 --console=plain > `"$out\gradle.log`" 2>&1"
    $gExit = $LASTEXITCODE
    Write-Host ("GRADLE exit {0}, {1:N0}s" -f $gExit, ((Get-Date) - $t0).TotalSeconds)
    if ($gExit -ne 0) { Pop-Location; throw 'Gradle failed; see gradle.log' }
    if (-not $SkipSymbols) {
        # 原生符号上传失败不挡出包，只记下来（崩溃仍能收到，只是原生栈没有函数名）。
        cmd /c "gradlew.bat uploadCrashlyticsSymbolFileRelease --no-daemon --max-workers=4 --console=plain > `"$out\symbols.log`" 2>&1"
        Check 'crashlytics native symbols uploaded' ($LASTEXITCODE -eq 0) 'symbols.log'
    }
    Pop-Location
    foreach ($n in 'ORG_GRADLE_PROJECT_RELEASE_STORE_PASSWORD', 'ORG_GRADLE_PROJECT_RELEASE_KEY_PASSWORD') { Remove-Item "Env:$n" -ErrorAction SilentlyContinue }

    }
    $aabSrc = Get-ChildItem (Join-Path $proj 'build') -Recurse -Filter *-release.aab | Select-Object -First 1
    $apkSrc = Get-ChildItem (Join-Path $proj 'build') -Recurse -Filter *-debug.apk | Select-Object -First 1
    if (-not $aabSrc -or -not $apkSrc) { throw 'AAB or QA APK not found' }
    $base = "pizza-baron-v$version-$code"
    $aab = Join-Path $out "$base-play-upload-signed.aab"
    $qa = Join-Path $out "$base-qa.apk"
    Copy-Item $aabSrc.FullName $aab
    Copy-Item $apkSrc.FullName $qa

    # 6. 核包（10b 第 13 节，对着构建出的清单查）。
    $certFile = Join-Path $Vault 'pizza-upload-cert.der'
    $want = ([regex]::Match((& $keytool -printcert -file $certFile | Out-String), 'SHA256:\s*([0-9A-F:]+)')).Groups[1].Value
    $got = ([regex]::Match((& $keytool -printcert -jarfile $aab | Out-String), 'SHA256:\s*([0-9A-F:]+)')).Groups[1].Value
    Check 'AAB signed with upload key' ($want -and $got -eq $want) "SHA256 $got"
    & $java -jar $Bundletool dump manifest --bundle $aab > (Join-Path $out 'release-manifest.xml')
    $m = Get-Content (Join-Path $out 'release-manifest.xml') -Raw
    Check 'release package name' ($m -match 'package="com\.tengdagames\.pizza"') ''
    Check "release versionCode $code" ($m -match "android:versionCode=""$code""") ''
    Check 'release not debuggable / testOnly' (($m -notmatch 'debuggable="true"') -and ($m -notmatch 'testOnly')) ''
    Check 'release real AdMob app id' (($m -match 'ca-app-pub-9619339310682073~9743619804') -and ($m -notmatch '3940256099942544')) ''
    Check 'analytics + crashlytics off in manifest' (($m -match 'firebase_analytics_collection_enabled"\s+android:value="false"') -and ($m -match 'firebase_crashlytics_collection_enabled"\s+android:value="false"')) ''
    Check 'MobileAdsInitProvider removed' ($m -notmatch 'MobileAdsInitProvider') ''
    Check 'no cleartext' ($m -match 'usesCleartextTraffic="false"') ''
    Check 'no BILLING permission' ($m -notmatch 'com\.android\.vending\.BILLING') ''
    $perm = ([regex]::Matches($m, 'uses-permission[^>]*android:name="([^"]+)"') | ForEach-Object { $_.Groups[1].Value }) -join ', '
    # 10b 第 13 节其余几条：targetSdk、权限白名单、带 intent-filter 的组件显式 exported、没有旧 play:core。
    $tsdk = [int]([regex]::Match($m, 'android:targetSdkVersion="(\d+)"').Groups[1].Value)
    Check 'targetSdk >= 36' ($tsdk -ge 36) "targetSdk $tsdk"
    $allowed = '^(android\.permission\.(INTERNET|ACCESS_NETWORK_STATE|ACCESS_WIFI_STATE|VIBRATE|WAKE_LOCK|FOREGROUND_SERVICE|RECEIVE_BOOT_COMPLETED|POST_NOTIFICATIONS)|com\.google\.android\.gms\.permission\.AD_ID|android\.permission\.ACCESS_ADSERVICES_[A-Z_]+|com\.google\.android\.c2dm\.permission\.RECEIVE|com\.google\.android\.finsky\.permission\.BIND_GET_INSTALL_REFERRER_SERVICE|[a-z.]+\.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION)$'
    $extra = @(($perm -split ', ') | Where-Object { $_ -and $_ -notmatch $allowed })
    Check 'permissions within allowlist' ($extra.Count -eq 0) $(if ($extra.Count) { $extra -join ', ' } else { 'ok' })
    $noExported = @([regex]::Matches($m, '<(activity|service|receiver|provider)\b[^>]*>(?:(?!</\1>).)*?<intent-filter', 'Singleline') | Where-Object { $_.Value -notmatch 'android:exported=' })
    Check 'intent-filter components declare exported' ($noExported.Count -eq 0) "$($noExported.Count) missing"
    Write-Host "PERMISSIONS $perm"
    & $java -jar $Bundletool dump resources --bundle $aab --resource string/admob_rewarded --values > (Join-Path $out 'release-ad-unit.txt') 2>&1
    $unit = Get-Content (Join-Path $out 'release-ad-unit.txt') -Raw
    Check 'release rewarded unit is real' (($unit -match 'ca-app-pub-9619339310682073/9723051466') -and ($unit -notmatch '3940256099942544')) ''

    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [IO.Compression.ZipFile]::OpenRead($aab)
    $entries = $zip.Entries | ForEach-Object { $_.FullName }
    Check 'no legacy play:core' (-not ($entries | Where-Object { $_ -match 'com/google/android/play/core/' })) ''
    Check 'no keystore / key files in AAB' (-not ($entries | Where-Object { $_ -match '\.(p12|jks|keystore|pem|pk8)$' })) ''
    Check 'both ABIs present' ((($entries -match '^base/lib/arm64-v8a/').Count -gt 0) -and (($entries -match '^base/lib/armeabi-v7a/').Count -gt 0)) ''
    $soDir = Join-Path $out 'so-arm64'
    New-Item -ItemType Directory -Force $soDir | Out-Null
    $zip.Entries | Where-Object { $_.FullName -match '^base/lib/arm64-v8a/.+\.so$' } | ForEach-Object {
        [IO.Compression.ZipFileExtensions]::ExtractToFile($_, (Join-Path $soDir $_.Name), $true)
    }
    $zip.Dispose()
    $bad = @()
    foreach ($so in Get-ChildItem $soDir -Filter *.so) {
        $loads = & $readelf -lW $so.FullName | Select-String '^\s*LOAD'
        foreach ($l in $loads) { if (($l -split '\s+')[-1] -notmatch '^0x(4000|10000)$') { $bad += $so.Name; break } }
    }
    Check '16 KB page alignment (arm64)' ($bad.Count -eq 0) $(if ($bad.Count) { $bad -join ', ' } else { "$((Get-ChildItem $soDir -Filter *.so).Count) libs" })
    Remove-Item -Recurse -Force $soDir

    $aapt = Get-ChildItem (Join-Path $Sdk 'build-tools') -Recurse -Filter aapt2.exe | Sort-Object FullName -Descending | Select-Object -First 1
    $badging = & $aapt.FullName dump badging $qa | Out-String
    Check 'QA package is .qa' ($badging -match "package: name='com\.tengdagames\.pizza\.qa'") ''
    if (-not $QaRealAppId) { Check 'QA uses test AdMob id only' (($badging -notmatch '9619339310682073') ) 'badging' }

    # 正式包冒烟用：签名 AAB 转通用 APK（调试证书签，只装模拟器/真机，不上传）。
    $dbg = Join-Path $env:USERPROFILE '.android\debug.keystore'
    $apks = Join-Path $out "$base-release-universal.apks"
    & $java -jar $Bundletool build-apks --bundle $aab --output $apks --mode universal --ks $dbg --ks-key-alias androiddebugkey --ks-pass pass:android --key-pass pass:android --overwrite
    if ($LASTEXITCODE -eq 0) {
        $z = [IO.Compression.ZipFile]::OpenRead($apks)
        $u = $z.Entries | Where-Object { $_.Name -eq 'universal.apk' }
        [IO.Compression.ZipFileExtensions]::ExtractToFile($u, (Join-Path $out "$base-release-universal.apk"), $true)
        $z.Dispose(); Remove-Item $apks
    }
    Check 'universal APK from signed AAB' (Test-Path (Join-Path $out "$base-release-universal.apk")) ''

    # 7. 哈希、大小、交接目录。
    $files = Get-ChildItem $out -File | Where-Object { $_.Extension -in '.aab', '.apk' }
    $sums = $files | ForEach-Object { '{0}  {1}  {2}' -f (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower(), $_.Length, $_.Name }
    $sums | Set-Content -Encoding ASCII (Join-Path $out 'SHA256SUMS.txt')
    $checks | Format-Table -AutoSize | Out-String -Width 200 | Set-Content -Encoding UTF8 (Join-Path $out 'checks.txt')
    @("source $Ref $commit", "version $version ($code)", "upload cert SHA256 $want", "permissions $perm") + $sums | Set-Content -Encoding UTF8 (Join-Path $out 'summary.txt')
    $dest = Join-Path $Handoff "$version-$code"
    New-Item -ItemType Directory -Force $dest | Out-Null
    Copy-Item (Join-Path $out '*') $dest -Recurse -Force
    Write-Host ''
    Get-Content (Join-Path $out 'summary.txt')
    $fails = @($checks | Where-Object { $_.Result -eq 'FAIL' })
    Write-Host ("CHECKS {0} pass, {1} fail. OUT {2}  HANDOFF {3}" -f ($checks.Count - $fails.Count), $fails.Count, $out, $dest)
    if ($fails.Count) { Write-Host 'BUILD_DONE_WITH_FAILURES' } else { Write-Host 'BUILD_OK' }
} catch {
    Write-Host "BUILD_ERROR $($_.Exception.Message)"
} finally {
    foreach ($n in 'ORG_GRADLE_PROJECT_RELEASE_STORE_FILE', 'ORG_GRADLE_PROJECT_RELEASE_STORE_PASSWORD', 'ORG_GRADLE_PROJECT_RELEASE_KEY_ALIAS', 'ORG_GRADLE_PROJECT_RELEASE_KEY_PASSWORD', 'GIT_SSH_COMMAND') {
        Remove-Item "Env:$n" -ErrorAction SilentlyContinue
    }
    Stop-Transcript | Out-Null
}

} finally {
    if ($useLock) { powershell -NoProfile -ExecutionPolicy Bypass -File $lockTool release pizza }
}
