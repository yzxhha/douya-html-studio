# -*- coding: utf-8 -*-
"""把安装 payload 目录压成 payload.zip（zip 内一律用 / 作分隔符，
否则 installer_core.py 里的 zipfile.extract 在 Windows 上会解出带反斜杠的文件名）。

用法：
    python tools/mkpayload.py build/payload build/payload.zip
"""
import os
import sys
import zipfile


def main(src, out):
    if not os.path.isdir(src):
        raise SystemExit("payload 目录不存在: " + src)
    if os.path.exists(out):
        os.remove(out)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    count = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for root, _dirs, files in os.walk(src):
            for name in files:
                full = os.path.join(root, name)
                rel = os.path.relpath(full, src).replace(os.sep, "/")
                zf.write(full, rel)
                count += 1
    print("payload.zip: %d 个文件, %.2f MB" % (count, os.path.getsize(out) / 1048576.0))


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit("用法: python tools/mkpayload.py <payload目录> <输出zip>")
    main(sys.argv[1], sys.argv[2])
