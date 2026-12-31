# 原稿にする：python3 ink.py 撮った絵のフォルダ 出力先 [カット名…]。白・トーン・ベタに置きかえ、必要なカットだけ差し色（朱）を入れる
import sys, os, numpy as np
from PIL import Image, ImageFilter
src, out, only = sys.argv[1], sys.argv[2], sys.argv[3:]; os.makedirs(out, exist_ok=True)
SPOT = {'burst', 'punch', 'card'}; RED = np.array([255, 74, 40], float)
def ink(k):
    a = np.asarray(Image.open(f'{src}/{k}-a.png')).astype(float) / 255; b = np.asarray(Image.open(f'{src}/{k}-b.png')).astype(float) / 255
    W = np.array([.3, .59, .11]); A = a[..., 3]; r, g, bl = a[..., 0], a[..., 1], a[..., 2]; L = a[..., :3] @ W; Ls = b[..., :3] @ W; sh = (Ls < L * .5) & (L > .1)
    skin = (r > .6) & (r > g * 1.12) & (g > bl * 1.08) & (g > .42) & (bl > .28); red = (r > .7) & (g < .5) & (bl < .38)
    c = np.select([L < .21, skin, L < .33, L < .47], [1., 0., .4, .13], 0.); cs = np.select([L < .21, skin, L < .33, L < .56], [1., .22, 1., .5], .28); c = np.where(sh, cs, c)
    h, w = L.shape; y, x = np.mgrid[0:h, 0:w]; P = 13.; u = (x + y) * .7071 / P; v = (x - y) * .7071 / P; d = np.hypot(u - np.round(u), v - np.round(v)); d2 = np.hypot(u - np.floor(u) - .5, v - np.floor(v) - .5)
    m = np.where(c <= .5, d < np.sqrt(np.clip(c, 0, .5) / np.pi), d2 > np.sqrt(np.clip(1 - c, 0, .5) / np.pi)) & (c > 0) | (c >= 1)
    base = np.ones((h, w, 3)) * 255
    if k in SPOT: base[red] = RED; m = np.where(red & (c < 1), (d < np.sqrt(.3 / np.pi)) & sh, m)
    base[m] = (16, 13, 11); I0 = Image.fromarray(((A > .5) * 255).astype('uint8')); bl_ = (A > .5) & (np.asarray(I0.filter(ImageFilter.GaussianBlur(4))) < 215); base[bl_] = (16, 13, 11); e1 = np.asarray(I0.filter(ImageFilter.MaxFilter(9))) > 0; e2 = np.asarray(I0.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(3))) / 255; o = A[..., None]; base = base * o + np.where(e1[..., None], np.array([16, 13, 11.]), 255.) * (1 - o); A8 = (np.maximum(A, e2) * 255)[..., None]; im = np.concatenate([base, A8], -1); im = im.reshape(h // 2, 2, w // 2, 2, 4); al = im[..., 3:4]; s = al.sum((1, 3)); rgb = (im[..., :3] * al).sum((1, 3)) / np.maximum(s, 1); I = Image.fromarray(np.concatenate([rgb, s / 4], -1).clip(0, 255).astype('uint8'))
    I.quantize(16, method=Image.Quantize.FASTOCTREE, dither=0).convert('RGBA').save(f'{out}/{k}.webp', lossless=True, quality=90, method=5); print(k, I.size, os.path.getsize(f'{out}/{k}.webp') // 1024, 'KB')
for k in only or sorted({f[:-6] for f in os.listdir(src) if f.endswith('-a.png')}): ink(k)
