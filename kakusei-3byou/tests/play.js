// 使い方: node kakusei-3byou/tests/play.js [スクショの保存先]
// 全5話と番外編（裏ボス）を「読みどおりに押す」ボットで通し、失敗3種と予定表の公平さも確かめる
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const out = process.argv[2], url = 'file://' + path.resolve(__dirname, '../index.html') + '#test';
(async () => {
  const b = await chromium.launch(), errs = [];
  // 画面サイズごとに並行で走らせる。PLAY=sp のように1つだけ選ぶこともできる
  await Promise.all([['sp', { width: 390, height: 844 }, true], ['se', { width: 375, height: 560 }, true], ['pc', { width: 1280, height: 720 }, false]].filter(v => !process.env.PLAY || v[0] === process.env.PLAY).map(async ([nm, vp, touch]) => {
    const c = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }), p = await c.newPage();
    await p.route(/^https?:/, r => r.abort());
    p.on('pageerror', e => errs.push(nm + ': ' + e.message));
    const shot = n => out ? p.screenshot({ path: `${out}/${nm}-${n}.png` }) : null;
    await p.goto(url); await p.waitForTimeout(300); await shot('title');
    if (nm === 'sp') {
      const st = await p.evaluate(() => T.EPS.map(E => { let mn = 99, sum = 0, len = 0, N = 300; for (let i = 0; i < N; i++) { const w = T.okWindow(T.makePlan(E), E.thr); mn = Math.min(mn, w.dur); sum += w.dur; len += w.to } return { min: +mn.toFixed(2), avg: +(sum / N).toFixed(2), len: +(len / N).toFixed(1), need: E.win } }));
      console.table(st); st.forEach(s => assert(s.min >= s.need - 1e-6, '成功できる時間が短すぎる'));
    }
    const until = f => p.waitForFunction(f, null, { timeout: 40000, polling: 'raf' });
    // RANGE=0-2 のように、話の範囲で分けて同時に走らせられる（途中からの分は、続きの記録を入れて始める）
    const [from, to] = (process.env.RANGE || '0-5').split('-').map(Number);
    if (from) { await p.evaluate(n => { T.store.set({ un: n, ep: n, rec: Array.from({ length: n }, (_, i) => ({ ep: i, hp: 5, p: 90, t: '', taps: 9 })), fails: 0 }) }, from); await p.reload(); await p.waitForTimeout(300); await p.click('#cont') } else await p.click('#go');
    for (let ep = from; ep <= to; ep++) {
      if (ep === 5) { // 完結の画面から、裏ボスへ
        await p.waitForTimeout(200); await shot('end'); assert(await p.locator('text=全5話 完結').count()); await p.click('#ex'); assert.equal(await p.evaluate(() => T.G.ep), 5);
        // 下書きの描き直しは、必ず3秒より先で終わっていること。毎フレーム見張る
        await p.evaluate(() => { window.RD = { n: 0, bad: 0 }; const seen = new Set(), k = () => { const G = T.G; if (G.st === 'fight') for (const e of G.plan) { if (e.re && e.t - G.time <= 3) RD.bad++; if (e.rt && !seen.has(e)) { seen.add(e); RD.n++; if (e.t - e.rt <= 3) RD.bad++ } } requestAnimationFrame(k) }; k() });
      }
      await p.waitForTimeout(900); await shot('card' + (ep + 1));
      await until(() => T.G.st === 'fight' && T.G.time > 2.2); await shot('fight' + (ep + 1));
      const mv = ep === 5 ? 7 : (ep + { sp: 0, se: 5, pc: 2 }[nm]) % 8; await p.evaluate(i => { T.G.wt = i }, mv);
      await until(() => { const G = T.G, w = T.okWindow(G.plan, G.E.thr); return G.time + 3 > w.from + w.dur * .5 });
      await p.dispatchEvent('#act', 'pointerdown'); await p.waitForTimeout(1300); await shot('mem' + (ep + 1));
      await until(() => T.G.st !== 'fight'); assert.equal(await p.evaluate(() => T.G.st), 'awaken', nm + ' 第' + (ep + 1) + '話');
      await p.waitForTimeout(1500); await shot('awaken' + (ep + 1));
      await until(() => T.G.st === 'rush'); for (let i = 0; i < 12; i++) { await p.dispatchEvent('#act', 'pointerdown'); await p.waitForTimeout(70) } await shot('rush' + (ep + 1));
      await until(() => T.G.st === 'finish' && T.G.t > .8); await shot('waza' + (ep + 1)); await until(() => T.G.t > 1.7); await shot('beam' + (ep + 1));
      await until(() => T.G.st === 'won'); await p.waitForTimeout(150); await shot('win' + (ep + 1));
      assert.equal(await p.evaluate(() => T.store.get().un), ep + 1, '解禁の記録'); assert.equal(await p.locator('#nwB').count(), 1, '解禁の案内');
      if (ep === 2) { await p.click('#nwB'); await p.waitForTimeout(700); await shot('pick'); assert.equal(await p.evaluate(() => T.G.wt), 5); await p.click('#pkG button:nth-child(8)'); assert.equal(await p.evaluate(() => T.G.wt), 5, '未解禁は選べない'); await p.click('#pkOk'); assert(await p.locator('text=必殺技の型：龍神').count()) }
      if (ep === 5) { const q = await p.evaluate(() => RD); console.log(nm, '描き直し', q.n, '回'); assert(q.n > 0); assert.equal(q.bad, 0, '3秒以内の描き直し'); assert.equal(await p.locator('#nwB').getAttribute('id'), 'nwB'); await p.click('#nwB'); await p.waitForTimeout(1800); assert.equal(await p.evaluate(() => T.G.wt), 8); await shot('pick9'); await p.click('#pkOk') }
      await p.click('#nx');
    }
    if (to === 5) { assert.equal(await p.evaluate(() => T.G.st), 'title'); assert(await p.locator('#extra').isVisible(), 'タイトルから番外編へ'); await shot('title2') }
    const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); assert(!over, '横にはみ出している');
    if (from && !process.env.FAIL) { await c.close(); return }
    // 失敗3種
    const fail = async (n, f) => { await p.evaluate(() => T.startEp(0)); await until(() => T.G.st === 'fight' && T.G.time > .5); await f(); await until(() => T.G.st === 'lost'); await p.waitForTimeout(100); console.log(nm, n, await p.locator('.big').innerText()); await shot('lose-' + n); return p.evaluate(() => T.G.cause) };
    assert.equal(await fail('early', () => p.dispatchEvent('#act', 'pointerdown')), 'early');
    if (nm === 'sp') { assert.equal(await fail('dead', () => {}), 'dead'); assert.equal(await fail('mem', async () => { await until(() => { const G = T.G, w = T.okWindow(G.plan, G.E.thr); return G.time > w.to - 1.2 }); await p.dispatchEvent('#act', 'pointerdown') }), 'mem'); }
    // シェア文：どの結果でも必殺技の名前が入り、名前と技名が最長でもXの上限（280）に収まる
    const len = t => [...t.replace(/https:\S+/, 'x'.repeat(23))].reduce((a, c) => a + (c.codePointAt(0) < 0x1100 ? 1 : 2), 0);
    for (const k of ['win', 'extra', 'end', 'early', 'mem', 'dead']) {
      const t = await p.evaluate(k => { const G = T.G; G.name = '主'.repeat(document.getElementById('iName').maxLength); G.waza = '技'.repeat(document.getElementById('iWaza').maxLength); T.startEp(k === 'extra' ? 5 : 4); if (k === 'end') { G.rec = [0, 1, 2, 3, 4].map(i => ({ ep: i, hp: 9, p: 90 })); G.fails = 99; T.ending() } else if (k === 'win' || k === 'extra') { G.hp = 7; T.win() } else { G.cause = k; G.left = 2.55; G.hp = 100; T.lose() } return T.shareText() }, k);
      assert(t.includes('技技技'), k + ' に技名がない'); assert(len(t) <= 280, k + ' が長すぎる ' + len(t)); if (nm === 'pc') console.log(k, len(t), '\n' + t);
    }
    await p.evaluate(() => T.title());
    // HOME：どの場面からでもタイトルへ戻り、遊び直せる
    for (const st of ['card', 'fight', 'mem', 'awaken', 'rush', 'finish', 'lost']) {
      await p.evaluate(s => { T.startEp(0); if (s === 'card') return; T.press(); T.G.time = 1; T.G.t = 9; T.frame(.01); if (s === 'fight') return; if (s === 'mem') { T.press(); return } if (s === 'lost') { T.press(); return } T.G.time = 9; T.G.hp = 9; T.G.press = 6; T.G.plan.length = 0; T.G.idx = 0; T.frame(.02); for (let i = 0; i < 2000 && T.G.st !== s; i++) T.frame(1 / 30) }, st === 'fight' ? 'fight' : st);
      if (st === 'lost') await until(() => T.G.st === 'lost');
      await p.click('#home'); assert.equal(await p.evaluate(() => T.G.st), 'title', 'HOME ' + st); await p.waitForTimeout(250);
      assert.equal(await p.evaluate(() => T.G.st), 'title', 'HOMEのあと ' + st); assert(await p.locator('#title').isVisible()); for (const q of ['#home', '#res', '#act', '#pick']) assert(!(await p.locator(q).isVisible()), q + ' ' + st);
    }
    await c.close();
  }));
  await b.close(); assert.deepEqual(errs, []); console.log('OK');
})().catch(e => { console.error(e); process.exit(1) });
