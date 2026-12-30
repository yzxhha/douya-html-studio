# -*- coding: utf-8 -*-
"""Douya HTML Studio · Setup wizard (GUI)"""
import os
import sys
import time
import queue
import threading
import subprocess
import tkinter as tk
from tkinter import ttk, filedialog, messagebox

import installer_core as core

YAHEI = "Microsoft YaHei UI"
ACCENT = "#18a06b"
ACCENT_DARK = "#0f8a5b"
INK = "#111827"
INK2 = "#4b5563"
GRAY = "#8b95a5"
LINE = "#e6e9ee"
WHITE = "#ffffff"
W, H = 804, 566
LEFT_W = 236
CREATE_NO_WINDOW = 0x08000000

NOTICE = (
    "1. This is a free visual web page editor for personal and commercial projects.\n"
    "2. The pages and images you create stay on this computer and are never uploaded.\n"
    "3. Exported HTML files can be shared and deployed freely.\n"
    "4. Uninstalling keeps your locally saved drafts; reinstall and keep editing.\n"
    "5. Do not use this software to create illegal content."
)


def mix(c1, c2, t):
    a = tuple(int(c1[i:i + 2], 16) for i in (1, 3, 5))
    b = tuple(int(c2[i:i + 2], 16) for i in (1, 3, 5))
    return "#%02x%02x%02x" % tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


