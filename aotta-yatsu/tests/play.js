// 確認：node aotta-yatsu/tests/play.js [スクショの保存先]（ONLY=stage で通しプレイだけ、ONLY=ui で画面だけ）
// 1) 全10ステージを自動で最後まで遊ぶ（警察が必ず来る・武器が1つずつ増える・かかる時間が延びていく）。手の武器12種類
// 2) 6つの画面サイズで、はみ出しと文字切れがないか  3) 保存・つづきから・共有画像・キーボード
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2], bad = [];
const ok = (c, m) => { if (!c) { bad.push(m); console.log('NG', m); } };
const open = async (b, w, h) => {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900 })).newPage();
  p.on('pageerror', e => ok(0, `${w}x${h} ` + e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && ok(0, m.text().slice(0, 300)));
  await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(__dirname, '../index.html') + '#test'); await p.waitForFunction(() => window.T_, null, { timeout: 60000, polling: 200 }); await p.evaluate(() => T_.stop()); return p; // 待っている間は描かない（軽くするため）
};
// 見えている部品が画面からはみ出していないか・文字が箱からあふれていないか
const over = (p, n, scroll) => p.evaluate(scroll => {
  const r = []; for (const e of document.querySelectorAll('button,a,h1,#line,#ts,#tw,#rs,#ry,#rt,#rk b,#yen,#jn,#bar,#camw,#items,#talk,#res,#sht')) {
    const b = e.getBoundingClientRect(), id = e.id || e.className || e.tagName; if (e.closest('#hands')) { if (e.scrollWidth > e.clientWidth + 1) r.push(e.textContent + ' 文字'); continue; } if (!b.width || !b.height || getComputedStyle(e).visibility === 'hidden') continue;
    if (b.left < -1 || b.right > innerWidth + 1) r.push(id + ' 横'); if (!scroll && !e.closest('#res,#title') && (b.top < -1 || b.bottom > innerHeight + 1)) r.push(id + ' 縦');
    if (/^(BUTTON|A|B)$/.test(e.tagName) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth) r.push(id + ' 文字');
  } return r;
}, scroll).then(r => ok(!r.length, `${n} はみ出し: ${r.join(' / ')}`));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // ステージごとに別のページで、同時に遊ぶ
  const full = async ids => {
    const p = await open(b, 390, 844), o = [];
    for (const i of ids) { const x = await p.evaluate(i => {
      const T = T_, G = T.G; T.DB.u = T.GBASE[i]; delete T.DB.hd; T.begin(i); T.startPlay(); let t = 0, tp = 0, n = 0, pol = 0; const u0 = G.u, at = [];
      while (G.mode !== 'result' && t < 300) { T.tick(1 / 30); t += 1 / 30; tp += 1 / 30; if (G.u > u0 + at.length) at.push(Math.round(t)); if (G.mode === 'police') { pol = 1; if (n++ % 40 === 0) T.polNext(); continue; } if (tp > .25) { tp = 0; T.press(Math.random() * innerWidth); } if (G.mode === 'play' && Math.random() < .06) for (let k = G.have - 1; k >= 0; k--) if (G.cd[k] <= 0 && T.A.length < 2) { T.fire(k); break; } }
      return { i, t: Math.round(t), pol, at, u: T.DB.u, want: T.GBASE[i + 1], m: G.mode, yen: G.yen };
    }, i); o.push(x);
      ok(x.m === 'result', `ステージ${x.i + 1} が終わらない`); ok(x.pol, `ステージ${x.i + 1} で警察が来ない`); ok(x.u === x.want, `ステージ${x.i + 1} の武器の数 ${x.u}/${x.want}`); ok(x.yen > 0, '修理費が0'); }
    await p.waitForTimeout(100); await p.reload(); await p.waitForFunction(() => window.T_, null, { timeout: 60000, polling: 200 }); ok(await p.evaluate(() => T_.DB.u) === o[o.length - 1].want, '保存が残っていない');
    await p.close(); return o;
  };
  // 手の武器：12種類ともタップで効く・長押しで続く・持ちかえられる
  const hands = async () => {
    const p = await open(b, 390, 844); const r = await p.evaluate(() => { const o = []; T_.DB.u = T_.GBASE[10]; for (let i = 0; i < T_.HAND.length; i++) { T_.DB.hd = i; T_.begin(4); T_.startPlay(); T_.G.gift = 1; T_.G.gi = 9; T_.step(1.5); const h = T_.J.hp; T_.press(195, 400); T_.step(.6); const a = h - T_.J.hp; T_.HS.hold = { x: 195, y: 400 }; T_.HS.ht = 1; const h2 = T_.J.hp; T_.step(1.2); T_.HS.hold = null; o.push([T_.HAND[i].k, a, h2 - T_.J.hp]); } return o; });
    r.forEach(([k, a, c], i) => { ok(a > 0, k + ' が当たらない'); ok(!i || c > a * 1.8, `${k} の長押しが続かない ${a} ${c}`); });
    ok(r[12][1] > r[1][1] * 4, '武器が強くなっていかない'); await p.evaluate(() => T_.step(.2)); await p.locator('.hd').nth(6).click(); ok(await p.evaluate(() => T_.G.hd) === 6, '持ちかえられない');
    await p.mouse.move(195, 420); await p.mouse.down(); await p.evaluate(() => T_.step(1)); ok(await p.evaluate(() => !!T_.HS.hold), '長押しにならない'); await p.mouse.up(); ok(await p.evaluate(() => !T_.HS.hold), '長押しが止まらない');
  };
  const size = async (w, h) => {
    const p = await open(b, w, h), n = w + 'x' + h, shot = async k => { if (out) await p.screenshot({ path: path.join(out, `${n}-${k}.png`) }); };
    await over(p, n + ' TOP', 1); await shot('0top');
    await p.evaluate(() => { T_.DB.u = T_.GBASE[9]; T_.begin(9); T_.startPlay(); T_.J.hp = T_.J.max * .9; T_.step(1.6); T_.press(50); T_.step(.4); }); await over(p, n + ' プレイ中'); await shot('1play');
    // 後ろからの視点：カメラ → 自分の車 → 相手 の順に並び、どちらの車も画面に入っている（全10台）
    for (let i = 0; i < 10; i++) { const v = await p.evaluate(i => { T_.begin(i); T_.startPlay(); T_.step(3); const q = o => { const a = o.clone(); a.y += .8; a.project(T_.cam); return a; }, h = q(T_.HERO.p), j = q(T_.J.p); return [T_.cam.position.z < T_.HERO.p.z && T_.HERO.p.z < T_.J.p.z, Math.abs(h.x) < .85 && h.y > -1.05 && h.y < .6, Math.abs(j.x) < .6 && Math.abs(j.y) < .7]; }, i); ok(v.every(Boolean), `${n} 視点 ステージ${i + 1} ${v}`); }
    await p.evaluate(() => { T_.begin(9); T_.startPlay(); });
    await p.evaluate(() => { for (let i = 0; i < 60; i++) T_.tick(1 / 30); T_.J.hp = T_.J.max * .6; T_.step(2.2); });
    for (let i = 0; i < 9 && await p.evaluate(() => T_.G.mode === 'police'); i++) { await p.evaluate(() => T_.step(.6)); await over(p, `${n} 警察${i}`); if (i === 6) await shot('2police'); await p.evaluate(() => T_.polNext()); }
    ok(await p.evaluate(() => T_.DB.u === T_.GBASE[10]), n + ' 武器がもらえない');
    await p.evaluate(() => { T_.J.hp = 0; T_.startTodome(); for (let i = 0; i < 10; i++) { T_.press(100); T_.step(.1); } T_.startKO(); T_.step(6); }); await p.waitForTimeout(500); await over(p, n + ' 結果'); await shot('3result');
    ok(await p.evaluate(() => { const r = document.getElementById('res'); return r.scrollHeight - r.clientHeight < 260; }), n + ' 結果が長すぎる');
    await p.evaluate(() => { window.open = () => null; document.getElementById('sx').click(); }); await p.waitForTimeout(300); ok(await p.evaluate(() => { const i = document.getElementById('shi'); return i.naturalWidth === 1200 && i.naturalHeight === 675; }), n + ' 共有画像'); await over(p, n + ' 共有', 1);
    await p.evaluate(() => { document.getElementById('sh').hidden = true; T_.home(); }); await over(p, n + ' TOP（つづき）', 1); await p.evaluate(() => T_.list()); await over(p, n + ' 相手を選ぶ', 1); await shot('4list');
  };
  const keys = async () => {
    const p = await open(b, 1280, 800); await p.evaluate(() => { T_.DB.u = T_.GBASE[4]; delete T_.DB.hd; T_.begin(3); T_.startPlay(); T_.step(1.5); }); const h = await p.evaluate(() => T_.J.hp);
    await p.keyboard.press('Space'); await p.evaluate(() => T_.step(.8)); ok(await p.evaluate(() => T_.J.hp) < h, 'スペースで体当たりしない');
    await p.keyboard.press('2'); ok(await p.evaluate(() => T_.G.cd[1] > 0), '数字キーで武器が出ない');
  };
  // 4つずつ同時に
  const jobs = [() => full([0, 1, 2]), () => full([3, 4, 5]), () => full([6, 7]), () => full([8, 9]), hands, keys, ...[[320, 568], [390, 844], [844, 390], [768, 1024], [1280, 720], [1920, 1080]].map(s => () => size(...s))].filter((_, i) => !process.env.ONLY || (i < 4) === (process.env.ONLY === 'stage')), got = [];
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(), t0 = Date.now(); got.push(await j()); if (process.env.TIME) console.log(((Date.now() - t0) / 1000).toFixed(1)); } }));
  const res = got.filter(Array.isArray).flat();
  res.sort((a, b) => a.i - b.i).forEach(x => console.log(`ステージ${x.i + 1} ${x.t}秒 武器をもらった時刻 ${x.at.join('・')}秒`)); ok(!res.length || res[9].t > res[0].t * 1.5, '後のステージほど長く、になっていない');
  await b.close(); console.log(bad.length ? `NG ${bad.length}件` : 'すべてOK'); process.exit(bad.length ? 1 : 0);
})();
