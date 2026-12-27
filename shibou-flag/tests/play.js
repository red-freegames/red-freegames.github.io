// 使い方: node shibou-flag/tests/play.js [スクショの保存先]
// 3つの画面サイズで、勇者・途中死亡・図鑑・保存・はみ出しを確認する。抽選だけ Math.random を差し替えて結果を決める
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
const U = 'file://' + path.resolve(__dirname, '../index.html') + '#test'; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('NG', m); } };
(async () => {
  const b = await chromium.launch();
  const run = async ([n, w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => ok(0, n + ' ' + e.message));
    await p.route(/^https?:/, r => r.abort()); await p.goto(U); await p.waitForTimeout(500);
    const shot = async s => out && p.screenshot({ path: `${out}/${n}-${s}.png` });
    const fit = async s => { const r = await p.evaluate(() => { const q = document.getElementById('panel'); return { over: document.documentElement.scrollWidth - innerWidth, inner: q.scrollHeight - q.clientHeight, ph: q.offsetHeight / innerHeight }; }); ok(r.over <= 0, `${n} ${s} 横はみ出し ${r.over}`); if (!/res/.test(s)) ok(r.inner <= 1, `${n} ${s} パネルがスクロールする ${r.inner}`); };
    await shot('title');
    const play = async (picks, dieAt, tag) => {
      for (let i = 0; i < 5; i++) {
        await p.waitForSelector('.ch'); await p.waitForTimeout(150); await fit(tag + i + 'calm'); if (tag === 'a' || !i) await shot(tag + i + '1calm');
        await p.click(`.ch[data-k="${picks[i]}"]`); await p.waitForTimeout(900); await fit(tag + i + 'plant'); if (tag === 'a') await shot(tag + i + '2plant');
        await p.click('#pi .btn.pri'); await p.waitForTimeout(500); await fit(tag + i + 'danger'); if (tag === 'a') await shot(tag + i + '3danger');
        await p.evaluate(d => { window._r = Math.random; Math.random = () => d ? .999 : .001; }, dieAt === i);
        await p.click('#pi .btn.pri'); await p.evaluate(() => { Math.random = window._r; }); await p.waitForTimeout(3700);
        const st = await p.evaluate(() => TT.G.st); ok(st === (dieAt === i ? 'dead' : i === 4 && picks.every(k => k === 0) ? 'show' : 'alive'), `${n} ${tag}${i} 結果 ${st}`);
        await p.waitForTimeout(1200); if (dieAt === i) { await fit('res'); await shot(tag + i + '4dead'); return; }
        if (st === 'show') break;
        await fit(tag + i + 'alive'); if (tag === 'a') await shot(tag + i + '4alive'); await p.click('#pi .btn.pri');
      }
      if (picks.every(k => k === 0)) { // 勇者のエンディング。sp は最後まで待つ。ほかは区切りごとにスキップし、「おわり」から先はスキップできない
        const at = () => p.evaluate(() => TT.G.S.t), M = await p.evaluate(() => TT.EN), txt = () => p.evaluate(() => document.getElementById('panel').hidden);
        if (n !== 'sp') { for (const k of ['recap', 'crown', 'roll', 'fin']) { if (await at() < M[k]) await p.click('#skip'); await p.waitForTimeout(80); const v = await at(); ok(v >= M[k] && v < M[k] + 2, `${n} スキップ ${k} ${v}`); } }
        // 別のアプリに行っている間は、演出が進まない
        { const [x, y] = await p.evaluate(async () => { const s = v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, w = ms => new Promise(r => setTimeout(r, ms)); const x = TT.G.S.t; s(true); await w(1200); s(false); await w(80); return [x, TT.G.S.t]; }); ok(y - x < .5, `${n} 中断中に演出が進む ${x}→${y}`); }
        await p.waitForFunction(f => TT.G.st === 'show' && TT.G.S.t > f + .5, M.fin); ok(!await p.isVisible('#skip') && await txt(), n + ' 「おわり」でスキップや結果が見えている');
        await p.waitForFunction(() => TT.G.st === 'clear'); ok(await p.evaluate(() => TT.DB.rights === 1), n + ' 招待状'); }
      await p.waitForTimeout(1300); await fit('res'); await shot(tag + '9clear');
    };
    ok(await p.evaluate(() => { const v = TT.AD.result; TT.AD.result = ''; return /^\d*$/.test(v); }), n + ' リザルト広告のID'); // 空のときの動きから先に確かめる
    await p.click('#go'); await play([0, 0, 0, 0, 0], -1, 'a');
    ok(await p.evaluate(() => TT.G.end.head === '勇者' && Math.abs(TT.G.end.p - .0162) < 1e-9 && TT.DB.hero === 1), n + ' 勇者');
    const tw = async (re, m) => { const s = await p.evaluate(() => TT.shareText()); ok(re.test(s) && s.includes('\n#終わったら結婚するんだ\n'), `${n} 投稿文 ${m}: ${s}`); if (n === 'sp') console.log('---\n' + s); };
    await tw(/^1回目の挑戦で、勇者になりました/, '勇者');
    // 伝説の勇者：挑戦権は1回分。失敗しても勇者は残る。成功すると専用の演出のあとに結果
    const st = () => p.evaluate(() => [TT.DB.rights, TT.DB.hero, TT.DB.legend].join());
    const leg = async (btn, v) => { const hint = async s => ok(!/伝説|挑戦権|10%/.test(await p.evaluate(() => document.getElementById('panel').innerText + document.getElementById('hud').innerText)), n + ' 襲われる前に予告が見える ' + s);
      ok(!/伝説|10%/.test(await p.innerText(btn)), n + ' ボタンに予告'); await p.click(btn); await p.waitForTimeout(150); await fit('leg-calm'); await hint('式'); await shot('leg-1'); await p.click('.ch'); await p.waitForTimeout(700); await fit('leg-plant'); await hint('旗'); await shot('leg-2'); await p.click('#pi .btn.pri'); await p.waitForTimeout(300); await fit('leg-danger'); await shot('leg-3');
      await p.evaluate(v => { window._r = Math.random; Math.random = () => v; }, v); await p.click('#pi .btn.pri'); await p.evaluate(() => { Math.random = window._r; }); };
    ok(await st() === '1,1,0', n + ' 挑戦権 ' + await st());
    await leg('#lg', .101); await p.waitForFunction(() => TT.G.st === 'dead'); ok(await st() === '0,1,0' && await p.evaluate(() => document.getElementById('pi').textContent.includes('「勇者」はそのまま')), n + ' 伝説に失敗 ' + await st()); await shot('leg-ng'); await tw(/^1回目の挑戦。勇者になり/, '伝説に失敗');
    // 散ったあとでも、勇者として投稿できる。回数は勇者になった回のもの。結婚式のことは書かない
    { const go = () => p.evaluate(async () => { const s = [], m = window.matchMedia, c = navigator.canShare, h = navigator.share; window.matchMedia = q => /coarse/.test(q) ? { matches: true } : m.call(window, q); navigator.canShare = () => true; navigator.share = async d => { s.push([d.files[0].size, d.text]); }; const k = TT.DB.n; TT.DB.n = 99; document.getElementById('shh').click(); document.getElementById('sh').click(); await new Promise(r => setTimeout(r, 200)); TT.DB.n = k; window.matchMedia = m; navigator.canShare = c; navigator.share = h; return s; });
      const v = await go(); ok(v.length === 2 && v[0][0] > 20000 && /^1回目の挑戦で、勇者になりました。/.test(v[0][1]) && !/結婚式|散/.test(v[0][1].replace('#終わったら結婚するんだ', '')) && /結婚式で散りました/.test(v[1][1]) && v[0][0] !== v[1][0], n + ' 勇者としてポスト ' + JSON.stringify(v));
      if (n === 'sp') console.log('---\n' + v[0][1]);
      if (n === 'sp' && out) require('fs').writeFileSync(`${out}/card-hp.png`, Buffer.from((await p.evaluate(() => TT.card(TT.G.end.hp).toDataURL())).split(',')[1], 'base64')); }
    await p.click('#home'); ok(!await p.isVisible('#leg'), n + ' 挑戦権がないのにボタンが出ている');
    await p.evaluate(() => { TT.DB.rights = 1; TT.title(); }); await leg('#leg', .099); await p.waitForFunction(() => TT.G.st === 'show'); await p.waitForTimeout(6300); await shot('leg-show');
    await p.click('#skip'); await p.waitForTimeout(200); await fit('res'); await shot('leg-ok'); ok(await st() === '0,1,1' && await p.evaluate(() => TT.G.end.head === '伝説の勇者' && Math.abs(TT.G.end.p - .00162) < 1e-9), n + ' 伝説に成功 ' + await st());
    await tw(/「伝説の勇者」になりました/, '伝説');
    await p.click('#rt'); await play([2, 1, 0], 2, 'b'); await tw(/2回目の挑戦。称号は「伝説の勇者」/, '称号あり');
    await p.evaluate(() => { TT.DB.hero = TT.DB.legend = 0; }); await p.click('#rt'); await play([2], 0, 'd'); await tw(/3回目の挑戦で、いまだ勇者にはなれず/, '未勇者'); await p.evaluate(() => { TT.DB.hero = TT.DB.legend = 1; });
    ok(await p.evaluate(() => TT.G.end.head === 'フラグ、回収。'), n + ' 死亡');
    ok(await p.evaluate(() => document.getElementById('adR').hidden), n + ' ID が空なら広告枠は出ない');
    await p.evaluate(() => { TT.AD.result = '1234567890'; window._q = (window.adsbygoogle || []).length; });
    const ad = () => p.evaluate(() => { const a = document.getElementById('adR'), l = [...document.querySelectorAll('#pi .btn')].pop(); return { h: a.hidden, n: a.querySelectorAll('ins').length, q: (window.adsbygoogle || []).length - window._q, gap: l ? a.getBoundingClientRect().top - l.getBoundingClientRect().bottom : 0 }; });
    for (let k = 0; k < 2; k++) {
      await p.click('#rt'); await p.waitForTimeout(100); ok((await ad()).h, n + ' プレイ中に広告枠が出ている'); await play([0], 0, 'c');
      ok(await p.evaluate(() => document.querySelector('#adR ins').dataset.adFormat === 'autorelaxed'), n + ' 広告の形式'); const v = await ad(); ok(!v.h && v.n === 1 && v.q === 1 && v.gap >= 40, n + ' リザルト広告 ' + JSON.stringify(v));
    }
    await p.click('#dx'); await p.waitForTimeout(200); await shot('dex'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' 図鑑'); await p.click('#dc'); await p.click('#dx'); await p.click('#dh'); ok(await p.evaluate(() => TT.G.st === 'title' && !document.getElementById('dexv')), n + ' 図鑑からHOME');
    await p.click('#dex'); ok(!await p.$('#dh'), n + ' タイトルの図鑑'); await p.click('#dc');
    // シェア：1回押すだけで、挑戦回数の入った画像がつく
    await p.click('#go'); await play([0], 0, 'f'); await p.evaluate(() => { window._s = []; window.open = u => { _s.push(['open', u]); return {}; }; HTMLAnchorElement.prototype.click = function () { _s.push(['save', this.download]); };
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: async a => { _s.push(['copy', a[0].types[0]]); } } }); window._mm = window.matchMedia; });
    const sh = async (touch, can, err) => { await p.evaluate(([touch, can, err]) => { _s.length = 0; window.matchMedia = q => /coarse/.test(q) ? { matches: touch } : _mm(q); navigator.canShare = () => can;
      navigator.share = async d => { _s.push(['share', d.files[0].type, d.files[0].size > 20000, d.text, navigator.userActivation.isActive]); if (err) throw new DOMException('x', err); }; }, [touch, can, err]);
      await p.click('#sh'); await p.waitForTimeout(250); const v = await p.evaluate(() => ({ s: _s, sheet: !!document.querySelector('#sheet img') })); if (v.sheet) await p.click('#sheet button'); return v; };
    let v = await sh(false); ok(v.s.map(x => x[0]).join() === 'copy,open,save' && /x\.com\/intent\/post/.test(v.s[1][1]) && !v.sheet, n + ' PCのシェア ' + JSON.stringify(v));
    v = await sh(true, true); ok(v.s.length === 1 && v.s[0][0] === 'share' && v.s[0][1] === 'image/png' && v.s[0][2] && /回目の挑戦/.test(v.s[0][3]) && v.s[0][4] && !v.sheet, n + ' スマホのシェア ' + JSON.stringify(v));
    v = await sh(true, true, 'AbortError'); ok(!v.sheet, n + ' やめたのに別画面が出る'); v = await sh(true, true, 'NotAllowedError'); ok(v.sheet, n + ' 共有に失敗したときの画面'); v = await sh(true, false); ok(v.sheet && !v.s.length, n + ' 共有できない端末の画面');
    if (n === 'sp' && out) for (const [s, c, o] of [['dead', 7], ['hero', 38, { ok: true, head: '勇者', sub: 'いちばん危ない死亡フラグ、5本ぜんぶ折った', p: .0162, id: 'boss', crown: 1, ks: [0, 0, 0, 0, 0] }], ['near', 1204, { ok: true, head: '主人公補正', sub: 'いちばん危ない死亡フラグ 3本 / 5本', p: .0713, id: 'camp', ks: [0, 1, 0, 2, 0] }], ['legend', 52, { ok: true, leg: true, head: '伝説の勇者', sub: '死亡フラグを立て続けて、結婚した', p: .00162, id: 'legend', ks: [0, 0, 0, 0, 0, 3] }], ['lost', 52, { ok: false, word: 'もう何も怖くない。俺たち、ずっと幸せに暮らすんだ', sub: '勇者、自分の結婚式で散る', id: 'legend', crown: 1, ks: [0, 0, 0, 0, 0, 3] }]]) {
      const d = await p.evaluate(([c, o]) => { const k = TT.DB.n; TT.DB.n = c; const u = TT.card(o || TT.G.end).toDataURL(); TT.DB.n = k; return u; }, [c, o]); require('fs').writeFileSync(`${out}/card-${s}.png`, Buffer.from(d.split(',')[1], 'base64')); }
    // HOMEから、称号と挑戦回数をシェア（称号ごとに文と画像が変わる。1回も遊んでいなければ出さない）
    for (const [k, hero, lg, re] of [['まだ', 0, 0, /^挑戦38回。いまだ勇者にはなれず。/], ['勇者', 1, 0, /^挑戦38回。称号は「勇者」。/], ['伝説', 1, 1, /^挑戦38回。称号は「伝説の勇者」。/]]) {
      const w = await p.evaluate(async ([hero, lg]) => { const k = [TT.DB.n, TT.DB.hero, TT.DB.legend]; [TT.DB.n, TT.DB.hero, TT.DB.legend] = [38, hero, lg]; TT.title(); _s.length = 0; window.matchMedia = q => /coarse/.test(q) ? { matches: true } : _mm(q); navigator.canShare = () => true; navigator.share = async d => { _s.push([d.files[0].type, d.files[0].size, d.text]); };
        const b = document.getElementById('shs'), h = b.hidden; b.click(); await new Promise(r => setTimeout(r, 150)); const u = TT.card(TT.statusPost()).toDataURL(); [TT.DB.n, TT.DB.hero, TT.DB.legend] = k; return [h, _s.slice(), u]; }, [hero, lg]);
      ok(!w[0] && w[1].length === 1 && w[1][0][0] === 'image/png' && w[1][0][1] > 20000 && re.test(w[1][0][2]) && (lg || !/結婚式|伝説/.test(w[1][0][2])), `${n} HOMEのシェア ${k} ${JSON.stringify(w[1])}`);
      if (n === 'sp') { console.log('---\n' + w[1][0][2]); if (out) require('fs').writeFileSync(`${out}/card-home${hero + lg}.png`, Buffer.from(w[2].split(',')[1], 'base64')); } }
    ok(await p.evaluate(() => { const k = TT.DB.n; TT.DB.n = 0; TT.title(); const h = document.getElementById('shs').hidden; TT.DB.n = k; return h; }), n + ' 遊ぶ前のHOMEにシェアが出ている');
    await p.evaluate(() => { window.matchMedia = _mm; TT.title(); });
    // 演出の途中と結果画面からHOMEへ。勇者の記録は残る
    await p.evaluate(() => { TT.DB.rights = 1; TT.title(); }); const lg = await p.evaluate(() => TT.DB.legend); await leg('#leg', .05); await p.waitForFunction(() => TT.G.st === 'show'); await p.click('#home'); await p.waitForTimeout(300);
    ok(await p.evaluate(v => TT.G.st === 'title' && TT.DB.legend === v + 1 && document.getElementById('skip').hidden, lg), n + ' 演出中のHOME');
    { const k = await p.evaluate(() => { const g = document.getElementById('go'), a = TT.DB.n; g.click(); g.click(); g.click(); return TT.DB.n - a; }); ok(k === 1, n + ' 連打で挑戦回数が増える ' + k); } await play([0], 0, 'e'); await p.click('#hm'); ok(await p.evaluate(() => TT.G.st === 'title'), n + ' 結果からHOME'); await p.reload(); await p.waitForTimeout(300); ok(await p.evaluate(() => TT.DB.n === 7 && Object.keys(TT.DB.dex).length >= 6), n + ' 保存');
    await p.close();
  };
  await Promise.all([['se', 320, 568], ['sp', 390, 844], ['pc', 1280, 720]].map(run));
  // 抽選：表示した生存率どおりか（各20万回、誤差0.5ポイント以内）
  const p = await b.newPage(); await p.route(/^https?:/, r => r.abort()); await p.goto(U);
  const r = await p.evaluate(() => [...TT.CHAP.flatMap(c => c[1]), TT.LEG.rate].map(v => { let k = 0; for (let i = 0; i < 2e5; i++) k += TT.survives(TT.rollIt(), v); return [v, k / 2e3]; }));
  r.forEach(([v, k]) => ok(Math.abs(v - k) < .5, `生存率${v}% の実測 ${k}%`)); console.log('抽選の実測', r.map(x => x.join('→')).join(' '));
  await b.close(); console.log(bad ? `失敗 ${bad}件` : 'すべて成功'); process.exit(bad ? 1 : 0);
})();
