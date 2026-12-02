# 测完：关 Edge 测试窗口、转发和本次起的 8766 服务。
Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*_qa-profile\pizza*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Get-CimInstance Win32_Process -Filter "Name='ssh.exe'" | Where-Object { $_.CommandLine -like '*9334:127.0.0.1:9334*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force; "tunnel stopped $($_.ProcessId)" }
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'http.server 8766' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force; "server stopped $($_.ProcessId)" }
'QA_STOPPED'
