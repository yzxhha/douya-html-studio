# Douya HTML Studio (English) · Windows build
#
# Outputs (in build-en\dist):
#   DouyaHtmlStudioEN.exe   app (local HTTP server + Edge/Chrome app window)
#   Uninstall.exe           uninstaller
#   Setup.exe               installer (embeds payload.zip)
#
# Usage: pwsh -File .\build-en.ps1
$ErrorActionPreference = 'Stop'

$proj = $PSScriptRoot
$assets = Join-Path $proj 'assets'
$build = Join-Path $proj 'build-en'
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
    if ($LASTEXITCODE -ne 0) { throw "PyInstaller failed: $($PyArgs -join ' ')" }
}

Write-Host '== clean ==' -ForegroundColor Cyan
foreach ($d in @($dist, $work, $spec, (Join-Path $build 'payload'))) {
    if (Test-Path $d) { Remove-Item $d -Recurse -Force }
}
New-Item -ItemType Directory -Force -Path $dist, $build | Out-Null

Write-Host '== 1/4 app ==' -ForegroundColor Cyan
Invoke-PyInstaller @(
    '--icon', (Join-Path $assets 'app.ico'),
    '--version-file', (Join-Path $assets 'version_launcher_en.txt'),
    '--name', 'DouyaHtmlStudioEN',
    (Join-Path $proj 'launcher-en\launcher.py')
)

Write-Host '== 2/4 uninstaller ==' -ForegroundColor Cyan
Invoke-PyInstaller @(
    '--icon', (Join-Path $assets 'app.ico'),
    '--version-file', (Join-Path $assets 'version_uninstall_en.txt'),
    '--add-data', ((Join-Path $assets 'app.ico') + ';.'),
    '--add-data', ((Join-Path $assets 'icon-160.png') + ';.'),
    '--name', 'Uninstall',
    (Join-Path $proj 'installer-en\uninstall.py')
)

Write-Host '== 3/4 payload.zip ==' -ForegroundColor Cyan
$payload = Join-Path $build 'payload'
New-Item -ItemType Directory -Force -Path $payload | Out-Null
Copy-Item (Join-Path $dist 'DouyaHtmlStudioEN.exe') $payload -Force
Copy-Item (Join-Path $dist 'Uninstall.exe') $payload -Force
Copy-Item (Join-Path $proj 'app-en') (Join-Path $payload 'app') -Recurse -Force
Copy-Item (Join-Path $proj 'ReadMe_en.txt') (Join-Path $payload 'ReadMe.txt') -Force
Copy-Item (Join-Path $assets 'app.ico') $payload -Force
& $py (Join-Path $proj 'tools\mkpayload.py') $payload (Join-Path $build 'payload.zip')
if ($LASTEXITCODE -ne 0) { throw 'payload.zip failed' }

Write-Host '== 4/4 setup ==' -ForegroundColor Cyan
Invoke-PyInstaller @(
    '--icon', (Join-Path $assets 'app.ico'),
    '--version-file', (Join-Path $assets 'version_setup_en.txt'),
    '--add-data', ((Join-Path $build 'payload.zip') + ';.'),
    '--add-data', ((Join-Path $assets 'icon-160.png') + ';.'),
    '--add-data', ((Join-Path $assets 'app.ico') + ';.'),
    '--name', 'Setup',
    (Join-Path $proj 'installer-en\setup.py')
)

Write-Host '== verify: no Chinese left in the app folder ==' -ForegroundColor Cyan
$hits = Select-String -Path (Join-Path $proj 'app-en\*'), (Join-Path $proj 'app-en\js\*'), (Join-Path $proj 'app-en\css\*') `
    -Pattern '[\u4e00-\u9fff]' -ErrorAction SilentlyContinue
if ($hits) { throw ('app-en still contains Chinese text: ' + ($hits[0].Path)) }

Write-Host "`nDone. Outputs in $dist :" -ForegroundColor Green
Get-ChildItem $dist -Filter *.exe | ForEach-Object {
    Write-Host ('  {0}  {1:N1} MB' -f $_.Name, ($_.Length / 1MB))
}
