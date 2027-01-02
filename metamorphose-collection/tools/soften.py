"""絵の中の「四角いまっ黒な部分」の境目を、なだらかな暗がりになじませる。
使い方: python3 tools/soften.py 出力フォルダ 名前 [名前…]   （名前は art/ の中の拡張子なし）
境目が見つからない絵は書き出さない。元の絵は変えない。
"""
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter, distance_transform_edt, binary_opening, binary_closing, binary_dilation, label
from concurrent.futures import ProcessPoolExecutor
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art')
RUN = 46          # 境目とみなす長さ（半分の大きさでの画素）
REACH = float(os.environ.get("REACH", ".2"))   # なじませる幅（絵の幅にたいする割合）

def edges(g):
    """まっすぐな境目の場所"""
    seed = np.zeros(g.shape, bool)
    flat = maximum_filter(g, 5) < 24
    for ax in (0, 1):
        for s in (1, -1):
            b = g if ax == 0 else g.T; q = flat if ax == 0 else flat.T
            b = b[:, ::s]; q = q[:, ::s]; h, w = b.shape
            ok = np.zeros((h, w), bool)
            L = np.maximum(b[:, 8:w-32], b[:, 9:w-31]) - np.maximum(b[:, 13:w-27], b[:, 14:w-26])
            ok[:, 11:w-29] = (L > 7) & q[:, 16:w-24] & q[:, 31:w-9]
            ok = binary_dilation(ok, np.ones((1, 3)))
            ok = binary_closing(ok, np.ones((9, 1)))
            ok = binary_opening(ok, np.ones((RUN, 1)))
            ok = ok[:, ::s]; seed |= ok if ax == 0 else ok.T
    return seed

def one(a):
    out, n = a
    im = Image.open(os.path.join(ART, n + '.webp')).convert('RGB'); W, H = im.size
    g = np.asarray(im.convert('L').resize((W // 2, H // 2)), 'f4')
    sd = edges(g)
    if not sd.any(): return n, 0
    R = W / 2 * REACH
    t = np.clip(distance_transform_edt(~sd) / R, 0, 1); t = t * t * (3 - 2 * t)
    m = np.asarray(Image.fromarray((t * 255).astype('u1')).resize((W, H), Image.BICUBIC), 'f4')[..., None] / 255
    Image.fromarray((np.asarray(im, 'f4') * m + .5).astype('u1')).save(os.path.join(out, n + '.webp'), quality=88, method=4)
    return n, int(sd.sum())

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    with ProcessPoolExecutor(4) as e: R = [r for r in e.map(one, [(out, n) for n in sys.argv[2:]], chunksize=6) if r[1]]
    print(len(R), ' '.join(f'{n}:{c}' for n, c in sorted(R, key=lambda r: -r[1])))
