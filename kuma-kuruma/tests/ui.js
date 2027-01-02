// node kuma-kuruma/tests/ui.js [保存先] … スマホ（本物のタッチ）とPCで、題名の画面からステージ1の終わりまで操作する
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(); let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
  const play = Promise.all([['sp', 390, 844, true], ['se', 375, 600, true], ['pc', 1280, 720, false]].map(async ([n, w, h, touch]) => {
    try {
      const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 }), p = await c.newPage(); p.setDefaultTimeout(9000);
      p.on('pageerror', e => ok(0, n + ' ' + e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
      await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForTimeout(500); const cdp = await c.newCDPSession(p), shot = k => out && p.screenshot({ path: `${out}/${n}-${k}.png` });
      // 文字 ch を、k（in=間に入れる / sw=入れ替える）の i 番目へ。タッチでは文字が指より上に出るので、そのぶん下をさわる
      const pos = (ch, k, i) => p.evaluate(([ch, k, i]) => { const m = TT.ls.length, up = matchMedia('(pointer:coarse)').matches ? TT.LS * .75 : 0; return { a: { x: TT.slotX(TT.hand.findIndex(l => l.c === ch)), y: TT.slotY() }, b: { x: Math.min(innerWidth - 3, k === 'sw' ? TT.colX(i) : TT.lx0(m) + TT.cellW(m) * i), y: TT.wy + up } }; }, [ch, k, i]);
      const drag = async (q, name) => {
        if (!touch) { await p.mouse.move(q.a.x, q.a.y); await p.mouse.down(); await p.mouse.move(q.b.x, q.b.y, { steps: 6 }); await p.waitForTimeout(200); if (name) await shot(name); return p.mouse.up(); }
        const ev = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await ev('touchStart', q.a.x, q.a.y); for (let i = 1; i <= 6; i++) await ev('touchMove', q.a.x + (q.b.x - q.a.x) * i / 6, q.a.y + (q.b.y - q.a.y) * i / 6); await p.waitForTimeout(200); if (name) await shot(name); await ev('touchEnd');
      };
      const tap = t => touch ? p.touchscreen.tap(t.x, t.y) : p.mouse.click(t.x, t.y), ready = () => p.waitForFunction(() => !TT.busy && TT.hand.length && TT.G && !TT.G.over);
      await shot('title'); await drag(await pos('た', 'sw', 1)); await p.waitForSelector('#tEx'); await p.waitForTimeout(600); await shot('home'); ok(await p.evaluate(() => { const a = id => document.getElementById(id).getBoundingClientRect(); return a('tEx').bottom < a('hmL').top && a('tEx').bottom < innerHeight; }), n + ' 検定が練習より上'); await p.click('#tGo'); await p.click('#pGo'); await ready(); await p.waitForTimeout(700);
      await drag(await pos('く', 'in', 2), 'swap'); await p.waitForTimeout(300); ok(await p.evaluate(() => TT.G.log[0] && TT.G.log[0].to === 'おにく'), n + ' おに→おにく');
      for (let i = 1; i < 8; i++) {
        await p.waitForFunction(i => TT.G.n === i && !TT.busy && TT.hand.length, i); await p.waitForTimeout(700); const a = await p.evaluate(() => { const a = TT.G.answers()[0]; return { k: a.k, i: a.i, c: a.c, to: a.to }; }), q = await pos(a.c, a.k, a.i);
        if (i % 2) { await tap(q.a); await p.waitForTimeout(100); await tap(q.b); } else await drag(q); await p.waitForTimeout(250); ok(await p.evaluate(([i, to]) => TT.G.log[i] && TT.G.log[i].to === to, [i, a.to]), `${n} ${i + 1}問目 ${a.to}`); // 押して置く／運ぶ を交互に
      }
      await p.waitForSelector('#pN'); await p.waitForTimeout(200); await shot('win'); ok(await p.evaluate(() => TT.sv.clear === 1 && TT.sv.star[0] === 3), n + ' クリアの記録'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' 横にはみ出し');
      // 時間切れ3回で終わる
      await p.evaluate(() => TT.start(8)); for (let i = 0; i < 3; i++) { await ready(); await p.evaluate(() => { TT.G.t = .999; }); await p.waitForFunction(k => TT.G.life === k, 2 - i); } await p.waitForSelector('#pR'); await shot('lose');
    } catch (e) { ok(0, n + ' ' + e.message.split('\n')[0]); }
  }));
  // HOME から、ステージ・検定・ゲーム中を行き来する
  const nav = Promise.all([[375, 600], [1280, 720]].map(async ([w, h]) => { const n = '行き来' + w; try {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.setDefaultTimeout(9000); p.on('pageerror', e => ok(0, n + ' ' + e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
    await p.addInitScript(() => localStorage.setItem('kuma-kuruma-v1', JSON.stringify({ intro: 1, clear: 9, star: { 8: 2 }, dict: {}, hi: 3 }))); await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test');
    const home = async m => ok(await p.evaluate(() => TT.mode === 'title' && !document.getElementById('hm').hidden && document.getElementById('ov').hidden), n + ' HOMEに戻る：' + m), other = async m => ok(await p.locator('a:visible', { hasText: '他のゲームを見る' }).count() === 1 && await p.locator('a:visible', { hasText: '他のゲームを見る' }).getAttribute('href') === 'https://red-freegames.github.io/', n + ' 他のゲーム：' + m);
    await home('はじめ'); await other('HOME'); ok(await p.evaluate(() => { return document.querySelector('#hm .ft').getBoundingClientRect().bottom <= innerHeight; }), n + ' HOMEのボタンが1画面に入る（広告はその下）');
    // 「た」を運んで、じたくに。とちゅうで放すと戻る
    { const o = await p.locator('#hmO').boundingBox(), x = o.x + o.width / 2, y = o.y + o.height / 2, to = await p.evaluate(() => ({ x: TT.colX(1), y: TT.wy })), drag = async (a, b) => { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(a, b, { steps: 6 }); await p.mouse.up(); };
      await drag(x + 30, y + 60); ok(await p.evaluate(() => TT.ls.length === 3 && !document.getElementById('hmO').hidden), n + ' たが戻る'); await drag(to.x, to.y); await p.waitForTimeout(1600); ok(await p.evaluate(() => TT.ls.map(l => l.c).join('') === 'じたく' && document.querySelectorAll('.cf').length > 20 && document.documentElement.scrollWidth <= innerWidth), n + ' じたく'); if (out) await p.screenshot({ path: `${out}/hello${w}.png` });
      await p.click('#tEx'); await p.click('#pT'); ok(await p.evaluate(() => TT.ls.map(l => l.c).join('') === 'じごく' && !document.querySelector('.cf')), n + ' じたくのあと、もとのHOME'); }
    for (let k = 0; k < 5; k++) { await p.click(`#hmL [data-k="${k}"]`); ok(await p.locator('#pp [data-i]').count() === 8 && await p.locator(`#pp [data-i="${k * 8}"]`).isEnabled(), n + ' レベル' + k); await p.click('#pT'); await home('レベル' + k); }
    await p.click('#tEx'); await p.click('#pSt'); await p.click('#pp [data-k="4"]'); await p.click('#pEx'); await p.click('#pSt'); await p.click('#pp [data-i="8"]'); await p.click('#pSt'); await p.click('#pp [data-i="8"]'); await p.click('#pGo'); await p.waitForFunction(() => !TT.busy && TT.hand.length);
    const t0 = await p.evaluate(() => { TT.G.t = .3; return TT.G.word; }); await p.click('#bHome'); await p.click('#pC'); await p.click('#bMenu'); await p.click('#pEx'); await p.click('#pBk'); ok(await p.evaluate(w => TT.G.word === w && TT.G.t < .5, t0), n + ' 続きから'); const w0 = await p.evaluate(() => TT.G.word); await p.click('#bGive'); await p.waitForTimeout(150); if (out) await p.screenshot({ path: `${out}/give${w}.png` }); ok(await p.evaluate(w0 => TT.G.life === 2 && TT.G.lost[0] === w0 && /助かった/.test(document.getElementById('say').textContent) && document.getElementById('bGive').disabled, w0), n + ' 降参'); await p.waitForFunction(w0 => TT.G.word !== w0 && !TT.busy && TT.hand.length, w0); await p.waitForTimeout(500); if (out) await p.screenshot({ path: `${out}/give2${w}.png` });
    await p.click('#bHome'); await p.click('#pT'); await home('ゲーム中');
    for (const i of [8, -1, -2]) { await p.evaluate(i => { TT.start(i); if (i !== -2) TT.G.life = 1; }, i); for (let k = 0; k < (i === -2 ? 10 : 1); k++) { await p.waitForFunction(k => TT.G.lost.length === k && !TT.busy && TT.hand.length, k); await p.evaluate(() => { TT.G.t = .999; }); } ok(await p.locator('#bGive').isVisible() === (i >= 0), n + ' 降参は練習だけ' + i); await p.waitForSelector('#pR'); await p.waitForTimeout(100); await other('結果' + i); if (i !== -2) { await p.click('#pEx'); ok(await p.locator('#pGo').textContent() === '受ける', n + ' 結果から検定'); } if (out) await p.screenshot({ path: `${out}/nav${w}${i}.png` }); await p.click('#pSt'); await p.click('#pT'); await home('結果' + i); }
  } catch (e) { ok(0, n + ' ' + e.message.split('\n')[0]); } }));
  // Xのアプリ内：低い画面で、上の余白があとから増える。どの文でも、文字と日本語が重ならない
  const xapp = (async () => { try {
    const c = await b.newContext({ viewport: { width: 393, height: 560 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => ok(0, 'X ' + e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForTimeout(300); await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59 } });
    const gap = () => p.evaluate(() => { const q = document.querySelector('#say p').getBoundingClientRect(), t = document.querySelector('#say small'), m = Math.max(q.bottom, t ? t.getBoundingClientRect().bottom : 0); return [Math.min(...TT.ls.map(l => l.y)) - TT.size() * .5 - m, TT.tray - Math.max(...TT.ls.map(l => l.y)) - TT.size() * .45, TT.G.word]; });
    let low = 1e9; for (const [st, w] of await p.evaluate(() => { const L = TT.PIN; return Object.keys(L).filter(w => w !== 'じごく').sort((a, b) => (L[b] + TT.W[b].j).length - (L[a] + TT.W[a].j).length).slice(0, 8).concat('じゅうたい').map(w => [-1, w]); })) { await p.evaluate(w => { TT.start(-1, 1); TT.force(w); }, w); await p.waitForTimeout(700); if (w === 'じゅうたい' && out) await p.screenshot({ path: out + '/x-pond.png' }); const g = await gap(); low = Math.min(low, g[0]); ok(g[0] >= 0 && g[1] >= 0, 'X 重なり ' + g); }
    // 正解のあとの文（ひとこと付き）も、文字と重ならない
    for (const [w, to] of await p.evaluate(() => Object.keys(TT.ANS).flatMap(w => TT.ANS[w].filter(a => !a.bad).map(a => [w, a.to, (TT.PIN[w] + a.j).length + a.end.length + a.to.length])).sort((a, b) => b[2] - a[2]).slice(0, 6))) { await p.evaluate(([w, to]) => { TT.start(-1, 1); TT.force(w); const a = TT.goods(w).find(x => x.to === to); TT.act({ k: a.k, i: a.i, c: a.c }, TT.hand[0], { x: TT.colX(a.i), y: TT.wy }); }, [w, to]); await p.waitForTimeout(900); const g = await gap(); if (out) await p.screenshot({ path: `${out}/x-ok-${to}.png` }); ok(g[0] >= 0, 'X 正解の文と重なり ' + w + to + g); }
    if (out) { await p.evaluate(() => { TT.sv.intro = 1; TT.title(); }); await p.waitForTimeout(400); await p.screenshot({ path: out + '/x-home.png' }); console.log('X 文とのすきま', Math.round(low)); }
  } catch (e) { ok(0, 'X ' + e.message.split('\n')[0]); } })();
  // HOME の「学位記をXでシェア」：検定を受けるまでは出ない。受けたあとは、自己ベストの点と学位記の画像をシェアする
  for (const [w, h] of [[1280, 720], [390, 664], [320, 568]]) { const n = 'HOMEシェア' + w; try {
    const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => ok(0, n + ' ' + e.message)); await c.route(/googlesyndication|googletagmanager|x\.com/, r => r.abort());
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.evaluate(() => { TT.sv.intro = 1; TT.title(); }); ok(!await p.isVisible('#tSh'), n + ' 受ける前は出ない');
    await p.evaluate(() => { TT.sv.e3 = 295; TT.sv.m3 = 106700; TT.sv.name = '山田'; TT.title(); window.open = u => { window.__u = u; return {}; }; }); await p.waitForTimeout(1200);
    const dl = p.waitForEvent('download'); await p.click('#tSh'); const f = fs.readFileSync(await (await dl).path()); ok(f.readUInt32BE(16) === 1200 && f.readUInt32BE(20) === 630 && f.length > 90000, n + ' 画像 ' + f.length);
    const u = decodeURIComponent(await p.evaluate(() => window.__u)); ok(u.includes('ひらがな検定、295点（1分46.7秒）。\n「ひらがな学士」の学位をもらいました。') && u.includes('/kentei/'), n + ' 文 ' + u);
    ok(await p.evaluate(() => { const a = document.getElementById('tSh').getBoundingClientRect(), d = document.querySelector('.dp').getBoundingClientRect(); return a.left >= d.left && a.right <= d.right && a.bottom <= d.bottom && document.documentElement.scrollWidth <= innerWidth; }), n + ' はみ出し'); if (out) { await p.evaluate(() => { document.getElementById('toast').hidden = true; }); await p.screenshot({ path: `${out}/hshare${w}.png` }); } await c.close();
  } catch (e) { ok(0, n + ' ' + e.message.split('\n')[0]); } }
  // 練習のシェア：文も画像も じごく→じたく でそろえ、解いた問題は出さない
  const shr = (async () => { try {
    const c = await b.newContext({ viewport: { width: 1000, height: 700 } }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => ok(0, 'S ' + e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForTimeout(300);
    for (const [st, over, life, want] of [[7, 'win', 3, 'ステージ8 クリア ★★★'], [8, 'lose', 0, 'ステージ9に挑戦中'], [-1, 'lose', 0, '夜ふかし 5回'], [39, 'win', 3, '全40ステージ クリア']]) { const r = await p.evaluate(async ([st, over, life]) => { TT.start(st, 1); Object.assign(TT.G, { over, life, n: 5 }); const s = TT.prep(); await s.wait; const u = await new Promise(k => { const f = new FileReader; f.onload = () => k(f.result); f.readAsDataURL(s.blob); }); return { t: s.text, u }; }, [st, over, life]);
      ok(r.t === 'じごくに冷蔵庫。1文字変えて、じたくに冷蔵庫。\n' + want, 'シェア文 ' + r.t); if (out && st === 7) { require('fs').writeFileSync(out + '/share.png', Buffer.from(r.u.split(',')[1], 'base64')); console.log(r.t); } }
  } catch (e) { ok(0, 'S ' + e.message.split('\n')[0]); } })();
  // ひらがな検定：シェアのリンクから入り、10問解いて、名前入りの学位記をシェアするところまで
  const exam = (async () => { try {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => ok(0, '検定 ' + e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?kentei#test'); await p.waitForTimeout(300); if (out) await p.screenshot({ path: out + '/ex-0.png' }); await p.click('#pGo');
    for (let i = 0; i < 10; i++) { await p.waitForFunction(i => TT.G && TT.G.n + TT.G.lost.length === i && !TT.busy && TT.hand.length, i); if (i === 4) { await p.evaluate(() => { TT.G.t = .999; }); continue; } if (i === 6) await p.evaluate(() => { TT.G.t = .6; }); await p.evaluate(() => { const a = TT.G.answers()[0]; TT.act({ k: a.k, i: a.i, c: a.c }, TT.hand.find(l => l.c === a.c), { x: TT.colX(a.i), y: TT.wy }); }); if (i === 6 && out) { await p.waitForTimeout(700); await p.screenshot({ path: out + '/ex-1.png' }); } }
    await p.waitForSelector('#ctN'); const n = await p.evaluate(() => TT.G.score()); ok(n >= 425 && n <= 435, '検定の点 ' + n); await p.fill('#ctN', 'Taro Yamada'); await p.waitForTimeout(500); ok(await p.evaluate(() => document.getElementById('ctI').naturalWidth === 1200), '学位記の画像'); if (out) await p.screenshot({ path: out + '/ex-2.png' });
    // PC：画像が保存され、X の投稿画面が別のタブで開き、結果の画面は残る
    await p.evaluate(() => { window.open = u => { window.__u = u; return {}; }; }); const dl = p.waitForEvent('download'); await p.click('#pS'); ok((await dl).suggestedFilename() === 'diploma.png', '画像の保存');
    const u = decodeURIComponent(await p.evaluate(() => window.__u)); ok(u.startsWith('https://x.com/intent/post?text=ひらがな検定、' + n + '点') && u.includes('/kentei/') && !/→|あなたは何点/.test(u), 'シェア文 ' + u); ok(await p.locator('#ctN').isVisible() && await p.locator('#sheet').isHidden(), '結果の画面が残る'); if (out) console.log(u);
    // スマホ：名前を変えた直後に押しても、新しい画像つきで共有画面が開く
    await p.evaluate(() => { const m = window.matchMedia; window.matchMedia = q => /coarse/.test(q) ? { matches: true } : m.call(window, q); navigator.canShare = () => true; navigator.share = async d => { window.__s = d; }; window.__old = document.getElementById('ctI').src; });
    await p.fill('#ctN', '山田 花子'); await p.click('#pS'); await p.waitForFunction(() => window.__s); ok(await p.evaluate(() => __s.files.length === 1 && __s.files[0].type === 'image/png' && __s.files[0].size > 50000 && /ひらがな検定/.test(__s.text) && document.getElementById('ctI').src !== __old), 'スマホの画像つきシェア'); if (out) await p.screenshot({ path: out + '/ex-3.png' });
  } catch (e) { ok(0, '検定 ' + e.message.split('\n')[0]); } })();
  await Promise.all([play, nav, xapp, shr, exam]); await b.close(); console.log(ng ? 'NG ' + ng : 'OK'); process.exit(ng ? 1 : 0);
})();
