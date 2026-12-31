// node kuma-kuruma/tests/next.js [保存先] … 検定の結果に「次に遊ぶなら」が出たとき、結果の紙が動かず、その下に出ること（HELL 版も同じ作り）
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '../..'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(); let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
  const serve = r => { const u = new URL(r.request().url()); let f = path.join(root, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html'; return u.host === 'red-freegames.github.io' && fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort(); };
  await Promise.all(['kuma-kuruma', 'reizoko-hell'].flatMap(g => [[1919, 948], [1280, 720], [768, 1024], [390, 844], [320, 568]].map(async ([w, h]) => {
    const n = g + ' ' + w, p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => ok(0, n + ' ' + e.message));
    await p.route('**/*', serve);
    await p.goto('https://red-freegames.github.io/' + g + '/#test'); await p.evaluate(() => { TT.sv.intro = 1; TT.title(); }); await p.waitForTimeout(900); // はじめの画面のボタンを、見たことにする
    await p.keyboard.press('Shift'); await p.evaluate(() => { const o = Date.now; Date.now = () => o() + 9000; });
    const box = () => p.evaluate(() => { const r = document.getElementById('pp').getBoundingClientRect(), x = [...document.querySelectorAll('rfg-next')].find(e => e.offsetWidth), q = x && x.getBoundingClientRect(); return { l: r.left, r: innerWidth - r.right, t: r.top, b: r.bottom, w: r.width, n: q && { l: q.left, r: innerWidth - q.right, t: q.top, w: q.width } }; });
    // 検定を最後まで進める
    await p.evaluate(() => TT.start(-2)); for (let i = 0; i < 60 && !await p.evaluate(() => !!document.getElementById('ctI')); i++) { await p.evaluate(() => { if (!TT.busy && TT.hand.length && !TT.G.over) TT.G.t = .999; }); await p.waitForTimeout(500); }
    const a = await box(); await p.waitForSelector('rfg-next', { state: 'attached', timeout: 9000 }).catch(() => {}); await p.waitForTimeout(500); const c = await box();
    ok(c.n, n + ' 次に遊ぶなら が出ない'); if (out) await p.screenshot({ path: `${out}/next-${g}-${w}.png` });
    if (c.n) { ok(Math.abs(c.l - c.r) < 20 && Math.abs(c.w - a.w) < 20, n + ' 結果の紙がまん中にない ' + JSON.stringify(c)); ok(c.n.t >= c.b && Math.abs(c.n.l - c.n.r) < 20, n + ' 次に遊ぶなら が紙の下にない ' + JSON.stringify(c)); }
    if (out) { await p.evaluate(() => { document.getElementById('ov').scrollTop = 1e5; }); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/next-${g}-${w}b.png` }); }
  })));
  // はじめての人が、題名の画面から HOME に進んだとき。HOME には出さず、メモはまん中のまま
  await Promise.all(['kuma-kuruma', 'reizoko-hell'].flatMap(g => [1919, 390].map(async w => {
    const p = await b.newPage({ viewport: { width: w, height: 844 } }); await p.route('**/*', serve); await p.goto('https://red-freegames.github.io/' + g + '/#test'); await p.waitForTimeout(900); await p.keyboard.press('Shift');
    await p.evaluate(() => { const o = Date.now; Date.now = () => o() + 9000; TT.sv.intro = 1; TT.title(); }); await p.waitForTimeout(2500); const r = await p.evaluate(() => { const r = document.getElementById('hm').getBoundingClientRect(); return [r.left, innerWidth - r.right, document.querySelectorAll('rfg-next').length]; }); ok(Math.abs(r[0] - r[1]) < 20 && !r[2], g + ' HOME ' + w + ' ' + r);
  })));
  await b.close(); console.log(ng ? 'NG ' + ng : 'OK'); process.exit(ng ? 1 : 0);
})();
