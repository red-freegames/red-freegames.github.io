/* 画面の通し検証。クリックで遊び、保存・再開・結果まで見る */
const open = require('./open.js'); let bad = 0; const ck = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' => ' + x : '')); if (!c) bad++; };
const G = (p, f) => p.evaluate(f);
/* 地図のマスを本当にクリックする */
async function tile(p, x, y) { await p.evaluate(([x, y]) => __KS_UI__.S.focus(x, y), [x, y]); await p.waitForTimeout(900); const q = await p.evaluate(([x, y]) => __KS_UI__.S.toScreen(x, y, 0), [x, y]); await p.mouse.click(q.x, q.y); await p.waitForTimeout(120); }
const spot = (p, k) => p.evaluate(k => { const K = __KS__, u = __KS_UI__; let b = null, d = 99; for (let y = 0; y < K.N; y++) for (let x = 0; x < K.N; x++) if (!K.placeBlock(u.M, u.G, k, x, y) && !u.G.pk.some(p => p.x === x && p.y === y)) { const q = K.dist(x, y); if (q < d) { d = q; b = [x, y]; } } return b; }, k);
async function play() {
  const { b, p } = await open(); await p.bot(); await p.click('text=火星に着陸する'); await p.click('.box .btn.r'); await p.waitForTimeout(400);
  ck('始まる', await G(p, () => __KS_UI__.scr === 'game' && __KS_UI__.G.pop === 4));
  await p.click('.goal'); ck('目標をタップすると置く場所が光る', await p.isVisible('#place.on')); let s = await spot(p, 'icepit'); await tile(p, s[0], s[1]);
  ck('氷の手掘り場を置けた', await G(p, () => __KS__.count(__KS_UI__.G, 'icepit') === 1)); await G(p, () => UI.cancel());
  await p.click('#nav button >> nth=0'); await p.click('.cd:has-text("じゃがいも畑")'); s = await spot(p, 'potato'); await tile(p, s[0], s[1]); ck('畑を置けた', await G(p, () => __KS__.count(__KS_UI__.G, 'potato') === 1)); await G(p, () => UI.cancel());
  s = await spot(p, 'crank'); await tile(p, s[0], s[1]); ck('空き地をタップすると建てる一覧', await p.isVisible('#sheet.on .cd')); await p.click('.cd:has-text("手回し電解機")'); ck('その場に建つ', await G(p, () => __KS__.count(__KS_UI__.G, 'crank') === 1));
  const d0 = await G(p, () => __KS_UI__.G.day); await p.waitForTimeout(1500); ck('時間が自動で進む', await G(p, () => __KS_UI__.G.day) > d0); await p.click('.bt[aria-label="一時停止"]'); const d1 = await G(p, () => __KS_UI__.G.day); await p.waitForTimeout(500); ck('一時停止', await G(p, () => __KS_UI__.G.day) === d1);
  await p.fast(9.5, 'mid'); for (const i of [0, 1, 3, 4]) { await p.click(`#nav button >> nth=${i}`); ck('シート ' + i, await p.isVisible('#sheet.on')); } await p.click('.sc'); ck('評価シート', await p.isVisible('#sheet .me')); await p.click('.ch[aria-label="水"]'); ck('資源シート', await p.isVisible('#sheet .kv')); await G(p, () => UI.close());
  /* 保存と再開 */
  await p.click('.bt[aria-label="メニュー"]'); await p.click('text=ここまでの町は保存されます'); const sv = await G(p, () => __KS_UI__.G.day); await p.reload(); await p.waitForTimeout(700); ck('つづきから が出る', await p.isVisible('text=つづきから')); await p.click('text=つづきから'); await p.waitForTimeout(300); ck('同じ日から再開', Math.abs(await G(p, () => __KS_UI__.G.day) - sv) < .1);
  /* 補給船：ほんものの画面で受けとる */
  await p.bot(); await p.fast(9.9, 'mid'); await G(p, () => { __KS_UI__.speed = 3; }); await p.waitForSelector('text=もらう荷物を1つ選ぶ', { timeout: 20000 }); await p.click('.op >> nth=0'); await p.click('.box .btn.r'); ck('補給船を受けとった', await G(p, () => __KS_UI__.G.q.length === 0 && !__KS_UI__.modal));
  await p.fast(99.95, 'mid'); await p.waitForSelector('.stamp', { timeout: 25000 }); await p.waitForTimeout(600); ck('100日で結果が出る', await p.isVisible('text=査定結果')); ck('チラシができる', await G(p, () => (document.getElementById('fly').src || '').startsWith('data:image')));
  ck('シェア文に絵文字がない', await G(p, () => { const t = decodeURIComponent(document.querySelector('a[href*="intent/post"]').href); return !/\p{Extended_Pictographic}/u.test(t) && t.includes('定員'); })); const un = await G(p, () => Object.keys(__KS_UI__.M.un).length); ck('図面を発明している', un >= 5, un);
  await p.reload(); await p.waitForTimeout(600); ck('図面は残り、町は残らない', await G(p, () => Object.keys(__KS_UI__.M.un).length) === un && !(await p.isVisible('text=つづきから')));
  await p.click('text=新しい町を作る'); await p.click('.op >> nth=0'); await p.waitForTimeout(400); await p.click('#nav button >> nth=0'); ck('2回目は最初から機械を建てられる', await p.isVisible('.cd.mc'));
  ck('エラーなし', !p.errors.length, p.errors.join(' / ')); await b.close();
}
async function other() {
  let { b, p } = await open({ noStorage: true }); await p.click('text=火星に着陸する'); await p.click('.box .btn.r'); ck('保存できない環境でも遊べる', await G(p, () => __KS_UI__.scr === 'game') && !p.errors.length, p.errors.join('/')); await b.close();
  ({ b, p } = await open({ noThree: true })); ck('three.js が読めないときは案内を出す', await p.isVisible('text=読みこみなおす')); await b.close();
  ({ b, p } = await open({ w: 360, h: 640 })); await p.click('text=火星に着陸する'); await p.click('.box .btn.r'); await p.waitForTimeout(400); ck('360pxで横にはみ出さない', await G(p, () => [...document.querySelectorAll('#hud *,#nav *')].every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.right <= innerWidth + 1 && r.left >= -1); }))); await b.close();
}
Promise.all([play(), other()]).then(() => { console.log(bad ? bad + ' 件失敗' : 'すべて成功'); process.exit(bad ? 1 : 0); }).catch(e => { console.error(e); process.exit(1); });
