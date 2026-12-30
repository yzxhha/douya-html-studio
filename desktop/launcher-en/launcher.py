# -*- coding: utf-8 -*-
"""
Douya HTML Studio · desktop launcher
Starts a local server and opens the editor in an Edge / Chrome app window (no address bar, like a native app).
"""
import os
import sys
import json
import time
import socket
import shutil
import tempfile
import threading
import subprocess
import webbrowser
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

APP_ID = "DouyaHtmlStudioEN"
APP_TITLE = "Douya HTML Studio"
VERSION = "3.0.0"
CREATE_NO_WINDOW = 0x08000000 if os.name == "nt" else 0

LAST_ACTIVITY = [time.time()]


def app_root():
    if getattr(sys, "frozen", False):
        return os.path.dirname(os.path.abspath(sys.executable))
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


ROOT = app_root()
WEB_DIR = os.path.join(ROOT, "app")
DATA_DIR = os.path.join(os.environ.get("LOCALAPPDATA") or tempfile.gettempdir(), APP_ID)
SESSION = os.path.join(DATA_DIR, "session.json")


def ensure_data_dir():
    try:
        os.makedirs(DATA_DIR, exist_ok=True)
    except Exception:
        pass


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def do_GET(self):
        if self.path.split("?")[0] == "/__alive":
            body = b"ok"
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        LAST_ACTIVITY[0] = time.time()
        return super().do_GET()

    def do_HEAD(self):
        LAST_ACTIVITY[0] = time.time()
        return super().do_HEAD()


def existing_server():
    """Returns the address of a running instance if there is one"""
    try:
        with open(SESSION, "r", encoding="utf-8") as f:
            info = json.load(f)
        port = int(info.get("port"))
    except Exception:
        return None
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=0.7) as conn:
            conn.sendall(b"GET /__alive HTTP/1.0\r\n\r\n")
            data = conn.recv(200)
        if b"200" in data:
            return "http://127.0.0.1:%d/index.html" % port
    except Exception:
        pass
    return None


def find_browser():
    env = os.environ
    bases = [env.get("PROGRAMFILES(X86)"), env.get("PROGRAMFILES"), env.get("LOCALAPPDATA")]
    rels = [
        r"Microsoft\Edge\Application\msedge.exe",
        r"Google\Chrome\Application\chrome.exe",
        r"Microsoft\Edge Beta\Application\msedge.exe",
    ]
    for rel in rels:
        for base in bases:
            if not base:
                continue
            path = os.path.join(base, rel)
            if os.path.isfile(path):
                return path
    for name in ("msedge.exe", "chrome.exe"):
        found = shutil.which(name)
        if found:
            return found
    return None


def browser_args(exe, url):
    profile = os.path.join(DATA_DIR, "browser-profile")
    ensure_quiet_profile(profile, exe)
    return [
        exe,
        "--app=" + url,
        "--user-data-dir=" + profile,
        "--window-size=1580,980",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-background-mode",
        "--disable-session-crashed-bubble",
        "--disable-sync",
        "--disable-features=Translate,msEdgeTranslate,msEdgeIdentityFRE,msEdgeSyncFRE,"
        "msEdgeSidebarV2,msImplicitSignin,EdgeSyncPromo",
        "--lang=zh-CN",
    ]


def ensure_quiet_profile(profile, exe):
    """Pre-seed the browser profile before first run so Edge does not show its sign-in/sync welcome."""
    try:
        os.makedirs(profile, exist_ok=True)
        first_run = os.path.join(profile, "First Run")
        if not os.path.exists(first_run):
            with open(first_run, "w", encoding="utf-8") as fh:
                fh.write("1")
        pref = os.path.join(profile, "Default", "Preferences")
        if not os.path.isfile(pref):
            os.makedirs(os.path.dirname(pref), exist_ok=True)
            data = {
                "browser": {"has_seen_welcome_page": True},
                "sync": {"requested": False, "has_setup_completed": True},
                "signin": {"allowed": False, "allowed_on_next_startup": False},
                "profile": {"exit_type": "Normal", "exited_cleanly": True},
                "edge_sync_promo": {"shown": True},
            }
            with open(pref, "w", encoding="utf-8") as fh:
                json.dump(data, fh)
    except Exception:
        pass


def launch_browser(exe, url):
    try:
        return subprocess.Popen(browser_args(exe, url), creationflags=CREATE_NO_WINDOW)
    except Exception:
        return subprocess.Popen([exe, "--app=" + url], creationflags=CREATE_NO_WINDOW)


