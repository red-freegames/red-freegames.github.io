/* 通しプレイの確認（スマホ・PC・localStorage が使えない環境）。 node ui.js */
const { chromium } = require('playwright'), path = require('path'), url = 'file://' + path.join(__dirname, '../index.html');
let bad = 0; const ok = (c, s) => { console.log((c ? '✓ ' : '✗ ') + s); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  for (const [nm, o, block] of [['スマホ', { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true }], ['PC', { viewport: { width: 1366, height: 768 } }], ['保存不可', { viewport: { width: 375, height: 667 } }, 1]]) {
    const c = await b.newContext(o), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
    if (block) await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.click('#bStart'); ok(await p.isDisabled('#go'), nm + ' 何も描かないと開眼できない');
    const pad = await p.$('#pad'); await pad.scrollIntoViewIfNeeded(); const drag = async pts => { const r = await pad.boundingBox(), q = pts.map(a => [r.x + a[0] / 900 * r.width, r.y + a[1] / 900 * r.height]); await p.mouse.move(...q[0]); await p.mouse.down(); for (const a of q.slice(1)) await p.mouse.move(...a, { steps: 6 }); await p.mouse.up(); };
    const count = () => p.evaluate(() => { const d = document.getElementById('cArt').getContext('2d').getImageData(0, 0, 900, 900).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
    await p.click('[data-tool=circle]'); await drag([[456, 474], [600, 474]]); const n1 = await count(); await p.click('[data-tool=fill]'); await p.click('[data-c="#1fae5b"]'); await drag([[456, 474], [456, 474]]); const n2 = await count(); ok(n2 > n1 * 3, nm + ' ぬる'); ok(n2 < 90000, nm + ' 塗りが瞳の外にもれない');
    await p.click('#undo'); ok(await count() === n1, nm + ' 戻す'); await drag([[456, 474], [456, 474]]); await p.click('#clear'); ok(await count() === 0, nm + ' 全消し'); await p.click('#undo'); ok(await count() === n2, nm + ' 全消しを戻す'); await p.click('[data-e=kire]'); ok(await count() < n2 && await count() > n2 * .6, nm + ' 眼の形を変えても塗りがもれない'); await p.click('#undo'); await p.click('#undo'); ok(await count() === 0, nm + ' 形を変えたあとの戻す'); await p.click('[data-tool=circle]'); await drag([[456, 474], [600, 474]]); await p.click('[data-tool=fill]'); await drag([[456, 474], [456, 474]]); await p.click('[data-tool=pen]'); await p.click('[data-c="#17141b"]'); await p.click('[data-s="24"]'); await drag([[456, 360], [456, 590]]);
    await p.click('#go'); await p.waitForFunction(() => __kg.mode && __kg.mode.k === 'hold', null, { timeout: 15000 }); await p.keyboard.down(' '); await p.waitForFunction(() => __kg.mode && __kg.mode.k === 'open', null, { timeout: 30000 }); await p.keyboard.up(' '); ok(1, nm + ' 長押しで開眼');
    await p.waitForSelector('#sRes:not(.hidden)', { timeout: 60000 }); ok(await p.evaluate(() => __kg.R.main) === 'sekika', nm + ' 緑＋縦の瞳孔 → 石蛇眼'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), nm + ' 横にはみ出さない');
    await p.click('#bAgain'); await p.click('#skip'); ok(await p.isVisible('#rName'), nm + ' もう一度発動→スキップ'); await p.click('#bGal2'); ok((await p.textContent('#gCnt')).startsWith('1 /'), nm + ' 図鑑に登録'); await p.click('#gGrid [data-k]'); await p.click('#gX'); await p.click('#gBack'); await p.click('#bEdit'); ok(await count() > 1000, nm + ' 描き足しで絵が残る');
    ok(!errs.length, nm + ' エラーなし ' + errs.join()); await c.close();
  }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
