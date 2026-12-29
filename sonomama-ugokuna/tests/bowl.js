// 使い方: node sonomama-ugokuna/tests/bowl.js … 全50面の並びと星の条件を確かめる。並びや勢いを変えたら、先に tests/stars.js を回す
require('../bowl-sim.js'); require('../bowl-stages.js'); const B = globalThis.BOWL, P = Math.PI, A = require('./stars-answer.json'); let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
const seen = new Map(), word = new Set();
for (let n = 1; n <= B.STAGES; n++) {
  const st = B.stage(n), E = st.E, N = E.length, name = `ステージ${n}（${N}人・道幅${(st.rx * 2).toFixed(1)}）`, kind = {}; E.forEach(e => { kind[e.kind] = (kind[e.kind] || 0) + 1; });
  ok(E.every((e, i) => e.id === i && Math.abs(e.x) + e.r < st.rx + .25 && e.z > B.ZF + 1 && e.z < 5.8 && Math.hypot(e.x - st.hero.x, e.z - st.hero.z) > 1.5), name + ': 道からはみ出したか、主人公に近すぎる人がいる'); ok(st.obj.every(o => Math.abs(o.x) + o.r < st.rx + .2 && E.every(e => e.y > o.h || Math.hypot(o.x - e.x, o.z - e.z) > o.r + e.r)) && st.obj.filter(o => o.type === 'cart').length <= 5 && st.obj.filter(o => o.type === 'fire').length <= 5, name + ': 置き物の場所か数');
  ok(N <= 100 && Object.entries(kind).every(([k, v]) => v <= (k === 'sumo' ? 10 : 46)), name + ': 描ける人数を超えた ' + JSON.stringify(kind));
  let gap = 9; for (const a of E) for (const b of E) if (a.id < b.id && Math.abs(a.y - b.y) < 1) gap = Math.min(gap, Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r); ok(gap > -.3, `${name}: 重なっている ${gap.toFixed(2)}`);
  // 時の中を歩く人は、5秒たっても道の中にいる。26面より前には出さない
  for (const e of E) if (e.mv && e.mv.k !== 'hunt') for (let u = 0; u <= 5; u += .25) { const [x, z] = B.where(e, u); if (Math.abs(x) + e.r > st.rx + .3 || z < B.ZF + 1 || z > 5.8) { ok(false, `${name}: 歩いて道の外へ出る ${e.id}`); break; } } ok(n >= 26 || !E.some(e => e.mv), name + ': 早すぎる仕掛け');
  const key = E.map(e => e.x.toFixed(1) + e.z.toFixed(1)).join(); ok(!seen.has(key), name + ': 同じ並びがある'); seen.set(key, n); for (const w of [st.say, st.title]) { ok(!word.has(w), name + ': 同じ言葉がある ' + w); word.add(w); }
  ok(0 < st.goal && st.goal < st.two && st.two < st.three && st.three <= N && st.par >= 1 && st.par <= 3, `${name}: 星の条件がおかしい ${[st.goal, st.two, st.three, st.par]}`);
  // 答えの手順で、時間内に、三ツ星が取れる。飛んだ人は全員、通りの中に落ちてくる
  const s = (A[n] || []).map(([id, d]) => ({ id, a: d * P / 180 })); let p = st.hero, t = 0; for (const o of s) { const w = B.beatStand(E[o.id], o.a); t += B.beatTime(E[o.id]) + Math.hypot(w.x - p.x, w.z - p.z) / B.SPEED; p = w; }
  const w = B.play(st, s), r = w.sim; ok(s.length && t <= B.LIMIT + (E.some(e => e.mv) ? .3 : 0) && B.stars(st, r.n, w.shots.length) === 3, `${name}: 答えで三ツ星にならない ${r.n}人・${s.length}発・${t.toFixed(1)}秒`); ok(r.E.every(e => e.y < .05 && Math.abs(e.x) <= st.rx + .3 && e.z >= B.ZF - .1), name + ': 通りの外に落ちた人がいる');
}
const t = B.stage(5), S = (n, k) => B.stars(t, n, k); ok(S(t.goal - 1, 1) === 0 && S(t.goal, 4) === 1 && S(t.two, 4) === 2 && S(t.three, t.par + 1) === 2 && S(t.three, t.par) === 3 && S(t.three, 1) === 3, '星の付き方'); ok(B.stars(t, 1, 0) === 0, '殴らずに星');
console.log(ng ? `NG ${ng}件` : `OK 全${B.STAGES}面`); process.exit(ng ? 1 : 0);
