// 使い方: node sonomama-ugokuna/tests/solve.js … 何手・何秒で全員倒せるかを総当たりで調べる
require('../sim.js'); const S = globalThis.SIM, base = S.stage();
if (!process.argv[2]) { const r = new S.Sim(base).run(); console.log('何もしない: 当たった=', r.hit, '倒れた', r.n); if (!r.hit) process.exitCode = 1; }
const objs = [...base.P, ...base.E.filter(e => e.atk), ...base.F], opt = o => 'cut' in o ? [null] : (() => {
  const r = []; for (const e of base.E) if (e !== o) { const a = Math.atan2(e.z - o.z, e.x - o.x); for (const d of [-.12, 0, .12]) r.push(a + d); } return r; })();
const O = objs.map(opt), best = {}, count = {}, tot = {};
function tryIt(sel) {
  const k = sel.length, s = S.clone(base); let h = { ...s.hero };
  // いちばん早い回り順
  let bt = 1e9, bh; const perm = (left, hp, t) => { if (t >= bt) return; if (!left.length) { bt = t; bh = hp; return; } for (const q of left) { const st = S.standFor(objs[q[0]], q[1], hp); perm(left.filter(x => x !== q), st, t + Math.hypot(st.x - hp.x, st.z - hp.z) / S.SPEED + S.ACT); } }; perm(sel, h, 0);
  for (const [i, a] of sel) { const id = objs[i].id, o = [...s.P, ...s.E, ...s.F].find(q => q.id === id); if ('cut' in o) o.cut = true; else o.a = a; }
  s.hero = bh; const r = new S.Sim(s); while (!r.done && !r.hit) r.step(); tot[k] = (tot[k] || 0) + 1;
  if (r.clear) { count[k] = (count[k] || 0) + 1; if (!best[k] || bt < best[k].t) best[k] = { t: +bt.toFixed(2), sel: sel.map(([i, a]) => objs[i].name + (a === null ? '' : ' ' + Math.round(a * 57.3) + '°')), len: +r.t.toFixed(2), raw: sel.map(([i, a]) => [objs[i].id, a]) }; }
}
// 手数ごとに手分けして、1つ25秒まで無作為に試す（引数なしなら全部を同時に走らせる）
const K = +process.argv[2];
if (!K) { const { spawn } = require('child_process'); for (const k of [1, 2, 3, 4, 5, 6]) spawn(process.execPath, [__filename, k], { stdio: 'inherit' }); }
else {
  let sd = 7 + K; const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, end = Date.now() + (K < 3 ? 8000 : 25000);
  while (Date.now() < end) { const ix = objs.map((_, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).slice(0, K).map(q => q[1]); tryIt(ix.map(i => [i, O[i][Math.floor(rnd() * O[i].length)]])); }
  console.log(K + '手:', (count[K] || 0) + '/' + tot[K], JSON.stringify(best[K] || null));
}
