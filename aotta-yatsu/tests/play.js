// 確認：node aotta-yatsu/tests/play.js [スクショの保存先]（ONLY=stage で通しプレイだけ、ONLY=ui で画面だけ）
// 1) 全9ステージを自動で最後まで遊ぶ（警察が必ず来る・新しい武器か仲間が1つずつ増える・かかる時間が延びていく）。自分で狙う武器6種類、押すだけの武器2種類、参戦する人たち2種類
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
  document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { } }); // 飛び出す動きの途中で測らない
  const r = []; for (const e of document.querySelectorAll('button,a,h1,.au,.al,#line,#ts,#tw,#rs,#ry,#rt,#rk b,#yen,#jn,#bar,#camw,#items,#talk,#tn,#res,#sht')) {
    const b = e.getBoundingClientRect(), id = e.id || e.className || e.tagName; if (!b.width || !b.height || getComputedStyle(e).visibility === 'hidden') continue;
    const m = id === 'camw' ? 24 : 1; /* 車内カメラは殴ると揺れる */ if (b.left < -m || b.right > innerWidth + m) r.push(id + ' 横'); if (!scroll && !e.closest('#res,#title') && (b.top < -1 || b.bottom > innerHeight + 1)) r.push(id + ' 縦');
    if (/^(BUTTON|A|B|DIV)$/.test(e.tagName) && e.matches('button,a,b,.au,.al') && e.scrollWidth > e.clientWidth + 1 && e.clientWidth) r.push(id + ' 文字');
  } return r;
}, scroll).then(r => ok(!r.length, `${n} はみ出し: ${r.join(' / ')}`));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // ステージごとに別のページで、同時に遊ぶ
  const full = async ids => {
    const p = await open(b, 390, 844), o = [];
    for (const i of ids) { const x = await p.evaluate(i => {
      const T = T_, G = T.G; T.DB.w = i; T.begin(i); T.startPlay(); let t = 0, tp = 0, n = 0, pol = 0, at = 0, au = 0; const n0 = G.nw;
      while (G.mode !== 'result' && t < 300) { T.tick(1 / 30); t += 1 / 30; tp += 1 / 30; if (!at && G.nw > n0) at = Math.round(t); if (G.mode === 'play' && !T.A.length) for (let k = T.autoN(); k--;) if (G.cd[k] <= 0) { T.fire(k); if (T.A.length) { au = 1; break; } } if (G.mode === 'police') { pol = 1; if (n++ % 40 === 0) T.polNext(); continue; } if (tp > .25) { tp = 0; T.press(innerWidth * (.4 + Math.random() * .3), innerHeight * (.4 + Math.random() * .15)); } }
      return { i, t: Math.round(t), pol, at, au, w: T.DB.w, want: i + 1, m: G.mode, yen: G.yen };
    }, i); o.push(x);
      ok(x.m === 'result', `ステージ${x.i + 1} が終わらない`); ok(x.pol, `ステージ${x.i + 1} で警察が来ない`); ok(x.w === x.want, `ステージ${x.i + 1} の武器の数 ${x.w}/${x.want}`); ok(x.i < 6 || x.au, `ステージ${x.i + 1} で押すだけの武器が出ない`); ok(x.yen > 0, '修理費が0'); }
    await p.waitForTimeout(100); await p.reload(); await p.waitForFunction(() => window.T_, null, { timeout: 60000, polling: 200 }); ok(await p.evaluate(() => T_.DB.w) === o[o.length - 1].want, '保存が残っていない');
    await p.close(); return o;
  };
  // 自分で狙う武器：6種類とも、狙った所に当たる・長押しで続く・持ちかえられる。押すだけの武器：狙わなくても当たる・勝手には出ない
  const hands = async () => {
    const p = await open(b, 390, 844); const r = await p.evaluate(() => { const o = []; T_.DB.w = 7; for (let i = 0; i < T_.HAND.length; i++) { T_.begin(4); T_.startPlay(); T_.equip(i, 1); T_.G.gift = 1; T_.G.cd = [99, 99]; T_.J.max = T_.J.hp = 9e5; T_.step(1.5); const at = dx => { const v = T_.J.p.clone(); v.x += dx; v.y += 1; v.z -= T_.J.car.s.L / 2; v.project(T_.cam); return { x: (v.x * .5 + .5) * innerWidth, y: (-v.y * .5 + .5) * innerHeight }; }, h = T_.J.hp, L = []; for (const dx of [-.6, .6]) { T_.HS.aim = at(dx); T_.press(T_.HS.aim.x, T_.HS.aim.y); T_.step(.7); L.push(T_.J.lp[0]); } const a = (h - T_.J.hp) / 2; T_.HS.hold = { id: 1 }; T_.HS.ht = 1; const h2 = T_.J.hp; T_.step(2); T_.HS.hold = null; o.push([T_.HAND[i].k, a, h2 - T_.J.hp, L]); } return o; });
    ok(r.map(x => x[0]).join() === 'egg,bat,pistol,rocket,mg,hyaku', '武器の順番'); r.forEach(([k, a, c, L], i) => { ok(a > 0, k + ' が当たらない'); ok(c > a * 1.8, `${k} の長押しが続かない ${a} ${c}`); ok(L[1] - L[0] > .4, `${k} が狙った所に当たらない ${L}`); if (i) ok(c > r[i - 1][2], `${k} が前の武器より弱い ${c} ${r[i - 1][2]}`); });
    const au = []; for (const i of [0, 1]) { au.push(await p.evaluate(() => { T_.begin(7); T_.startPlay(); T_.G.gift = 1; T_.HS.aim = { x: 5, y: 5 }; T_.J.max = T_.J.hp = 9e5; T_.step(6); return 9e5 - T_.J.hp; })); await p.locator('.au').nth(i).click(); await p.locator('.au').nth(i).click(); au.push(await p.evaluate(() => { T_.step(5); return 9e5 - T_.J.hp; })); }
    ok(!au[0] && !au[2], '押していないのに出た ' + au); ok(au[1] > 1300 && au[1] < 1500 && au[3] > 2200 && au[3] < 2600, '押すだけの武器の威力 ' + au);
    // 参戦する人たち：周りの車（ステージ8〜）と道端の人（ステージ9〜）が、何も押さなくても攻撃する
    const al = await p.evaluate(() => [8, 9].map(w => { T_.DB.w = w; T_.begin(8); T_.startPlay(); T_.G.nw = w + 1; T_.G.gift = 1; T_.J.max = T_.J.hp = 9e5; let c = 0, m = 0; for (let i = 0; i < 80; i++) { T_.step(.1); c = Math.max(c, T_.ESC.filter(e => e.a).length); m = Math.max(m, T_.THR.filter(e => e.t >= 0).length); } return [9e5 - T_.J.hp, c, m, T_.G.hits]; })); ok(al[0][0] > 0 && al[0][1] > 0 && !al[0][2], '周りの車が攻撃しない ' + al); ok(al[1][0] > al[0][0] && al[1][2] > 1, '道端の人が攻撃しない ' + al); await p.evaluate(() => { T_.DB.w = 7; });
    // 車がひっくり返らない：どの攻撃を続けても、後ろから車の底ばかり見える角度にならない（ガタガタ揺れはする）
    const tl = await p.evaluate(() => { const o = []; for (const [i, w] of [[3, 3], [4, 4], [5, 9], ['beam', 7], ['meteo', 7]]) { T_.DB.w = w; T_.begin(i === 5 ? 8 : 4); T_.startPlay(); T_.G.gift = 1; T_.J.max = T_.J.hp = 9e5; T_.step(1); if (+i) { T_.equip(i, 1); T_.HS.aim = { x: 210, y: 420 }; T_.HS.hold = { id: 1 }; T_.HS.ht = 1; } else T_.fire(i === 'beam' ? 0 : 1); let x = 0, z = 0; for (let k = 0; k < 120; k++) { T_.tick(1 / 30); const r = T_.J.car.G.rotation; x = Math.max(x, Math.abs(r.x)); z = Math.max(z, Math.abs(r.z)); } T_.HS.hold = null; o.push([i, x, z]); } return o; });
    tl.forEach(([i, x, z]) => ok(x < .25 && z < .4 && x + z > .04, `車のかたむき ${i} ${x.toFixed(2)} ${z.toFixed(2)}`)); await p.evaluate(() => { T_.DB.w = 7; });
    await p.evaluate(() => { T_.begin(7); T_.startPlay(); T_.step(.2); }); ok(await p.locator('.hd').count() === 6 && await p.locator('.au').count() === 2, '武器のボタンの数'); await p.locator('.hd').nth(3).click(); ok(await p.evaluate(() => T_.G.hd) === 3, '持ちかえられない');
    await p.mouse.move(195, 420); await p.mouse.down(); await p.evaluate(() => T_.step(1)); ok(await p.evaluate(() => !!T_.HS.hold), '長押しにならない'); await p.mouse.move(230, 400); ok(await p.evaluate(() => T_.HS.aim.x) === 230, '照準が動かない'); await p.mouse.up(); ok(await p.evaluate(() => !T_.HS.hold), '長押しが止まらない');
  };
  const size = async (w, h) => {
    const p = await open(b, w, h), n = w + 'x' + h, shot = async k => { if (out) await p.screenshot({ path: path.join(out, `${n}-${k}.png`) }); };
    await over(p, n + ' TOP', 1); await shot('0top');
    await p.evaluate(() => { T_.DB.w = 9; T_.begin(8); T_.startPlay(); T_.J.hp = T_.J.max * .9; T_.step(1.6); T_.press(innerWidth / 2, innerHeight * .5); T_.step(.4); }); await over(p, n + ' プレイ中'); await shot('1play');
    // 後ろからの視点：カメラ → 自分の車 → 相手 の順に並び、どちらの車も画面に入っている（全9台）
    for (let i = 0; i < 9; i++) { const v = await p.evaluate(i => { T_.begin(i); T_.startPlay(); T_.G.gift = 1; T_.step(3); const q = o => { const a = o.clone(); a.y += .8; a.project(T_.cam); return a; }, h = q(T_.HERO.p), j = q(T_.J.p); return [T_.cam.position.z < T_.HERO.p.z && T_.HERO.p.z < T_.J.p.z, Math.abs(h.x) < .85 && h.y > -1.05 && h.y < .6, Math.abs(j.x) < .6 && Math.abs(j.y) < .7]; }, i); ok(v.every(Boolean), `${n} 視点 ステージ${i + 1} ${v}`); }
    await p.evaluate(() => { T_.DB.w = 7; T_.begin(7); T_.startPlay(); });
    await p.evaluate(() => { for (let i = 0; i < 60; i++) T_.tick(1 / 30); T_.J.hp = T_.J.max * .55; T_.A.forEach(a => a.t = 99); T_.step(2.2); });
    for (let i = 0; i < 9 && await p.evaluate(() => T_.G.mode === 'police'); i++) { await p.evaluate(() => T_.step(.6)); await over(p, `${n} 警察${i}`); ok(await p.evaluate(() => document.getElementById('talk').hidden || document.getElementById('line').hidden), `${n} 警察${i} セリフが重なる`);
      // 警察のふきだしは、パトカーの真上に出て、カスの顔（車内カメラ）を隠さない
      const tk = await p.evaluate(() => { const t = document.getElementById('talk'); if (t.hidden) return; const a = t.getBoundingClientRect(), c = document.getElementById('cam').getBoundingClientRect(), v = T_.POL.position.clone(); v.y += 1.6; v.project(T_.cam); const x = (v.x * .5 + .5) * innerWidth, y = (-v.y * .5 + .5) * innerHeight, tx = a.left + parseFloat(t.style.getPropertyValue('--tx')); return [Math.abs(tx - x) < 40, y - a.bottom > 0 && y - a.bottom < Math.max(90, innerHeight * .1), a.left > c.right - 12 || a.top > c.bottom - 12].join() + ` ${a.left | 0},${a.top | 0},${a.bottom | 0} ${x | 0},${y | 0} ${c.right | 0},${c.bottom | 0}`; }); ok(!tk || tk.startsWith('true,true,true'), `${n} 警察${i} ふきだしの場所 ${tk}`); if (i === 1) await shot('2police'); await p.evaluate(() => T_.polNext()); }
    ok(await p.evaluate(() => T_.DB.w === 8 && T_.G.nw === 9), n + ' 武器がもらえない');
    await p.evaluate(() => { T_.J.hp = 0; T_.startTodome(); for (let i = 0; i < 10; i++) { T_.press(innerWidth / 2, innerHeight / 2); T_.step(.1); } T_.startKO(); T_.step(6); }); await p.waitForTimeout(500); await over(p, n + ' 結果'); await shot('3result');
    ok(await p.evaluate(() => { const r = document.getElementById('res'); return r.scrollHeight - r.querySelector('.ad').offsetHeight - r.clientHeight < 260; }), n + ' 結果が長すぎる');
    await p.evaluate(() => { window.open = () => null; document.getElementById('sx').click(); }); await p.waitForTimeout(300); ok(await p.evaluate(() => { const i = document.getElementById('shi'); return i.naturalWidth === 1200 && i.naturalHeight === 675; }), n + ' 共有画像'); await over(p, n + ' 共有', 1);
    await p.evaluate(() => { document.getElementById('sh').hidden = true; T_.home(); }); await over(p, n + ' TOP（つづき）', 1); await p.evaluate(() => T_.list()); await over(p, n + ' 相手を選ぶ', 1); await shot('4list');
  };
  const keys = async () => {
    const p = await open(b, 1280, 800); await p.evaluate(() => { T_.DB.w = 3; T_.begin(3); T_.startPlay(); T_.step(1.5); }); const h = await p.evaluate(() => T_.J.hp);
    await p.keyboard.press('Space'); await p.evaluate(() => T_.step(.8)); ok(await p.evaluate(() => T_.J.hp) < h, 'スペースで攻撃しない');
    await p.keyboard.press('2'); ok(await p.evaluate(() => T_.G.hd) === 1, '数字キーで持ちかえられない'); await p.keyboard.press('ArrowLeft'); ok(await p.evaluate(() => !!T_.HS.aim), '矢印キーで照準が動かない'); await p.evaluate(() => { T_.DB.w = 7; T_.begin(7); T_.startPlay(); T_.step(1.5); }); await p.keyboard.press('8'); ok(await p.evaluate(() => T_.G.cd[1] > 0), '数字キーで隕石が出ない');
  };
  // 相手を選ぶ：一覧を押すと一覧が閉じて、その相手とすぐ戦える（9人とも、本物のクリックで）
  const pick = async () => {
    const p = await open(b, 390, 844);
    for (let i = 0; i < 9; i++) {
      await p.evaluate(() => { T_.DB.c = 9; T_.DB.w = 9; T_.home(); }); await p.click('#pickb'); await p.locator('.jk').nth(i).click();
      const v = await p.evaluate(() => [T_.G.mode, T_.G.st, document.elementFromPoint(195, 420).closest('#stage') !== null]); ok(v.join() === `intro,${i},true`, `一覧から選んだ相手${i + 1} ${v}`);
      await p.click('#skip', { timeout: 9000 }).catch(() => ok(0, `相手${i + 1} でスキップが押せない`)); await p.evaluate(() => T_.step(1.5)); const h = await p.evaluate(() => T_.J.hp); await p.mouse.click(215, 420); await p.evaluate(() => T_.step(.8)); ok(await p.evaluate(() => T_.J.hp) < h, `一覧から選んだ相手${i + 1} を攻撃できない`);
    }
  };
  // 最初から：確認のあと、ステージ1・生卵だけに戻る。記録は残る
  const fresh = async () => {
    const p = await open(b, 390, 844); ok(!await p.isVisible('#newb'), '初めてなのに「最初から」がある');
    await p.evaluate(() => { Object.assign(T_.DB, { c: 6, w: 7, lap: 1, tot: 5e6, best: { 0: 3e6 } }); T_.home(); }); await over(p, 'TOP（つづき）', 1); if (out) await p.screenshot({ path: path.join(out, 'new-0.png') });
    await p.click('#newb'); await over(p, '最初からの確認', 1); if (out) await p.screenshot({ path: path.join(out, 'new-1.png') }); await p.click('#newx'); ok(await p.evaluate(() => T_.DB.w) === 7, 'やめたのに消えた');
    await p.click('#newb'); await p.click('#newy'); const v = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('aotta-yatsu-v2')); return [T_.G.mode, T_.G.st, T_.G.nw, d.c, d.w, d.lap, d.tot, d.best[0]].join(); }); ok(v === 'intro,0,1,0,0,0,5000000,3000000', '最初からにならない ' + v);
    await p.click('#skip', { timeout: 9000 }); await p.evaluate(() => T_.step(1)); ok(await p.locator('.hd').count() === 1 && await p.locator('.au').count() === 0, '生卵だけになっていない');
  };
  // 4つずつ同時に
  const jobs = [() => full([0, 1, 2]), () => full([3, 4, 5]), () => full([6, 7]), () => full([8]), hands, keys, pick, fresh, ...[[320, 568], [390, 844], [844, 390], [768, 1024], [1280, 720], [1920, 1080]].map(s => () => size(...s))].filter((_, i) => !process.env.ONLY || (i < 4) === (process.env.ONLY === 'stage')), got = [];
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(), t0 = Date.now(); got.push(await j()); if (process.env.TIME) console.log(((Date.now() - t0) / 1000).toFixed(1)); } }));
  const res = got.filter(Array.isArray).flat();
  res.sort((a, b) => a.i - b.i).forEach(x => console.log(`ステージ${x.i + 1} ${x.t}秒 増えた時刻 ${x.at || '-'}秒`)); ok(!res.length || res[8].t > res[0].t * 1.5, '後のステージほど長く、になっていない');
  await b.close(); console.log(bad.length ? `NG ${bad.length}件` : 'すべてOK'); process.exit(bad.length ? 1 : 0);
})();
