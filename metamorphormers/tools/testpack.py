"""テストプレイ版の絵を小さくし、少ない数のファイルにまとめる（Artifactは1回に256ファイル・64MBまでのため）。
使い方: node tests/testplay.js 出力先 のあとに  python3 tools/testpack.py 出力先
本番では使わない。index.html に、まとめた絵から読む仕組みを足す。
"""
import sys, os, re, io, json, glob, base64, shutil
from PIL import Image
from concurrent.futures import ProcessPoolExecutor

def small(p):
    n = os.path.basename(p)[:-5]; im = Image.open(p)
    if im.size in ((1080, 1350), (1080, 1920)) and im.mode == 'RGB' and not n.startswith('frame'):
        b = io.BytesIO(); im.resize((800, im.size[1] * 800 // 1080), Image.LANCZOS).save(b, 'WEBP', quality=60, method=4); return n, b.getvalue()
    if n.endswith('-c') and im.size == (900, 900):   # 1つの版は256MBまでなので、生き物だけの絵も小さくする
        b = io.BytesIO(); im.resize((720, 720), Image.LANCZOS).save(b, 'WEBP', quality=78, method=4, alpha_quality=80); return n, b.getvalue()
    return n, open(p, 'rb').read()

SHIM = """<script>(()=>{const M=__MAP__,P={},U={};window.TP_=(k,o)=>{for(const n in o){const s=atob(o[n]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);U[n]=URL.createObjectURL(new Blob([a],{type:'image/webp'}))}};
const ld=k=>P[k]||(P[k]=new Promise((f,g)=>{const s=document.createElement('script');s.onload=f;s.onerror=()=>{delete P[k];g()};s.src='p/'+k+'.js';document.head.appendChild(s)}));
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get(){return d.get.call(this)},set(v){const m=/^art\\/(.+)\\.webp$/.exec(v),k=m&&M[m[1]];if(k==null){if(m)setTimeout(()=>this.dispatchEvent(new Event('error')));else d.set.call(this,v);return}ld(k).then(()=>d.set.call(this,U[m[1]]),()=>this.dispatchEvent(new Event('error')))},configurable:true});})()</script>
"""
if __name__ == '__main__':
    out = sys.argv[1]; life = open(os.path.join(out, 'life.js'), encoding='utf-8').read(); ids = re.findall(r'\{"id":"(\w+)","reg"', life)
    with ProcessPoolExecutor(4) as e: F = dict(e.map(small, glob.glob(os.path.join(out, 'art', '*.webp')), chunksize=8))
    G = []; used = set()
    for i in range(0, len(ids), 4): G.append([n for d in ids[i:i + 4] for n in (d, d + '-2', d + '-1', d + '-m', d + '-c') if n in F])
    for i in range(0, len(ids), 50): G.append([d + '-t' for d in ids[i:i + 50]])
    for g in G: used |= set(g)
    rest = sorted(set(F) - used); G += [rest[i:i + 5] for i in range(0, len(rest), 5)]
    os.makedirs(os.path.join(out, 'p'), exist_ok=True); M = {}
    for k, g in enumerate(G):
        for n in g: M[n] = k
        open(os.path.join(out, 'p', f'{k}.js'), 'w').write(f'TP_({k},' + json.dumps({n: base64.b64encode(F[n]).decode() for n in g}) + ')')
    for p in glob.glob(os.path.join(out, 'art', '*')):
        if not p.endswith('back.webp'): os.remove(p)
    f = os.path.join(out, 'index.html'); h = open(f, encoding='utf-8').read(); a = '<script>window.TESTPLAY=1</script>'; assert a in h
    open(f, 'w', encoding='utf-8').write(h.replace(a, SHIM.replace('__MAP__', json.dumps(M, separators=(',', ':'))) + a)); print(len(G), 'まとめ', rest)
