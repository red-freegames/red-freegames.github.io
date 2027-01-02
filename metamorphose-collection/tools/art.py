# 依頼した絵をゲーム用にととのえる：python3 tools/art.py 元の絵 id 。art/<id>.webp（絵）、art/<id>-m.webp（赤=人間、緑=奥行き）を作る。要 numpy pillow scipy opencv
import sys, json, os, numpy as np, cv2
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
src, id_ = sys.argv[1:3]; here = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(f'{here}/art.json'))[id_]
a = np.asarray(Image.open(src).convert('RGB').resize((1408, 1760), Image.LANCZOS)).astype('f4'); H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype('f4'); P = lambda q: (np.array(q) * W / 900).astype(int)
# 1. 黒くぬけた四角を、渦の線で埋める（流れにそって粒をのばす）
hole = np.zeros((H, W), 'f4')
for x0, y0, x1, y1 in J.get('hole', []): hole[y0:y1, x0:x1] = 1
if hole.any():
    vx, vy = np.zeros((H, W), 'f4'), np.zeros((H, W), 'f4')
    for cx, cy, s in J['swirl']: dx, dy = xx - cx, yy - cy; r = np.hypot(dx, dy) + 30; w = s * np.exp(-r / 900) / r; vx += -dy * w; vy += dx * w * .8
    n = np.hypot(vx, vy) + 1e-6; vx /= n; vy /= n; rng = np.random.default_rng(4); out = np.zeros((H, W), 'f4')
    for sz, L, k in [(1.3, 40, 1.), (2.6, 60, .8)]:
        no = gf(rng.standard_normal((H, W)).astype('f4'), sz); no /= no.std(); acc = no.copy()
        for sg in (1, -1):
            px, py = xx.copy(), yy.copy()
            for _ in range(L): ix, iy = px.clip(0, W - 1).astype(int), py.clip(0, H - 1).astype(int); px += sg * 2.5 * vx[iy, ix]; py += sg * 2.5 * vy[iy, ix]; acc += no[py.clip(0, H - 1).astype(int), px.clip(0, W - 1).astype(int)]
        acc /= acc.std(); out += k * acc
    out /= out.std(); big = gf(rng.standard_normal((H, W)).astype('f4'), 60); big /= big.std(); st = np.clip((out + big * .5 - .25) / .5, 0, 1); hi = np.clip((out + big * .8 - 1.7) / .4, 0, 1); far = 1 - .45 * np.clip(np.hypot(xx - W * .55, yy - H * .5) / 1100, 0, 1)
    f = (np.array([13, 13, 16.]) + st[..., None] * np.array([17, 18, 21.]) + hi[..., None] * np.array([38, 40, 43.])) * far[..., None]
    m = np.clip(gf(hole, 34) * 2.1 - .05, 0, 1) * 1.0; blk = np.clip(1 - (gf(a.max(2), 3) - 4) / 26, 0, 1); a = np.maximum(a, 0) * 1 + f * (m * np.clip(blk + .0, 0, 1))[..., None]
# 2. 人間の形
g = np.full((H, W), cv2.GC_BGD, 'u1'); kk = J.get('k', 61); poly = P(J['man']); band = np.zeros((H, W), 'u1'); cv2.fillPoly(band, [poly], 1); k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); g[cv2.dilate(band, k(kk)) > 0] = cv2.GC_PR_BGD; g[band > 0] = cv2.GC_PR_FGD; g[cv2.erode(band, k(kk)) > 0] = cv2.GC_FGD
for q in J.get('cut', []): cv2.fillPoly(g, [P(q)], cv2.GC_BGD)
li = np.clip(255 * (a / 255) ** .55, 0, 255).astype('u1'); cv2.grabCut(li[:, :, ::-1].copy(), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); m = ((g == 1) | (g == 3)).astype('u1')
n, lb, st_, _ = cv2.connectedComponentsWithStats(m); m = (lb == 1 + st_[1:, 4].argmax()).astype('u1'); inv = 1 - m; n, lb, st_, _ = cv2.connectedComponentsWithStats(inv)
for i in range(1, n):
    if st_[i, 4] < 9000: m[lb == i] = 1
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k(5))
for pl in J.get('line', []): cv2.polylines(m, [P(pl)], False, 1, 11, cv2.LINE_AA)
M = gf(m.astype('f4'), 1.2)
# 3. 奥行き：0=奥、1=手前。生き物 .22、人間は点ごとの深さをなめらかにつなぐ
wt = np.zeros((H, W), 'f4'); dz = np.zeros((H, W), 'f4')
for x, y, z, r in J['depth']: x, y, r = [v * W / 900 for v in (x, y, r)]; w = np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * r * r)) + 1e-5; wt += w; dz += w * z
D = (dz / wt) * gf(M, 9) + (1 - gf(M, 9)) * .12; D = gf(D, 10)
o = f'{here}/../art'; os.makedirs(o, exist_ok=True); Image.fromarray(a.clip(0, 255).astype('u1')).save(f'{o}/{id_}.webp', quality=84, method=6); Image.fromarray(np.dstack([M * 255, D * 255, np.zeros((H, W))]).clip(0, 255).astype('u1')).resize((704, 880), Image.LANCZOS).save(f'{o}/{id_}-m.webp', quality=88, method=6)
if len(sys.argv) > 3: z = np.where(M[..., None] > .5, a * 1.8, a * .5 + np.array([0, 60, 120.])); Image.fromarray(np.hstack([(a * 1.6), z, np.dstack([D * 255] * 3)]).clip(0, 255).astype('u1')).resize((2100, 875)).save(sys.argv[3])
print(id_, [os.path.getsize(f'{o}/{id_}{s}.webp') // 1024 for s in ('', '-m')], 'KB')
