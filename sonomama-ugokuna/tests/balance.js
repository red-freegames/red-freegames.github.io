// 使い方: node sonomama-ugokuna/tests/balance.js … いまの星の条件（STAR）で、2種類の人がどのくらい星を取れるかを測る（約1分。書き換えはしない）
// 条件を仮に変えて測る: node …/balance.js 39:48:2 … 39面を「2発以内で48人」にしたら
// 初心者＝手前の人を、だいたい奥へ、入るだけ（1〜3発）殴る。考える人＝思いついた5通りのうち一番よさそうなものを、向き±6度のずれで打つ
const { fork } = require('child_process'), os = require('os'); require('../bowl-sim.js'); require('../bowl-stages.js'); const B = globalThis.BOWL, P = Math.PI;
function look(q) {
  const [n, three, par] = String(q).split(':').map(Number), st = B.stage(n), N = st.E.length; if (three) { st.three = three; st.par = par; } let k = n * 104729 + 77; const rnd = () => (k = k * 16807 % 2147483647) / 2147483647, F = [...st.E].sort((a, b) => b.z - a.z).map(e => e.id);
  const plan = (m, aim) => { for (let c = 0; c < 60; c++) { const ids = new Set(); while (ids.size < Math.min(m, N)) ids.add(F[Math.floor(Math.pow(rnd(), 1.6) * N)]); let p = st.hero, t = 0; const s = [...ids].map(id => { const e = st.E[id], base = aim ? toCrowd(e) : -P / 2, a = base + (rnd() + rnd() - 1) * (aim ? .7 : 1.48), w = B.beatStand(e, a); t += B.beatTime(e) + Math.hypot(w.x - p.x, w.z - p.z) / B.SPEED; p = w; return { id, a }; }); if (t <= B.LIMIT) return s; } return plan(1, aim); };
  const toCrowd = e => { const o = st.E[Math.floor(rnd() * N)]; return o === e ? -P / 2 : Math.atan2(o.z - e.z, o.x - e.x); }; // だれかがいる方へ
  const play = s => { const w = B.play(st, s); return { star: B.stars(st, w.sim.n, w.shots.length), n: w.sim.n }; }, tally = (T, f) => { const c = [0, 0, 0]; for (let i = 0; i < T; i++) { const s = f(i); for (let j = 0; j < s; j++) c[j]++; } return c.map(x => Math.round(x / T * 100)); };
  const novice = tally(150, i => play(plan(1 + i % 3, false)).star);
  const think = tally(60, () => { let b = null; for (let i = 0; i < 5; i++) { const s = plan(i < 3 ? st.par : 1 + Math.floor(rnd() * 3), true), r = play(s), v = r.star * 1000 + r.n; if (!b || v > b.v) b = { v, s }; } return play(b.s.map(o => ({ id: o.id, a: o.a + (rnd() + rnd() - 1) * .105 }))).star; });
  return { n, N, st: [st.goal, st.two, st.three, st.par], novice, think };
}
if (process.send) process.on('message', n => process.send(look(n)));
else { const one = process.argv.slice(2), Q = one.length ? one : Array.from({ length: B.STAGES }, (_, i) => i + 1), all = Q.length, out = []; for (let i = 0; i < os.cpus().length; i++) { const w = fork(__filename), next = () => { const n = Q.shift(); if (n) w.send(n); else w.kill(); }; w.on('message', o => { out.push(o); if (out.length === all) end(); next(); }); next(); }
  const end = () => { out.sort((a, b) => a.n - b.n); console.log('面 人数 条件(★/★★/★★★/発)  初心者★ ★★ ★★★ %  考える人 %'); for (const o of out) console.log(`${String(o.n).padStart(2)} ${String(o.N).padStart(3)}  ${o.st.join('/').padEnd(13)}  ${o.novice.map(x => String(x).padStart(3)).join(' ')}   ${o.think.map(x => String(x).padStart(3)).join(' ')}`);
    if (!one.length) for (let g = 0; g < 50; g += 10) { const A = out.slice(g, g + 10), av = (k, j) => Math.round(A.reduce((s, o) => s + o[k][j], 0) / 10); console.log(`${g + 1}〜${g + 10}面の平均  初心者 ${[0, 1, 2].map(j => av('novice', j)).join('/')}  考える人 ${[0, 1, 2].map(j => av('think', j)).join('/')}`); } }; }