class SetupApp:
    def __init__(self, root):
        self.root = root
        self.page = 0
        self.installing = False
        self.finished = False
        self.q = queue.Queue()
        self.target = tk.StringVar(value=core.default_dir())
        self.opt_desktop = tk.BooleanVar(value=True)
        self.opt_menu = tk.BooleanVar(value=True)
        self.opt_run = tk.BooleanVar(value=True)
        self.agree = tk.BooleanVar(value=False)

        root.title("Douya HTML Studio Setup")
        root.configure(bg=WHITE)
        root.resizable(False, False)
        self.center()

        style = ttk.Style()
        try:
            style.theme_use("clam")
        except Exception:
            pass
        style.configure("green.Horizontal.TProgressbar", troughcolor="#eef1f4", bordercolor="#eef1f4",
                        background=ACCENT, lightcolor=ACCENT, darkcolor=ACCENT, thickness=12)

        try:
            root.iconbitmap(default=core.resource("app.ico"))
        except Exception:
            pass

        self.left = tk.Canvas(root, width=LEFT_W, height=H, highlightthickness=0, bd=0)
        self.left.pack(side="left", fill="y")
        self.draw_brand()

        self.right = tk.Frame(root, bg=WHITE)
        self.right.pack(side="left", fill="both", expand=True)

        self.body = tk.Frame(self.right, bg=WHITE)
        self.body.pack(fill="both", expand=True, padx=34, pady=(24, 0))

        self.footer = tk.Frame(self.right, bg="#fafbfc", height=64)
        self.footer.pack(side="bottom", fill="x")
        tk.Frame(self.footer, bg=LINE, height=1).pack(fill="x")
        self.btn_cancel = self.mk_button(self.footer, "Cancel", self.on_cancel, kind="ghost")
        self.btn_cancel.pack(side="left", padx=(30, 0), pady=14)
        self.btn_next = self.mk_button(self.footer, "Next", self.on_next, kind="primary")
        self.btn_next.pack(side="right", padx=(8, 30), pady=14)
        self.btn_back = self.mk_button(self.footer, "Back", self.on_back, kind="ghost")
        self.btn_back.pack(side="right", pady=14)

        self.pages = [self.build_page1(), self.build_page2(), self.build_page3()]
        self.show(0)
        self.root.after(120, self.poll_queue)

    # ---------- Appearance ----------
    def center(self):
        self.root.update_idletasks()
        x = (self.root.winfo_screenwidth() - W) // 2
        y = (self.root.winfo_screenheight() - H) // 2 - 20
        self.root.geometry("%dx%d+%d+%d" % (W, H, x, y))

    def draw_brand(self):
        c = self.left
        for y in range(H):
            c.create_line(0, y, LEFT_W, y, fill=mix("#0b7a50", "#2ac793", y / float(H)))
        self.left_img = None
        try:
            self.left_img = tk.PhotoImage(file=core.resource("icon-160.png"))
            c.create_image(LEFT_W // 2, 118, image=self.left_img)
        except Exception:
            c.create_text(LEFT_W // 2, 118, text="🌱", font=(YAHEI, 40), fill=WHITE)
        c.create_text(LEFT_W // 2, 222, text="Douya HTML Studio", font=(YAHEI, 15, "bold"), fill=WHITE)
        c.create_text(LEFT_W // 2, 250, text="No code · drag to build", font=(YAHEI, 9), fill="#d8f8ea")
        c.create_text(LEFT_W // 2, H - 46, text="Version " + core.VERSION, font=(YAHEI, 8), fill="#bff0dc")
        c.create_text(LEFT_W // 2, H - 28, text="For Windows 10 / 11", font=(YAHEI, 8), fill="#bff0dc")

    def mk_button(self, parent, text, cmd, kind="ghost", width=9):
        if kind == "primary":
            b = tk.Button(parent, text=text, command=cmd, font=(YAHEI, 10), width=width,
                          bg=ACCENT, fg=WHITE, activebackground=ACCENT_DARK, activeforeground=WHITE,
                          relief="flat", bd=0, cursor="hand2", height=1, padx=8, pady=6)
        else:
            b = tk.Button(parent, text=text, command=cmd, font=(YAHEI, 10), width=width,
                          bg="#f2f4f7", fg=INK2, activebackground="#e8ecf1", activeforeground=INK,
                          relief="flat", bd=0, highlightthickness=0, takefocus=0,
                          cursor="hand2", padx=8, pady=7)
        return b

    def title(self, parent, main, sub=""):
        tk.Label(parent, text=main, font=(YAHEI, 17, "bold"), bg=WHITE, fg=INK, anchor="w").pack(fill="x")
        if sub:
            tk.Label(parent, text=sub, font=(YAHEI, 9), bg=WHITE, fg=GRAY, anchor="w").pack(fill="x", pady=(4, 0))

    # ---------- Page 1 ----------
    def build_page1(self):
        f = tk.Frame(self.body, bg=WHITE)
        self.title(f, "Welcome to Douya HTML Studio", "Drag text, buttons and images onto the canvas and you have a real web page.")

        tk.Frame(f, bg=LINE, height=1).pack(fill="x", pady=(16, 14))

        tk.Label(f, text="Install location", font=(YAHEI, 9, "bold"), bg=WHITE, fg=INK).pack(anchor="w")
        row = tk.Frame(f, bg=WHITE)
        row.pack(fill="x", pady=(6, 4))
        entry = tk.Entry(row, textvariable=self.target, font=(YAHEI, 9), relief="solid", bd=1,
                         highlightthickness=0, bg="#fbfcfd", fg=INK)
        entry.pack(side="left", fill="x", expand=True, ipady=5)
        tk.Button(row, text="Browse…", command=self.choose_dir, font=(YAHEI, 9), bg=WHITE, fg=INK2,
                  relief="solid", bd=1, cursor="hand2", padx=10, pady=3).pack(side="left", padx=(8, 0))
        tk.Label(f, text="Installs into your user folder: no admin rights, no effect on other software.",
                 font=(YAHEI, 8), bg=WHITE, fg=GRAY).pack(anchor="w")

        opts = tk.Frame(f, bg=WHITE)
        opts.pack(fill="x", pady=(12, 6))
        for text, var in [("Create desktop shortcut", self.opt_desktop), ("Create Start menu shortcut", self.opt_menu)]:
            tk.Checkbutton(opts, text=text, variable=var, font=(YAHEI, 9), bg=WHITE, fg=INK2,
                           activebackground=WHITE, selectcolor=WHITE, cursor="hand2",
                           highlightthickness=0, bd=0, anchor="w").pack(anchor="w")

        tk.Label(f, text="Before you install", font=(YAHEI, 9, "bold"), bg=WHITE, fg=INK).pack(anchor="w", pady=(8, 4))
        box = tk.Frame(f, bg="#f7f9fb", highlightbackground=LINE, highlightthickness=1)
        box.pack(fill="both", expand=False)
        txt = tk.Text(box, height=6, font=(YAHEI, 8), bg="#f7f9fb", fg=INK2, relief="flat",
                      wrap="word", bd=0, padx=10, pady=8, cursor="arrow")
        txt.insert("1.0", NOTICE)
        txt.configure(state="disabled")
        txt.pack(fill="both", expand=True)

        tk.Checkbutton(f, text="I have read and agree", variable=self.agree, font=(YAHEI, 9),
                       bg=WHITE, fg=INK, activebackground=WHITE, selectcolor=WHITE,
                       cursor="hand2", highlightthickness=0, bd=0,
                       command=self.refresh_buttons).pack(anchor="w", pady=(8, 0))
        return f

    # ---------- Page 2 ----------
    def build_page2(self):
        f = tk.Frame(self.body, bg=WHITE)
        self.title(f, "Installing", "Please wait, this usually takes about ten seconds.")
        tk.Frame(f, bg=LINE, height=1).pack(fill="x", pady=(16, 18))
        self.pbar = ttk.Progressbar(f, style="green.Horizontal.TProgressbar", mode="determinate", maximum=100)
        self.pbar.pack(fill="x")
        self.status = tk.Label(f, text="Preparing…", font=(YAHEI, 9), bg=WHITE, fg=INK2, anchor="w")
        self.status.pack(fill="x", pady=(10, 10))
        self.logbox = tk.Text(f, height=10, font=("Microsoft YaHei UI", 9), bg="#f7f9fb", fg=INK2,
                              relief="flat", bd=0, padx=10, pady=8, state="disabled", wrap="word",
                              highlightbackground=LINE, highlightthickness=1)
        self.logbox.pack(fill="both", expand=True)
        return f

    # ---------- Page 3 ----------
    def build_page3(self):
        f = tk.Frame(self.body, bg=WHITE)
        tk.Label(f, text="✅", font=(YAHEI, 34), bg=WHITE, fg=ACCENT).pack(anchor="w", pady=(16, 4))
        tk.Label(f, text="Install finished — start building pages", font=(YAHEI, 17, "bold"), bg=WHITE, fg=INK,
                 anchor="w").pack(fill="x")
        self.done_path = tk.Label(f, text="", font=(YAHEI, 8), bg=WHITE, fg=GRAY, anchor="w",
                                  wraplength=500, justify="left")
        self.done_path.pack(fill="x", pady=(8, 14))
        tip = tk.Frame(f, bg="#f4fbf7", highlightbackground="#d9f0e5", highlightthickness=1)
        tip.pack(fill="x")
        tk.Label(tip, text="Get started:", font=(YAHEI, 9, "bold"), bg="#f4fbf7", fg=ACCENT_DARK,
                 anchor="w").pack(fill="x", padx=14, pady=(10, 2))
        tk.Label(tip, text="① Drag text / button / image from the left\n② Double-click text to edit it, change colors and animation on the right\n③ Click Export in the top right to get a .html file",
                 font=(YAHEI, 9), bg="#f4fbf7", fg="#2f7a5c", anchor="w", justify="left").pack(fill="x", padx=14, pady=(0, 12))
        tk.Checkbutton(f, text="Launch Douya HTML Studio now", variable=self.opt_run, font=(YAHEI, 9),
                       bg=WHITE, fg=INK, activebackground=WHITE, selectcolor=WHITE,
                       cursor="hand2", highlightthickness=0, bd=0).pack(anchor="w", pady=(16, 0))
        return f

    # ---------- Logic ----------
    def show(self, idx):
        self.page = idx
        for p in self.pages:
            p.pack_forget()
        self.pages[idx].pack(fill="both", expand=True)
        self.refresh_buttons()

    def refresh_buttons(self):
        if self.page == 0:
            if not self.btn_cancel.winfo_manager():
                self.btn_cancel.pack(side="left", padx=(30, 0), pady=14)
            self.btn_back.configure(state="disabled", fg="#c3c9d3")
            self.btn_next.configure(text="Next", state="normal")
            self.btn_cancel.configure(state="normal")
        elif self.page == 1:
            self.btn_back.configure(state="disabled")
            self.btn_next.configure(text="Installing…", state="disabled")
            self.btn_cancel.configure(state="disabled")
        else:
            self.btn_back.pack_forget()
            self.btn_cancel.pack_forget()
            self.btn_next.configure(text="Finish", state="normal")

    def choose_dir(self):
        path = filedialog.askdirectory(initialdir=os.path.dirname(self.target.get()),
                                       title="Choose install location")
        if path:
            if os.path.basename(path) != core.APP_NAME:
                path = os.path.join(path, core.APP_NAME)
            self.target.set(path)

    def log(self, msg):
        self.logbox.configure(state="normal")
        self.logbox.insert("end", msg + "\n")
        self.logbox.see("end")
        self.logbox.configure(state="disabled")

    def on_next(self):
        if self.page == 0:
            if not self.agree.get():
                messagebox.showwarning("One more step", "Please tick I have read and agree before continuing.")
                return
            target = self.target.get().strip()
            if not target:
                messagebox.showwarning("Hint", "Please enter an install location")
                return
            low = target.lower()
            for bad in ["c:\\windows", "c:\\program files", "c:\\program files (x86)"]:
                if low.rstrip("\\").lower() == bad:
                    messagebox.showwarning("Hint", "Please do not install into a system directory; pick another folder.")
                    return
            try:
                os.makedirs(target, exist_ok=True)
                probe = os.path.join(target, ".douya_write_test")
                with open(probe, "w", encoding="utf-8") as fh:
                    fh.write("ok")
                os.remove(probe)
            except Exception as exc:
                messagebox.showerror("Not writable", "This folder is not writable:\n%s\n\nPlease pick another location, for example a folder on your Desktop." % exc)
                return
            self.show(1)
            self.start_install(target)
        elif self.page == 2:
            self.root.destroy()

    def on_back(self):
        if self.page == 0:
            return
        self.show(0)

    def on_cancel(self):
        if self.installing:
            return
        self.root.destroy()

    def start_install(self, target):
        self.installing = True
        self.btn_cancel.configure(state="disabled")
        self.pbar["value"] = 0
        self.log("Install location: " + target)

        def progress(pct, msg):
            self.q.put(("progress", pct, msg))

        def work():
            try:
                core.install(target, desktop=self.opt_desktop.get(), startmenu=self.opt_menu.get(),
                             progress=progress)
                self.q.put(("done", target))
            except Exception as exc:
                self.q.put(("error", str(exc)))

        threading.Thread(target=work, daemon=True).start()

    def poll_queue(self):
        # Schedule the next poll first so one error cannot stall the progress loop
        try:
            self.root.after(120, self.poll_queue)
        except Exception:
            return
        try:
            while True:
                item = self.q.get_nowait()
                if item[0] == "progress":
                    _, pct, msg = item
                    self.pbar["value"] = pct
                    self.status.configure(text=msg)
                    self.log(msg)
                elif item[0] == "done":
                    self.installing = False
                    self.finished = True
                    self.pbar["value"] = 100
                    self.status.configure(text="Install complete")
                    self.done_path.configure(text="Program location: " + item[1] + "\nShortcuts created on the Desktop and in the Start menu.")
                    self.show(2)
                    self.log("Installed successfully.")
                elif item[0] == "error":
                    self.installing = False
                    self.status.configure(text="Install failed")
                    self.log("Error: " + item[1])
                    messagebox.showerror("Install failed", item[1])
                    self.btn_cancel.configure(state="normal")
                    self.btn_next.configure(text="Close", state="normal", command=self.root.destroy)
        except queue.Empty:
            pass
        except Exception:
            import traceback
            traceback.print_exc()
            try:
                self.status.configure(text="Something went wrong, see the log")
            except Exception:
                pass

    def launch_app(self):
        exe = os.path.join(self.target.get().strip(), core.EXE_NAME)
        try:
            subprocess.Popen([exe], cwd=os.path.dirname(exe), creationflags=CREATE_NO_WINDOW)
        except Exception as exc:
            messagebox.showwarning("Launch failed", "Please start it from the desktop shortcut.\n%s" % exc)


def silent_install():
    target = core.default_dir()
    desktop = True
    startmenu = True
    for arg in sys.argv[1:]:
        if arg.lower().startswith("--dir="):
            target = arg.split("=", 1)[1].strip('"')
        if arg.lower() == "--no-shortcuts":
            desktop = False
            startmenu = False
    core.install(target, desktop=desktop, startmenu=startmenu, progress=lambda p, m: None)
    return 0


def main():
    if "--silent" in sys.argv or "/S" in sys.argv:
        return silent_install()

    root = tk.Tk()
    app = SetupApp(root)

    def on_tk_error(exc, val, tb):
        import traceback
        traceback.print_exception(exc, val, tb)
        try:
            app.log("Error: %s" % val)
        except Exception:
            pass

    root.report_callback_exception = on_tk_error

    def on_close():
        if app.installing:
            if not messagebox.askyesno("Installing", "Install is not finished. Quit anyway?"):
                return
        if app.finished and app.opt_run.get():
            app.launch_app()
        root.destroy()

    root.protocol("WM_DELETE_WINDOW", on_close)

    # Launched on demand when Finish is clicked
    orig_next = app.on_next

    def next_wrapper():
        if app.page == 2:
            if app.opt_run.get():
                app.launch_app()
            root.destroy()
            return
        orig_next()

    app.btn_next.configure(command=next_wrapper)

    root.mainloop()
    return 0


if __name__ == "__main__":
    sys.exit(main())
