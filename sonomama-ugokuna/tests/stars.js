// 使い方: node sonomama-ugokuna/tests/stars.js [ステージ番号…]  … 並びや勢いを変えたら回す。CPUの数だけ並列（全50面で約1分半）
// 「手前の人を、だいたい奥へ」殴る人が何度も遊んだつもりで成績の分布を取り、星の条件を決めて bowl-stages.js の STAR に書く。
// 三ツ星が本当に取れる手順（答え）も探して tests/stars-answer.json に残す（tests/bowl.js が確かめる）
const { fork } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'); require('../bowl-sim.js'); require('../bowl-stages.js'); const B = globalThis.BOWL, P = Math.PI;
// 難しさの流れから外れた面の手直し {面: [三ツ星の人数, 発数]}。tests/balance.js で測って決めた（楽すぎた 14・15・24・27・35、急に厳しかった 32・39・49）
const FIX = { 14: [34, 3], 15: [17, 2], 24: [58, 2], 27: [32, 3], 32: [38, 3], 35: [38, 2], 39: [48, 2], 49: [92, 3] };
function solve(n) {
  const st = B.stage(n), N = st.E.length; let k = n * 7919 + 11; const rnd = () => (k = k * 16807 % 2147483647) / 2147483647, shotOf = o => ({ id: o[0], a: o[1] * P / 180 }), run = s => B.play(st, s.map(shotOf)).sim.n;
  const cost = s => { let p = st.hero, t = 0; for (const [id, d] of s) { const e = st.E[id], w = B.beatStand(e, d * P / 180); t += B.beatTime(e) + Math.hypot(w.x - p.x, w.z - p.z) / B.SPEED; p = w; } return t; }, fits = s => cost(s) <= B.LIMIT && new Set(s.map(o => o[0])).size === s.length;
  // ふつうの人の成績
  const F = [...st.E].sort((a, b) => b.z - a.z).map(e => e.id), shot = () => [F[Math.floor(Math.pow(rnd(), 1.6) * N)], -90 + (rnd() + rnd() - 1) * 85], play = [1, 2, 3].map(m => { const h = []; for (let c = 0; h.length < 300 && c < 1500; c++) { const s = Array.from({ length: m }, shot); if (fits(s)) h.push(run(s)); } return h.sort((a, b) => a - b); }), q = (h, p) => h[Math.min(h.length - 1, Math.floor(h.length * p))], rate = (h, v) => h.length ? h.filter(x => x >= v).length / h.length : 0;
  let par = [1, 2].find(m => rate(play[m - 1], N) >= .02), three = N; if (!par) { par = rate(play[1], N * .92) >= .025 || !play[2].length ? 2 : 3; while (three > N * .8 && rate(play[par - 1], three) < .025) three--; }
  if (FIX[n]) [three, par] = FIX[n];
  const lim = (v, a, b) => Math.round(Math.max(a, Math.min(b, v))); let two = Math.min(three - 1, lim(q(play[1], .8), N * .7, N * .92)), goal = Math.min(two - 1, lim(q(play[1], .45), N * .4, N * .78));
  // 答え：少ない発数から探す
  let ans = null, c = [], best = 0; const R = d => Math.round(d * 10) / 10, add = s => { if (!fits(s)) return; const o = { s, n: run(s) }; best = Math.max(best, o.n); c.push(o); }, sort = () => { c.sort((a, b) => b.n - a.n); c.length = Math.min(c.length, 14); };
  for (let m = 1; m <= par && !ans; m++) { const base = c.map(o => o.s); c = []; if (m === 1) { const step = Math.max(1, N / 36); for (let i = 0; i < N; i += step) for (let d = -180; d < 180; d += 20) add([[Math.floor(i), d]]); } else for (let i = 0; i < 260; i++) add([...base[i % base.length], [F[Math.floor(rnd() * N)], R(rnd() * 360 - 180)]]); sort();
    for (let i = 0; i < 500 && c[0].n < three; i++) { add(c[Math.floor(rnd() * c.length)].s.map(o => rnd() < .2 ? [F[Math.floor(rnd() * N)], R(rnd() * 360 - 180)] : [o[0], R(o[1] + (rnd() - .5) * 24)])); sort(); } if (c[0].n >= three) ans = c[0]; }
  return { n, N, star: [goal, two, three, par], ans: ans && ans.s, best, rate: [goal, two].map(v => Math.round(rate(play[1], v) * 100)).concat(Math.round(rate(play[par - 1], three) * 1000) / 10), one: Math.round(rate(play[0], N) * 1000) / 10 };
}
if (process.send) process.on('message', n => process.send(solve(n)));
else { const Q = process.argv.length > 2 ? process.argv.slice(2).map(Number) : Array.from({ length: B.STAGES }, (_, i) => i + 1), all = Q.length, out = []; for (let i = 0; i < Math.min(os.cpus().length, all); i++) { const w = fork(__filename), next = () => { const n = Q.shift(); if (n) w.send(n); else w.kill(); }; w.on('message', o => { out.push(o); if (out.length === all) end(); next(); }); next(); }
  const end = () => { out.sort((a, b) => a.n - b.n); const A = path.join(__dirname, 'stars-answer.json'), S = path.join(__dirname, '../bowl-stages.js'), ans = fs.existsSync(A) ? JSON.parse(fs.readFileSync(A)) : {}, star = Array.from({ length: B.STAGES }, (_, i) => { const s = B.stage(i + 1); return [s.goal, s.two, s.three, s.par]; });
    for (const o of out) { star[o.n - 1] = o.star; ans[o.n] = o.ans; console.log(`${String(o.n).padStart(2)}面 ${o.N}人  ★${o.star[0]}（${o.rate[0]}%） ★★${o.star[1]}（${o.rate[1]}%） ★★★${o.star[3]}発で${o.star[2] === o.N ? '全員' : o.star[2] + '人'}（${o.rate[2]}%） 1発で全員${o.one}%  ${o.ans ? '答え' + o.ans.length + '発' : 'NG 答えなし 最高' + o.best}`); }
    let t = fs.readFileSync(S, 'utf8'); const i = t.indexOf('const STAR = [\n') + 15, j = t.indexOf('  ];\n', i), rows = []; for (let r = 0; r < star.length; r += 5) rows.push('    ' + star.slice(r, r + 5).map(x => `[${x.join(', ')}]`).join(', ') + ',\n'); fs.writeFileSync(S, t.slice(0, i) + rows.join('') + t.slice(j)); fs.writeFileSync(A, '{\n' + Object.keys(ans).map(k => `"${k}":${JSON.stringify(ans[k])}`).join(',\n') + '\n}\n'); }; }
