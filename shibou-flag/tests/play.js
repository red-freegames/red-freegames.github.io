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
        await p.waitForFunction(f => TT.G.st === 'show' && TT.G.S.t > f + .5, M.fin); ok(!await p.isVisible('#skip') && await txt(), n + ' 「おわり」でスキップや結果が見えている');
        await p.waitForFunction(() => TT.G.st === 'clear'); ok(await p.evaluate(() => TT.DB.rights === 1), n + ' 招待状'); }
      await p.waitForTimeout(1300); await fit('res'); await shot(tag + '9clear');
    };
    await p.click('#go'); await play([0, 0, 0, 0, 0], -1, 'a');
    ok(await p.evaluate(() => TT.G.end.head === '勇者' && Math.abs(TT.G.end.p - .0162) < 1e-9 && TT.DB.hero === 1), n + ' 勇者');
    const tw = async (re, m) => { const s = await p.evaluate(() => TT.shareText()); ok(re.test(s), `${n} 投稿文 ${m}: ${s}`); if (n === 'sp') console.log('---\n' + s); };
    await tw(/^1回目の挑戦で、勇者になりました/, '勇者');
    // 伝説の勇者：挑戦権は1回分。失敗しても勇者は残る。成功すると専用の演出のあとに結果
    const st = () => p.evaluate(() => [TT.DB.rights, TT.DB.hero, TT.DB.legend].join());
    const leg = async (btn, v) => { const hint = async s => ok(!/伝説|挑戦権|10%/.test(await p.evaluate(() => document.getElementById('panel').innerText + document.getElementById('hud').innerText)), n + ' 襲われる前に予告が見える ' + s);
      ok(!/伝説|10%/.test(await p.innerText(btn)), n + ' ボタンに予告'); await p.click(btn); await p.waitForTimeout(150); await fit('leg-calm'); await hint('式'); await shot('leg-1'); await p.click('.ch'); await p.waitForTimeout(700); await fit('leg-plant'); await hint('旗'); await shot('leg-2'); await p.click('#pi .btn.pri'); await p.waitForTimeout(300); await fit('leg-danger'); await shot('leg-3');
      await p.evaluate(v => { window._r = Math.random; Math.random = () => v; }, v); await p.click('#pi .btn.pri'); await p.evaluate(() => { Math.random = window._r; }); };
    ok(await st() === '1,1,0', n + ' 挑戦権 ' + await st());
    await leg('#lg', .101); await p.waitForFunction(() => TT.G.st === 'dead'); ok(await st() === '0,1,0' && await p.evaluate(() => document.getElementById('pi').textContent.includes('「勇者」はそのまま')), n + ' 伝説に失敗 ' + await st()); await shot('leg-ng'); await tw(/^1回目の挑戦。勇者になり/, '伝説に失敗');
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
      const v = await ad(); ok(!v.h && v.n === 1 && v.q === 1 && v.gap >= 40, n + ' リザルト広告 ' + JSON.stringify(v));
    }
    await p.click('#dx'); await p.waitForTimeout(200); await shot('dex'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' 図鑑'); await p.click('#dc'); await p.click('#dx'); await p.click('#dh'); ok(await p.evaluate(() => TT.G.st === 'title' && !document.getElementById('dexv')), n + ' 図鑑からHOME');
    await p.click('#dex'); ok(!await p.$('#dh'), n + ' タイトルの図鑑'); await p.click('#dc');
    if (n === 'sp' && out) for (const s of ['dead', 'hero']) { const d = await p.evaluate(s => TT.card(s === 'dead' ? TT.G.end : { ok: true, head: '勇者', ttl: '5場面すべて生還', p: TT.HERO, id: 'boss', crown: 1, ks: [0, 0, 0, 0, 0] }).toDataURL(), s); require('fs').writeFileSync(`${out}/card-${s}.png`, Buffer.from(d.split(',')[1], 'base64')); }
    // 演出の途中と結果画面からHOMEへ。勇者の記録は残る
    await p.evaluate(() => { TT.DB.rights = 1; TT.title(); }); const lg = await p.evaluate(() => TT.DB.legend); await leg('#leg', .05); await p.waitForFunction(() => TT.G.st === 'show'); await p.click('#home'); await p.waitForTimeout(300);
    ok(await p.evaluate(v => TT.G.st === 'title' && TT.DB.legend === v + 1 && document.getElementById('skip').hidden, lg), n + ' 演出中のHOME');
    await p.click('#go'); await play([0], 0, 'e'); await p.click('#hm'); ok(await p.evaluate(() => TT.G.st === 'title'), n + ' 結果からHOME'); await p.reload(); await p.waitForTimeout(300); ok(await p.evaluate(() => TT.DB.n === 6 && Object.keys(TT.DB.dex).length >= 6), n + ' 保存');
    await p.close();
  };
  await Promise.all([['se', 320, 568], ['sp', 390, 844], ['pc', 1280, 720]].map(run));
  // 抽選：表示した生存率どおりか（各20万回、誤差0.5ポイント以内）
  const p = await b.newPage(); await p.route(/^https?:/, r => r.abort()); await p.goto(U);
  const r = await p.evaluate(() => [...TT.CHAP.flatMap(c => c[1]), TT.LEG.rate].map(v => { let k = 0; for (let i = 0; i < 2e5; i++) k += TT.survives(TT.rollIt(), v); return [v, k / 2e3]; }));
  r.forEach(([v, k]) => ok(Math.abs(v - k) < .5, `生存率${v}% の実測 ${k}%`)); console.log('抽選の実測', r.map(x => x.join('→')).join(' '));
  await b.close(); console.log(bad ? `失敗 ${bad}件` : 'すべて成功'); process.exit(bad ? 1 : 0);
})();
