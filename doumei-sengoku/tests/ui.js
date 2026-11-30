/* ===== UI検証：本物の index.html を Chromium で通しプレイする =====
   時間は待たずに __DS_UI__.step() で進め、判断はボタンのクリックで行う */
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../index.html');
let fails = 0;
const ck = (name, cond, extra) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (extra !== undefined ? ' => ' + extra : '')); if (!cond) fails++; };

async function newPage(browser, opts){
  const p = await browser.newPage({ viewport: { width: (opts && opts.w) || 390, height: 844 } });
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  await p.route(/googlesyndication|googletagmanager/, r => r.abort());
  if (opts && opts.brokenStorage) await p.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get(){ throw new Error('sandbox: storage blocked'); } });
  });
  await p.goto(URL);
  return p;
}
/* 1ゲームを最後まで。戻り値は結果 */
async function playThrough(p, stageIdx){
  await p.click('.stage >> nth=' + stageIdx);
  await p.waitForSelector('#rlRes .btn', { timeout: 10000 });
  await p.click('#rlRes .btn');
  await p.click('#sheet .choices .btn >> nth=0');            /* 武力強化 */
  for (let i = 0; i < 3000; i++){
    const st = await p.evaluate(() => { const S = __DS_UI__.S, G = S.G; if (!G) return 'none'; if (G.result) return 'result'; if (S.reply) return 'reply'; const d = G.pending[0]; return d ? d.kind + (d.outcome ? ':done' : '') : 'run'; });
    if (st === 'result') break;
    if (st === 'run'){ await p.evaluate(() => __DS_UI__.step()); continue; }
    if (st === 'reply' || st === 'battle:done'){ await p.click('#sheet .btn.pri'); continue; }
    if (st === 'battle'){ await p.click('.tacs .btn >> nth=2'); continue; }     /* 奇襲 */
    /* 好機は乗る。それ以外は押せる最初の選択肢（誘いに乗る は避ける） */
    const idx = await p.evaluate(() => {
      const G = __DS_UI__.S.G, d = G.pending[0];
      const ok = (c) => !c.disabled && __DS__.canAfford(G, c.need) && !(c.fx && c.fx.leave);
      let i = d.choices.findIndex(c => (c.special === 'attack' || c.special === 'conquer' || c.special === 'vassal' || c.special === 'reqok' || c.special === 'marry') && ok(c));
      if (i < 0) i = d.choices.findIndex(ok);
      return i;
    });
    await p.click('#sheet .choices .btn >> nth=' + idx);
  }
  return p.evaluate(() => JSON.stringify(Object.assign({ turn: __DS_UI__.S.G.turn }, __DS_UI__.S.G.result)));
}

