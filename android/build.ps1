# 豆芽HTML编辑器 · Android APK 构建脚本（手工流水线，不需要 Gradle）
#
# 依赖：JDK 17、Android SDK（platforms;android-34、build-tools;35.0.0）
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
# 版本号单一来源：改这里即可（APK 文件名、versionCode、versionName 都跟着变）
$VERSION = '6.0.0'
$VERSION_CODE = 600
$app = Join-Path $proj 'app'
$out = Join-Path $proj 'build'
$res = Join-Path $app 'res'
$assets = Join-Path $app 'assets'

Write-Host "== 清理输出 ==" -ForegroundColor Cyan
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory -Force -Path $out, "$out\gen", "$out\classes", "$out\dex" | Out-Null

# app\assets 下除了中文前端 www，还有英文版的 www-en（生成物）。中文包只打 www，
# 否则会把整份英文前端也塞进中文 APK（体积 +40KB，且包里出现用不到的资源）。
$assetsStage = Join-Path $out 'assets-stage'
New-Item -ItemType Directory -Force -Path $assetsStage | Out-Null
Copy-Item -Path (Join-Path $assets 'www') -Destination (Join-Path $assetsStage 'www') -Recurse -Force
if (-not (Test-Path (Join-Path $assetsStage 'www\index.html'))) { throw '打包暂存区缺少 www\index.html' }
if (Test-Path (Join-Path $assetsStage 'www-en')) { throw '打包暂存区不应包含 www-en' }

Write-Host "== aapt2 compile 资源 ==" -ForegroundColor Cyan
& "$BT\aapt2.exe" compile --dir $res -o "$out\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 compile 失败' }

Write-Host "== aapt2 link 生成 APK 骨架 ==" -ForegroundColor Cyan
& "$BT\aapt2.exe" link -o "$out\base-unsigned.apk" `
    -I $PLATFORM `
    --manifest "$app\AndroidManifest.xml" `
    -A $assetsStage `
    --java "$out\gen" `
    --min-sdk-version 21 --target-sdk-version 34 `
    --version-code $VERSION_CODE --version-name $VERSION `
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

# ---------------------------------------------------------------------------
# 修复 issue #1：aapt2 在 Windows 上会把 assets 的 zip 条目名写成反斜杠
# （assets\www\index.html）。Android 的 AssetManager 只认正斜杠，读 assets 时
# 直接抛 IOException，于是页面显示 "Not Found"。这里重写一遍 zip，把条目名
# 统一换成正斜杠，压缩方式与时间戳原样保留（resources.arsc / png 必须仍为存储）。
# ---------------------------------------------------------------------------
function Repair-ApkEntryNames {
    param([Parameter(Mandatory)][string]$InputApk, [Parameter(Mandatory)][string]$OutputApk)

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem

    if (Test-Path -LiteralPath $OutputApk) { Remove-Item -LiteralPath $OutputApk -Force }

    $src = [System.IO.Compression.ZipFile]::OpenRead($InputApk)
    $fs = [System.IO.File]::Open($OutputApk, [System.IO.FileMode]::CreateNew)
    $dst = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($e in $src.Entries) {
            $name = $e.FullName.Replace('\', '/')
            if ($name.EndsWith('/')) { [void]$dst.CreateEntry($name); continue }

            $stored = ($e.CompressedLength -eq $e.Length)
            $level = if ($stored) { [System.IO.Compression.CompressionLevel]::NoCompression }
                     else { [System.IO.Compression.CompressionLevel]::Optimal }
            $ne = $dst.CreateEntry($name, $level)
            $ne.LastWriteTime = $e.LastWriteTime
            $inS = $e.Open()
            $outS = $ne.Open()
            $inS.CopyTo($outS)
            $outS.Dispose()
            $inS.Dispose()
        }
    } finally {
        $dst.Dispose()
        $fs.Dispose()
        $src.Dispose()
    }
}

Write-Host "== 修正 zip 条目名（反斜杠 -> 正斜杠） ==" -ForegroundColor Cyan
Repair-ApkEntryNames -InputApk "$out\base-unsigned.apk" -OutputApk "$out\base-fixed.apk"

# 自检：只要还有反斜杠条目，安卓端就会再次变成 "Not Found"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$check = [System.IO.Compression.ZipFile]::OpenRead("$out\base-fixed.apk")
try {
    $bad = @($check.Entries | Where-Object { $_.FullName.Contains('\') } | ForEach-Object { $_.FullName })
    $assetNames = @($check.Entries | Where-Object { $_.FullName -like 'assets/*' } | ForEach-Object { $_.FullName })
} finally { $check.Dispose() }
if ($bad.Count -gt 0) { throw ("zip 条目名仍含反斜杠：" + ($bad -join ', ')) }
if ($assetNames.Count -eq 0) { throw 'APK 里没有 assets/* 条目，前端资源没打进去' }
Write-Host ("   assets 条目共 " + $assetNames.Count + " 个，全部为正斜杠") -ForegroundColor DarkGray

Write-Host "== zipalign 对齐 ==" -ForegroundColor Cyan
& "$BT\zipalign.exe" -f -p 4 "$out\base-fixed.apk" "$out\base-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'zipalign 失败' }

Write-Host "== 准备签名密钥 ==" -ForegroundColor Cyan
# 密钥放在 build 目录之外，避免每次清理构建目录都换一把新钥匙（换了签名就没法覆盖安装升级）
$ksDir = Join-Path $proj 'keystore'
$ks = Join-Path $ksDir 'douya-debug.keystore'
if (-not (Test-Path $ks)) {
    New-Item -ItemType Directory -Force -Path $ksDir | Out-Null
    & "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -v -keystore $ks -alias douya `
        -keyalg RSA -keysize 2048 -validity 10950 `
        -storepass douya123 -keypass douya123 `
        -dname "CN=Douya Studio, OU=Mobile, O=Douya, L=Tianjin, S=Tianjin, C=CN" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'keytool 生成密钥失败' }
}

