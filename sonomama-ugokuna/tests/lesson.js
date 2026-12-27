// 使い方: node sonomama-ugokuna/tests/lesson.js … 練習ステージ1・2が、案内どおりなら必ず片づくことを確かめる
require('../sim.js'); const S = globalThis.SIM; let ng = 0; const ok = (c, m) => { console.log(c ? 'ok' : 'NG', m); if (!c) ng++; };
for (const n of [1, 2]) {
  const find = (s, id) => [...s.P, ...s.E].find(o => o.id === id), go = (s, t, off) => { const o = find(s, t.id), e = find(s, t.to); o.a = Math.atan2(e.z - o.z, e.x - o.x) + off; s.hero = S.standFor(o, o.a, s.hero); };
  const run = s => new S.Sim(s).run(); ok(run(S.stage(n)).hit, `ステージ${n}: 何もしないと自分に当たる`);
  let tot = 0, win = 0, stay = 0, order = 0; for (let a = -.5; a <= .5; a += .04) for (let b = -.5; b <= .5; b += .04) for (const rev of [0, 1]) { const s = S.stage(n), T = rev ? [...s.tasks].reverse() : s.tasks; T.forEach(t => go(s, t, t === s.tasks[0] ? a : b)); if (!s.tasks.every(t => S.trace(s, find(s, t.id), find(s, t.id).a).hits.includes(t.to))) continue; tot++; if (run(s).clear) stay++; s.hero = { ...s.safe }; if (run(s).clear) win++; }
  console.log(`   狙いが合う ${tot}通り: その場で片づく ${stay}、よければ片づく ${win}`); ok(win / tot > .97, `ステージ${n}: 案内どおりなら片づく`);
  if (n === 2) { const s = S.stage(2); go(s, s.tasks[0], 0); go(s, s.tasks[1], 0); const r = run(s); ok(r.hit, 'ステージ2: よけないと吹っ飛んだ人に当たる ' + r.hit); let c = 0, m = 0; for (let x = -4; x <= 4; x += .5) for (let z = -4; z <= 4.4; z += .5) { s.hero = { x, z }; m++; if (run(s).clear) c++; } console.log(`   安全な床 ${c}/${m}`); for (const t of s.tasks) { const q = S.stage(2); go(q, t, 0); q.hero = { ...q.safe }; const r = run(q); ok(!r.clear, `ステージ2: ${t.id}だけでは片づかない（${r.n}人）`); } const w = S.stage(2); w.hero = { ...w.safe }; const y = run(w); ok(!y.clear, `ステージ2: よけるだけでは片づかない（${y.n}人）`); }
}
process.exit(ng ? 1 : 0);
