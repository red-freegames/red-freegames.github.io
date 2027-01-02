#!/usr/bin/env python3
"""足りない絵・idの重複・抜けた項目・大きすぎるファイルを見つけて止める。

使い方: python3 tools/check.py [--strict]
  --strict … 警告（出典が空、-c/-m/-1が無い等）でも失敗にする
終わりの表で、星・攻撃の型・構図・性別のかたよりを確かめる（100種ごとの確認用）。
"""
import glob
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ATK_K = ["hit", "slash", "pierce", "crush", "lift", "drop", "bolt", "boom",
         "beam", "swarm", "bind", "poison", "freeze", "vanish", "counter"]
# ファイル名の決まり: (横, 縦, 重さの上限KB)
SIZE = [("-t.webp", (360, 450, 60)), ("-1.webp", (1080, 1920, 640)), ("-2.webp", (1080, 1920, 640)),
        ("-m.webp", (1080, 1350, 640)), ("-c.webp", (None, None, 640)), (".webp", (1080, 1350, 640))]
COMMON = {  # 生き物以外の絵
    "title.webp": (2048, 1152, 700), "title-v.webp": (1080, 1920, 700), "all.webp": (1920, 1080, 700),
    "back.webp": (1080, 1350, 500),
}
err, warn = [], []


def load_js_objects(path, pattern):
    src = open(path, encoding="utf-8").read()
    return [json.loads(m) for m in re.findall(pattern, src)]


