// 使い方: node kakusei-3byou/tests/share.js
// 勝ち・打ち切り・完結の投稿文に、設定した必殺技の名前が入り、いちばん長い名前でもXの字数（全角2・URL23で280）に収まるか
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const url = 'file://' + path.resolve(__dirname, '../index.html') + '#test', NAME = 'あいうえおかきく', WAZA = '超絶紅蓮龍神唐揚げ無双拳';
const weight = s => [...s.replace(/https:\/\/\S+/, 'x'.repeat(23))].reduce((n, c) => n + (c.codePointAt(0) < 0x1100 ? 1 : 2), 0);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  await p.route(/^https?:/, r => r.abort()); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__u = []; window.open = u => (__u.push(u), {}) });
  await p.goto(url); await p.waitForTimeout(300); await p.fill('#iName', NAME); await p.fill('#iWaza', WAZA); await p.click('#go');
  const text = async nm => { await p.click('#sh'); await p.waitForFunction(() => __u.length); const u = await p.evaluate(() => __u.pop()), s = new URL(u).searchParams.get('text'); console.log(`--- ${nm}（${weight(s)}/280）\n${s}`); assert(s.includes(WAZA), nm + '：必殺技が入る'); assert(weight(s) <= 280, nm + '：字数'); };
  const win = ep => p.evaluate(ep => { T.startEp(ep); T.press(); T.G.time = 1; T.G.t = 9; T.frame(.01); T.G.time = 9; T.G.hp = Math.min(9, T.G.E.thr); T.G.press = 6; T.G.plan.length = 0; T.G.idx = 0; T.frame(.02); for (let i = 0; i < 4000 && T.G.st !== 'won'; i++) { if (T.G.st === 'rush') T.press(); T.frame(1 / 30) } return T.G.st }, ep);
  for (let ep = 0; ep < 6; ep++) { if (ep === 5) { await p.click('#nx'); await text('完結'); } assert.equal(await win(ep), 'won'); if (ep !== 4) await text('勝ち' + (ep + 1)); }
  for (const c of ['early', 'mem', 'dead']) {
    await p.evaluate(c => { T.startEp(0); T.press(); T.G.time = 1; T.G.t = 9; T.frame(.01); if (c !== 'dead') T.press(); if (c === 'mem') { T.G.hp = 1 } for (let i = 0; i < 4000 && T.G.st !== 'lost'; i++) T.frame(1 / 30) }, c);
    await p.waitForFunction(() => T.G.st === 'lost', null, { timeout: 20000 }); await text('打ち切り ' + await p.evaluate(() => T.G.cause));
  }
  await b.close(); assert.deepEqual(errs, []); console.log('OK');
})().catch(e => { console.error(e); process.exit(1) });
