/* 見本の眼を揺らして何度も描き、ねらった能力に目覚めるかを数える。 node accuracy.js [回数] [眼の形 maru/kire/tsuri/tare/neko/jito/ikari] */
const { chromium } = require('playwright'), path = require('path'), samples = require('./samples.js');
(async () => {
  const N = +process.argv[2] || 6, b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file://' + path.join(__dirname, '../index.html'), { waitUntil: 'domcontentloaded' });
  const res = await p.evaluate(([src, N, SHP]) => { const S = eval('(' + src + ')'), k = __kg, o = []; for (let s = 1; s <= N; s++) S(k, s).forEach(([want, ops], i) => { if (SHP && want.startsWith('e-')) return; if (SHP) k.useShape(k.makeShape(SHP)); const c = k.render(ops).c; const t = performance.now(), r = k.analyze(c, ops); o.push({ i, want, got: want.startsWith('e-') ? r.main : r.core, ms: performance.now() - t, ev: r.ax.map(e => e.see).join('／'), rank: r.seal + ' 副' + (r.sub ? r.sub.id : 'なし'), stage: r.stage, dbg: JSON.stringify(r.f.dbg), rs: [r.f.rot, r.f.rotScore.toFixed(2), r.f.rings, r.f.sat, r.f.pupils, r.f.pv.toFixed(2), r.f.ph.toFixed(2), 'ink' + (r.f.ink | 0), 'R' + (r.f.R | 0), 'sym' + r.f.sym.toFixed(2), 'blk' + r.f.black.toFixed(2)].join() }); }); return o; }, [samples.toString().replace(/^module.exports = /, ''), N, process.argv[3] || '']);
  const ok = res.filter(r => r.want === r.got).length, seen = new Set(res.filter(r => r.want === r.got).map(r => r.want));
  if (process.env.ALL) for (const r of res) console.log(r.want, r.rank, r.rs);
  for (const r of res) if (r.want !== r.got) console.log(`✗ #${r.i} ${r.want} → ${r.got} | ${r.ev} | ${r.rank}` + (process.env.V ? `\n   ${r.rs} ${r.dbg}` : ''));
  console.log(`正解 ${ok}/${res.length}（${(ok / res.length * 100).toFixed(1)}%） 到達できた能力 ${seen.size} / 46種 解析 最大${Math.max(...res.map(r => r.ms)).toFixed(0)}ms`); if (ok / res.length < (process.argv[3] ? .85 : .95) || seen.size < (process.argv[3] ? 38 : 46)) process.exitCode = 1; await b.close();
})();
