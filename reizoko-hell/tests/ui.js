// node reizoko-hell/tests/ui.js [保存先] … スマホ（本物のタッチ）とPCで、題名の画面から最初の数手までを操作する
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(); let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
  await Promise.all([['sp', 390, 844, true], ['se', 375, 600, true], ['pc', 1280, 720, false]].map(async ([n, w, h, touch]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 }), p = await c.newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok(0, n + ' ' + e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForTimeout(500);
    const cdp = await c.newCDPSession(p), LS = await p.evaluate(() => TT.LS);
    const drag = async (a, t, shot) => { // タッチでは文字が指より上に出るので、そのぶん下をさわる
      if (!touch) { await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(t.x, t.y, { steps: 6 }); if (shot && out) await p.screenshot({ path: `${out}/${n}-${shot}.png` }); await p.mouse.up(); return; }
      const up = await p.evaluate(() => TT.LS * .95), ev = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await ev('touchStart', a.x, a.y); for (let i = 1; i <= 6; i++) await ev('touchMove', a.x + (t.x - a.x) * i / 6, a.y + (t.y + up - a.y) * i / 6); await p.waitForTimeout(120); if (shot && out) await p.screenshot({ path: `${out}/${n}-${shot}.png` }); await ev('touchEnd');
    };
    const idle = () => p.waitForFunction(() => !TT.busy);
    if (out) await p.screenshot({ path: `${out}/${n}-title.png` });
    await drag(await p.evaluate(() => ({ x: TT.slotX(0), y: TT.slotY() })), await p.evaluate(() => { const w = TT.G.words[0]; return { x: TT.colX(w.x + 4), y: TT.rowY(w.r) }; }), 'O');
    await p.click('#pGo'); ok(await p.evaluate(() => TT.sv.dict['HELL>HELLO']), n + ' HELL+O'); await p.waitForTimeout(300);
    await drag(await p.evaluate(() => ({ x: TT.slotX(0), y: TT.slotY() })), await p.evaluate(() => { const w = TT.G.words[0]; return { x: TT.colX(w.x + 3), y: TT.rowY(w.r + 1.3) }; }), 'I');
    await p.waitForTimeout(150); await idle(); ok(await p.evaluate(() => TT.G.conv[0] && TT.G.conv[0].to === 'MONEY'), n + ' MONKEY−K');
    // 押してから押す操作（ドラッグなし）で、足す
    await p.waitForTimeout(700); const q = await p.evaluate(() => { const g = TT.G, m = g.moves().find(m => m.k === 'in'); return m && { a: { x: TT.slotX(m.hi), y: TT.slotY() }, b: { x: TT.colX(m.w.x + m.g) - TT.cell / 2, y: TT.rowY(m.w.r) + (matchMedia('(pointer:coarse)').matches ? TT.LS * .95 : 0) } }; });
    if (q) { const tap = t => touch ? p.touchscreen.tap(t.x, t.y) : p.mouse.click(t.x, t.y); await tap(q.a); await p.waitForTimeout(120); await tap(q.b); await p.waitForTimeout(150); await idle(); ok(await p.evaluate(() => TT.G.conv.length === 2), n + ' 押して足す'); } else ok(0, n + ' 足せる手がない');
    if (out) { await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${n}-play.png` }); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' 横にはみ出し');
  }));
  await b.close(); console.log(ng ? 'NG ' + ng : 'OK'); process.exit(ng ? 1 : 0);
})();
