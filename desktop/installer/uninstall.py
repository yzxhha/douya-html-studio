# -*- coding: utf-8 -*-
"""豆芽HTML编辑器 · 卸载程序"""
import os
import sys
import queue
import threading
import tkinter as tk
from tkinter import messagebox, ttk

import installer_core as core

YAHEI = "Microsoft YaHei UI"
ACCENT = "#18a06b"
INK = "#111827"
INK2 = "#4b5563"
GRAY = "#8b95a5"
LINE = "#e6e9ee"
WHITE = "#ffffff"


class UninstallApp:
    def __init__(self, root, target):
        self.root = root
        self.target = target
        self.q = queue.Queue()
        self.busy = False
        root.title("卸载 豆芽HTML编辑器")
        root.configure(bg=WHITE)
        root.resizable(False, False)
        root.geometry("540x360")
        root.update_idletasks()
        x = (root.winfo_screenwidth() - 540) // 2
        y = (root.winfo_screenheight() - 360) // 2
        root.geometry("540x360+%d+%d" % (x, y))
        try:
            root.iconbitmap(default=core.resource("app.ico"))
        except Exception:
            pass

        tk.Label(root, text="🌱", font=(YAHEI, 30), bg=WHITE, fg=ACCENT).pack(pady=(22, 2))
        tk.Label(root, text="卸载 豆芽HTML编辑器", font=(YAHEI, 14, "bold"), bg=WHITE, fg=INK).pack()
        tk.Label(root, text="将从本机删除程序文件和快捷方式。", font=(YAHEI, 9), bg=WHITE, fg=INK2).pack(pady=(6, 0))
        tk.Label(root, text="你的草稿（自动保存的内容）会保留，重新安装后可继续编辑。",
                 font=(YAHEI, 9), bg=WHITE, fg=GRAY).pack(pady=(2, 0))
        tk.Label(root, text="安装位置：" + target, font=(YAHEI, 8), bg=WHITE, fg=GRAY,
                 wraplength=480).pack(pady=(8, 0))

        self.pbar = ttk.Progressbar(root, style="green.Horizontal.TProgressbar", mode="determinate", maximum=100)
        self.pbar.pack(fill="x", padx=36, pady=(16, 6))
        self.status = tk.Label(root, text="", font=(YAHEI, 8), bg=WHITE, fg=GRAY)
        self.status.pack()

        bar = tk.Frame(root, bg=WHITE)
        bar.pack(side="bottom", pady=18)
        self.btn_cancel = tk.Button(bar, text="取消", command=root.destroy, font=(YAHEI, 9), width=9,
                                    bg=WHITE, fg=INK2, relief="solid", bd=1, cursor="hand2", pady=4)
        self.btn_cancel.pack(side="left", padx=8)
        self.btn_ok = tk.Button(bar, text="确定卸载", command=self.start, font=(YAHEI, 9), width=10,
                                bg="#d9534f", fg=WHITE, activebackground="#c9302c", activeforeground=WHITE,
                                relief="flat", bd=0, cursor="hand2", pady=5)
        self.btn_ok.pack(side="left", padx=8)

    def start(self):
        if not messagebox.askyesno("确认卸载", "确定要卸载 豆芽HTML编辑器 吗？"):
            return
        self.busy = True
        self.btn_ok.configure(state="disabled")
        self.btn_cancel.configure(state="disabled")

        def work():
            try:
                core.uninstall(self.target, progress=lambda p, m: self.q.put(("p", p, m)))
                self.q.put(("done",))
            except Exception as exc:
                self.q.put(("error", str(exc)))

        threading.Thread(target=work, daemon=True).start()
        self.root.after(120, self.poll)

    def poll(self):
        try:
            while True:
                item = self.q.get_nowait()
                if item[0] == "p":
                    self.pbar["value"] = item[1]
                    self.status.configure(text=item[2])
                elif item[0] == "done":
                    self.pbar["value"] = 100
                    self.status.configure(text="卸载完成")
                    messagebox.showinfo("卸载完成", "豆芽HTML编辑器 已从本机移除。\n你的草稿已保留。")
                    self.root.destroy()
                    return
                elif item[0] == "error":
                    messagebox.showerror("卸载失败", item[1])
                    self.btn_ok.configure(state="normal")
                    self.btn_cancel.configure(state="normal")
                    return
        except queue.Empty:
            pass
        self.root.after(120, self.poll)


def main():
    target = core.read_install_location() or core.default_dir()
    if "--silent" in sys.argv or "/S" in sys.argv:
        core.uninstall(target, progress=lambda p, m: None)
        return 0
    root = tk.Tk()
    UninstallApp(root, target)
    root.mainloop()
    return 0


if __name__ == "__main__":
    sys.exit(main())
