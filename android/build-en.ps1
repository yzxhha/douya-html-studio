# Douya HTML Studio (English) · Android APK build (no Gradle)
#
# Requires JDK 17 and Android SDK (platforms;android-34, build-tools;34.0.0).
#   $env:ANDROID_SDK_ROOT = 'C:\path\to\android-sdk'
#   $env:JAVA_HOME        = 'C:\path\to\jdk-17'
#   pwsh -File .\build-en.ps1
#
# English build is a separate app (package com.douya.htmlstudio.en) so it can be
# installed side by side with the Chinese build.
$ErrorActionPreference = 'Stop'

$sdk = $env:ANDROID_SDK_ROOT
if (-not $sdk) { $sdk = $env:ANDROID_HOME }
if (-not $sdk) { throw 'ANDROID_SDK_ROOT is not set' }
if (-not $env:JAVA_HOME -and (Get-Command javac -ErrorAction SilentlyContinue)) {
    $env:JAVA_HOME = Split-Path -Parent (Split-Path -Parent (Get-Command javac).Source)
}
if (-not $env:JAVA_HOME) { throw 'JAVA_HOME is not set' }

$buildTools = Get-ChildItem (Join-Path $sdk 'build-tools') -Directory |
    Sort-Object { [version]($_.Name -replace '[^0-9.]', '') } -Descending | Select-Object -First 1
if (-not $buildTools) { throw "no build-tools under $sdk\build-tools" }
$BT = $buildTools.FullName
$PLATFORM = Join-Path $sdk 'platforms\android-34\android.jar'
if (-not (Test-Path $PLATFORM)) { throw "missing platforms;android-34 ($PLATFORM)" }

$env:PATH = (Join-Path $env:JAVA_HOME 'bin') + ';' + $env:PATH

$proj = $PSScriptRoot
$VERSION = '3.0.0'
$VERSION_CODE = 300
$app = Join-Path $proj 'app'
$out = Join-Path $proj 'build-en'
$res = Join-Path $app 'res'
$wwwEn = Join-Path $app 'assets\www-en'

if (-not (Test-Path (Join-Path $wwwEn 'index.html'))) {
    throw 'app\assets\www-en is missing - run: node tools/i18n/make-en.mjs'
}

Write-Host '== clean ==' -ForegroundColor Cyan
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory -Force -Path $out, "$out\gen", "$out\classes", "$out\dex" | Out-Null

Write-Host '== stage English assets (assets\www) ==' -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path "$out\assets" | Out-Null
Copy-Item $wwwEn "$out\assets\www" -Recurse -Force

Write-Host '== stage res (English strings) ==' -ForegroundColor Cyan
Copy-Item $res "$out\res" -Recurse -Force
$stringsEn = @'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Douya HTML Studio</string>
    <string name="saved_to">Saved to Download/Douya HTML Studio: </string>
    <string name="save_failed">Save failed; check storage space</string>
    <string name="exit_hint">Press back again to exit</string>
</resources>
'@
Set-Content "$out\res\values\strings.xml" $stringsEn -Encoding utf8 -NoNewline

Write-Host '== stage manifest + java (package com.douya.htmlstudio.en) ==' -ForegroundColor Cyan
$manifest = Join-Path $out 'AndroidManifest.xml'
$mf = Get-Content (Join-Path $app 'AndroidManifest.xml') -Raw -Encoding utf8
$mf = $mf.Replace('package="com.douya.htmlstudio"', 'package="com.douya.htmlstudio.en"')
$mf = $mf.Replace('android:label="豆芽HTML编辑器"', 'android:label="Douya HTML Studio"')
Set-Content $manifest $mf -Encoding utf8 -NoNewline
if ($mf -match '[\u4e00-\u9fff]') { throw 'manifest still contains Chinese label' }

# Java 里直接写死的中文提示，逐个换成英文（长串在前，避免被短串先替换）
$javaMap = [ordered]@{
    '已保存到「下载/豆芽HTML编辑器」：' = 'Saved to Download/Douya HTML Studio: '
    '保存失败，请检查存储权限或空间'   = 'Save failed; check storage permission or free space'
    '无法打开文件选择器'               = 'Cannot open the file picker'
    '再按一次返回键退出'               = 'Press back again to exit'
    '选择文件'                         = 'Choose a file'
    '我的网页.html'                    = 'My page.html'
    '豆芽HTML编辑器'                   = 'Douya HTML Studio'
    '知道了'                           = 'Got it'
    '请确认'                           = 'Please confirm'
    '提示'                             = 'Notice'
    '确定'                             = 'OK'
    '取消'                             = 'Cancel'
    '输入'                             = 'Input'
}

Copy-Item (Join-Path $app 'java') "$out\src" -Recurse -Force
Get-ChildItem "$out\src" -Recurse -Filter *.java | ForEach-Object {
    $t = Get-Content $_.FullName -Raw -Encoding utf8
    $t = $t.Replace('package com.douya.htmlstudio;', 'package com.douya.htmlstudio.en;')
    foreach ($k in $javaMap.Keys) { $t = $t.Replace($k, $javaMap[$k]) }
    Set-Content $_.FullName $t -Encoding utf8 -NoNewline
}

Write-Host '== aapt2 compile ==' -ForegroundColor Cyan
& "$BT\aapt2.exe" compile --dir "$out\res" -o "$out\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 compile failed' }

Write-Host '== aapt2 link ==' -ForegroundColor Cyan
& "$BT\aapt2.exe" link -o "$out\base-unsigned.apk" `
    -I $PLATFORM `
    --manifest $manifest `
    -A "$out\assets" `
    --java "$out\gen" `
    --min-sdk-version 21 --target-sdk-version 34 `
    --version-code $VERSION_CODE --version-name $VERSION `
    --auto-add-overlay `
    "$out\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 link failed' }

