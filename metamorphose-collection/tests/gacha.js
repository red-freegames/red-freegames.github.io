// ガチャの演出をコマ送りで見る：node metamorphose-collection/tests/gacha.js 画像を置く場所 [幅] [高さ] [id…]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), [out, W = 390, H = 780, ...ID] = process.argv.slice(2);
const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp' }, SV = http.createServer((q, r) => { const f = path.join(R, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'x/y' }); fs.createReadStream(f).pipe(r); }).listen(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all((ID.length ? ID : ['aburazemi', 'gomi', 'platypus', 'kuma', 'tascrab']).map(async id => {
    const p = await b.newPage({ viewport: { width: +W, height: +H }, hasTouch: +W < 900 }), er = []; p.setDefaultTimeout(60000); p.on('pageerror', e => er.push(e.message)); await p.route(/google(syndication|tagmanager)|\/rfg\//, r => r.abort());
    await p.goto(`http://localhost:${SV.address().port}/index.html#test`); await p.waitForFunction(() => window.TT && TT.M && document.getElementById('ld').hidden);
    /* 時計を止め、決めた秒だけ進める */
    await p.evaluate(async id => { await Promise.all([creLoad(BY[id]), loadLife(id), ...['amber1', 'amber3', 'bg-jp', 'burst' + BY[id].star, BY[id].star > 2 ? 'amber2-' + BY[id].star : 'amber2'].map(n => texLoad(n))]); await document.fonts.load('900 40px "Noto Serif JP"', 'スーパーレア'); pull('jp', id); await new Promise(f => setTimeout(f, 200)); const m = TT.M; window.G = m; m.t = 0; const u = m.upd; let T = 0; m.upd = () => { m.t = T; u(T, 0); }; window.step = s => { for (let i = 0; i < Math.round(s * 60); i++) { for (const k in FX) FX[k].end(); sprEnd(); T += 1 / 60; m.t = T; u(T, 1 / 60); } for (const k in FX) FX[k].end(); sprEnd(); }; }, id);
    const star = await p.evaluate(id => BY[id].star, id), pre = await p.evaluate(s => PRE[s] || 0, star), rv = await p.evaluate(s => RV[s], star); let k = 0;
    const sh = async s => { await p.evaluate(s => step(s), s); await p.waitForTimeout(120); await p.screenshot({ path: path.join(out, `g_${id.replace('@', 'x')}_${k++}.png`) }); }, tap = () => p.evaluate(() => G.tap());
    await sh(.55); await sh(.5); await tap(); await sh(.1); await p.evaluate(() => step(.3)); await tap(); await sh(.2); await p.evaluate(() => step(.3)); await tap(); let used = .1; if (pre) { await sh(pre * .55); await sh(pre * .38); used = pre * .07 + .05; } await sh(used + .15); await sh(rv - .25); await sh(.2); await sh(.6); await sh(3.5);
    console.log(er.length ? '×' : '○', id, '★' + star, er.slice(0, 2).join());
  }));
  /* 本物の時計で：スキップを押すと、すぐ生き物の画面になる */
  { const p = await b.newPage({ viewport: { width: 390, height: 780 }, hasTouch: true }); await p.route(/google(syndication|tagmanager)|\/rfg\//, r => r.abort()); await p.goto(`http://localhost:${SV.address().port}/index.html#test`); await p.waitForFunction(() => window.TT && TT.M && document.getElementById('ld').hidden);
    for (const at of ['ため', '割れたあと']) { await p.evaluate(() => pull('jp', 'bee')); await p.waitForFunction(() => TT.M.dr); for (let i = 0; i < 3; i++) { await p.waitForTimeout(350); await p.mouse.click(195, 300); } await p.waitForFunction(() => !document.getElementById('skip').hidden); if (at !== 'ため') await p.waitForFunction(() => TT.M.sn > 1); await p.click('#skip'); await p.waitForFunction(() => !document.getElementById('cd').hidden && document.getElementById('skip').hidden && !document.getElementById('mute').hidden, null, { timeout: 2500 }); console.log('○ スキップ（' + at + '）'); } }
  await b.close(); SV.close();
})().catch(e => { console.log('×', e.message); process.exit(1); });
