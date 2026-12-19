# -*- coding: utf-8 -*-
"""豆芽HTML编辑器 · 安装/卸载核心逻辑（被 setup.py 与 uninstall.py 共用）"""
import os
import sys
import json
import time
import shutil
import zipfile
import winreg
import subprocess

APP_ID = "DouyaHtmlStudio"
APP_NAME = "豆芽HTML编辑器"
VERSION = "1.0.0"
PUBLISHER = "豆芽 Studio"
EXE_NAME = "DouyaHtmlStudio.exe"
UNINSTALL_NAME = "Uninstall.exe"
MARKER = ".douya-install.json"
LNK_NAME = "豆芽HTML编辑器.lnk"
REG_PATH = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\%s" % APP_ID
CREATE_NO_WINDOW = 0x08000000


def default_dir():
    base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
    return os.path.join(base, "Programs", APP_NAME)


def data_dir():
    base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
    return os.path.join(base, APP_ID)


def payload_root():
    if getattr(sys, "frozen", False):
        return getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(sys.executable)))
    return os.path.dirname(os.path.abspath(__file__))


def payload_zip():
    return os.path.join(payload_root(), "payload.zip")


def resource(name):
    return os.path.join(payload_root(), name)


def _safe_remove(path):
    try:
        if os.path.isdir(path):
            shutil.rmtree(path, ignore_errors=True)
        elif os.path.isfile(path):
            os.remove(path)
    except Exception:
        pass


def dir_size(path):
    total = 0
    for root, _dirs, files in os.walk(path):
        for f in files:
            try:
                total += os.path.getsize(os.path.join(root, f))
            except Exception:
                pass
    return total


def install(target, desktop=True, startmenu=True, progress=None):
    """把 payload 解压安装到 target"""
    def report(pct, msg):
        if progress:
            progress(pct, msg)

    report(3, "正在准备安装目录…")
    os.makedirs(target, exist_ok=True)

    zp = payload_zip()
    if not os.path.isfile(zp):
        raise RuntimeError("安装包损坏：缺少 payload.zip")

    with zipfile.ZipFile(zp) as zf:
        items = zf.infolist()
        total = max(1, len(items))
        report(8, "正在释放程序文件…")
        for i, item in enumerate(items):
            zf.extract(item, target)
            if i % 5 == 0:
                report(8 + int(62 * i / total), "正在释放程序文件…（%d/%d）" % (i + 1, total))

    report(74, "正在登记安装信息…")
    marker = {
        "app": APP_ID,
        "name": APP_NAME,
        "version": VERSION,
        "installed_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "files": ["DouyaHtmlStudio.exe", "Uninstall.exe", "app", "使用说明.txt", "app.ico"]
    }
    with open(os.path.join(target, MARKER), "w", encoding="utf-8") as f:
        json.dump(marker, f, ensure_ascii=False, indent=2)

    report(82, "正在创建快捷方式…")
    try:
        make_shortcuts(target, desktop, startmenu)
    except Exception:
        pass

    report(92, "正在写入卸载信息…")
    write_registry(target)

    report(100, "安装完成")
    return True


def _esc(path):
    return path.replace("'", "''")


def make_shortcuts(target, desktop=True, startmenu=True):
    exe = os.path.join(target, EXE_NAME)
    script = ["$ErrorActionPreference='SilentlyContinue'",
              "$ws = New-Object -ComObject WScript.Shell"]
    if desktop:
        script.append("$desk = [Environment]::GetFolderPath('Desktop')")
        script.append("$s = $ws.CreateShortcut((Join-Path $desk '%s'))" % _esc(LNK_NAME))
        script.append("$s.TargetPath = '%s'" % _esc(exe))
        script.append("$s.WorkingDirectory = '%s'" % _esc(target))
        script.append("$s.IconLocation = '%s,0'" % _esc(exe))
        script.append("$s.Description = '零代码可视化网页编辑器'")
        script.append("$s.Save()")
    if startmenu:
        script.append("$prog = [Environment]::GetFolderPath('Programs')")
        script.append("$dir = Join-Path $prog '%s'" % _esc(APP_NAME))
        script.append("if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }")
        script.append("$s2 = $ws.CreateShortcut((Join-Path $dir '%s'))" % _esc(LNK_NAME))
        script.append("$s2.TargetPath = '%s'" % _esc(exe))
        script.append("$s2.WorkingDirectory = '%s'" % _esc(target))
        script.append("$s2.IconLocation = '%s,0'" % _esc(exe))
        script.append("$s2.Description = '零代码可视化网页编辑器'")
        script.append("$s2.Save()")
    subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden",
                    "-Command", "; ".join(script)],
                   creationflags=CREATE_NO_WINDOW, capture_output=True, timeout=45)


