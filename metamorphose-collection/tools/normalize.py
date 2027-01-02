#!/usr/bin/env python3
"""絵の大きさと画質をそろえ、図鑑用の小さいカード <id>-t.webp まで作る。

使い方:
  python3 tools/normalize.py 元の絵.webp art/<id>.webp        # カード 1080x1350
  python3 tools/normalize.py 元の絵.webp art/<id>-2.webp      # 攻撃 1080x1920
  python3 tools/normalize.py 元の絵.webp art/bg-<地域>.webp   # 背景 1400x1400
  python3 tools/normalize.py --thumb art/<id>.webp           # 小さいカードだけ作りなおす
  python3 tools/normalize.py --all-thumbs                    # 全員の小さいカード（絵だけの簡易版）

元の絵は、真ん中を切り出して決まった縦横比に合わせる（引きのばさない）。
重さの目安を超える場合は、画質を少しずつ下げて収める。
※ 図鑑の小さいカードの正式版（名前・わく入り）は tests/thumbs.js が作る。
   --all-thumbs は絵だけの簡易版なので、公開前は thumbs.js を使うこと。
"""
import io
import os
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
# (横, 縦, 重さの目安KB)
SPEC = {
    "card": (1080, 1350, 400),
    "attack": (1080, 1920, 500),
    "thumb": (360, 450, 52),
    "bg": (1400, 1400, 400),
    "amber": (900, 900, 200),
    "burst": (1200, 1200, 400),
    "title-v": (1080, 1920, 500),
    "wide": (1920, 1080, 460),
}


def kind_of(name):
    base = os.path.basename(name)
    if base.startswith("bg-"):
        return "bg"
    if base.startswith("amber"):
        return "amber"
    if base.startswith("burst"):
        return "burst"
    if base == "title-v.webp":
        return "title-v"
    if base in ("title.webp", "all.webp"):
        return "wide"
    if base.endswith("-t.webp"):
        return "thumb"
    if base.endswith(("-1.webp", "-2.webp")):
        return "attack"
    return "card"


def fit(im, w, h):
    """真ん中を切り出して w:h にし、w x h にする。透明は残す。"""
    tw, th = w / h, im.width / im.height
    if th > tw:
        nw = int(im.height * tw)
        x = (im.width - nw) // 2
        im = im.crop((x, 0, x + nw, im.height))
    elif th < tw:
        nh = int(im.width / tw)
        y = (im.height - nh) // 2
        im = im.crop((0, y, im.width, y + nh))
    return im.resize((w, h), Image.LANCZOS)


def save_webp(im, path, cap_kb):
    for q in range(86, 38, -4):
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=q, method=6)
        if buf.tell() <= cap_kb * 1024 or q <= 42:
            with open(path, "wb") as f:
                f.write(buf.getvalue())
            print(f"{path}  {im.width}x{im.height}  画質{q}  {buf.tell() // 1024}KB")
            return buf.tell()
    raise AssertionError


def normalize(src, dst):
    kind = kind_of(dst)
    w, h, cap = SPEC[kind]
    im = Image.open(src)
    # すでに決まった大きさで上限内なら、作りなおして重くしない
    if im.size == (w, h) and os.path.getsize(src) <= cap * 1024:
        if os.path.abspath(src) != os.path.abspath(dst):
            import shutil
            shutil.copyfile(src, dst)
        print(f"{dst}  そのまま（{im.width}x{im.height}  {os.path.getsize(src) // 1024}KB）")
        if kind == "card":
            thumb(dst)
        return
    im = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") and "transparency" in im.info or im.mode == "RGBA" else im.convert("RGB")
    save_webp(fit(im, w, h), dst, cap)
    if kind == "card":
        thumb(dst)


def thumb(card_path):
    """カードの絵から小さいカード <id>-t.webp を作る（絵だけの簡易版）。"""
    dst = card_path[:-5] + "-t.webp" if card_path.endswith(".webp") else card_path + "-t.webp"
    w, h, cap = SPEC["thumb"]
    im = Image.open(card_path).convert("RGB")
    save_webp(fit(im, w, h), dst, cap)


def main(argv):
    if argv[:1] == ["--thumb"] and len(argv) == 2:
        thumb(argv[1])
    elif argv[:1] == ["--all-thumbs"]:
        art = os.path.join(ROOT, "art")
        for f in sorted(os.listdir(art)):
            if f.endswith(".webp") and not any(f.endswith(s) for s in ("-t.webp", "-m.webp", "-c.webp", "-1.webp", "-2.webp")) \
               and not f.startswith(("bg-", "amber", "burst", "frame", "title", "back", "all", "foe")):
                thumb(os.path.join(art, f))
    elif len(argv) == 2:
        normalize(argv[0], argv[1])
    else:
        print(__doc__)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
