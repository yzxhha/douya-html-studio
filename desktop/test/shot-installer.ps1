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
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr after, int x, int y, int cx, int cy, uint flags);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
}
"@

# 让本进程按物理像素取窗口坐标，否则高 DPI 下截出来会偏、会缺半截
[void][W32b]::SetProcessDPIAware()
$env:__DPI_AWARE = '1'

$exeName = [System.IO.Path]::GetFileNameWithoutExtension($Exe)
# 先清掉同标题的残留安装程序（只认标题完全一致的自身进程），否则会截到上次遗留的最小化窗口
Get-Process -Name $exeName -ErrorAction SilentlyContinue |
    Where-Object { $_.MainWindowTitle -eq $ExactTitle } |
    ForEach-Object { Write-Host "清理残留安装程序 pid=$($_.Id)"; try { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue } catch {} }
Start-Sleep -Milliseconds 600
$before = @(Get-Process -Name $exeName -ErrorAction SilentlyContinue | ForEach-Object { $_.Id })
$started = Start-Process -FilePath $Exe -PassThru
$win = $null
# 只在自己这次启动的进程里找窗口，绝不碰其它程序
for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep -Milliseconds 500
    $win = Get-Process -Name $exeName -ErrorAction SilentlyContinue |
        Where-Object { $before -notcontains $_.Id -and $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -eq $ExactTitle } |
        Select-Object -First 1
    if ($win) { break }
}
if (-not $win) {
    Write-Error "窗口未出现（期望标题：$ExactTitle）"
    Get-Process -Name $exeName -ErrorAction SilentlyContinue | ForEach-Object { try { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue } catch {} }
    exit 1
}

Write-Host "window: $($win.MainWindowTitle)  pid=$($win.Id)"
# 先把窗口置顶，保证截到的是它自己：SetForegroundWindow 在别的程序占着前台时会失败
$HWND_TOPMOST = [IntPtr](-1)
$HWND_NOTOPMOST = [IntPtr](-2)
$SWP_NOMOVE_NOSIZE = 0x0003
[void][W32b]::ShowWindow($win.MainWindowHandle, 9)
[void][W32b]::SetForegroundWindow($win.MainWindowHandle)
Start-Sleep -Milliseconds 800
[void][W32b]::SetWindowPos($win.MainWindowHandle, $HWND_TOPMOST, 0, 0, 0, 0, $SWP_NOMOVE_NOSIZE)
Start-Sleep -Milliseconds 900
$fg = [W32b]::GetForegroundWindow()
Write-Host "foreground match: $($fg -eq $win.MainWindowHandle)"

# 等窗口尺寸稳定（刚唤起时可能还在动画/还原中），连续两次一致且足够大再截图
$r = New-Object W32b+RECT
$prevKey = ''
for ($i = 0; $i -lt 30; $i++) {
    [void][W32b]::GetWindowRect($win.MainWindowHandle, [ref]$r)
    $key = "$($r.Left),$($r.Top),$($r.Right),$($r.Bottom)"
    if (($r.Right - $r.Left) -gt 600 -and ($r.Bottom - $r.Top) -gt 400 -and $key -eq $prevKey) { break }
    $prevKey = $key
    Start-Sleep -Milliseconds 300
}
# 前台被别的程序占着时 SetForegroundWindow 会静默失败，这里重试到真正拿到前台再截屏
$rF = New-Object W32b+RECT
[void][W32b]::GetWindowRect($win.MainWindowHandle, [ref]$rF)
$insetL = 14; $insetT = 10; $insetR = 14; $insetB = 14
$w = ($rF.Right - $rF.Left) - $insetL - $insetR
$h = ($rF.Bottom - $rF.Top) - $insetT - $insetB
if ($w -le 100 -or $h -le 100) { Write-Error "窗口尺寸异常 ${w}x${h}"; exit 1 }

$bmp = $null
for ($try = 1; $try -le 10; $try++) {
    # 前台锁：先给系统发一次 ALT（用户输入才算"用户操作"），SetForegroundWindow 才不会被静默拒绝
    try { [System.Windows.Forms.SendKeys]::SendWait('%') } catch {}
    [void][W32b]::SetForegroundWindow($win.MainWindowHandle)
    Start-Sleep -Milliseconds 450
    if ([W32b]::GetForegroundWindow() -eq $win.MainWindowHandle) {
        $bmp = New-Object System.Drawing.Bitmap $w, $h
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.CopyFromScreen(($rF.Left + $insetL), ($rF.Top + $insetT), 0, 0, $bmp.Size)
        Write-Host "foreground ok at try $try"
        break
    }
}
if (-not $bmp) { Write-Error "窗口始终没到前台（可能有人正在操作这台电脑），稍后重试"; exit 1 }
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
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Host "saved: $Out  ${w}x${h}"

[void][W32b]::SetWindowPos($win.MainWindowHandle, $HWND_NOTOPMOST, 0, 0, 0, 0, $SWP_NOMOVE_NOSIZE)
[void][W32b]::PostMessage($win.MainWindowHandle, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)
Start-Sleep -Milliseconds 900
# 只清理自己启动的安装程序进程
Get-Process -Name $exeName -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.Id -ne $PID) { try { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue } catch {} }
}
Write-Host 'closed'