(async () => {
  const browser = await chromium.launch();

  /* 1. 通常の通しプレイ（ステージ1）→ 結果画面・解放 */
  {
    const p = await newPage(browser);
    ck('title shows 3 stages, only stage 1 open', await p.locator('.stage').count() === 3 && await p.locator('.stage:disabled').count() === 2);
    const r = JSON.parse(await playThrough(p, 0));
    ck('stage 1 playthrough reaches a result', !!r.type, JSON.stringify(r));
    ck('result screen has share link with hashtag', (await p.getAttribute('a[href*="twitter.com/intent"]', 'href') || '').includes(encodeURIComponent('#同盟ルーレット戦国記')));
    const img = await p.$('img.shot');
    ck('result image generated (1200x630)', !!img && await p.evaluate(i => i.naturalWidth === 1200 && i.naturalHeight === 630, img));
    if (r.type === 'unify'){
      await p.click('text=タイトルへ');
      ck('stage 2 unlocked after clearing stage 1', await p.locator('.stage:disabled').count() === 1);
    }
    ck('no page errors (stage 1)', p.errors.length === 0, p.errors.join(' | '));
    await p.close();
  }
  /* 2. localStorage が例外を投げる環境でも止まらない */
  {
    const p = await newPage(browser, { brokenStorage: true });
    ck('title renders with blocked storage', await p.locator('.stage').count() === 3);
    const r = JSON.parse(await playThrough(p, 0));
    ck('game completes with blocked storage', !!r.type, r.type);
    ck('no page errors (blocked storage)', p.errors.length === 0, p.errors.join(' | '));
    await p.close();
  }
  /* 3. ステージ3（晴賢・直家・氏真）を通しで */
  {
    const p = await newPage(browser);
    await p.evaluate(() => localStorage.setItem('drs_clears_v1', JSON.stringify({ 1: true, 2: true })));
    await p.reload();
    ck('stage 3 opens when stage 2 is recorded', await p.locator('.stage:disabled').count() === 0);
    const r = JSON.parse(await playThrough(p, 2));
    ck('stage 3 playthrough reaches a result', !!r.type, JSON.stringify(r));
    ck('no page errors (stage 3)', p.errors.length === 0, p.errors.join(' | '));
    await p.close();
  }
  /* 4. ターン制：放っておいても進まない／次の季へで1季／1年進むで最大4季 */
  {
    const p = await newPage(browser);
    await p.click('.stage >> nth=0');
    await p.waitForSelector('#rlRes .btn', { timeout: 10000 });
    await p.click('#rlRes .btn');
    await p.click('#sheet .choices .btn >> nth=0');
    await p.waitForTimeout(2000);
    ck('time does not flow on its own', await p.evaluate(() => __DS_UI__.S.G.turn) === 0);
    await p.click('#bNext');
    ck('次の季へ advances exactly one season', await p.evaluate(() => __DS_UI__.S.G.turn) === 1);
    ck('turnbar shows the season news', /1560年夏/.test(await p.textContent('#tbNews')));
    await p.evaluate(() => { __DS_UI__.S.G.pending = []; });
    const t0 = await p.evaluate(() => __DS_UI__.S.G.turn);
    await p.click('#bYear');
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ t: __DS_UI__.S.G.turn, pend: __DS_UI__.S.G.pending.length }));
    ck('1年進む advances 1-4 seasons, stopping at a decision', r.t - t0 >= 1 && r.t - t0 <= 4 && (r.t - t0 === 4 || r.pend > 0), JSON.stringify(r) + ' from ' + t0);
    await p.close();
  }
  /* 4b. ルーレットは引き直せる */
  {
    const p = await newPage(browser);
    await p.click('.stage >> nth=0');
    await p.waitForSelector('#rlRes .btn', { timeout: 10000 });
    const seen = new Set();
    for (let i = 0; i < 12 && seen.size < 3; i++){
      seen.add(await p.textContent('.cand3.win .nm'));
      await p.click('text=引き直す');
      await p.waitForSelector('#rlRes .btn', { timeout: 10000 });
    }
    ck('reroll button redraws the ally (all 3 candidates seen)', seen.size === 3, [...seen].join('・'));
    ck('no page errors (reroll)', p.errors.length === 0, p.errors.join(' | '));
    await p.close();
  }
  /* 5. 幅360pxで横スクロールしない */
  {
    const p = await newPage(browser, { w: 360 });
    await p.click('.stage >> nth=0');
    await p.waitForSelector('#rlRes .btn', { timeout: 10000 });
    await p.click('#rlRes .btn');
    await p.click('#sheet .choices .btn >> nth=0');
    for (let i = 0; i < 12; i++) await p.evaluate(() => { const G = __DS_UI__.S.G; G.pending = []; __DS_UI__.step(); });
    await p.evaluate(() => { __DS_UI__.S.G.pending = []; document.getElementById('ov').classList.remove('on'); });
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    ck('no horizontal scroll at 360px', sw <= 360, sw);
    await p.close();
  }
  await browser.close();
  console.log(fails ? 'UI: ' + fails + ' FAIL' : 'UI: ALL PASS');
  if (fails) process.exitCode = 1;
})();
