// node taikyoku-nanpure/tests/balance.js [局数] … 人のモデルどうし・人とCPUを何度も打たせて、バランスを見る
// 人のモデル：理屈で決まるマスを、それぞれ見つけやすさ w に応じた速さで探しあてる。相手の番のあいだも探している。k は速さ（大きいほど速い）
// 実測ではなく仮定。k=1 が、40マスをひとりで解くのに4分半くらいの人になるように合わせてある
const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), N = +process.argv[2] || 1500;
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b)), L = new Function('const rnd=n=>Math.random()*n|0;' + cut('/*LOGIC*/', '/*/LOGIC*/') + ';' + cut('const CPU=', 'function cpu(now)') + ';return{adjN,LV,PEN,PRE,CPU,make,solve,singles,init,apply,cand,bits,cpuPlan}')();
const exp = r => -Math.log(1 - Math.random()) / r, MAN = { はじめて: { k: .5, miss: .05, tap: 2000 }, ふつうの人: { k: 1, miss: .03, tap: 1500 }, 得意な人: { k: 2, miss: .015, tap: 1100 } }, RATE = .0095;
// 見つける速さ（毎ミリ秒）。空きが少なくなれば、1マス2.5秒くらいで端から確かめるほうが速い
// 勘の人は、候補が2つのマスを見つけたら、すぐどちらかを入れる。はずれたら、残りの1つが正解だと覚えておく
const rate = (x, k, left) => k / 1000 * Math.max(RATE * 7 / (x * x), 1 / (left * 2.5));
function human(o) { const see = new Map(); return { see, look(s, ms) { for (const x of L.singles(s.b)) if (!see.has(x.c) && Math.random() < 1 - Math.exp(-rate(x.w, o.k, s.left) * ms)) see.set(x.c, x.d); },
  move(s) { for (const c of see.keys()) if (s.b[c]) see.delete(c); const free = [...see]; const err = Math.random() < o.miss;
    let t = o.tap * (.7 + Math.random() * .6), m; if (free.length) m = { c: free[0][0], d: free[0][1] }; else { const a = L.singles(s.b), R = a.map(x => rate(x.w, o.k, s.left)), S = R.reduce((p, v) => p + v, 0); let g = null;
      if (o.guess) { const p = s.b.map((v, i) => v ? null : { i, c: L.bits(L.cand(s.b, i)).filter(d => !(s.bad[i] || []).includes(d)) }).filter(x => x && x.c.length === 2); if (p.length) { const y = p[Math.random() * p.length | 0], tg = exp(p.length * rate(2.8, o.k, 81)); g = { t: tg, m: { c: y.i, d: y.c[Math.random() * 2 | 0] } }; } }
      const ts = exp(S); if (g && g.t < ts) { t += g.t; m = g.m; return { t, m }; } t += ts; let r = Math.random() * S, j = 0; while (j < a.length - 1 && (r -= R[j]) > 0) j++; m = { c: a[j].c, d: a[j].d }; }
    if (err) { const w = L.bits(1022).filter(d => d !== s.sol[m.c] && !(s.bad[m.c] || []).includes(d)); if (w.length) m = { c: m.c, d: w[Math.random() * w.length | 0] }; } return { t, m }; } }; }
const cpu = (lv, mul) => ({ look() { }, move(s) { return L.cpuPlan(s, lv, mul); } });
// 同じ人が30局つづけて打ち、CPUの速さが勝敗に合わせて動いたあとの、うしろ20局の勝率
const fit = (lv, o) => { let w = 0, n = 0, z = 0; for (let i = 0; i < 60; i++) { let a = 1; for (let k = 0; k < 30; k++) { const win = game(lv, H(o), () => cpu(lv, a), k % 2).over.w === 0; if (k > 9) { n++; w += win; } a = L.adjN(a, win); } z += a / 60; } return '　続けて打つと' + pc(w / n) + '（速さ×' + (1 / z).toFixed(2) + '）'; };
function game(lv, A, B, f) { const g = L.make(L.LV[lv].b), s = L.init(g, L.solve(g), f, L.LV[lv].t), P = [A(), B()]; P[0].look(s, L.PRE); P[1].look(s, L.PRE);
  for (let n = 0; !s.over && n < 900; n++) { const p = s.turn, { t, m } = P[p].move(s), bad = s.sol[m.c] !== m.d, left = Math.round(s.t[p] - t); P[1 - p].look(s, Math.min(t, s.t[p])); if (left <= 0) { L.apply(s, { p, x: 'time', t: 0 }); break; } if (bad && P[p].see) { P[p].see.delete(m.c); const c = L.bits(L.cand(s.b, m.c)).filter(d => d !== m.d); if (c.length === 1) P[p].see.set(m.c, c[0]); } L.apply(s, { p, c: m.c, d: m.d, t: Math.max(0, left - (bad ? L.PEN : 0)) }); } return s; }
const pc = v => (v * 100).toFixed(0).padStart(3) + '%', H = o => () => human(o);
function run(lv, A, B, n = N) { let w = 0, f = 0, to = 0, use = [0, 0], miss = [0, 0], d = 0, fd = 0; for (let i = 0; i < n; i++) { const s = game(lv, A, B, i % 2), T = L.LV[lv].t; if (s.over.w === 0) w++; if (s.over.w === i % 2) f++; if (s.over.why === 'time') to++; for (const p of [0, 1]) { use[p] += (T - s.t[p]) / T / n; miss[p] += s.miss[p] / n; } fd += (s.t[i % 2] - s.t[1 - i % 2]) / 1000 / n; d += Math.abs(s.t[0] - s.t[1]) / 1000 / n; } return { w: w / n, f: f / n, to: to / n, use, miss, d, fd }; }
const M = Object.entries(MAN), show = (n, r) => console.log(n.padEnd(24, '　'), '勝率' + pc(r.w), ' 先手' + pc(r.f), (r.fd < 0 ? '' : '+') + r.fd.toFixed(1) + '秒', ' 時間切れ' + pc(r.to), ' 使った時間' + r.use.map(pc), ' ミス' + r.miss.map(v => v.toFixed(1)), ' 差' + r.d.toFixed(0) + '秒');
{ let t = 0; for (let i = 0; i < 300; i++) { const b = L.make(40), s = L.init(b, L.solve(b), 0, 1e9), h = human(MAN['ふつうの人']); while (s.left) { const { t: q, m } = h.move(s); t += q / 300; if (s.sol[m.c] === m.d) { s.turn = 0; L.apply(s, { p: 0, c: m.c, d: m.d, t: 1 }); } } } console.log('ふつうの人が40マスをひとりで', (t / 6e4).toFixed(1) + '分'); }
for (const lv of [0, 1, 2]) { console.log('\n■ ' + L.LV[lv].n, L.LV[lv].b + 'マス', L.LV[lv].t / 6e4 + '分'); for (const [n, o] of M) show('同じ強さ：' + n, run(lv, H(o), H(o))); show('ふつう 対 はじめて', run(lv, H(MAN['ふつうの人']), H(MAN['はじめて'])));
  for (const [n, o] of M) show('勘で入れる 対 ' + n, run(lv, H({ ...o, guess: 1 }), H(o))); for (const [n, o] of M) { show(n + ' 対 CPU', run(lv, H(o), () => cpu(lv))); console.log(fit(lv, o)); } }
