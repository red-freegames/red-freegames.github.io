// 使い方: node shikou-no-ippai/tests/play.js [スクショの保存先]  → 4つの画面サイズを同時に通しで遊ぶ
const { chromium } = require('playwright'), path = require('path');
const out = process.argv[2], url = 'file://' + path.resolve(__dirname, '../index.html') + '#test'; let ng = 0;
const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
async function run(b, name, w, h, touch) {
  const x = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await x.newPage(), er = [];
  p.on('pageerror', e => er.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && er.push(m.text()));
  await p.route(/^https?:/, r => r.abort());
  const snap = async n => { if (out) await p.screenshot({ path: path.join(out, `${name}-${n}.png`) }); };
  const fits = async n => { const o = await p.evaluate(() => { const r = []; if (document.documentElement.scrollWidth > innerWidth + 1) r.push('横スクロール'); for (const e of document.querySelectorAll('button,a.btn,h1,h2,input,.row b,.tp b,.ctl .hd,.taste div')) { const q = e.getBoundingClientRect(); if (!q.width || e.closest('.tabs')) continue; if (q.left < -1 && !e.closest('.noren') || q.right > innerWidth + 1 && !e.closest('.noren')) r.push('はみ出し ' + e.textContent.slice(0, 12)); if (!e.closest('.noren') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && e.tagName !== 'INPUT' && e.id !== 'sign') r.push('文字あふれ ' + e.textContent.slice(0, 12)); } return [...new Set(r)]; }); ok(!o.length, `${name} ${n}: ${o.join(' / ')}`); };
  const wait = f => p.waitForFunction(f, null, { timeout: 60000 }), cost = () => p.textContent('#cost');
  // GPUのない環境でも終わるように、描く枚数と細かさを下げる
  const few = () => p.evaluate(() => { TT.lite(); });
  await p.goto(url); await wait(() => window.TT && TT.G.mode === 'title'); await few(); ok(await p.evaluate(() => TT.gl), name + ' WebGL2'); await fits('タイトル'); await snap('title'); ok(await p.evaluate(() => { const a = document.getElementById('adT'), r = a.getBoundingClientRect(); return a.offsetWidth > 200 && r.top >= innerHeight && a.querySelectorAll('ins').length === 1; }), name + ' TOP広告');
  await p.click('#go'); await wait(() => TT.G.mode === 'build'); ok(await cost() === '¥0', name + ' 最初の原価 ' + await cost()); ok((await p.textContent('#sign')).includes('材料を入れて'), name + ' 木札の最初'); await fits('出汁'); await snap('soup');
  await p.click('[data-base="0"]'); await p.click('[data-id=torigara] .p'); await p.click('[data-id=torigara] .p'); await p.click('[data-id=torigara] .d'); ok(await p.evaluate(() => TT.G.b.d.torigara) === 120, name + ' 鶏ガラの量');
  for (const t of [1, 2, 3]) { await p.click(`[data-tab="${t}"]`); await fits('スープ' + t); }
  await p.click('[data-tab="2"]'); for (let i = 0; i < 4; i++) await p.click('[data-id=koikuchi] .p'); await p.click('[data-tab="3"]'); for (let i = 0; i < 5; i++) await p.click('[data-id=chiyu] .p'); ok(await p.evaluate(() => TT.G.b.d.koikuchi === 45 && TT.G.b.d.chiyu === 18), name + ' タレと油'); ok((await p.textContent('#sign')).includes('横浜家系'), name + ' 木札 ' + await p.textContent('#sign'));
  await p.click('#sign'); await fits('木札'); await snap('sign'); ok(await p.locator('.cmp li').count() === 5 && await p.locator('.cmp .off').count() === 2, name + ' 比べっこの表'); ok(await p.locator('.me').count() === 1, name + ' 地図の印'); await p.keyboard.press('Escape');
  await p.click('#next'); await fits('麺'); await p.fill('[data-k=ban]', '7'); ok(await p.evaluate(() => TT.G.b.n.ban) === 14, name + ' 太さ'); await p.click('[data-k=wave][data-v="1"]'); await snap('men');
  await p.click('#next'); for (const t of [1, 2, 3, 4, 0]) { await p.click(`[data-tab="${t}"]`); await fits('具' + t); }
  await p.click('[data-top=bara] .add'); await p.click('[data-tab="1"]'); for (let i = 0; i < 4; i++) await p.click('[data-top=nori] .add'); await p.click('[data-top=nori] .m'); await p.click('[data-tab="2"]'); await p.click('[data-top=hourensou] .add'); ok(await p.evaluate(() => TT.G.b.t.length) === 5, name + ' 具の数');
  // ドラッグ：チャーシューを右へ動かす → 外へ出して外す
  await p.evaluate(() => TT.still()); await p.waitForTimeout(700);
  const at = () => p.evaluate(() => { const t = TT.G.b.t.find(t => t.id === 'bara'); if (!t) return null; const r = document.getElementById('cv').getBoundingClientRect(); let best = [9, 0, 0]; for (let y = 4; y < r.height; y += 4) for (let x = 4; x < r.width; x += 4) { const q = TT.unproj(x, y, r.width, r.height, TT.G.S.lv + .05), d = Math.hypot(q[0] - t.x, q[1] - t.y); if (d < best[0]) best = [d, x + r.left, y + r.top]; } return [best[1], best[2], t.x, t.y]; });
  const drag = async (dx, dy) => { const a = await at(); await p.mouse.move(a[0], a[1]); await p.mouse.down(); for (let i = 1; i <= 4; i++) await p.mouse.move(a[0] + dx * i / 4, a[1] + dy * i / 4); await p.mouse.up(); return a; };
  const a0 = await drag(50, 4), a1 = await at(); ok(a1 && a1[2] > a0[2] + .1, name + ' 具が動かない'); await snap('drag'); const c0 = await cost(); await drag(-600, 0); ok(!(await at()) && await cost() !== c0, name + ' 外へ出しても外れない');
  await p.click('[data-tab="0"]'); await p.click('[data-top=bara] .add'); const yen = await cost();
  await p.click('#next'); await wait(() => TT.G.mode === 'result'); await fits('結果'); await snap('result');
  // 広告枠：TOPと結果のいちばん下だけ。結果の枠はボタンから離れていて、読むのは1度だけ
  const ad = () => p.evaluate(() => { const a = document.getElementById('adR'), b = document.getElementById('dex2'); return { vis: a.offsetWidth > 200, n: a.querySelectorAll('ins').length, f: (a.querySelector('ins') || { dataset: {} }).dataset.adFormat, q: (window.adsbygoogle || []).length, gap: a.getBoundingClientRect().top - b.getBoundingClientRect().bottom, last: a.parentNode.lastElementChild === a, body: a.parentNode.scrollWidth <= a.parentNode.clientWidth + 1 }; });
  const v1 = await ad(); ok(v1.vis && v1.n === 1 && v1.f === 'autorelaxed' && v1.q === 2 && v1.gap >= 60 && v1.last && v1.body, name + ' リザルト広告 ' + JSON.stringify(v1));
  await p.click('#edit'); ok(await p.evaluate(() => document.getElementById('adR').offsetWidth === 0 && document.getElementById('adT').offsetWidth === 0), name + ' 作っている間に広告枠が出ている');
  await p.evaluate(() => TT.finish()); await wait(() => TT.G.mode === 'result'); const v2 = await ad(); ok(v2.vis && v2.n === 1 && v2.q === 2, name + ' 2回目のリザルト広告 ' + JSON.stringify(v2)); ok((await p.textContent('.kin h2')) === '横浜家系', name + ' 系統 ' + await p.textContent('.kin h2')); ok((await p.textContent('.sum b')) === yen, name + ' 原価のずれ');
  await p.fill('#name', '至高<b>の一杯'); ok((await p.evaluate(() => TT.shareText())).includes('至高<b>の一杯'), name + ' 名前'); const cd = await p.evaluate(() => { const k = TT.card(); return [k.width, k.height]; }); ok(cd[0] === 1200 && cd[1] === 675, name + ' シェア画像');
  await p.click('.sub [data-sty]'); await fits('系統の紹介'); ok(await p.locator('.ov .cmp li').count() === 5, name + ' 紹介の比べっこ'); await p.keyboard.press('Escape');
  await p.click('#dex2'); await fits('地図'); await p.click('.ov [data-pt=hakata]'); ok((await p.textContent('.ov .pk b')).includes('博多'), name + ' 地図の点'); await snap('map'); await p.click('[data-dt="1"]'); await fits('図鑑'); ok(await p.locator('.dx button').count() === 43 && await p.locator('.dx .st').count() === 1, name + ' 図鑑の数'); await p.keyboard.press('Escape'); ok(await p.locator('.ov').count() === 0, name + ' 図鑑が閉じない');
  await p.click('#home'); await p.reload(); await wait(() => window.TT && TT.G.mode === 'title'); await few(); ok(await p.isVisible('#cont'), name + ' 続きから'); await fits('タイトル2'); await snap('title2'); await p.click('#cont'); await wait(() => TT.G.mode === 'build'); ok(await cost() === yen, name + ' 続きの原価');
  await p.click('#home'); await p.click('#dex'); await p.click('[data-dt="1"]'); await p.click('.dx [data-sty=sapporo]'); await fits('札幌の紹介'); ok(await p.locator('[data-rec]').count() === 0, name + ' まだ作っていない系統の配合'); await p.click('[data-aim]'); await wait(() => TT.G.mode === 'build'); ok((await p.textContent('#sign')).includes('札幌味噌') && await p.locator('.mk').count() === 4, name + ' ねらう ' + await p.locator('.mk').count()); await fits('ねらう'); await snap('aim');
  await p.click('#home'); await p.click('#dex'); await p.click('[data-dt="1"]'); await p.click('.dx [data-sty=iekei]'); await p.click('[data-rec]'); await wait(() => TT.G.mode === 'build'); ok(await p.evaluate(() => TT.near(TT.G.c.v)[0].p) > 99, name + ' お手本');
  ok(!er.length, name + ' エラー: ' + er.join(' | ')); await x.close(); console.log(name, '完了');
}
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const S = [['phone', 390, 844, true], ['small', 320, 568, true], ['land', 740, 360, true], ['pc', 1280, 800, false]].filter(s => !process.env.SIZE || process.env.SIZE === s[0]);
  await Promise.all(S.map(s => run(b, ...s).catch(e => { ng++; console.log('NG', s[0], e.message.slice(0, 400)); }))); await b.close(); console.log(ng ? `NG ${ng}件` : 'OK'); process.exit(ng ? 1 : 0); })();
