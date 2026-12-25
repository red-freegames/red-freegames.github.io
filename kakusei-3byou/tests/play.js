// 使い方: node kakusei-3byou/tests/play.js [スクショの保存先]
// 全5話を「読みどおりに押す」ボットで通し、失敗3種と予定表の公平さも確かめる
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
    await p.click('#go');
    for (let ep = 0; ep < 5; ep++) {
      await p.waitForTimeout(900); await shot('card' + (ep + 1));
      await until(() => T.G.st === 'fight' && T.G.time > 2.2); await shot('fight' + (ep + 1));
      const mv = (ep + { sp: 0, se: 5, pc: 2 }[nm]) % 8; await p.evaluate(i => { T.G.wt = i }, mv);
      await until(() => { const G = T.G, w = T.okWindow(G.plan, G.E.thr); return G.time + 3 > w.from + w.dur * .5 });
      await p.dispatchEvent('#act', 'pointerdown'); await p.waitForTimeout(1300); await shot('mem' + (ep + 1));
      await until(() => T.G.st !== 'fight'); assert.equal(await p.evaluate(() => T.G.st), 'awaken', nm + ' 第' + (ep + 1) + '話');
      await p.waitForTimeout(1500); await shot('awaken' + (ep + 1));
      await until(() => T.G.st === 'rush'); for (let i = 0; i < 12; i++) { await p.dispatchEvent('#act', 'pointerdown'); await p.waitForTimeout(70) } await shot('rush' + (ep + 1));
      await until(() => T.G.st === 'finish' && T.G.t > .8); await shot('waza' + (ep + 1)); await until(() => T.G.t > 1.7); await shot('beam' + (ep + 1));
      await until(() => T.G.st === 'won'); await p.waitForTimeout(150); await shot('win' + (ep + 1));
      assert.equal(await p.evaluate(() => T.store.get().un), ep + 1, '解禁の記録'); assert.equal(await p.locator('#nwB').count(), 1, '解禁の案内');
      if (ep === 2) { await p.click('#nwB'); await p.waitForTimeout(700); await shot('pick'); assert.equal(await p.evaluate(() => T.G.wt), 5); await p.click('#pkG button:nth-child(8)'); assert.equal(await p.evaluate(() => T.G.wt), 5, '未解禁は選べない'); await p.click('#pkOk'); assert(await p.locator('text=必殺技の型：龍神').count()) }
      await p.click('#nx');
    }
    await p.waitForTimeout(200); await shot('end'); assert(await p.locator('text=全5話 完結').count());
    const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); assert(!over, '横にはみ出している');
    // 失敗3種
    const fail = async (n, f) => { await p.evaluate(() => T.startEp(0)); await until(() => T.G.st === 'fight' && T.G.time > .5); await f(); await until(() => T.G.st === 'lost'); await p.waitForTimeout(100); console.log(nm, n, await p.locator('.big').innerText()); await shot('lose-' + n); return p.evaluate(() => T.G.cause) };
    assert.equal(await fail('early', () => p.dispatchEvent('#act', 'pointerdown')), 'early');
    if (nm === 'sp') { assert.equal(await fail('dead', () => {}), 'dead'); assert.equal(await fail('mem', async () => { await until(() => { const G = T.G, w = T.okWindow(G.plan, G.E.thr); return G.time > w.to - 1.2 }); await p.dispatchEvent('#act', 'pointerdown') }), 'mem'); }
    await c.close();
  }));
  await b.close(); assert.deepEqual(errs, []); console.log('OK');
})().catch(e => { console.error(e); process.exit(1) });
