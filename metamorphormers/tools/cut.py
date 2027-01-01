# 無地の背景の絵を切り抜く：python3 tools/cut.py 元の絵 出力.webp 横はば [画質]。要 numpy pillow scipy
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, label, sum as lsum
src, out, w = sys.argv[1], sys.argv[2], int(sys.argv[3]); q = int(sys.argv[4]) if len(sys.argv) > 4 else 82
a = np.asarray(Image.open(src).convert('RGB')).astype('f4'); H, W = a.shape[:2]; c = np.concatenate([a[:60, :60].reshape(-1, 3), a[:60, -60:].reshape(-1, 3)]); bg = np.median(c, 0)
d = np.abs(np.dstack([gf(a[..., i], 1.0) for i in range(3)]) - bg).max(2); same = d < 17
n = label(same); lb, k = n; sz = lsum(same, lb, range(1, k + 1)); edge = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}
# 外とつながった背景と、足のあいだなどの広いすきま（ざらつきの少ないところだけ）
raw = np.abs(a - bg).max(2); mean = lsum(raw, lb, range(1, k + 1)) / np.maximum(sz, 1); keep = np.zeros(k + 1, bool)
for i in range(1, k + 1): keep[i] = i in edge or (sz[i - 1] > 220 and mean[i - 1] < 9)
m = keep[lb]; al = np.clip((gf(1 - m.astype('f4'), 1.3) - .42) / .4, 0, 1); f = np.where(al[..., None] > .02, (a - bg * (1 - al[..., None])) / np.maximum(al[..., None], .25), a).clip(0, 255)
im = Image.fromarray(np.dstack([f * (al[..., None] > 0), al * 255]).astype('u1'), 'RGBA'); h = round(w * H / W); p = np.asarray(im).astype('f4'); p[..., :3] *= p[..., 3:] / 255; im = Image.fromarray(p.astype('u1'), 'RGBA').resize((w, h), Image.LANCZOS); p = np.asarray(im).astype('f4'); p[..., :3] = np.where(p[..., 3:] > 0, p[..., :3] * 255 / np.maximum(p[..., 3:], 1), 0).clip(0, 255)
Image.fromarray(p.astype('u1'), 'RGBA').save(out, quality=q, method=6, alpha_quality=90); print(os.path.basename(out), os.path.getsize(out) // 1024, 'KB')
