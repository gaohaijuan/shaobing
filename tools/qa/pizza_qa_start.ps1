# 披萨本机测试（基准 01 第 5.2 节）：起本机服务 18766，Edge 应用窗口静音打开全解锁包 ?debug=1，
# 调试端口 9334，窗口最小化（不隐藏、不抢焦点），再用 ssh -R 把 9334 转到 252。
$ErrorActionPreference = 'Stop'
$port = 9334
$profile = 'C:\work\_qa-profile\pizza'
& C:/work/shaobing-play/launch_unlock.ps1 -ServerOnly | Out-Host
$edge = @('C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', 'C:\Program Files\Microsoft\Edge\Application\msedge.exe') | Where-Object { Test-Path $_ } | Select-Object -First 1
New-Item -ItemType Directory -Force $profile | Out-Null
$args = @("--app=http://127.0.0.1:18766/?debug=1", '--mute-audio', "--remote-debugging-port=$port", "--user-data-dir=$profile",
    '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
    # 4K 200% 屏上统一 340x736 逻辑像素（约占屏高 70%），不加 --force-device-scale-factor（主人 2026-12-02，基准 01 第 5.2 节）。
    '--window-size=340,736', '--no-first-run', '--no-default-browser-check',
    # 不让 Edge 拿 Windows 账号自动登录、弹“正在同步浏览数据”挡主人屏幕（基准 01，2026-12-02）。
    '--disable-sync', '--disable-features=msImplicitSignin,msSignInPromo,msEdgeSyncConsent')
# 直接以最小化启动：Edge 不会成为前台窗口，不抢主人的键盘焦点（狗腿子 2026-12-02，基准 01）。
# 最小化时 Cocos 不出帧：252 上 drive.js 先注入 keepalive 再刷新页面，窗口全程保持最小化（基准 01，2026-12-02）。
Add-Type -Namespace QA -Name Win -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr h, int c); [DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(System.IntPtr h);'
$prevFg = [QA.Win]::GetForegroundWindow()
Start-Process -FilePath $edge -ArgumentList $args -WindowStyle Minimized | Out-Null
$hwnd = [IntPtr]::Zero
for ($i = 0; $i -lt 60 -and $hwnd -eq [IntPtr]::Zero; $i++) {
    Start-Sleep -Milliseconds 250
    $ids = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*_qa-profile\pizza*' } | ForEach-Object { $_.ProcessId }
    $w = Get-Process -Id $ids -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero } | Select-Object -First 1
    if ($w) { $hwnd = $w.MainWindowHandle; $title = $w.MainWindowTitle }
}
if ($hwnd -eq [IntPtr]::Zero) { 'QA_ERROR no edge window'; exit 1 }
# 6 = SW_MINIMIZE：最小化并把前台交给下一个窗口；7 只最小化、前台仍是 Edge（2026-12-02 实测抢了焦点）。
[void][QA.Win]::ShowWindow($hwnd, 6)
Start-Sleep -Milliseconds 200
if ([QA.Win]::GetForegroundWindow() -eq $hwnd -and $prevFg -ne [IntPtr]::Zero) { [void][QA.Win]::SetForegroundWindow($prevFg) }
"FOREGROUND_IS_EDGE=" + ([QA.Win]::GetForegroundWindow() -eq $hwnd)
"EDGE_MINIMIZED hwnd=$hwnd title=$title"
# 调试端口转到 252（后台，不开窗口）。
# 参数要写成一整串、用 ssh 全路径：数组形式在 Start-Process 里起不来（2026-12-02 实测 TUNNEL_PID 为空）。
$sshExe = (Get-Command ssh).Source
$ssh = Start-Process -FilePath $sshExe -ArgumentList "-N -o BatchMode=yes -o ExitOnForwardFailure=yes -i C:/Users/Administrator/.ssh/orca_claude_251 -p 2222 -R ${port}:127.0.0.1:${port} dev@192.168.1.252" -WindowStyle Hidden -PassThru
"TUNNEL_PID=$($ssh.Id)"
