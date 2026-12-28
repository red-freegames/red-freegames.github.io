// node taikyoku-nanpure/tests/play.js <firebase-database-emulator.jar> [スクショの保存先] … 問題と勝ち負けの計算、CPU戦、模擬データベースでの2人対局、画面のはみ出し
const { chromium } = require('playwright'), { spawn } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), [, , jar, out] = process.argv;
const E = 'http://127.0.0.1:9125', W = 'http://127.0.0.1:9126/'; let ng = 0, n = 0; const ok = (c, m) => { n++; if (!c) { ng++; console.log('NG', m); } }, zz = t => new Promise(r => setTimeout(r, t));
(async () => {
  const j = spawn('java', ['-jar', jar, '--host', '127.0.0.1', '--port', '9125'], { stdio: 'ignore' }), srv = http.createServer((q, s) => { s.setHeader('content-type', 'text/html'); s.end(fs.readFileSync(path.resolve(__dirname, '../index.html'))); }).listen(9126); let b;
  const db = p => fetch(E + p + '.json?ns=demo', { headers: { Authorization: 'Bearer owner' } }).then(r => r.json());
  try {
    for (let i = 0; ; i++) { try { await fetch(E); break; } catch (e) { if (i > 60) throw Error('模擬サーバーが動かない'); await zz(300); } }
    await fetch(E + '/.settings/rules.json?ns=demo', { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: fs.readFileSync(path.resolve(__dirname, '../../reizoko-hell/ranking/database.rules.json')) });
    b = await chromium.launch();
    const open = async (name, vp = { width: 390, height: 664 }, qs = '', ctx) => { const c = ctx || await b.newContext({ viewport: vp, hasTouch: vp.width < 800, deviceScaleFactor: 2 }), p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => ok(0, name + ' ' + e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort()); await p.addInitScript(x => { localStorage['taikyoku-nanpure'] = localStorage['taikyoku-nanpure'] || JSON.stringify({ name: x }); }, name); await p.goto(W + qs + '#test'); await p.evaluate(e => TT.setDB(e, 'ns=demo'), E); return p; };
    const shot = async (p, f) => out && p.screenshot({ path: out + '/' + f + '.png' }), fit = async (p, m) => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#game:not([hidden]) :is(.bar,.pl,#bd,.pad,.pad button)')].every(e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; })), 'はみ出し ' + m);
    const started = p => p.waitForFunction(() => TT.G && TT.G.net && TT.G.start < Date.now()), left = p => p.evaluate(() => TT.G.st.left), turn = p => p.evaluate(() => TT.G.st.turn === TT.G.me);
    // 自分の番なら、正解（ng ならまちがい）を、ほんとうにボタンを押して入れる
    const move = (p, bad) => p.evaluate(bad => { const s = TT.G.st, x = TT.singles(s.b)[0], d = bad ? [1, 2, 3, 4, 5, 6, 7, 8, 9].find(d => d !== x.d && s.b.filter(v => v === d).length < 9 && !(s.bad[x.c] || []).includes(d)) : x.d; document.querySelectorAll('#bd button')[x.c].click(); document.querySelectorAll('.pad .d')[d - 1].click(); return [x.c, d]; }, bad);

    // 計算
    const p = await open('計算'); const r = await p.evaluate(() => { const o = []; for (let l = 0; l < 3; l++) for (let i = 0; i < 40; i++) { const t = performance.now(), g = TT.make(TT.LV[l].b), s = TT.solve(g); o.push([l, performance.now() - t, g.filter(v => !v).length, !!s && g.every((v, i) => !v || v === s[i])]); } return o; });
    for (let l = 0; l < 3; l++) { const a = r.filter(x => x[0] === l); ok(a.every(x => x[2] === [30, 40, 46][l] && x[3]), '問題 ' + l); console.log('問題づくり', l, 'いちばん長くて', Math.round(Math.max(...a.map(x => x[1]))) + 'ms'); }
    ok(await p.evaluate(() => { const g = TT.make(30), s = TT.solve(g), I = () => TT.init(g, s, 0, 180000), c = g.indexOf(0); let a = I(); if (TT.apply(a, { p: 1, c, d: s[c], t: 1 }) !== null) return 0; if (TT.apply(a, { p: 0, c, d: s[c] % 9 + 1, t: 179000 }) !== 'ng' || a.t[0] !== 170000 || a.turn !== 0) return 0; if (TT.apply(a, { p: 0, c, d: s[c], t: 160000 }) !== 'ok' || a.turn !== 1 || a.t[0] !== 160000) return 0; if (TT.apply(a, { p: 1, c, d: 1, t: 1 }) !== null) return 0; a = I(); a.t[0] = 8000; TT.apply(a, { p: 0, c, d: s[c] % 9 + 1, t: 0 }); if (!a.over || a.over.w !== 1) return 0; a = I(); let k = 0; g.forEach((v, i) => { if (!v) { TT.apply(a, { p: a.turn, c: i, d: s[i], t: a.t[a.turn] - (a.turn ? 1000 : 900) }); k++; } }); return a.over && a.over.w === 0 && a.put[0] === 15 && a.put[1] === 15; }), '勝ち負けの計算');
    await zz(400); await shot(p, 'title'); await fit(p, 'タイトル');

    // CPU戦：最後まで
    await p.click('#bC'); await shot(p, 'cpu'); await p.click('#cG'); await zz(300); await shot(p, 'count'); ok(await p.isVisible('#cd'), '開始前の数え'); await p.evaluate(() => TT.skip()); let ms = 0;
    for (let i = 0; i < 400 && !(await p.evaluate(() => !!TT.G.st.over)); i++) { if (await turn(p)) { const bad = ms < 2 && i > 3; if (bad) ms++; await move(p, bad); if (bad) { await zz(250); await shot(p, 'miss'); await zz(800); } } else await p.evaluate(() => { if (TT.G.plan) TT.G.plan.at = 0; }); await zz(60); }
    await p.waitForSelector('.rs'); ok(await p.evaluate(() => TT.G.st.over.why === 'full' && TT.G.st.miss[0] === 2 && TT.G.st.left === 0), 'CPU戦の終わり'); await zz(300); await shot(p, 'result'); ok(await p.evaluate(() => TT.sv.cpu[0][0] + TT.sv.cpu[0][1] === 1 && TT.sv.adj[0] === (TT.sv.cpu[0][0] ? .92 : 1.09) && TT.sv.adj[1] === 1), '成績'); if (out) fs.writeFileSync(out + '/card.png', Buffer.from((await p.evaluate(() => TT.card(TT.G, '12秒差で勝ちました').toDataURL())).split(',')[1], 'base64'));
    await p.click('#rA'); await p.evaluate(() => TT.skip()); await p.click('#give'); await p.click('#give'); await p.waitForSelector('.rs.l'); ok(/投了しました/.test(await p.textContent('#pn h2')), '投了'); await p.close();

    // いろいろな画面の大きさ
    for (const [w, h] of [[320, 568], [360, 560], [390, 664], [430, 932], [768, 1024], [844, 390], [667, 375], [1280, 720], [1920, 1080]]) { const q = await open('大きさ', { width: w, height: h }); await fit(q, 'タイトル' + w); await q.evaluate(() => TT.cpuGame(1, 0)); await fit(q, w + 'x' + h); await q.evaluate(() => { TT.skip(); TT.pick(40); }); await zz(250); await q.click('#memo'); await q.evaluate(() => { const i = TT.G.st.b.indexOf(0); TT.pick(i);[1, 4, 9].forEach(TT.press); }); await shot(q, 'size' + w); ok(await q.evaluate(() => document.querySelector('#bd .nt') !== null), 'メモ'); const s = await q.evaluate(() => [document.querySelector('#bd').offsetWidth, document.querySelector('.pad .d').offsetWidth, document.querySelector('.pad .d').offsetHeight]); ok(s[0] >= 250 && s[1] >= 40 && s[2] >= 38, `小さすぎ ${w}x${h} ${s}`); await q.context().close(); }

    // だれかと対局：同時に押しても、2人ずつ組になる
    const P = await Promise.all(['たろう', 'はなこ', '<b>じろう</b>', 'よしこ'].map(x => open(x))); await Promise.all(P.map(x => x.click('#bR'))); await zz(100); await shot(P[0], 'wait'); await Promise.all(P.map(started)); const ids = await Promise.all(P.map(x => x.evaluate(() => TT.R.id + TT.R.me))); ok(new Set(ids).size === 4 && new Set(ids.map(x => x.slice(0, 20))).size === 2, '組み合わせ ' + ids);
    await zz(500); ok((await db('/nanpure/lobby')) === null, '待合室が空になる'); await P[2].context().close(); await P[3].context().close();
    // 残った2人は組とは限らないので、友だち対局でたしかめる
    const X = P[0], Y = P[1]; for (const x of [X, Y]) { await x.evaluate(() => { sessionStorage.clear(); }); await x.goto(W + '#test'); await x.reload(); await x.evaluate(e => TT.setDB(e, 'ns=demo'), E); }
    await X.click('#bF'); await X.click('#seg button:nth-child(1)'); await shot(X, 'friend'); await X.click('#fM'); await X.waitForSelector('.cd'); await shot(X, 'invite'); const code = await X.textContent('.cd'); const Z = await open('はなこ', undefined, '?r=' + code, Y.context()); await Z.waitForSelector('#jG'); await shot(Z, 'join'); await Z.click('#jG'); await Promise.all([X, Z].map(started));
    ok(await X.evaluate(() => TT.G.op) === 'はなこ' && await Z.evaluate(() => TT.G.op) === 'たろう', '名前'); ok(await X.evaluate(() => TT.G.b) === await Z.evaluate(() => TT.G.b), '同じ盤面');
    // 満員の部屋
    await Y.click('#bF'); await Y.fill('#code', code.toLowerCase()); await Y.click('#fJ'); await Y.waitForFunction(() => /使われています/.test(document.getElementById('toast').textContent)); await Y.close();
    let k = 0; for (; k < 60; k++) { const a = await left(X); if (!a || await X.evaluate(() => TT.G.st.over)) break; const me = (await turn(X)) ? X : Z, op = me === X ? Z : X; await me.waitForFunction(() => TT.G.st.turn === TT.G.me);
      if (k === 2 || k === 5) { const t = await me.evaluate(() => TT.rem(TT.G.me)); const [c, d] = await move(me, true); await op.waitForFunction(([c, d]) => (TT.G.st.bad[c] || []).includes(d), [c, d]); const t2 = await op.evaluate(() => TT.G.st.t[1 - TT.G.me]); ok(t - t2 >= 10000 && t - t2 < 10600, 'ミスで10秒へる ' + (t - t2)); ok(await turn(me), 'ミスしても自分の番'); if (k === 2) await shot(op, 'net'); }
      if (k === 8) { // 読みなおしても続きから
        const s = await me.evaluate(() => JSON.stringify([TT.G.st.b, TT.G.st.miss])); await me.reload(); await me.evaluate(e => TT.setDB(e, 'ns=demo'), E); await me.waitForFunction(() => TT.G && TT.G.net); ok(await me.evaluate(() => JSON.stringify([TT.G.st.b, TT.G.st.miss])) === s, '続きから'); ok(await me.evaluate(() => TT.rem(TT.G.me) < TT.G.T && TT.G.start < Date.now()), '続きの時計'); }
      if (k === 10) { // 電波が切れて、もどる
        await me.context().setOffline(true); await move(me); await zz(1500); ok(await left(op) === a, '切れている間は届かない'); await me.context().setOffline(false); }
      else await move(me); await op.waitForFunction(a => TT.G.st.left === a - 1, a, { timeout: 25000 }); }
    ok(k === 30, '30マス ' + k); await Promise.all([X, Z].map(x => x.waitForSelector('.rs'))); const o = await Promise.all([X, Z].map(x => x.evaluate(() => [TT.G.st.over.w === TT.G.me, TT.G.me ? [...TT.G.st.t].join() : TT.G.st.t.join(), TT.sv.on.join()]))); ok(o[0][0] !== o[1][0] && o[0][1] === o[1][1], '勝ち負けが両方で合う ' + JSON.stringify(o)); await zz(200); await shot(Z, 'netresult');
    // もう一局：先手が入れかわる。投了と退出
    const f0 = await X.evaluate(() => TT.G.f); await X.click('#rA'); await Z.waitForFunction(() => /希望しています/.test(document.getElementById('rmS').textContent)); await shot(Z, 'rematch'); await Z.click('#rA'); await Promise.all([X, Z].map(x => x.waitForFunction(() => TT.G.k === 1 && TT.G.start < Date.now()))); ok(await X.evaluate(() => TT.G.f) === 1 - f0, '先手の入れかわり');
    await X.click('#give'); await X.click('#give'); await Z.waitForSelector('.rs.w'); ok(/相手が投了/.test(await Z.textContent('#pn h2')), '相手の投了'); await X.waitForSelector('#rT'); await X.click('#rT'); await Z.waitForFunction(() => /退出しました/.test(document.getElementById('rmS').textContent)); await Z.click('#rT'); await zz(700); ok((await db('/nanpure/r/' + code)) === null, '2人とも出ると部屋が消える');
    // 待つあいだのCPU戦から、対局へ。相手が閉じたら通信切れで勝ち
    await X.click('#bR'); await zz(1200); await X.click('#wC'); await X.waitForFunction(() => /さがし中/.test(document.getElementById('inf').textContent)); await Z.click('#bR'); await Promise.all([X, Z].map(started)); ok(true); await Z.close(); await X.waitForFunction(() => /切れています/.test(document.querySelector('#pO .s').textContent), null, { timeout: 30000 }); await shot(X, 'gone'); await X.waitForSelector('.rs.w', { timeout: 40000 }); ok(/通信が切れました/.test(await X.textContent('#pn h2')), '通信切れ');
    // やめると、待合室から消える
    await X.click('#rN'); await zz(1500); ok((await db('/nanpure/lobby')) !== null, '待合室に出る'); await X.click('#wX'); await zz(1200); ok((await db('/nanpure/lobby')) === null, 'やめると待合室から消える');
    // ルールを貼る前（書けないとき）
    await fetch(E + '/.settings/rules.json?ns=demo', { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: '{"rules":{".read":false,".write":false}}' }); await X.click('#bR'); await X.waitForFunction(() => /準備中/.test(document.getElementById('wtS').textContent)); await shot(X, 'off');
  } catch (e) { ok(0, e.message.split('\n').slice(0, 3).join(' ') + (e.stack.match(/play\.js:\d+/) || '')); }
  if (b) await b.close(); j.kill(); srv.close(); console.log(ng ? 'NG ' + ng : 'OK ' + n); process.exit(ng ? 1 : 0);
})();
