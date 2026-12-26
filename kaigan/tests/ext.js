/* 色と形の組み合わせ（表 b〜g）：1046種あること、名前の重複、すべてに届く描き方と奥義があること、実際に絵を描いて目覚めること。 node ext.js [すべて描くなら all] */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), all = process.argv[2] === 'all';
const draw = eval('(' + fs.readFileSync(path.join(__dirname, 'legend.js'), 'utf8').match(/const draw = (list => \{[\s\S]*?\n  \});\n/)[1] + ')');
(async () => {
  let bad = 0; const ok = (c, s) => { if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + s); }, b = await chromium.launch(), open = async () => { const p = await b.newPage(); p.on('pageerror', e => ok(0, e.message)); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.goto('file://' + path.join(__dirname, '../index.html'), { waitUntil: 'domcontentloaded' }); return p; };
  const p = await open(), o = await p.evaluate(() => {
    const k = __kg, L = k.ORDER.concat(k.LEGALL, k.EXT), dup = L.map(i => k.AB[i].core).filter((n, i, a) => a.indexOf(n) !== i), miss = [], no = [], noOgi = [], spec = [];
    for (const i of L) { const a = k.AB[i]; for (const f of ['core', 'kana', 'kind', 'say', 'desc', 'hint']) if (!a[f]) miss.push(i + '.' + f); if (!k.FX[a.fx] || !k.HITS[a.fx]) miss.push(i + ' 演出 ' + a.fx); if (/眼眼/.test(a.core)) miss.push(i + ' 名前'); }
    for (const i of k.EXT.concat(k.ORDER.filter(i => !k.SPECIAL.includes(i)))) { const a = k.recOf(i); if (!a) { no.push(i); continue; } const w = k.withOgi(a, k.ogiOf(i)); if (k.judge(w).main !== i) noOgi.push(i); if (i[1] === '-') spec.push([i, a]); }
    return { n: L.length, dup, miss, no, noOgi, spec };
  });
  ok(o.n === 1046, `能力は ${o.n}種`); ok(!o.dup.length, '名前の重複なし ' + o.dup); ok(!o.miss.length, '抜けなし ' + o.miss); ok(!o.no.length, 'すべてに、届く描き方がある ' + o.no); ok(o.noOgi.length < 30, `そのままの描き方で奥義に届かないもの ${o.noOgi.length} ` + o.noOgi.join(' '));
  // 図鑑の「たとえば」のとおりに、実際に描く
  const can = ['none', 'lash', 'blood', 'tear', 'vein', 'scar', 'third', 'bag', 'paint'], S = o.spec.filter(([i, a]) => can.includes(a.mark) && i[0] !== 't' && i[0] !== 'g' && !(a.type === 'plain' && a.acc && a.acc !== 'black')).filter((x, i) => all || i % 6 === 0).map(([i, a]) => [i, [a.base, a.type, a.type === 'plain' || a.type === 'twin' || a.type === 'blank' ? 0 : a.acc || 'black', { eye: a.eye,  mark: a.mark === 'none' ? 0 : a.mark, ring: ['twin', 'blank'].includes(a.type) && a.acc && a.acc !== 'black' ? a.acc : 0, pup: a.type === 'plain' && a.acc === 'black' ? 108 : 0, R: a.type === 'plain' && ['black', 'brown'].includes(a.base) ? 118 : 148, scl: a.scl === 'white' ? 0 : a.scl === 'dyed' ? (['cyan', 'blue', 'white', 'gray'].includes(a.base) ? 'pink' : 'cyan') : a.scl }]]);
  const N = 4, P = await Promise.all(Array.from({ length: N }, open)), R = (await Promise.all(P.map((q, j) => q.evaluate(([f, l]) => eval('(' + f + ')')(l), [draw.toString(), S.filter((_, i) => i % N === j)])))).flat(), miss = R.filter(r => r[0] !== r[1]);
  for (const r of miss.slice(0, all ? 200 : 12)) console.log(`  ずれ ${r[0]} → ${r[1]}　${r[3]}`); ok(miss.length <= R.length * .08, `絵から目覚める ${R.length - miss.length} / ${R.length}`);
  // 瞳の大きさと、白いかがやき（表 g）
  const G = await p.evaluate(() => { const k = __kg, C = { red: '#e0182d', orange: '#ff7a1a', yellow: '#ffcc1f', green: '#1fae5b', cyan: '#35cdf0', blue: '#2458e6', purple: '#8a3be0', pink: '#ff6fae', white: '#ffffff', gray: '#8b8d96', black: '#17141b', brown: '#7a4a24' }, B = '#17141b', X = k.EC.x, Y = k.EC.y;
    return k.XB.g.map(id => { const [, v, c] = id.split('-'), R = v === 's' ? 88 : v === 'l' ? 186 : 148, o = [k.circ(B, 10, R)]; if (c !== 'black') o.push(k.fil(C[c], X, Y + R * .8)); o.push(k.circ(B, 10, R * .36), k.fil(B, X, Y)); if (v === 'h' || v === 'k') { if (c === 'black') o.push(k.fil(B, X, Y + 110)); o.push(k.pen('#ffffff', 48, [[X - 62, Y - 66], [X - 60, Y - 65]])); if (v === 'k') o.push(k.pen('#ffffff', 24, [[X + 66, Y + 62], [X + 67, Y + 62]])); } const r = k.analyze(k.render(o).c, o); return [id, r.main, r.a.siz + ' ' + r.a.hl + ' ' + r.a.type]; }); });
  const gm = G.filter(r => r[0] !== r[1]); ok(gm.length <= 6, `大きさと光の力に目覚める ${G.length - gm.length} / ${G.length} ` + gm.map(r => r.join('→')).join('　'));
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
