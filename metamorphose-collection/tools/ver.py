#!/usr/bin/env python3
"""index.html が読むプログラムに、中身から作った番号（?v=…）をつける。
公開の前に必ず動かす：python3 tools/ver.py（--check なら、ずれていないかだけを調べる）
番号が無いと、更新のあとしばらく、新しい画面と古いプログラムが混ざって、ボタンが反応しなくなる。"""
import glob, hashlib, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = os.path.join(R, 'index.html')
def want():
    m = hashlib.sha1()
    for f in sorted(glob.glob(os.path.join(R, '*.js'))): m.update(open(f, 'rb').read())
    v = m.hexdigest()[:8]; h = open(P, encoding='utf-8').read()
    n = re.sub(r'<script src="([\w.]+\.js)(\?v=\w+)?"', lambda x: f'<script src="{x[1]}?v={v}"', h); return h, n, v
if __name__ == '__main__':
    h, n, v = want()
    if '--check' in sys.argv: sys.exit(0 if h == n else '× 番号が古い：python3 tools/ver.py を動かす')
    open(P, 'w', encoding='utf-8').write(n); print('○ 番号', v)
