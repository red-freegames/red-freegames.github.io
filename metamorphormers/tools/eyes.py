#!/usr/bin/env python3
"""目の位置・力が広がりはじめる所・当たる場所を絵に重ねた確認画像を作る。

使い方: python3 tools/eyes.py [出力先.jpg] [id ...]
  idを省くと全員。左がカード（赤=目、黄色=hit）、右が攻撃の絵（青=atk.at 当たる場所）。
  闇で光る場面が台なしにならないよう、1体ずつ目で見て合わせること。
"""
import glob
import json
import os
import re
import sys

from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def main(argv):
    out = argv[0] if argv and argv[0].endswith((".jpg", ".png")) else "/tmp/eyes.jpg"
    want = [a for a in argv if not a.endswith((".jpg", ".png"))]
    data = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "data-*.js"))):
        for m in re.findall(r'\{"id":.*?\}(?=,\n|\n\])', open(f, encoding="utf-8").read()):
            r = json.loads(m)
            data[r["id"]] = r
    ids = want or list(data)
    cols = 4
    tw, th = 240, 300  # カードと攻撃（-2）を並べる
    rows = (len(ids) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw * 2, rows * (th + 22)), (16, 16, 16))
    d = ImageDraw.Draw(sheet)
    for i, id_ in enumerate(ids):
        r = data[id_]
        im = Image.open(os.path.join(ROOT, "art", id_ + ".webp")).convert("RGB").resize((tw, th))
        x, y = (i % cols) * tw * 2, (i // cols) * (th + 22)
        sheet.paste(im, (x, y + 22))
        atk_path = os.path.join(ROOT, "art", id_ + "-2.webp")
        if os.path.exists(atk_path):
            aim = Image.open(atk_path).convert("RGB").resize((tw, th))
            sheet.paste(aim, (x + tw, y + 22))
        d.text((x + 6, y + 4), id_, fill=(255, 255, 0))
        dd = ImageDraw.Draw(sheet)
        for e in r.get("eye", []):
            cx, cy = x + e[0] * tw, y + 22 + e[1] * th
            dd.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], outline=(255, 40, 40), width=3)
        for p, col, ox in ((r.get("hit"), (255, 220, 0), 0), (r.get("atk", {}).get("at"), (60, 180, 255), tw)):
            if p:
                cx, cy = x + ox + p[0] * tw, y + 22 + p[1] * th
                dd.line([cx - 11, cy, cx + 11, cy], fill=col, width=3)
                dd.line([cx, cy - 11, cx, cy + 11], fill=col, width=3)
    sheet.save(out, quality=88)
    print(out, sheet.size, len(ids), "種")


if __name__ == "__main__":
    main(sys.argv[1:])
