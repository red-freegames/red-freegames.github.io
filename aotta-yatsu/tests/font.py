# 見出し用フォント（Dela Gothic One）を、使う文字だけに切り詰めて index.html に埋めなおす
# 使い方：python3 aotta-yatsu/tests/font.py DelaGothicOne-Regular.ttf  （pip install fonttools brotli が要る。
# 元のフォントは https://github.com/google/fonts/tree/main/ofl/delagothicone ／ SIL Open Font License）
import base64, os, re, subprocess, sys, tempfile
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../index.html')
h = open(P, encoding='utf8').read()
js = h[h.index("'use strict'"):]
src = js[js.index('攻撃 ====='):] + ''.join(re.findall(r'\bw:\[([^\]]+)\]', js)) + ''.join(re.findall(r"\bn:'([^']+)',", js)) + ''.join(re.findall(r"(?:car|stk):'([^']+)'", js)) + '煽った奴が悪い成敗誰をする車みんなの怒り億万円'
ch = ''.join(sorted({c for c in src if ord(c) > 0x2000})) + ''.join(map(chr, range(0x20, 0x7f))) + '¥０１２３４５６７８９'
d = tempfile.mkdtemp(); t, o = d + '/c.txt', d + '/f.woff2'; open(t, 'w', encoding='utf8').write(ch)
subprocess.run(['pyftsubset', sys.argv[1], '--text-file=' + t, '--flavor=woff2', '--layout-features=', '--output-file=' + o], check=True)
b = base64.b64encode(open(o, 'rb').read()).decode()
h, n = re.subn(r'(font/woff2;base64,)[A-Za-z0-9+/=]+', lambda m: m[1] + b, h, count=1); assert n == 1
open(P, 'w', encoding='utf8').write(h); print(len(ch), '文字', len(b) // 1024, 'KB')
