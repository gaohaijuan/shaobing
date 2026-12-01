# 生成 Pizza Baron 的 Play 上传密钥（只跑一次）。工作室 06 第 4 节 / 00 第 4 节：
# 上传密钥放仓库外保险库，密码随机生成、只以 DPAPI（当前 Windows 用户）加密保存，
# 不打印、不进日志、不进仓库。已存在就拒绝，避免覆盖 Play 已登记的证书。
param(
    [string]$Vault = 'C:\Vault\TengdaGames-PlayUpload\com.tengdagames.pizza',
    [string]$Jdk = 'E:\work\android\jdk\jdk-17.0.21+9',
    [string]$Alias = 'pizza-upload'
)
$ErrorActionPreference = 'Stop'
$store = Join-Path $Vault 'pizza-upload.p12'
if (Test-Path $store) { throw "Upload key already exists, refusing to overwrite: $store" }
New-Item -ItemType Directory -Force $Vault | Out-Null
$keytool = Join-Path $Jdk 'bin\keytool.exe'
$bytes = New-Object byte[] 24
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$pass = ([Convert]::ToBase64String($bytes) -replace '[+/=]', 'x')
try {
    ConvertFrom-SecureString (ConvertTo-SecureString $pass -AsPlainText -Force) | Set-Content -Encoding ASCII (Join-Path $Vault 'passphrase.dpapi')
    $env:PIZZA_KS_PASS = $pass
    & $keytool -genkeypair -storetype PKCS12 -keystore $store -alias $Alias -keyalg RSA -keysize 4096 -validity 10950 `
        -dname 'CN=Tengda Games, O=Tengda Games, C=CN' -storepass:env PIZZA_KS_PASS
    if ($LASTEXITCODE -ne 0) { throw "keytool genkeypair failed ($LASTEXITCODE)" }
    $cert = Join-Path $Vault 'pizza-upload-cert.der'
    & $keytool -exportcert -keystore $store -alias $Alias -storepass:env PIZZA_KS_PASS -file $cert
    if ($LASTEXITCODE -ne 0) { throw "keytool exportcert failed ($LASTEXITCODE)" }
    # 读回一次：确认 DPAPI 里存的密码能打开密钥库。
    $back = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR((Get-Content (Join-Path $Vault 'passphrase.dpapi') | ConvertTo-SecureString)))
    if ($back -ne $pass) { throw 'DPAPI read-back mismatch' }
    & $keytool -printcert -file $cert | Tee-Object -FilePath (Join-Path $Vault 'fingerprint.txt')
    Write-Host "UPLOAD KEY READY: $store (alias $Alias). Password is only in passphrase.dpapi (this Windows user)."
} finally {
    Remove-Item Env:PIZZA_KS_PASS -ErrorAction SilentlyContinue
    $pass = $null; $back = $null
}