def show_keepalive_window(url):
    """Fallback when Edge/Chrome is missing: open in the default browser and keep a small window with a note."""
    try:
        import tkinter as tk
        from tkinter import messagebox

        root = tk.Tk()
        root.title(APP_TITLE)
        root.geometry("430x200")
        root.resizable(False, False)
        root.configure(bg="#ffffff")
        root.update_idletasks()
        w, h = 430, 200
        x = (root.winfo_screenwidth() - w) // 2
        y = (root.winfo_screenheight() - h) // 2
        root.geometry("%dx%d+%d+%d" % (w, h, x, y))
        tk.Label(root, text="🌱  " + APP_TITLE, font=("Microsoft YaHei UI", 13, "bold"),
                 bg="#ffffff", fg="#0f8a5b").pack(pady=(22, 6))
        tk.Label(root, text="The editor is open in your browser.\nClose this window to quit.",
                 font=("Microsoft YaHei UI", 9), bg="#ffffff", fg="#4b5563", justify="center").pack()
        tk.Button(root, text="Open the UI", command=lambda: webbrowser.open(url),
                  font=("Microsoft YaHei UI", 9)).pack(pady=10)

        def on_close():
            root.destroy()

        root.protocol("WM_DELETE_WINDOW", on_close)
        webbrowser.open(url)
        root.mainloop()
    except Exception:
        webbrowser.open(url)
        # Without a browser window it stays up for at most 30 minutes
        while time.time() - LAST_ACTIVITY[0] < 1800:
            time.sleep(5)


def write_session(port):
    try:
        with open(SESSION, "w", encoding="utf-8") as f:
            json.dump({"port": port, "pid": os.getpid(), "time": time.time()}, f)
    except Exception:
        pass


def clear_session():
    try:
        if os.path.isfile(SESSION):
            os.remove(SESSION)
    except Exception:
        pass


def fatal(msg):
    try:
        import tkinter as tk
        from tkinter import messagebox
        r = tk.Tk()
        r.withdraw()
        messagebox.showerror(APP_TITLE, msg)
        r.destroy()
    except Exception:
        sys.stderr.write(msg + "\n")


def selftest():
    """Self-test: start the local server and fetch key files (used to verify the build)"""
    import urllib.request
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]
    ok = True
    details = []
    for path in ("/index.html", "/js/core.js", "/js/main.js", "/css/app.css"):
        try:
            with urllib.request.urlopen("http://127.0.0.1:%d%s" % (port, path), timeout=6) as resp:
                data = resp.read()
                details.append("%s status=%s size=%d" % (path, resp.status, len(data)))
                if resp.status != 200 or len(data) < 100:
                    ok = False
        except Exception as exc:
            ok = False
            details.append("%s ERROR %s" % (path, exc))
    httpd.shutdown()
    out = os.environ.get("DOUYA_SELFTEST_OUT") or os.path.join(DATA_DIR, "selftest.txt")
    try:
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, "w", encoding="utf-8") as f:
            f.write(("OK" if ok else "FAIL") + "\n" + "\n".join(details))
    except Exception:
        pass
    return 0 if ok else 1


def main():
    if os.environ.get("DOUYA_SELFTEST"):
        return selftest()

    if not os.path.isfile(os.path.join(WEB_DIR, "index.html")):
        fatal("Install is incomplete: app/index.html is missing.\nPlease run the installer again.")
        return 1

    ensure_data_dir()
    exe = find_browser()

    running = existing_server()
    if running:
        if exe:
            launch_browser(exe, running).wait()
        else:
            webbrowser.open(running)
        return 0

    try:
        httpd = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    except Exception as exc:
        fatal("Cannot start the local server: %s" % exc)
        return 1

    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, kwargs={"poll_interval": 0.3}, daemon=True).start()
    url = "http://127.0.0.1:%d/index.html" % port
    write_session(port)

    if not exe:
        show_keepalive_window(url)
        httpd.shutdown()
        clear_session()
        return 0

    started = time.time()
    proc = launch_browser(exe, url)
    try:
        while True:
            time.sleep(1)
            used = LAST_ACTIVITY[0] > started
            if proc.poll() is not None:
                if used:
                    break
                # The browser handed the request to an existing instance, or the launch failed
                if time.time() - started > 12:
                    if LAST_ACTIVITY[0] <= started:
                        webbrowser.open(url)
                        while time.time() - LAST_ACTIVITY[0] < 1800:
                            time.sleep(5)
                    break
            if used and time.time() - LAST_ACTIVITY[0] > 2700:
                break
            if not used and time.time() - started > 180:
                break
    except KeyboardInterrupt:
        pass
    finally:
        try:
            if proc.poll() is None:
                proc.terminate()
        except Exception:
            pass
        httpd.shutdown()
        clear_session()
    return 0


if __name__ == "__main__":
    sys.exit(main())
