# 豆芽HTML编辑器 · Windows 版一键构建脚本
#
# 产物：
#   build\dist\DouyaHtmlStudio.exe   主程序（本地 HTTP 服务 + Edge/Chrome 应用窗口）
#   build\dist\Uninstall.exe         卸载程序
#   build\dist\Setup.exe             安装程序（内含 payload.zip，约 35 MB）
#
# 依赖：Python 3.9+（建议用 py 启动器，且装好 tkinter）+ PyInstaller
#   py -m pip install --upgrade pyinstaller
#
# 用法： powershell -ExecutionPolicy Bypass -File .\build.ps1
$ErrorActionPreference = 'Stop'

$proj = $PSScriptRoot
$assets = Join-Path $proj 'assets'
$build = Join-Path $proj 'build'
$dist = Join-Path $build 'dist'
$work = Join-Path $build 'work'
$spec = Join-Path $build 'spec'

$py = 'py'
if (-not (Get-Command py -ErrorAction SilentlyContinue)) { $py = 'python' }

function Invoke-PyInstaller {
    param([string[]]$PyArgs)
    $all = @('-m', 'PyInstaller', '--noconfirm', '--clean', '--onefile', '--windowed',
             '--distpath', $dist, '--workpath', $work, '--specpath', $spec) + $PyArgs
    & $py @all
    if ($LASTEXITCODE -ne 0) { throw "PyInstaller 打包失败：$($PyArgs -join ' ')" }
}

Write-Host "== 清理 ==" -ForegroundColor Cyan
foreach ($d in @($dist, $work, $spec, (Join-Path $build 'payload'))) {
    if (Test-Path $d) { Remove-Item $d -Recurse -Force }
}
New-Item -ItemType Directory -Force -Path $dist, $build | Out-Null

Write-Host "== 1/4 打包主程序 ==" -ForegroundColor Cyan
Invoke-PyInstaller @(
    "--icon", (Join-Path $assets 'app.ico'),
    "--version-file", (Join-Path $assets 'version_launcher.txt'),
    "--name", "DouyaHtmlStudio",
    (Join-Path $proj 'launcher\launcher.py')
)

Write-Host "== 2/4 打包卸载程序 ==" -ForegroundColor Cyan
Invoke-PyInstaller @(
    "--icon", (Join-Path $assets 'app.ico'),
    "--version-file", (Join-Path $assets 'version_uninstall.txt'),
    "--add-data", ((Join-Path $assets 'app.ico') + ';.'),
    "--add-data", ((Join-Path $assets 'icon-160.png') + ';.'),
    "--name", "Uninstall",
    (Join-Path $proj 'installer\uninstall.py')
)

Write-Host "== 3/4 生成 payload.zip（安装包内容） ==" -ForegroundColor Cyan
$payload = Join-Path $build 'payload'
New-Item -ItemType Directory -Force -Path $payload | Out-Null
Copy-Item (Join-Path $dist 'DouyaHtmlStudio.exe') $payload -Force
Copy-Item (Join-Path $dist 'Uninstall.exe') $payload -Force
Copy-Item (Join-Path $proj 'app') (Join-Path $payload 'app') -Recurse -Force
Copy-Item (Join-Path $proj '使用说明.txt') $payload -Force
Copy-Item (Join-Path $assets 'app.ico') $payload -Force
& $py (Join-Path $proj 'tools\mkpayload.py') $payload (Join-Path $build 'payload.zip')
if ($LASTEXITCODE -ne 0) { throw '生成 payload.zip 失败' }

Write-Host "== 4/4 打包安装程序 ==" -ForegroundColor Cyan
Invoke-PyInstaller @(
    "--icon", (Join-Path $assets 'app.ico'),
    "--version-file", (Join-Path $assets 'version_setup.txt'),
    "--add-data", ((Join-Path $build 'payload.zip') + ';.'),
    "--add-data", ((Join-Path $assets 'icon-160.png') + ';.'),
    "--add-data", ((Join-Path $assets 'app.ico') + ';.'),
    "--name", "Setup",
    (Join-Path $proj 'installer\setup.py')
)

Write-Host "`n完成，产物在 $dist ：" -ForegroundColor Green
Get-ChildItem $dist -Filter *.exe | ForEach-Object {
    Write-Host ("  {0}  {1:N1} MB" -f $_.Name, ($_.Length / 1MB))
}