def remove_shortcuts():
    script = ["$ErrorActionPreference='SilentlyContinue'",
              "$desk = [Environment]::GetFolderPath('Desktop')",
              "$p1 = Join-Path $desk '%s'" % _esc(LNK_NAME),
              "if (Test-Path $p1) { Remove-Item $p1 -Force }",
              "$prog = [Environment]::GetFolderPath('Programs')",
              "$dir = Join-Path $prog '%s'" % _esc(APP_NAME),
              "if (Test-Path $dir) { Remove-Item $dir -Recurse -Force }"]
    try:
        subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden",
                        "-Command", "; ".join(script)],
                       creationflags=CREATE_NO_WINDOW, capture_output=True, timeout=45)
    except Exception:
        pass


def write_registry(target):
    exe = os.path.join(target, EXE_NAME)
    uninst = os.path.join(target, UNINSTALL_NAME)
    size_kb = max(1, dir_size(target) // 1024)
    key = winreg.CreateKey(winreg.HKEY_CURRENT_USER, REG_PATH)
    try:
        values = [
            ("DisplayName", APP_NAME),
            ("DisplayVersion", VERSION),
            ("Publisher", PUBLISHER),
            ("DisplayIcon", exe + ",0"),
            ("InstallLocation", target),
            ("UninstallString", '"%s"' % uninst),
            ("QuietUninstallString", '"%s" /S' % uninst),
            ("InstallDate", time.strftime("%Y%m%d")),
            ("URLInfoAbout", "https://www.doubao.com"),
        ]
        for name, val in values:
            winreg.SetValueEx(key, name, 0, winreg.REG_SZ, val)
        winreg.SetValueEx(key, "NoModify", 0, winreg.REG_DWORD, 1)
        winreg.SetValueEx(key, "NoRepair", 0, winreg.REG_DWORD, 1)
        winreg.SetValueEx(key, "EstimatedSize", 0, winreg.REG_DWORD, size_kb)
    finally:
        winreg.CloseKey(key)


def read_install_location():
    try:
        key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, REG_PATH)
        try:
            val, _ = winreg.QueryValueEx(key, "InstallLocation")
            return val
        finally:
            winreg.CloseKey(key)
    except Exception:
        return None


def remove_registry():
    try:
        winreg.DeleteKey(winreg.HKEY_CURRENT_USER, REG_PATH)
    except Exception:
        pass


def kill_app():
    try:
        subprocess.run(["taskkill", "/F", "/IM", EXE_NAME],
                       creationflags=CREATE_NO_WINDOW, capture_output=True, timeout=20)
    except Exception:
        pass


def app_running():
    try:
        out = subprocess.run(["tasklist", "/FI", "IMAGENAME eq %s" % EXE_NAME, "/NH"],
                             capture_output=True, text=True, timeout=20,
                             creationflags=CREATE_NO_WINDOW)
        return EXE_NAME.lower() in (out.stdout or "").lower()
    except Exception:
        return False


def uninstall(target=None, progress=None):
    def report(pct, msg):
        if progress:
            progress(pct, msg)

    target = target or read_install_location() or default_dir()
    report(10, "正在关闭正在运行的程序…")
    kill_app()
    time.sleep(0.6)

    report(35, "正在删除快捷方式…")
    remove_shortcuts()

    report(50, "正在清理注册表…")
    remove_registry()

    report(65, "正在删除程序文件…")
    marker = os.path.join(target, MARKER)
    if os.path.isfile(marker):
        # 我们自己的安装目录，整体删除（保留后置延迟删除，避免删到自己）
        schedule_dir_delete(target)
    else:
        for name in [EXE_NAME, UNINSTALL_NAME, "app", "使用说明.txt", "app.ico", MARKER]:
            _safe_remove(os.path.join(target, name))

    report(100, "卸载完成")
    return target


def schedule_dir_delete(target):
    """卸载器自身在目录内，延迟 2 秒后由 cmd 删除"""
    try:
        subprocess.Popen('ping -n 3 127.0.0.1 >nul & rmdir /s /q "%s"' % target,
                         shell=True, creationflags=CREATE_NO_WINDOW)
    except Exception:
        shutil.rmtree(target, ignore_errors=True)


def human_size(num):
    for unit in ("B", "KB", "MB", "GB"):
        if num < 1024 or unit == "GB":
            return "%.1f %s" % (num, unit) if unit != "B" else "%d B" % num
        num /= 1024.0
