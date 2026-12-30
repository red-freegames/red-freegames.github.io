// 実際の画面を押して、正しい道すじで買えるか・失敗の結末が出るかを確かめる
// 使い方: node tests/play.js [画像の保存先]
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const out = process.argv[2], file = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp = { width: 390, height: 760 }) => { const p = await b.newPage({ viewport: vp, hasTouch: true }); p.on('pageerror', e => errs.push(e.message)); await p.goto(file); return p; };
  const shot = (p, n) => out && p.screenshot({ path: `${out}/${n}.png` });
  const a = (p, s) => p.locator(`#page [data-a="${s}"]`).first();
  const wide = p => p.evaluate(() => { const e = document.getElementById('page'); return e.scrollWidth - e.clientWidth; });
  const toList = async p => { await p.tap('#go'); await a(p, 'search').tap(); await p.waitForSelector('.spn'); await shot(p, '2-stuck'); await p.tap('#rel'); await p.waitForSelector('.cd'); };
  const tapAt = async (p, l) => { const r = await l.boundingBox(); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
  const ending = p => p.waitForSelector('#re h2', { timeout: 20000 }).then(async () => [await p.textContent('#re .vd'), await p.textContent('#re h2')]);
  const toConf = async (p, id) => { // 最初の割りこみを受けてから、目当ての商品へ
    await toList(p); await a(p, 'item:' + id).scrollIntoViewIfNeeded(); await tapAt(p, a(p, 'item:' + id)); await p.waitForSelector('#q');
    const wrong = await p.textContent('#page h2'); await p.tap('#back'); await p.waitForSelector('.cd');
    await a(p, 'item:' + id).scrollIntoViewIfNeeded(); await tapAt(p, a(p, 'item:' + id)); await p.waitForSelector('#q'); return wrong; };
  const checkout = async p => { await a(p, 'addr').tap(); await p.waitForSelector('.adr'); await tapAt(p, p.locator('.adr h2')); assert.equal(await p.textContent('.op.on'), '自宅のトイレ'); await shot(p, '6-addr');
    await tapAt(p, a(p, 'pick:4')); await p.waitForSelector('.stk'); await p.waitForFunction(() => !document.querySelector('[data-a=order]').disabled); };
  const fix = async (p, id = 'tp') => { for (let i = 0; i < 40; i++) { const s = await p.evaluate(() => ({ ad: document.querySelector('#ad1 b').textContent, l: [...document.querySelectorAll('.ln')].map(e => [e.querySelector('.g b').textContent, e.textContent.includes('39,800')]) }));
      const bear = s.l.findIndex(x => x[1]), main = s.l.findIndex(x => !x[1]);
      const t = bear >= 0 ? 'rm:' + bear : s.ad !== '自宅のトイレ' ? 'nexta' : s.l[main][0] !== '1個' ? 'less:' + main : null; if (!t) return a(p, 'order').tap(); await a(p, t).tap(); } throw Error('直しきれない'); };

  await Promise.all([ // 4つの道すじを同時に確かめる
  async () => { // 正しい道すじ
    const p = await open(); await shot(p, '1-title'); const wrong = await toConf(p, 'tp'); assert.notEqual(wrong, await p.textContent('#page h2'), '最初の1回は別の商品に飛ぶ');
    await shot(p, '4-item'); await p.tap('#rel'); await p.waitForTimeout(400); await a(p, 'add').tap(); await p.waitForSelector('.ln'); await shot(p, '5-cart');
    await p.locator('[data-a^="del:"]').nth(1).tap(); await shot(p, '5b-dialog'); await p.tap('[data-a^="delno"]'); assert.equal(await p.locator('.ln').count(), 2);
    await p.locator('[data-a^="del:"]').nth(1).tap(); await p.tap('[data-a^="delyes"]'); assert.equal(await p.locator('.ln').count(), 1);
    await checkout(p); await shot(p, '7-confirm'); await fix(p); await p.waitForSelector('.lnk'); await p.waitForTimeout(4300); await shot(p, '8-proc');
    const e = await ending(p); console.log(e, (await p.textContent('.sts'))); assert.deepEqual(e, ['トイレから出られた', 'ちょうど1個、買えた']); await p.waitForTimeout(700); await shot(p, '9-result'); await p.close(); },
  async () => { // 処理中に更新すると二重注文
    const p = await open({ width: 360, height: 640 }); await toConf(p, 'tp'); for (const s of ['item']) assert.equal(await wide(p), 0, s); await p.tap('#rel'); await p.waitForTimeout(400); await a(p, 'add').tap(); await p.waitForSelector('.ln'); assert.equal(await wide(p), 0); await shot(p, 's-cart'); await checkout(p); await shot(p, 's-confirm'); await fix(p); await p.waitForSelector('.lnk'); await p.tap('#rel'); const e = await ending(p); console.log(e); assert.equal(e[1], '2個、届いた'); await p.close(); },
  async () => { // 芯を選び、住所も直さずに買う
    const p = await open({ width: 1280, height: 800 }); await shot(p, 'd-title'); await toConf(p, 'core'); await a(p, 'add').tap(); await p.waitForSelector('.ln'); await checkout(p); await a(p, 'order').tap(); const e = await ending(p); console.log(e); assert.equal(e[0], 'まだトイレにいる'); await p.waitForTimeout(900); await shot(p, 'd-result'); await p.close(); },
  async () => { // 検索結果の見た目と、広告が割りこんだところ
    const p = await open(); await toList(p); await shot(p, '3-list'); assert.equal(await wide(p), 0); await a(p, 'item:tp').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500); await shot(p, '3a-row3'); await a(p, 'item:baum').scrollIntoViewIfNeeded(); await tapAt(p, a(p, 'item:baum')); await p.waitForTimeout(150); await shot(p, '3b-ad'); await p.close(); },
  ].map(f => f()));
  await b.close(); assert.deepEqual(errs, []); console.log('OK');
})().catch(e => { console.error(e); process.exit(1); });
