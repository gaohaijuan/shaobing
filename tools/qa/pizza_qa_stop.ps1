# 测完：关 Edge 测试窗口、转发和本次起的 18766 服务（8766 是喷喷小龙的，不能关）。
# Edge 的子进程会晚一点退出：反复关到一个不剩（最多约 5 秒）。
for ($i = 0; $i -lt 10; $i++) {
    $left = @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*_qa-profile\pizza*' })
    if ($left.Count -eq 0) { break }
    $left | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Milliseconds 500
}
"edge left=" + @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*_qa-profile\pizza*' }).Count
Get-CimInstance Win32_Process -Filter "Name='ssh.exe'" | Where-Object { $_.CommandLine -like '*9334:127.0.0.1:9334*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force; "tunnel stopped $($_.ProcessId)" }
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'http.server 18766' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force; "server stopped $($_.ProcessId)" }
'QA_STOPPED'
