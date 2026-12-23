// ブラウザ通し確認：6パターン × 入力→確認(3D)→シミュ(スキップ)→結果→シェア文。localStorage が例外を投げる環境も。
// 使い方: node tests/ui.js  （スクショは tests/shots/ に出る）
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FILE = 'file://' + path.resolve(__dirname, '../index.html');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const CASES = [['hit', '猫語しか話せなくなる'], ['unknown', 'ぬか漬けが終わらない'], ['peace', '平和を愛するようになる'], ['maxthreat', '人類を滅亡させる爆発'], ['combo', 'ゾンビっぽく笑いが止まらない'], ['kanzen', '40日間潜伏して咳をすると死ぬ']];
(async () => {
  const b = await chromium.launch();
  let fail = 0;
  for (const broken of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.route(/x\.com/, r => r.fulfill({ body: 'ok' }));
    if (broken) await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } }); });
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', e => errs.push(e.message));
    for (const [tag, q] of CASES) {
      await pg.goto(FILE);
      await pg.fill('#symIn', q); await pg.click('#goBtn');
      await pg.waitForSelector('#sConf:not(.hidden)');
      await pg.waitForTimeout(700);
      if (!broken) await pg.screenshot({ path: `${OUT}/${tag}-1confirm.png`, fullPage: true });
      await pg.click('#startBtn');
      await pg.waitForTimeout(tag === 'hit' ? 9000 : 2500);
      if (!broken) await pg.screenshot({ path: `${OUT}/${tag}-2sim.png`, fullPage: true });
      await pg.click('#speed button[data-s="0"]');
      await pg.waitForSelector('#sRes:not(.hidden)', { timeout: 10000 });
      await pg.waitForFunction(() => { const i = document.getElementById('cardImg'); return i && i.src.startsWith('data:image/png') && shareCtx && shareCtx.blob; });
      const share = await pg.evaluate(() => shareCtx.text);
      // 動画（録れない環境では画像）ができるまで、ボタンは押せない
      await pg.waitForFunction(() => !document.getElementById('rX').disabled, null, { timeout: 25000 });
      const fname = await pg.evaluate(() => shareCtx.video ? shareCtx.vname : shareCtx.name);
      // PC: ②でX投稿画面を新しいタブで開き、まだ保存していなければ一緒にダウンロードする
      const [popup, dl] = await Promise.all([pg.waitForEvent('popup'), pg.waitForEvent('download'), pg.click('#rX')]);
      if (!popup.url().startsWith('https://x.com/intent/post?text=') || dl.suggestedFilename() !== fname) { fail++; console.log('  share NG', popup.url(), dl.suggestedFilename()); }
      await popup.close();
      const end = await pg.textContent('.endb');
      if (!broken) await pg.screenshot({ path: `${OUT}/${tag}-3result.png`, fullPage: true });
      console.log((broken ? '[LS例外] ' : '') + tag, '|', end.trim(), '|', share.split('\n')[1]);
      if (!share.includes('#変な感染症')) { fail++; console.log('  share text NG'); }
    }
    if (errs.length) { fail++; console.log('page errors:', errs); }
    await ctx.close();
  }
  await b.close();
  if (fail) { console.log('FAIL', fail); process.exit(1); } else console.log('UI OK');
})();