def main():
    strict = "--strict" in sys.argv
    import ver
    a, b, _ = ver.want()
    if a != b:
        err.append("index.html: プログラムの番号が古い（python3 tools/ver.py を動かす）")
    life = open(os.path.join(ROOT, "life.js"), encoding="utf-8").read()
    regs = re.findall(r"\{ id: '(\w+)', n:", life.split("const ATT")[0])
    atts = re.findall(r"\{ id: '(\w+)', n:", life.split("const ATT")[1])
    index = load_js_objects(os.path.join(ROOT, "life.js"), r'\{"id":.*?\}(?=,|\n\])')
    data = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "data-*.js"))):
        for rec in load_js_objects(f, r'\{"id":.*?\}(?=,\n|\n\])'):
            if rec["id"] in data:
                err.append(f"data: idが重複 {rec['id']}")
            data[rec["id"]] = rec
    ids = [l["id"] for l in index]
    if len(ids) != len(set(ids)):
        err.append("life.js: idが重複している")
    for l in index:
        if l.get("at") not in atts:
            err.append(f"{l['id']}: 属性 {l.get('at')} が ATT に無い")
        if l["reg"] not in regs and l["reg"] != "*":
            err.append(f"{l['id']}: 地域 {l['reg']} が REG に無い")
        if l["star"] not in (2, 3, 4, 5, 6):
            err.append(f"{l['id']}: 星がおかしい {l['star']}")
        if l["id"] not in data:
            err.append(f"{l['id']}: data-*.js に設定が無い")
    for i in data:
        if i not in ids:
            err.append(f"data: 一覧に無い id {i}")

    need = ["sci", "say", "type", "pow", "real", "st", "pose", "sex", "eye", "glow", "hit", "nm", "q", "atk"]
    for l in index:
        r = data.get(l["id"], {})
        for k in need:
            if k not in r or r[k] in ("", [], None):
                err.append(f"{l['id']}: 項目 {k} が抜けている")
        if not r.get("src"):
            warn.append(f"{l['id']}: 出典 src が空（本当の話を確かめたらURLを入れる）")
        if len(r.get("st", [])) != 4 or any(not 1 <= v <= 5 for v in r.get("st", [])):
            err.append(f"{l['id']}: st は1〜5が4つ")
        for k in ("q", "nm", "w", "s"):
            if not isinstance(r.get(k), list) or not r.get(k):
                err.append(f"{l['id']}: {k} は配列")
        if r.get("pose") not in (1, 2, 3, 4, 5):
            err.append(f"{l['id']}: pose は1〜5")
        if r.get("sex") not in ("m", "f"):
            err.append(f"{l['id']}: sex は m/f")
        for name, pts in (("eye", r.get("eye", [])), ("hit", [r.get("hit")]), ("cr", [r.get("cr")])):
            for p in pts:
                if p and name != "cr" and not (0 <= p[0] <= 1 and 0 <= p[1] <= 1):
                    err.append(f"{l['id']}: {name} の座標が絵の外 {p}")
        atk = r.get("atk", {})
        if atk.get("k") not in ATK_K:
            err.append(f"{l['id']}: atk.k が15種類に無い {atk.get('k')}")
        if len(atk.get("w", [])) != 2 or len(atk.get("s", [])) != 2:
            err.append(f"{l['id']}: atk.w と atk.s は2つずつ")
        at = atk.get("at", [.5, .5])
        if not (0 <= at[0] <= 1 and 0 <= at[1] <= 1):
            err.append(f"{l['id']}: atk.at が絵の外 {at}")

    art = os.path.join(ROOT, "art")
    def check_img(name, spec, required=True):
        p = os.path.join(art, name)
        if not os.path.exists(p):
            (err if required else warn).append(f"art/{name} が無い")
            return
        w, h, cap = spec
        im = Image.open(p)
        if w and im.size != (w, h):
            err.append(f"art/{name}: 大きさ {im.size}（決まりは {w}x{h}。tools/normalize.py でそろえる）")
        kb = os.path.getsize(p) // 1024
        if kb > cap:
            err.append(f"art/{name}: {kb}KB（上限 {cap}KB）")

    for l in index:
        i = l["id"]
        check_img(f"{i}.webp", (1080, 1350, 440))
        check_img(f"{i}-t.webp", (360, 450, 60))
        check_img(f"{i}-2.webp", (1080, 1920, 540))
        check_img(f"{i}-1.webp", (1080, 1920, 540), required=False)   # 無ければ -2 の1枚で動く
        check_img(f"{i}-m.webp", (None, None, 400), required=False)   # 無ければ名前を手前に出す
        check_img(f"{i}-c.webp", (900, 900, 300), required=False)   # 生き物だけ。無ければカードから切り出す
        p = os.path.join(art, f"{i}-c.webp")
        if os.path.exists(p):
            im = Image.open(p)
            if im.mode != "RGBA":
                err.append(f"art/{i}-c.webp: 背景が透明でない")
            else:
                al = im.getchannel("A")
                if max(al.getpixel(q) for q in ((0, 0), (899, 0), (0, 899), (899, 899))) > 8:
                    err.append(f"art/{i}-c.webp: 四すみが透明でない")
                b = al.point(lambda v: 255 if v > 40 else 0).getbbox() or (0, 0, 0, 0)
                if max(b[2] - b[0], b[3] - b[1]) < 700:
                    err.append(f"art/{i}-c.webp: 生き物が小さい（長いほうの辺が700px以上）")
    for r in regs:
        check_img(f"bg-{r}.webp", (1400, 1400, 440))
    for name, spec in COMMON.items():
        check_img(name, spec)
    for s in (3, 4, 5, 6):
        check_img(f"frame{s}.webp", (1080, 1350, 300))
    for s in (2, 3, 4, 5, 6):
        check_img(f"burst{s}.webp", (1200, 1200, 600))
    for s in (3, 4, 5, 6):
        check_img(f"amber2-{s}.webp", (900, 900, 400))
    for name in ("amber1.webp", "amber2.webp", "amber3.webp", "foe1.webp", "foe2.webp", "foe3.webp"):
        check_img(name, (None, None, 700))

    # 同じ地域の図鑑で、同じ型が3体続かないか／型・向き・場所・擬音の組み合わせが同じでないか
    seen = {}
    for l in index:
        atk = data.get(l["id"], {}).get("atk", {})
        key = (atk.get("k"), atk.get("dir"), tuple(atk.get("at", [])), tuple(atk.get("w", [])))
        if key in seen:
            warn.append(f"{l['id']} と {seen[key]}: 型・向き・場所・擬音が同じ組み合わせ")
        seen[key] = l["id"]
    for r in regs:
        ks = [data[l["id"]]["atk"]["k"] for l in index if l["reg"] == r and l["id"] in data]
        for i in range(len(ks) - 2):
            if ks[i] == ks[i + 1] == ks[i + 2]:
                warn.append(f"地域 {r}: 型 {ks[i]} が3体続いている")

    # かたよりの表
    def tally(label, vals):
        c = {}
        for v in vals:
            c[v] = c.get(v, 0) + 1
        print(f"{label}: " + "　".join(f"{k}={v}" for k, v in sorted(c.items(), key=lambda x: str(x[0]))))
    print(f"生き物 {len(index)}種　地域 {len(regs)}")
    tally("星", [l["star"] for l in index])
    tally("地域", [l["reg"] for l in index])
    tally("攻撃の型", [data[l["id"]]["atk"]["k"] for l in index if l["id"] in data])
    tally("構図", [data[l["id"]].get("pose") for l in index if l["id"] in data])
    tally("性別", [data[l["id"]].get("sex") for l in index if l["id"] in data])

    for w in warn:
        print("△", w)
    for e in err:
        print("×", e)
    if err or (strict and warn):
        print(f"× {len(err)}件の誤り、{len(warn)}件の警告")
        return 1
    print(f"○ 誤りなし（警告 {len(warn)}件）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
