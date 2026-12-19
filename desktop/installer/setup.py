# -*- coding: utf-8 -*-
"""豆芽HTML编辑器 · 安装向导（图形界面）"""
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
    "1. 本软件是免费的可视化网页编辑工具，个人与商业项目均可自由使用。\n"
    "2. 你制作的网页与图片只保存在本机，不会上传到任何服务器。\n"
    "3. 导出的 HTML 文件可自由分享、部署，没有额外限制。\n"
    "4. 卸载时不会删除本机自动保存的草稿，重新安装后可继续编辑。\n"
    "5. 请勿使用本软件制作违法违规内容。"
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

        root.title("豆芽HTML编辑器 安装程序")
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
        self.btn_cancel = self.mk_button(self.footer, "取消", self.on_cancel, kind="ghost")
        self.btn_cancel.pack(side="left", padx=(30, 0), pady=14)
        self.btn_next = self.mk_button(self.footer, "下一步", self.on_next, kind="primary")
        self.btn_next.pack(side="right", padx=(8, 30), pady=14)
        self.btn_back = self.mk_button(self.footer, "上一步", self.on_back, kind="ghost")
        self.btn_back.pack(side="right", pady=14)

        self.pages = [self.build_page1(), self.build_page2(), self.build_page3()]
        self.show(0)
        self.root.after(120, self.poll_queue)

    # ---------- 外观 ----------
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
        c.create_text(LEFT_W // 2, 222, text="豆芽HTML编辑器", font=(YAHEI, 15, "bold"), fill=WHITE)
        c.create_text(LEFT_W // 2, 250, text="零代码 · 拖拽做网页", font=(YAHEI, 9), fill="#d8f8ea")
        c.create_text(LEFT_W // 2, H - 46, text="版本 " + core.VERSION, font=(YAHEI, 8), fill="#bff0dc")
        c.create_text(LEFT_W // 2, H - 28, text="适用于 Windows 10 / 11", font=(YAHEI, 8), fill="#bff0dc")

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

    # ---------- 第 1 页 ----------
    def build_page1(self):
        f = tk.Frame(self.body, bg=WHITE)
        self.title(f, "欢迎安装 豆芽HTML编辑器", "把文字、按钮、图片拖进画布，就能做出一个真正的网页。")

        tk.Frame(f, bg=LINE, height=1).pack(fill="x", pady=(16, 14))

        tk.Label(f, text="安装位置", font=(YAHEI, 9, "bold"), bg=WHITE, fg=INK).pack(anchor="w")
        row = tk.Frame(f, bg=WHITE)
        row.pack(fill="x", pady=(6, 4))
        entry = tk.Entry(row, textvariable=self.target, font=(YAHEI, 9), relief="solid", bd=1,
                         highlightthickness=0, bg="#fbfcfd", fg=INK)
        entry.pack(side="left", fill="x", expand=True, ipady=5)
        tk.Button(row, text="浏览…", command=self.choose_dir, font=(YAHEI, 9), bg=WHITE, fg=INK2,
                  relief="solid", bd=1, cursor="hand2", padx=10, pady=3).pack(side="left", padx=(8, 0))
        tk.Label(f, text="安装到当前用户目录，不需要管理员权限，也不影响系统其他软件。",
                 font=(YAHEI, 8), bg=WHITE, fg=GRAY).pack(anchor="w")

        opts = tk.Frame(f, bg=WHITE)
        opts.pack(fill="x", pady=(12, 6))
        for text, var in [("创建桌面快捷方式", self.opt_desktop), ("创建开始菜单快捷方式", self.opt_menu)]:
            tk.Checkbutton(opts, text=text, variable=var, font=(YAHEI, 9), bg=WHITE, fg=INK2,
                           activebackground=WHITE, selectcolor=WHITE, cursor="hand2",
                           highlightthickness=0, bd=0, anchor="w").pack(anchor="w")

        tk.Label(f, text="安装须知", font=(YAHEI, 9, "bold"), bg=WHITE, fg=INK).pack(anchor="w", pady=(8, 4))
        box = tk.Frame(f, bg="#f7f9fb", highlightbackground=LINE, highlightthickness=1)
        box.pack(fill="both", expand=False)
        txt = tk.Text(box, height=6, font=(YAHEI, 8), bg="#f7f9fb", fg=INK2, relief="flat",
                      wrap="word", bd=0, padx=10, pady=8, cursor="arrow")
        txt.insert("1.0", NOTICE)
        txt.configure(state="disabled")
        txt.pack(fill="both", expand=True)

        tk.Checkbutton(f, text="我已阅读并同意上述内容", variable=self.agree, font=(YAHEI, 9),
                       bg=WHITE, fg=INK, activebackground=WHITE, selectcolor=WHITE,
                       cursor="hand2", highlightthickness=0, bd=0,
                       command=self.refresh_buttons).pack(anchor="w", pady=(8, 0))
        return f

    # ---------- 第 2 页 ----------
    def build_page2(self):
        f = tk.Frame(self.body, bg=WHITE)
        self.title(f, "正在安装", "请稍候，通常只需要十几秒。")
        tk.Frame(f, bg=LINE, height=1).pack(fill="x", pady=(16, 18))
        self.pbar = ttk.Progressbar(f, style="green.Horizontal.TProgressbar", mode="determinate", maximum=100)
        self.pbar.pack(fill="x")
        self.status = tk.Label(f, text="准备中…", font=(YAHEI, 9), bg=WHITE, fg=INK2, anchor="w")
        self.status.pack(fill="x", pady=(10, 10))
        self.logbox = tk.Text(f, height=10, font=("Microsoft YaHei UI", 9), bg="#f7f9fb", fg=INK2,
                              relief="flat", bd=0, padx=10, pady=8, state="disabled", wrap="word",
                              highlightbackground=LINE, highlightthickness=1)
        self.logbox.pack(fill="both", expand=True)
        return f

    # ---------- 第 3 页 ----------
    def build_page3(self):
        f = tk.Frame(self.body, bg=WHITE)
        tk.Label(f, text="✅", font=(YAHEI, 34), bg=WHITE, fg=ACCENT).pack(anchor="w", pady=(16, 4))
        tk.Label(f, text="安装完成，可以开始做网页了", font=(YAHEI, 17, "bold"), bg=WHITE, fg=INK,
                 anchor="w").pack(fill="x")
        self.done_path = tk.Label(f, text="", font=(YAHEI, 8), bg=WHITE, fg=GRAY, anchor="w",
                                  wraplength=500, justify="left")
        self.done_path.pack(fill="x", pady=(8, 14))
        tip = tk.Frame(f, bg="#f4fbf7", highlightbackground="#d9f0e5", highlightthickness=1)
        tip.pack(fill="x")
        tk.Label(tip, text="就这么开始：", font=(YAHEI, 9, "bold"), bg="#f4fbf7", fg=ACCENT_DARK,
                 anchor="w").pack(fill="x", padx=14, pady=(10, 2))
        tk.Label(tip, text="① 左侧拖入文字 / 按钮 / 图片\n② 双击文字直接改内容，右侧改颜色和动效\n③ 右上角「导出网页」，得到一个 .html 文件",
                 font=(YAHEI, 9), bg="#f4fbf7", fg="#2f7a5c", anchor="w", justify="left").pack(fill="x", padx=14, pady=(0, 12))
        tk.Checkbutton(f, text="立即启动 豆芽HTML编辑器", variable=self.opt_run, font=(YAHEI, 9),
                       bg=WHITE, fg=INK, activebackground=WHITE, selectcolor=WHITE,
                       cursor="hand2", highlightthickness=0, bd=0).pack(anchor="w", pady=(16, 0))
        return f

    # ---------- 逻辑 ----------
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
            self.btn_next.configure(text="下一步", state="normal")
            self.btn_cancel.configure(state="normal")
        elif self.page == 1:
            self.btn_back.configure(state="disabled")
            self.btn_next.configure(text="安装中…", state="disabled")
            self.btn_cancel.configure(state="disabled")
        else:
            self.btn_back.pack_forget()
            self.btn_cancel.pack_forget()
            self.btn_next.configure(text="完成", state="normal")

    def choose_dir(self):
        path = filedialog.askdirectory(initialdir=os.path.dirname(self.target.get()),
                                       title="选择安装位置")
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
                messagebox.showwarning("还差一步", "请先勾选「我已阅读并同意上述内容」，再继续安装。")
                return
            target = self.target.get().strip()
            if not target:
                messagebox.showwarning("提示", "请填写安装位置")
                return
            low = target.lower()
            for bad in ["c:\\windows", "c:\\program files", "c:\\program files (x86)"]:
                if low.rstrip("\\").lower() == bad:
                    messagebox.showwarning("提示", "请不要直接安装到系统目录，换一个文件夹吧。")
                    return
            try:
                os.makedirs(target, exist_ok=True)
                probe = os.path.join(target, ".douya_write_test")
                with open(probe, "w", encoding="utf-8") as fh:
                    fh.write("ok")
                os.remove(probe)
            except Exception as exc:
                messagebox.showerror("无法写入", "这个文件夹无法写入：\n%s\n\n请换一个位置，例如桌面下的文件夹。" % exc)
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
        self.log("安装位置：" + target)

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
        # 先续约下一次轮询，避免单次异常打断整个进度回路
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
                    self.status.configure(text="安装完成")
                    self.done_path.configure(text="程序位置：" + item[1] + "\n桌面与开始菜单已创建「豆芽HTML编辑器」快捷方式。")
                    self.show(2)
                    self.log("安装成功。")
                elif item[0] == "error":
                    self.installing = False
                    self.status.configure(text="安装失败")
                    self.log("错误：" + item[1])
                    messagebox.showerror("安装失败", item[1])
                    self.btn_cancel.configure(state="normal")
                    self.btn_next.configure(text="关闭", state="normal", command=self.root.destroy)
        except queue.Empty:
            pass
        except Exception:
            import traceback
            traceback.print_exc()
            try:
                self.status.configure(text="出现异常，详见日志")
            except Exception:
                pass

    def launch_app(self):
        exe = os.path.join(self.target.get().strip(), core.EXE_NAME)
        try:
            subprocess.Popen([exe], cwd=os.path.dirname(exe), creationflags=CREATE_NO_WINDOW)
        except Exception as exc:
            messagebox.showwarning("启动失败", "请从桌面快捷方式启动。\n%s" % exc)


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
            app.log("异常：%s" % val)
        except Exception:
            pass

    root.report_callback_exception = on_tk_error

    def on_close():
        if app.installing:
            if not messagebox.askyesno("正在安装", "安装还没结束，确定要退出吗？"):
                return
        if app.finished and app.opt_run.get():
            app.launch_app()
        root.destroy()

    root.protocol("WM_DELETE_WINDOW", on_close)

    # 完成页点击“完成”时按需启动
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
