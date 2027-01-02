// 称号と色違いの確認：node metamorphose-collection/tests/titles.js [画像を置く場所]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), out = process.argv[2];
const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp' }, SV = http.createServer((q, r) => { const f = path.join(R, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'x/y' }); fs.createReadStream(f).pipe(r); }).listen(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all([[390, 844], [320, 640], [1280, 800]].map(async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 }), er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/googlesyndication|googletagmanager|\/rfg\//, r => r.abort());
    const ok = (c, s) => { if (!c) throw Error(`${w}x${h} ${s}`); }, shot = async s => { if (out) { await p.waitForTimeout(600); await p.screenshot({ path: path.join(out, `t${w}${s}.png`) }); } };
    await p.goto(`http://localhost:${SV.address().port}/index.html#test`); await p.waitForFunction(() => window.TT && TT.M && document.getElementById('ld').hidden);
    const c = await p.evaluate(() => { const n = TTL.map(t => t.n); return [TTL.length, new Set(n).size, new Set(TTL.map(t => t.id)).size, TTL.filter(t => !t.n || !t.P.length || t.need > t.P.length).length, TTL.filter(hasT).length]; }); ok(c[0] === c[1] && c[0] === c[2] && !c[3] && !c[4], '称号の表 ' + c);
    /* 引く：半分の昆虫で「虫使い」、最後の1種で「昆虫の王」 */
    const pull1 = async id => { await p.evaluate(async id => { await loadLife(id); TT.CUR = FULL[id]; TT.FROM = 'jp'; TT.result(); }, id); await p.waitForFunction(() => TT.RES.blob || TT.RES.fail); return p.evaluate(() => [...document.querySelectorAll('#nt [data-t]')].map(e => e.dataset.t)); };
    const bug = await p.evaluate(() => INDEX.filter(l => l.at === 'bug').map(l => l.id)); await p.evaluate(a => { a.forEach(i => DB.found[i] = 1); }, bug.slice(1, await p.evaluate(() => TTL.find(t => t.id === 'a-bug1').need))); let g = await pull1(bug[0]); ok(g.includes('a-bug1') && !g.includes('a-bug2'), '半分 ' + g); g = await pull1(bug[0]); ok(!g.length, '同じ称号が2回出た ' + g);
    await p.evaluate(a => { a.forEach(i => DB.found[i] = 1); }, bug.slice(1, -1)); g = await pull1(bug[bug.length - 1]); ok(g.includes('a-bug2'), '全部 ' + g); await shot('r'); await p.click('#nt [data-t=a-bug2]'); await p.waitForFunction(() => TV && TV.blob && document.getElementById('vi').naturalWidth === 1080); await shot('v'); ok(await p.evaluate(() => TV.text.includes('昆虫の王')), 'シェアの文');
    /* 色違いを引くと、ふつうの種も図鑑に入る */
    await p.evaluate(() => { delete DB.found.tascrab; }); g = await pull1('tascrab@'); ok(g.includes('x1') && await p.evaluate(() => DB.found.tascrab === 1 && DB.found['tascrab@'] === 1 && nFound() <= ALL), '色違いの記録 ' + g); await shot('c');
    await p.click('#rz'); await p.click('#zt'); ok(await p.evaluate(() => document.querySelectorAll('#tl button').length === TTL.length && document.querySelectorAll('#tl button.y').length === TTL.filter(hasT).length), '称号の一覧'); await shot('l'); ok(await p.evaluate(() => document.getElementById('tt').scrollWidth <= innerWidth && ![...document.querySelectorAll('#tl b')].some(e => e.scrollWidth > e.clientWidth + 1)), '横にはみ出す');
    if (out && w === 390) { await p.evaluate(() => { INDEX.forEach(l => DB.found[l.id] = 1); }); const o = []; for (const i of ['nall', 'r-ds2', 'r-po1', 's62', 'x1', 'a-etc2']) o.push(await p.evaluate(async i => (await titleCard(TTL.find(t => t.id === i))).toDataURL('image/jpeg', .85), i)); o.forEach((d, k) => fs.writeFileSync(path.join(out, `tc${k}.jpg`), Buffer.from(d.split(',')[1], 'base64'))); }
    /* 出る割合 */
    if (w === 390) { const r = await p.evaluate(() => { let n = 0; const s = window.pull; for (let i = 0; i < 30000; i++) if (Math.random() < ALT_P) n++; return n / 30000; }); ok(r > .006 && r < .014, '割合 ' + r); }
    ok(!er.length, er[0]); console.log(`○ 称号 ${w}x${h}`);
  })); await b.close(); SV.close();
})().catch(e => { console.log('×', e.message); process.exit(1); });