Write-Host '== javac ==' -ForegroundColor Cyan
$javas = @()
$javas += Get-ChildItem -Path "$out\src" -Recurse -Filter *.java | ForEach-Object { $_.FullName }
$javas += Get-ChildItem -Path "$out\gen" -Recurse -Filter *.java | ForEach-Object { $_.FullName }
& "$env:JAVA_HOME\bin\javac.exe" -encoding UTF-8 -source 8 -target 8 -nowarn `
    -bootclasspath $PLATFORM -classpath $PLATFORM -d "$out\classes" $javas
if ($LASTEXITCODE -ne 0) { throw 'javac failed' }

Write-Host '== d8 ==' -ForegroundColor Cyan
& "$env:JAVA_HOME\bin\jar.exe" cf "$out\classes.jar" -C "$out\classes" .
if ($LASTEXITCODE -ne 0) { throw 'jar failed' }
& "$BT\d8.bat" --lib $PLATFORM --min-api 21 --output "$out\dex" "$out\classes.jar"
if ($LASTEXITCODE -ne 0) { throw 'd8 failed' }

Write-Host '== put dex into apk ==' -ForegroundColor Cyan
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$out\base-unsigned.apk", 'Update')
try {
    $entry = $zip.GetEntry('classes.dex')
    if ($entry) { $entry.Delete() }
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$out\dex\classes.dex", 'classes.dex', [System.IO.Compression.CompressionLevel]::Optimal)
} finally { $zip.Dispose() }

# Same fix as the Chinese build (issue #1): aapt2 writes backslashes into zip entry
# names on Windows, and Android AssetManager only understands forward slashes.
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

Write-Host '== repair zip entry names ==' -ForegroundColor Cyan
Repair-ApkEntryNames -InputApk "$out\base-unsigned.apk" -OutputApk "$out\base-fixed.apk"

Add-Type -AssemblyName System.IO.Compression.FileSystem
$check = [System.IO.Compression.ZipFile]::OpenRead("$out\base-fixed.apk")
try {
    $bad = @($check.Entries | Where-Object { $_.FullName.Contains('\') } | ForEach-Object { $_.FullName })
    $assetNames = @($check.Entries | Where-Object { $_.FullName -like 'assets/*' } | ForEach-Object { $_.FullName })
} finally { $check.Dispose() }
if ($bad.Count -gt 0) { throw ('zip entries still contain backslashes: ' + ($bad -join ', ')) }
if ($assetNames.Count -eq 0) { throw 'no assets/* entries in the APK' }
Write-Host ('   ' + $assetNames.Count + ' assets entries, all forward slashes') -ForegroundColor DarkGray

Write-Host '== zipalign ==' -ForegroundColor Cyan
& "$BT\zipalign.exe" -f -p 4 "$out\base-fixed.apk" "$out\base-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'zipalign failed' }

Write-Host '== keystore ==' -ForegroundColor Cyan
$ksDir = Join-Path $proj 'keystore'
$ks = Join-Path $ksDir 'douya-debug.keystore'
if (-not (Test-Path $ks)) {
    New-Item -ItemType Directory -Force -Path $ksDir | Out-Null
    & "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -v -keystore $ks -alias douya `
        -keyalg RSA -keysize 2048 -validity 10950 `
        -storepass douya123 -keypass douya123 `
        -dname "CN=Douya Studio, OU=Mobile, O=Douya, L=Tianjin, S=Tianjin, C=CN" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'keytool failed' }
}

Write-Host '== sign ==' -ForegroundColor Cyan
$final = Join-Path $proj ('DouyaHtmlStudio-' + $VERSION + '-en.apk')
if (Test-Path $final) { Remove-Item $final -Force }
& "$BT\apksigner.bat" sign --ks $ks --ks-key-alias douya `
    --ks-pass pass:douya123 --key-pass pass:douya123 `
    --v1-signing-enabled true --v2-signing-enabled true `
    --out $final "$out\base-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'apksigner sign failed' }

Write-Host '== verify signature ==' -ForegroundColor Cyan
& "$BT\apksigner.bat" verify --print-certs $final | Select-Object -First 4
if ($LASTEXITCODE -ne 0) { throw 'apksigner verify failed' }

Write-Host '== verify APK contents ==' -ForegroundColor Cyan
$fin = [System.IO.Compression.ZipFile]::OpenRead($final)
try { $names = @($fin.Entries | ForEach-Object { $_.FullName }) } finally { $fin.Dispose() }
$badFinal = @($names | Where-Object { $_.Contains('\') })
if ($badFinal.Count -gt 0) { throw ('final APK has backslash entries: ' + ($badFinal -join ', ')) }
foreach ($need in @('AndroidManifest.xml', 'resources.arsc', 'classes.dex',
                    'assets/www/index.html', 'assets/www/js/core.js', 'assets/www/js/mobile.js')) {
    if (-not ($names -contains $need)) { throw "final APK is missing $need" }
}
Write-Host ('   ' + $names.Count + ' entries, key files present') -ForegroundColor DarkGray

Write-Host '== verify package name + zipalign ==' -ForegroundColor Cyan
& "$BT\aapt2.exe" dump badging $final | Select-String -Pattern 'package:|application-label:' | ForEach-Object { Write-Host ('   ' + $_.Line) }
& "$BT\zipalign.exe" -c -p 4 $final
if ($LASTEXITCODE -ne 0) { throw 'zipalign check failed' }

$fi = Get-Item $final
Write-Host ("`nOK  " + $fi.FullName + '  ' + [math]::Round($fi.Length / 1MB, 2) + ' MB') -ForegroundColor Green
