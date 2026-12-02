# 显示或最小化测试窗口：-Cmd 4 不抢焦点地显示（SW_SHOWNOACTIVATE），-Cmd 7 最小化（SW_SHOWMINNOACTIVE）。
# win-orca 上最小化的 Edge 每秒只出 1–2 帧、Cocos 启动卡黑屏（2026-12-02 实测，基准参数都带了），
# 所以操控前先 -Cmd 4，测完 -Cmd 7。
param([int]$Cmd = 4)
Add-Type -Namespace QA -Name Win -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr h, int c);'
$ids = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*_qa-profile\pizza*' } | ForEach-Object { $_.ProcessId }
$w = Get-Process -Id $ids -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero } | Select-Object -First 1
[void][QA.Win]::ShowWindow($w.MainWindowHandle, $Cmd)
"SHOWWINDOW $Cmd $($w.MainWindowHandle)"
