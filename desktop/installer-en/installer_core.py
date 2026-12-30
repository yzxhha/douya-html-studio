# -*- coding: utf-8 -*-
"""Douya HTML Studio · install/uninstall core (shared by setup.py and uninstall.py)"""
import os
import sys
import json
import time
import shutil
import zipfile
import winreg
import subprocess

APP_ID = "DouyaHtmlStudioEN"
APP_NAME = "Douya HTML Studio"
VERSION = "3.0.0"
PUBLISHER = "Douya Studio"
EXE_NAME = "DouyaHtmlStudioEN.exe"
UNINSTALL_NAME = "Uninstall.exe"
MARKER = ".douya-install.json"
LNK_NAME = "Douya HTML Studio.lnk"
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
    """Extract and install the payload into target"""
    def report(pct, msg):
        if progress:
            progress(pct, msg)

    report(3, "Preparing the install folder…")
    os.makedirs(target, exist_ok=True)

    zp = payload_zip()
    if not os.path.isfile(zp):
        raise RuntimeError("Broken installer: payload.zip is missing")

    with zipfile.ZipFile(zp) as zf:
        items = zf.infolist()
        total = max(1, len(items))
        report(8, "Extracting program files…")
        for i, item in enumerate(items):
            zf.extract(item, target)
            if i % 5 == 0:
                report(8 + int(62 * i / total), "Extracting files… (%d/%d)" % (i + 1, total))

    report(74, "Registering install info…")
    marker = {
        "app": APP_ID,
        "name": APP_NAME,
        "version": VERSION,
        "installed_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "files": ["DouyaHtmlStudioEN.exe", "Uninstall.exe", "app", "ReadMe.txt", "app.ico"]
    }
    with open(os.path.join(target, MARKER), "w", encoding="utf-8") as f:
        json.dump(marker, f, ensure_ascii=False, indent=2)

    report(82, "Creating shortcuts…")
    try:
        make_shortcuts(target, desktop, startmenu)
    except Exception:
        pass

    report(92, "Writing uninstall info…")
    write_registry(target)

    report(100, "Install complete")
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
        script.append("$s.Description = 'Zero-code visual web page editor'")
        script.append("$s.Save()")
    if startmenu:
        script.append("$prog = [Environment]::GetFolderPath('Programs')")
        script.append("$dir = Join-Path $prog '%s'" % _esc(APP_NAME))
        script.append("if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }")
        script.append("$s2 = $ws.CreateShortcut((Join-Path $dir '%s'))" % _esc(LNK_NAME))
        script.append("$s2.TargetPath = '%s'" % _esc(exe))
        script.append("$s2.WorkingDirectory = '%s'" % _esc(target))
        script.append("$s2.IconLocation = '%s,0'" % _esc(exe))
        script.append("$s2.Description = 'Zero-code visual web page editor'")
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
    report(10, "Closing the running app…")
    kill_app()
    time.sleep(0.6)

    report(35, "Removing shortcuts…")
    remove_shortcuts()

    report(50, "Cleaning the registry…")
    remove_registry()

    report(65, "Removing program files…")
    marker = os.path.join(target, MARKER)
    if os.path.isfile(marker):
        # Our own install dir, removed entirely (delayed delete so we do not delete ourselves)
        schedule_dir_delete(target)
    else:
        for name in [EXE_NAME, UNINSTALL_NAME, "app", "ReadMe.txt", "app.ico", MARKER]:
            _safe_remove(os.path.join(target, name))

    report(100, "Uninstall complete")
    return target


def schedule_dir_delete(target):
    """The uninstaller itself sits in the dir and is deleted by cmd after 2 seconds"""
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
