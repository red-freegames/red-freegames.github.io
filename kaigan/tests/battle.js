/* 1人称の戦闘：全能力が最後まで描ける・音の合図が時間内・動きを減らす設定でも崩れない・描画の重さ */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), u = 'file://' + path.resolve(__dirname, '../index.html'); let bad = 0; const ok = (v, m) => { console.log((v ? '✓ ' : '✗ ') + m); if (!v) bad++; };
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion }), er = []; p.on('pageerror', e => er.push(e.message)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.goto(u, { waitUntil: 'domcontentloaded' });
    const r = await p.evaluate(() => { const k = __kg, c = document.createElement('canvas'), g = c.getContext('2d'), F = Object.keys(k.FX), e = [], len = [], ids = Object.keys(k.AB); let max = 0; for (const f of F) for (const ogi of [0, 1]) { const id = ids.find(x => k.AB[x].fx === f), R = { main: id, color: k.AB[id].color || 'red', seal: '一二三四五六七八九十', a: { den: 3 }, deep: ogi * 2, ogi, fin: ogi ? Object.keys(k.ENDS)[F.indexOf(f) % Object.keys(k.ENDS).length] : null }, L = k.plan(R); len.push(L.len); c.width = 195; c.height = 422; for (let t = 0; t < L.len; t += .23) try { k.drawBattle(g, 195, 422, t, R, null); } catch (x) { e.push(f + '@' + t.toFixed(1) + ' ' + x.message); break; } if (k.battleCues(R, new Proxy({}, { get: () => () => 0 })).some(q => q[0] > L.len)) e.push(f + ' 合図が終わりより後'); }
      return { n: F.length, miss: F.filter(f => !k.HITS[f]), e: e.slice(0, 5), a: Math.min(...len), z: Math.max(...len) }; });
    ok(!r.miss.length && !r.e.length && !er.length, `${reducedMotion}：演出${r.n}種を、ふつう・奥義とも最後まで描ける ${r.e.concat(er).join(' / ')}`); ok(r.a > 6 && r.z < 12, `長さ ${r.a.toFixed(1)}〜${r.z.toFixed(1)}秒`); await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