Write-Host "== apksigner 签名 ==" -ForegroundColor Cyan
$final = Join-Path $proj ("豆芽HTML编辑器-" + $VERSION + ".apk")
if (Test-Path $final) { Remove-Item $final -Force }
& "$BT\apksigner.bat" sign --ks $ks --ks-key-alias douya `
    --ks-pass pass:douya123 --key-pass pass:douya123 `
    --v1-signing-enabled true --v2-signing-enabled true `
    --out $final "$out\base-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'apksigner 签名失败' }

Write-Host "== 校验签名 ==" -ForegroundColor Cyan
& "$BT\apksigner.bat" verify --print-certs $final | Select-Object -First 4
if ($LASTEXITCODE -ne 0) { throw 'apksigner verify 未通过' }

Write-Host "== 校验最终 APK 条目名与关键文件 ==" -ForegroundColor Cyan
$fin = [System.IO.Compression.ZipFile]::OpenRead($final)
try {
    $names = @($fin.Entries | ForEach-Object { $_.FullName })
} finally { $fin.Dispose() }
$badFinal = @($names | Where-Object { $_.Contains('\') })
if ($badFinal.Count -gt 0) { throw ("最终 APK 仍有反斜杠条目：" + ($badFinal -join ', ')) }
foreach ($need in @('AndroidManifest.xml', 'resources.arsc', 'classes.dex',
                    'assets/www/index.html', 'assets/www/js/core.js')) {
    if (-not ($names -contains $need)) { throw "最终 APK 缺少 $need" }
}
Write-Host ("   条目 " + $names.Count + " 个，assets/www/index.html 等关键文件齐全") -ForegroundColor DarkGray
$stray = @($names | Where-Object { $_ -like 'assets/www-en/*' })
if ($stray.Count -gt 0) { throw ('中文 APK 里混入了英文前端：' + ($stray -join ', ')) }

Write-Host "== 校验 zipalign ==" -ForegroundColor Cyan
& "$BT\zipalign.exe" -c -p 4 $final
if ($LASTEXITCODE -ne 0) { throw 'zipalign 校验未通过' }

$fi = Get-Item $final
Write-Host ("`nOK  " + $fi.FullName + "  " + [math]::Round($fi.Length / 1MB, 2) + " MB") -ForegroundColor Green
