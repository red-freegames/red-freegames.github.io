// 使い方: node sonomama-ugokuna/tests/bowl.js … 全ステージで、1〜3発で何人倒れるかの分布。配置や勢いを変えたら必ず見る
require('../bowl-sim.js'); const B = globalThis.BOWL, P = Math.PI; let ng = 0; const ok = (c, m) => { if (!c) ng++; console.log(c ? 'ok' : 'NG', m); };
let k = 11; const rnd = () => (k = k * 16807 % 2147483647) / 2147483647, q = (h, p) => h[Math.min(h.length - 1, Math.floor(h.length * p))];
for (let n = 1; n <= B.STAGES; n++) {
  const st = B.stage(n), N = st.E.length, run = s => new B.Sim(st, s).run().n, front = [...st.E].sort((a, b) => b.z - a.z)[0];
  ok(st.E.every(e => Math.abs(e.x) + e.r < st.rx + .25 && e.z > B.ZF + 1 && e.z < B.HERO.z - 1.5), `ステージ${n}（${N}人・目標${st.goal}・道幅${(st.rx * 2).toFixed(1)}）: 全員が道の中にいる`);
  // 実際に5秒で殴れる組み合わせだけを数える
  const cost = s => { let p = B.HERO, t = 0; for (const o of s) { const e = st.E[o.id], w = B.beatStand(e, o.a); t += B.beatTime(e) + Math.hypot(w.x - p.x, w.z - p.z) / B.SPEED; p = w; } return t; };
  const near = []; for (let d = -60; d <= 60; d += 5) near.push(run([{ id: front.id, a: (d - 90) * P / 180 }]));
  const one = [], step = N > 60 ? Math.ceil(N / 30) : 1; for (let i = 0; i < N; i += step) for (let d = 0; d < 360; d += 24) { const s = { id: i, a: d * P / 180 }; one.push({ s, n: run([s]) }); } one.sort((a, b) => a.n - b.n); const h = one.map(o => o.n), pool = one.slice(-Math.ceil(one.length * .2)).map(o => o.s);
  let best = h[h.length - 1]; const rows = [2, 3].map(m => { const r = []; for (let i = 0; i < 60; i++) { const s = []; while (s.length < m) { const o = pool[Math.floor(rnd() * pool.length)]; if (!s.some(x => x.id === o.id)) s.push(o); } if (cost(s) <= B.LIMIT) r.push(run(s)); } r.sort((a, b) => a - b); if (r.length) best = Math.max(best, q(r, 1)); return r.length ? `${m}発 中央${q(r, .5)}・目標に届く${Math.round(r.filter(x => x >= st.goal).length / r.length * 100)}%` : `${m}発 時間切れ`; });
  console.log(`   一番近い人を飛ばす ${Math.min(...near)}〜${Math.max(...near)}人／1発 適当${q(h, .5)}・最多${q(h, 1)}／${rows.join('／')}`);
  // 飛んだ人は、全員が通りの中に落ちてくる
  const end = new B.Sim(st, pool.slice(0, 1)).run(); ok(end.E.every(e => e.y < .05 && Math.abs(e.x) <= st.rx + .3 && e.z >= B.ZF - .1), `ステージ${n}: 飛んだ人は全員、通りに落ちてくる`);
  ok(best >= N * .95, `ステージ${n}: うまくやれば95%以上倒せる（${best}人）`); if (n === 2 || n === 5) ok(q(near.slice(8, 17).sort((a, b) => a - b), 0) >= N * .75, `ステージ${n}: 逆三角の先頭を奥へ飛ばせば、多少ずれても4分の3は倒れる`);
}
process.exit(ng ? 1 : 0);
