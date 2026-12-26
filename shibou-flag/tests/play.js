// 使い方: node shibou-flag/tests/play.js [スクショの保存先]
// 3つの画面サイズで、勇者・途中死亡・図鑑・保存・はみ出しを確認する。抽選だけ Math.random を差し替えて結果を決める
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
const U = 'file://' + path.resolve(__dirname, '../index.html') + '#test'; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('NG', m); } };
(async () => {
  const b = await chromium.launch();
  for (const [n, w, h] of [['se', 320, 568], ['sp', 390, 844], ['pc', 1280, 720]]) {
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
        const st = await p.evaluate(() => TT.G.st); ok(st === (dieAt === i ? 'dead' : 'alive'), `${n} ${tag}${i} 結果 ${st}`);
        await p.waitForTimeout(1200); if (dieAt === i) { await fit('res'); await shot(tag + i + '4dead'); return; }
        await fit(tag + i + 'alive'); if (tag === 'a') await shot(tag + i + '4alive'); await p.click('#pi .btn.pri');
      }
      await p.waitForTimeout(1300); await fit('res'); await shot(tag + '9clear');
    };
    await p.click('#go'); await play([0, 0, 0, 0, 0], -1, 'a');
    ok(await p.evaluate(() => TT.G.end.head === '勇者' && Math.abs(TT.G.end.p - .0162) < 1e-9 && TT.DB.hero === 1), n + ' 勇者');
    await p.click('#rt'); await play([2, 1, 0], 2, 'b');
    ok(await p.evaluate(() => TT.G.end.head === 'フラグ、回収。'), n + ' 死亡');
    ok(await p.evaluate(() => document.getElementById('adR').hidden), n + ' ID が空なら広告枠は出ない');
    await p.evaluate(() => { TT.AD.result = '1234567890'; window._q = (window.adsbygoogle || []).length; });
    const ad = () => p.evaluate(() => { const a = document.getElementById('adR'), l = [...document.querySelectorAll('#pi .btn')].pop(); return { h: a.hidden, n: a.querySelectorAll('ins').length, q: (window.adsbygoogle || []).length - window._q, gap: l ? a.getBoundingClientRect().top - l.getBoundingClientRect().bottom : 0 }; });
    for (let k = 0; k < 2; k++) {
      await p.click('#rt'); await p.waitForTimeout(100); ok((await ad()).h, n + ' プレイ中に広告枠が出ている'); await play([0], 0, 'c');
      const v = await ad(); ok(!v.h && v.n === 1 && v.q === 1 && v.gap >= 40, n + ' リザルト広告 ' + JSON.stringify(v));
    }
    await p.click('#dx'); await p.waitForTimeout(200); await shot('dex'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' 図鑑'); await p.click('.bk');
    if (n === 'sp' && out) for (const s of ['dead', 'hero']) { const d = await p.evaluate(s => TT.card(s === 'dead' ? TT.G.end : { ok: true, head: '勇者', ttl: '5場面すべて生還', p: TT.HERO, id: 'boss', crown: 1, ks: [0, 0, 0, 0, 0] }).toDataURL(), s); require('fs').writeFileSync(`${out}/card-${s}.png`, Buffer.from(d.split(',')[1], 'base64')); }
    await p.click('#home'); await p.reload(); await p.waitForTimeout(300); ok(await p.evaluate(() => TT.DB.n === 4 && Object.keys(TT.DB.dex).length >= 6), n + ' 保存');
    await p.close();
  }
  // 抽選：表示した生存率どおりか（各20万回、誤差0.5ポイント以内）
  const p = await b.newPage(); await p.route(/^https?:/, r => r.abort()); await p.goto(U);
  const r = await p.evaluate(() => TT.CHAP.flatMap(c => c[1]).map(v => { let k = 0; for (let i = 0; i < 2e5; i++) k += TT.survives(TT.rollIt(), v); return [v, k / 2e3]; }));
  r.forEach(([v, k]) => ok(Math.abs(v - k) < .5, `生存率${v}% の実測 ${k}%`)); console.log('抽選の実測', r.map(x => x.join('→')).join(' '));
  await b.close(); console.log(bad ? `失敗 ${bad}件` : 'すべて成功'); process.exit(bad ? 1 : 0);
})();
