// node reizoko-jigoku/tests/rank.js <firebase-database-emulator.jar> [保存先] … 模擬データベースで、全国ランキングのルールと画面を確かめる
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), [, , jar, out] = process.argv;
const E = 'http://127.0.0.1:9123', q = u => E + u + (u.includes('?') ? '&' : '?') + 'ns=demo'; let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
(async () => {
  const j = spawn('java', ['-jar', jar, '--host', '127.0.0.1', '--port', '9123'], { stdio: 'ignore' }); let b;
  try {
    for (let i = 0; ; i++) { try { await fetch(E); break; } catch (e) { if (i > 60) throw Error('模擬サーバーが動かない'); await new Promise(r => setTimeout(r, 300)); } }
    const own = { headers: { Authorization: 'Bearer owner' } };
    const pr = await fetch(q('/.settings/rules.json'), { method: 'PUT', ...own, body: fs.readFileSync(path.resolve(__dirname, '../../reizoko-hell/ranking/database.rules.json')) }); ok(pr.ok, 'ルール ' + await pr.text());
    const mo = new Date(Date.now() + 324e5).toISOString().slice(0, 7), R = (s, m) => s * 1e7 + 9999999 - m, rec = (n, s, m, x) => ({ n, s, m, r: R(s, m), at: { '.sv': 'timestamp' }, ...x });
    const post = (o, k = mo) => fetch(q(`/hiragana/${k}.json`), { method: 'POST', body: JSON.stringify(o) });
    const ids = []; for (const [n, s, m] of [['はやい人', 451, 40000], ['おそい人', 451, 70000], ['一位', 500, 45000], ['<b>x</b>', 30, 90000]]) { const r = await post(rec(n, s, m)); ok(r.ok, '登録 ' + n); ids.push((await r.json()).name); }
    for (const [m, o, k] of [['501点', rec('a', 501, 40000)], ['小数', rec('a', 50.5, 40000)], ['速すぎ', rec('a', 100, 100)], ['並べかえ値のうそ', rec('a', 10, 40000, { r: R(100, 9000) })], ['長い名前', rec('あ'.repeat(17), 50, 40000)], ['名前なし', rec('', 50, 40000)], ['余計な項目', rec('a', 50, 40000, { z: 1 })], ['時刻のうそ', rec('a', 50, 40000, { at: 1 })], ['変な月', rec('a', 50, 40000), 'abc']]) ok(!(await post(o, k)).ok, '通ってはいけない：' + m);
    ok(!(await fetch(q(`/hiragana/${mo}/${ids[0]}.json`), { method: 'PUT', body: JSON.stringify(rec('a', 100, 9000)) })).ok, '書きかえ'); ok(!(await fetch(q(`/hiragana/${mo}/${ids[0]}.json`), { method: 'DELETE' })).ok, '削除'); ok(!(await fetch(q('/hiragana.json'))).ok, '全部読む'); ok(!(await fetch(q(`/hiragana/${mo}.json`))).ok, '件数の制限なしで読む');
    b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); p.setDefaultTimeout(9000); p.on('pageerror', e => ok(0, e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort()); let down = false;
    await p.route('https://rank.test/**', async r => { if (down) return r.abort(); const u = new URL(r.request().url()), f = await fetch(q(u.pathname + u.search), { method: r.request().method(), body: r.request().postData() || undefined }); return r.fulfill({ status: f.status, body: await f.text(), headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' } }); });
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?kentei#test'); await p.evaluate(() => TT.setRank('https://rank.test')); await p.evaluate(() => TT.start(-2));
    for (let i = 0; i < 10; i++) { await p.waitForFunction(i => TT.G.n + TT.G.lost.length === i && !TT.busy && TT.hand.length, i); await p.waitForTimeout(600); await p.evaluate(() => { const a = TT.G.answers()[0]; TT.act({ k: a.k, i: a.i, c: a.c }, TT.hand.find(l => l.c === a.c), { x: 200, y: 300 }); }); }
    await p.waitForSelector('#rkG'); await p.fill('#ctN', '山田 花子'); down = true; await p.click('#rkG'); await p.waitForFunction(() => /もう一度/.test(document.getElementById('rkG').textContent)); down = false; await p.click('#rkG'); await p.waitForSelector('.rk .me');
    const t = await p.$$eval('.rk li', a => a.map(l => l.innerText.replace(/\s+/g, ' '))); console.log(t.join(' / ')); ok(/山田 花子 500点/.test(t[0]) && /一位/.test(t[1]) && /はやい人/.test(t[2]) && /おそい人/.test(t[3]) && /<b>x<\/b>/.test(t[4]), '順位'); ok(/全国 1位/.test(await p.textContent('.rkm')), '自分の順位');
    if (out) { await p.locator('.rkm').scrollIntoViewIfNeeded(); await p.screenshot({ path: out + '/rank.png' }); }
    await p.click('#pT'); await p.evaluate(() => { TT.sv.intro = 1; TT.title(); }); await p.click('#tEx'); if (out) await p.screenshot({ path: out + '/rank0.png' }); await p.click('#rkV'); await p.waitForSelector('.rk li'); if (out) await p.screenshot({ path: out + '/rank1.png' });
  } catch (e) { ok(0, e.message.split('\n')[0]); }
  if (b) await b.close(); j.kill(); console.log(ng ? 'NG ' + ng : 'OK'); process.exit(ng ? 1 : 0);
})();
