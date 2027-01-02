// 図鑑のしぼりこみ（所持・地域・属性）の確認：node metamorphose-collection/tests/zukan.js [画像を置く場所]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), out = process.argv[2];
const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp' }, SV = http.createServer((q, r) => { const f = path.join(R, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'x/y' }); fs.createReadStream(f).pipe(r); }).listen(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all([[390, 844], [320, 640], [844, 390], [1280, 800]].map(async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 }), er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/googlesyndication|googletagmanager|\/rfg\//, r => r.abort());
    const ok = (c, s) => { if (!c) throw Error(`${w}x${h} ${s}`); };
    await p.goto(`http://localhost:${SV.address().port}/index.html#test`); await p.waitForFunction(() => window.TT && TT.M && document.getElementById('ld').hidden);
    await p.evaluate(() => { INDEX.forEach((l, i) => { if (i % 3 === 0) DB.found[l.id] = 1; }); }); await p.click('#tz');
    const n = () => p.evaluate(() => [document.querySelectorAll('#zg button:not([data-h])').length, document.querySelectorAll('#zg button.y:not([data-h])').length]), want = (o, r, a) => p.evaluate(([o, r, a]) => INDEX.filter(l => (!o || (o === 'y') === !!DB.found[l.id]) && (!r || l.reg === r || l.reg === '*') && (!a || l.at === a)).length, [o, r, a]);
    ok((await n())[0] === await want('', '', ''), '全種');
    const shot = async s => { if (out) { await p.waitForTimeout(500); await p.screenshot({ path: path.join(out, `z${w}${s}.png`) }); } }; await shot('a');
    const AT = await p.evaluate(() => ATT.map(a => a.id)), RE = await p.evaluate(() => REG.map(a => a.id)); let sum = 0;
    for (const a of AT) { await p.selectOption('#za', a); const c = (await n())[0]; sum += c; ok(c && c === await want('', '', a), '属性 ' + a); } ok(sum === await want('', '', ''), '属性の合計');
    for (const r of RE) { await p.selectOption('#zr', r); ok((await n())[0] === await want('', r, 'etc'), '地域 ' + r); }
    await p.selectOption('#zr', 'jp'); await p.selectOption('#za', 'bug');
    for (const o of ['y', 'n', '']) { await p.click(`#zf [data-o="${o}"]`); const [c, y] = await n(); ok(c === await want(o, 'jp', 'bug') && (o !== 'y' || y === c) && (o !== 'n' || !y), '所持 ' + o); if (o === 'y') await shot('b'); if (o === 'n') await shot('c'); }
    /* 色違い */
    await p.selectOption('#zr', ''); await p.selectOption('#za', ''); await p.click('#zf [data-o=x]'); { const [c, y] = await n(); ok(c === await want('', '', '') && !y, '色違いが空のとき'); } await shot('w'); await p.evaluate(() => { for (const i of ['bee@', 'tascrab@', 'dandelion@', 'orca@']) DB.found[i] = 1; DB.found.tascrab = DB.found.orca = DB.found.dandelion = 1; }); await p.click('#zf [data-o=x]'); ok((await n())[1] === 4, '色違いの数'); await p.waitForFunction(() => document.querySelectorAll('#zg img[src^="data:"]').length > 0); await shot('x');
    await p.click('#zg button.y:not([data-h])'); await p.waitForFunction(() => TT.RES && TT.RES.blob && !document.getElementById('re').hidden); ok(await p.evaluate(() => TT.CUR.alt === 1 && TT.RES.text.startsWith('色違いの')), '色違いの結果'); await shot('y'); await p.click('#rz'); await p.click('#zf [data-o=""]'); ok((await n())[0] === await want('', '', '') + 4, 'すべてに色違いが出ない'); ok(await p.evaluate(() => ['tascrab', 'orca'].every(i => document.querySelector(`#zg [data-l="${i}"]`).nextElementSibling.dataset.l === i + '@')), '色違いがとなりにない'); await p.waitForTimeout(300); await shot('v');
    await p.selectOption('#zr', ''); await p.selectOption('#za', 'beast'); await p.evaluate(() => { document.getElementById('zk').scrollTop = 900; }); await p.waitForTimeout(300); await shot('d');
    const y0 = await p.evaluate(() => { const z = document.getElementById('zk'), t = z.getBoundingClientRect(), e = [...document.querySelectorAll('#zg button.y:not([data-h])')].find(e => { const r = e.getBoundingClientRect(); return r.top > 230 || (t.height < 620 && r.top > 80); }); e.click(); return 900; });
    await p.waitForFunction(() => TT.RES && TT.RES.blob && !document.getElementById('re').hidden); await shot('e'); await p.click('#rz'); ok(Math.abs(await p.evaluate(() => document.getElementById('zk').scrollTop) - y0) < 3, 'もとの場所に戻らない'); ok(await p.evaluate(() => document.getElementById('za').value) === 'beast', 'しぼりこみが消えた');
    ok(await p.evaluate(() => document.getElementById('zk').scrollWidth <= innerWidth), '横にはみ出す'); ok(!er.length, er[0]); console.log(`○ 図鑑 ${w}x${h}`);
  })); await b.close(); SV.close();
})().catch(e => { console.log('×', e.message); process.exit(1); });
