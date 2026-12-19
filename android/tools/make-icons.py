# -*- coding: utf-8 -*-
"""根据 android/assets-icon-src.png 生成各密度启动图标。

用法：
    pip install pillow
    python tools/make-icons.py
"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                       # android/
RES = os.path.join(ROOT, "app", "res")
SRC = os.path.join(ROOT, "assets-icon-src.png")    # 1536x1536 原图

SIZES = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}


def main():
    src = Image.open(SRC).convert("RGBA")
    for density, size in SIZES.items():
        out_dir = os.path.join(RES, "mipmap-" + density)
        os.makedirs(out_dir, exist_ok=True)
        path = os.path.join(out_dir, "ic_launcher.png")
        src.resize((size, size), Image.LANCZOS).save(path, optimize=True)
        print(path, size)
    print("done")


if __name__ == "__main__":
    main()
