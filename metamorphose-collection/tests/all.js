// 全種の早送り検査：node metamorphose-collection/tests/all.js [分割番号] [分割数]。描画はせず、長押し→覚醒→技→結果が最後まで進むかを全員ぶん確かめる
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), R = path.join(__dirname, '..'), [K, N] = [+process.argv[2] || 0, +process.argv[3] || 1];
const S = http.createServer((q, r) => { const f = path.join(R, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { html: 'text/html', js: 'text/javascript', webp: 'image/webp' }[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 568 } }), er = []; p.on('pageerror', e => er.push(e.message)); p.setDefaultTimeout(40000);
  await p.addInitScript(() => { const q = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => window.STOP ? 0 : q(f); });
  await p.route(/googlesyndication|googletagmanager|\/rfg\//, r => r.abort()); await p.goto(`http://localhost:${S.address().port}/index.html#test`); await p.waitForFunction(() => window.TT && TT.M); await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
  const ids = (await p.evaluate(() => { window.STOP = 1; return [...INDEX, ...HID].map(l => l.id); })).filter((_, i) => i % N === K); let ok = 0;
  for (const id of ids) {
    er.length = 0; const r = await p.evaluate(async id => {
      const bad = [], wait = ms => new Promise(f => setTimeout(f, ms)); const L = await loadLife(id); await artLoad(id); await texLoad(id + '-2'); const from = BY[id].reg === '*' ? 'am' : BY[id].reg; TT.FROM = from; await texLoad('bg-' + from); TT.CUR = L; TT.hold(); const seen = [];
      for (let i = 0; i < 400; i++) { const M = TT.M, k = M.k; if (seen[seen.length - 1] !== k) seen.push(k); if (k === 'hold') M.down = true; M.t += .08; M.upd(M.t, .08);
        if (k === 'body') { const c = document.getElementById('cu').querySelector('p'); if (!document.getElementById('cu').hidden) for (const s of c.querySelectorAll('span')) { const r = s.getBoundingClientRect(); if (r.width && (r.left < -2 || r.right > innerWidth + 2)) bad.push('台詞がはみ出す'); } }
        if (!document.getElementById('re').hidden) break; }
      if (document.getElementById('re').hidden) bad.push('結果まで進まない:' + seen); else { for (let i = 0; i < 200 && !TT.RES.blob; i++) await wait(50); if (!TT.RES.blob || TT.RES.blob.size < 6e4) bad.push('カードができない'); for (const e of document.querySelectorAll('#re p,#re h2,#re button')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -2 || r.right > innerWidth + 2)) bad.push('結果がはみ出す:' + e.textContent.slice(0, 20)); } }
      return [...new Set(bad)];
    }, id).catch(e => [e.message.slice(0, 200)]);
    if (r.length || er.length) console.log('×', id, r.join(' / '), er.slice(0, 2).join(' / ')); else ok++;
  }
  console.log(`○ ${ok}/${ids.length}`); await b.close(); S.close();
})().catch(e => { console.log('×', e.message); process.exit(1); });
