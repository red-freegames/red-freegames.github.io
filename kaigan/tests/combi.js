/* 十の鑑定の組み合わせ：表の重複、奥義がどの能力にもあること（表1と色・形の表は ext.js で確かめる）、奥義の出る割合を確かめる。 node combi.js */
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
    const need = {}, hit = {}; for (const id of Object.keys(k.AB)) { const [z, v] = k.ogiOf(id); need[id] = z + ':' + v; if (!k.ogiHint(id)) bad.push(id + ' の奥義に手がかりがない'); }
    const pm = { slit: 'dragon', goat: 'demon', blank: 'god', twin: 'many', swarm: 'many' }; let n = 0;
    for (const base of C) for (const type of T) for (const [z, v] of k.OGIK) for (let i = 0; i < 60; i++) { const a = {}; for (const x in V) a[x] = V[x][r(V[x].length)]; Object.assign(a, { base, type, scl: r(4) ? 'white' : a.scl, mark: r(3) ? 'none' : a.mark, eye: r(3) ? 'std' : a.eye, acc: r(3) ? 'black' : a.acc, pupil: type === 'plain' ? ['human', 'hawk', 'owl'][r(3)] : pm[type] || 'sigil', [z]: v }); fix(a); const R = k.judge(a); n++; if (k.ogiHit(R.main, a)) hit[R.main] = 1; }
    const miss = k.LEGALL.filter(i => !hit[i]); if (miss.length) bad.push('奥義に届かない能力 ' + miss.join(' '));
    // ふつうに遊んだときの割合。眼の形は半分が基本のまま、目のまわりは半分が何も描かない、と仮定
    let g = 0, M = 40000; for (let i = 0; i < M; i++) { const a = {}; for (const x in V) a[x] = V[x][r(V[x].length)]; a.eye = r(2) ? 'std' : ['maru', 'kire', 'tsuri', 'tare', 'neko', 'jito', 'ikari'][r(7)]; a.mark = r(2) ? 'none' : a.mark; a.scl = r(4) ? 'white' : a.scl; a.pupil = a.type === 'plain' ? ['human', 'human', 'hawk', 'owl'][r(4)] : pm[a.type] || 'sigil'; fix(a); if (k.ogiHit(k.judge(a).main, a)) g++; }
    if (g / M < .05 || g / M > .09) bad.push('奥義の割合が7%から離れた'); return { bad, n, total: k.ORDER.length + k.LEGALL.length + k.EXT.length, rate: g / M };
  });
  console.log(`能力 ${o.total}種　${o.n}通りを調べた　奥義の割合 ${(o.rate * 100).toFixed(1)}%`);
  for (const b of o.bad) console.log('✗ ' + b); if (!o.bad.length) console.log('✓ すべての能力に、届く奥義がある'); process.exitCode = o.bad.length ? 1 : 0; await b.close();
})();
