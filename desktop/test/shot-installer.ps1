param(
    [Parameter(Mandatory = $true)][string]$Exe,
    [Parameter(Mandatory = $true)][string]$Out,
    [Parameter(Mandatory = $true)][string]$ExactTitle
)

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms

Add-Type @"
using System;
using System.Runtime.InteropServices;
public class W32b {
    [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
    [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT r);
    [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr hWnd, IntPtr hdc, uint flags);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr hWnd, uint msg, IntPtr wParam, IntPtr lParam);
}
"@

# 让本进程按物理像素取窗口坐标，否则高 DPI 下截出来会偏、会缺半截
[void][W32b]::SetProcessDPIAware()
$env:__DPI_AWARE = '1'

$exeName = [System.IO.Path]::GetFileNameWithoutExtension($Exe)
$started = Start-Process -FilePath $Exe -PassThru
$win = $null
# 只在自己启动的进程（同名 Setup 进程）里找窗口，绝不碰其它程序
for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep -Milliseconds 500
    $win = Get-Process -Name $exeName -ErrorAction SilentlyContinue |
        Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -eq $ExactTitle } |
        Select-Object -First 1
    if ($win) { break }
}
if (-not $win) {
    Write-Error "窗口未出现（期望标题：$ExactTitle）"
    Get-Process -Name $exeName -ErrorAction SilentlyContinue | ForEach-Object { try { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue } catch {} }
    exit 1
}

Write-Host "window: $($win.MainWindowTitle)  pid=$($win.Id)"
[void][W32b]::ShowWindow($win.MainWindowHandle, 9)
[void][W32b]::SetForegroundWindow($win.MainWindowHandle)
Start-Sleep -Milliseconds 1500

$r = New-Object W32b+RECT
[void][W32b]::GetWindowRect($win.MainWindowHandle, [ref]$r)
$inset = 14  # GetWindowRect 含 DWM 阴影与圆角外溢，向内裁掉一圈，避免带出桌面背景
$r.Left += $inset; $r.Top += $inset; $r.Right -= $inset; $r.Bottom -= $inset
$w = $r.Right - $r.Left
$h = $r.Bottom - $r.Top
if ($w -le 100 -or $h -le 100) { Write-Error "窗口尺寸异常 ${w}x${h}"; exit 1 }
Write-Host "rect: $($r.Left),$($r.Top) ${w}x${h}"

$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
# 屏幕拷贝（本进程已 DPI 感知，坐标即物理像素，比例正确）
$g.CopyFromScreen($r.Left, $r.Top, 0, 0, $bmp.Size)
$dir = Split-Path -Parent $Out
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
# 圆角处会透出桌面背景，用窗口内部邻近像素把四个角补平（都是纯色区域，看不出接缝）
$corner = 30
$topColor = $bmp.GetPixel([int]($w / 2), 14)              # 标题栏颜色
$leftColor = $bmp.GetPixel(12, [int]($h / 2))             # 左侧深色面板颜色
$bottomColor = $bmp.GetPixel([int]($w / 2), ($h - 10))    # 底栏颜色
$fills = @(
    @(0, 0, $topColor),
    @(($w - $corner), 0, $topColor),
    @(0, ($h - $corner), $leftColor),
    @(($w - $corner), ($h - $corner), $bottomColor)
)
foreach ($f in $fills) {
    $brush = New-Object System.Drawing.SolidBrush $f[2]
    $g.FillRectangle($brush, $f[0], $f[1], $corner, $corner)
    $brush.Dispose()
}
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Host "saved: $Out  ${w}x${h}"

[void][W32b]::PostMessage($win.MainWindowHandle, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)
Start-Sleep -Milliseconds 900
# 只清理自己启动的安装程序进程
Get-Process -Name $exeName -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.Id -ne $PID) { try { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue } catch {} }
}
Write-Host 'closed'
