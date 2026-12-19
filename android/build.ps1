# 豆芽HTML编辑器 · Android APK 构建脚本（手工流水线，不需要 Gradle）
#
# 依赖：JDK 17、Android SDK（platforms;android-34、build-tools;34.0.0）
# 用法：
#   $env:JAVA_HOME        = 'C:\path\to\jdk-17'          # 必填（或用 PATH 里的 java）
#   $env:ANDROID_SDK_ROOT = 'C:\path\to\android-sdk'     # 必填
#   powershell -ExecutionPolicy Bypass -File .\build.ps1
$ErrorActionPreference = 'Stop'

$sdk = $env:ANDROID_SDK_ROOT
if (-not $sdk) { $sdk = $env:ANDROID_HOME }
if (-not $sdk) { throw '请先设置环境变量 ANDROID_SDK_ROOT 指向 Android SDK 目录' }
if (-not $env:JAVA_HOME -and (Get-Command javac -ErrorAction SilentlyContinue)) {
    $env:JAVA_HOME = Split-Path -Parent (Split-Path -Parent (Get-Command javac).Source)
}
if (-not $env:JAVA_HOME) { throw '请先设置环境变量 JAVA_HOME 指向 JDK 17' }

$buildTools = Get-ChildItem (Join-Path $sdk 'build-tools') -Directory |
    Sort-Object { [version]($_.Name -replace '[^0-9.]', '') } -Descending | Select-Object -First 1
if (-not $buildTools) { throw "在 $sdk\build-tools 下没有找到 build-tools" }
$BT = $buildTools.FullName
$PLATFORM = Join-Path $sdk 'platforms\android-34\android.jar'
if (-not (Test-Path $PLATFORM)) { throw "缺少 platforms;android-34（$PLATFORM）" }

$env:PATH = (Join-Path $env:JAVA_HOME 'bin') + ';' + $env:PATH

$proj = $PSScriptRoot
$app = Join-Path $proj 'app'
$out = Join-Path $proj 'build'
$res = Join-Path $app 'res'
$assets = Join-Path $app 'assets'

Write-Host "== 清理输出 ==" -ForegroundColor Cyan
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory -Force -Path $out, "$out\gen", "$out\classes", "$out\dex" | Out-Null

Write-Host "== aapt2 compile 资源 ==" -ForegroundColor Cyan
& "$BT\aapt2.exe" compile --dir $res -o "$out\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 compile 失败' }

Write-Host "== aapt2 link 生成 APK 骨架 ==" -ForegroundColor Cyan
& "$BT\aapt2.exe" link -o "$out\base-unsigned.apk" `
    -I $PLATFORM `
    --manifest "$app\AndroidManifest.xml" `
    -A $assets `
    --java "$out\gen" `
    --min-sdk-version 21 --target-sdk-version 34 `
    --version-code 1 --version-name 1.0.0 `
    --auto-add-overlay `
    "$out\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 link 失败' }

Write-Host "== javac 编译 Java 源码 ==" -ForegroundColor Cyan
$javas = @()
$javas += Get-ChildItem -Path (Join-Path $app 'java') -Recurse -Filter *.java | ForEach-Object { $_.FullName }
$javas += Get-ChildItem -Path "$out\gen" -Recurse -Filter *.java | ForEach-Object { $_.FullName }
& "$env:JAVA_HOME\bin\javac.exe" -encoding UTF-8 -source 8 -target 8 -nowarn `
    -bootclasspath $PLATFORM -classpath $PLATFORM -d "$out\classes" $javas
if ($LASTEXITCODE -ne 0) { throw 'javac 编译失败' }

Write-Host "== 打包 classes.jar 并 d8 转 dex ==" -ForegroundColor Cyan
& "$env:JAVA_HOME\bin\jar.exe" cf "$out\classes.jar" -C "$out\classes" .
if ($LASTEXITCODE -ne 0) { throw 'jar 打包失败' }
& "$BT\d8.bat" --lib $PLATFORM --min-api 21 --output "$out\dex" "$out\classes.jar"
if ($LASTEXITCODE -ne 0) { throw 'd8 失败' }

Write-Host "== 把 dex 放进 APK ==" -ForegroundColor Cyan
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$out\base-unsigned.apk", 'Update')
try {
    $entry = $zip.GetEntry('classes.dex')
    if ($entry) { $entry.Delete() }
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$out\dex\classes.dex", 'classes.dex', [System.IO.Compression.CompressionLevel]::Optimal)
} finally { $zip.Dispose() }

Write-Host "== zipalign 对齐 ==" -ForegroundColor Cyan
& "$BT\zipalign.exe" -f -p 4 "$out\base-unsigned.apk" "$out\base-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'zipalign 失败' }

Write-Host "== 准备签名密钥 ==" -ForegroundColor Cyan
$ks = Join-Path $out 'douya-debug.keystore'
if (-not (Test-Path $ks)) {
    & "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -v -keystore $ks -alias douya `
        -keyalg RSA -keysize 2048 -validity 10950 `
        -storepass douya123 -keypass douya123 `
        -dname "CN=Douya Studio, OU=Mobile, O=Douya, L=Tianjin, S=Tianjin, C=CN" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'keytool 生成密钥失败' }
}

Write-Host "== apksigner 签名 ==" -ForegroundColor Cyan
$final = Join-Path $proj '豆芽HTML编辑器-1.0.0.apk'
if (Test-Path $final) { Remove-Item $final -Force }
& "$BT\apksigner.bat" sign --ks $ks --ks-key-alias douya `
    --ks-pass pass:douya123 --key-pass pass:douya123 `
    --v1-signing-enabled true --v2-signing-enabled true `
    --out $final "$out\base-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'apksigner 签名失败' }

Write-Host "== 校验签名 ==" -ForegroundColor Cyan
& "$BT\apksigner.bat" verify --print-certs $final | Select-Object -First 4

$fi = Get-Item $final
Write-Host ("`nOK  " + $fi.FullName + "  " + [math]::Round($fi.Length / 1MB, 2) + " MB") -ForegroundColor Green
