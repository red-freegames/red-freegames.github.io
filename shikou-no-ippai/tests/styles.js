// 使い方: node shikou-no-ippai/tests/styles.js  → お手本43杯の写真 styles.webp を作り直す（7列、STY の順。ブラウザ4つで手分けする）
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const url = 'file://' + path.resolve(__dirname, '../index.html') + '#test', C = 7, W = 288, H = 240;
(async () => {
  // 1つのブラウザの中では描画が順番待ちになるので、ブラウザごと分ける
  const out = [], launch = () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async b => { const p = await b.newPage({ viewport: { width: 200, height: 200 } }); await p.route(/^https?:/, r => r.abort()); await p.goto(url); await p.waitForFunction(() => window.TT, null, { timeout: 20000 }); await p.evaluate(() => { TT.lite(); TT.still(); }); return p; };
  await Promise.all([0, 1, 2, 3].map(async k => { const b = await launch(), p = await open(b), n = await p.evaluate(() => TT.STY.length); for (let i = k; i < n; i += 4) out[i] = await p.evaluate(i => { TT.G.b = TT.styBowl(TT.STY[i]); TT.G.reach = 2; TT.refresh(); return TT.photo(336, 280, { ns: 20, f: 4.35, oy: .02, pitch: .88 }).toDataURL('image/png'); }, i); await b.close(); }));
  const b = await launch(), p = await b.newPage(), d = await p.evaluate(async ([l, C, W, H]) => { const k = document.createElement('canvas'); k.width = C * W; k.height = Math.ceil(l.length / C) * H; const g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; for (let i = 0; i < l.length; i++) { const m = new Image(); m.src = l[i]; await m.decode(); g.drawImage(m, i % C * W, (i / C | 0) * H, W, H); } return k.toDataURL('image/webp', .8); }, [out, C, W, H]);
  fs.writeFileSync(path.resolve(__dirname, '../styles.webp'), Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
