/* 十の鑑定の組み合わせ：表の重複と、「どの項目を1つ変えても結果が変わる」ことを確かめる。 node combi.js */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file://' + path.join(__dirname, '../index.html'), { waitUntil: 'domcontentloaded' });
  const o = await p.evaluate(() => {
    const k = __kg, bad = [], T = k.TYPES.map(t => t[0]), C = k.COLS; let q = 7; const r = n => (q = q * 16807 % 2147483647) % n, key = o => Object.keys(o);
    if (new Set(k.ORDER.map(i => k.AB[i].core)).size !== k.ORDER.length) bad.push('名前が重複');
    for (const [ax, vs] of [['type', T], ['color', C]]) for (const v of vs) { const f = k.ORDER.filter(i => k.AB[i][ax] === v).map(i => k.AB[i].fx); if (new Set(f).size !== f.length) bad.push(v + ' で演出が重複'); }
    const V = { base: C, type: T, pupil: key(k.PUPIL), eye: key(k.EYE), scl: key(k.SCL), mark: key(k.MARK), acc: [null, ...C], rhy: key(k.RHY), den: [0, 1, 2, 3], siz: [0, 1, 2, 3] };
    const fix = a => { a.color = a.scl === 'black' ? { red: 'cyan', cyan: 'red', orange: 'blue', blue: 'orange', yellow: 'purple', purple: 'yellow', green: 'pink', pink: 'green', white: 'black', black: 'white', gray: 'brown', brown: 'gray' }[a.base] : a.base; if (a.acc === a.color) a.acc = a.scl === 'black' ? a.base : null; a.lashN = 5; return a; };
    const out = r => JSON.stringify([r.main, r.sub, r.res, r.ax.map(x => x.give)]), eff = r => [r.main, r.sub && r.sub.id, r.last.id].join();
    const chg = {}, use = {}, fx = {}; let n = 0; const seen = new Set();
    for (let i = 0; i < 4000; i++) { const a = {}; for (const x in V) a[x] = V[x][r(V[x].length)]; fix(a); const A = k.judge(a); seen.add(eff(A)); A.res.forEach(x => use[x.name] = 1);
      for (const x in V) { const c = { ...a }; do c[x] = V[x][r(V[x].length)]; while (c[x] === a[x]); fix(c); if (x === 'acc' && c.acc === a.acc) continue; const B = k.judge(c); n++; if (out(A) === out(B)) bad.push(x + ' を変えても同じ'); chg[x] = chg[x] || [0, 0]; chg[x][1]++; if (eff(A) !== eff(B)) chg[x][0]++; else bad.push(x + ' を変えても能力が同じ'); } }
    return { bad: [...new Set(bad)], n, chg, seen: seen.size, total: k.ORDER.length, un: k.RESO.map(r => r[0]).filter(x => !use[x]) };
  });
  console.log(`能力 ${o.total}種　1項目ずつ変えて ${o.n}回比較　主・副・奥の手の組 ${o.seen}通り（4000回中）`); console.log('能力そのものが入れかわる割合：' + Object.entries(o.chg).map(([k, v]) => `${k} ${Math.round(v[0] / v[1] * 100)}%`).join('  ')); console.log('出なかった共鳴：' + (o.un.join('、') || 'なし'));
  for (const b of o.bad) console.log('✗ ' + b); process.exitCode = o.bad.length ? 1 : 0; await b.close();
})();
