// 使い方: node sonomama-ugokuna/tests/bowl.js … 1〜3発で何人倒れるかの分布。爽快さ（狙えば大量に倒れる）と、当てずっぽうでは全滅しないことを確かめる
require('../bowl-sim.js'); const B = globalThis.BOWL, P = Math.PI; let ng = 0; const ok = (c, m) => { if (!c) ng++; console.log(c ? 'ok' : 'NG', m); };
let k = 11; const rnd = () => (k = k * 16807 % 2147483647) / 2147483647, q = (h, p) => h[Math.min(h.length - 1, Math.floor(h.length * p))];
for (const n of [1, 2, 3]) {
  const st = B.stage(n), N = st.E.length, one = []; for (const e of st.E) for (let d = 0; d < 360; d += 10) one.push({ id: e.id, a: d * P / 180, n: new B.Sim(st, [{ id: e.id, a: d * P / 180 }]).run().n, big: e.big });
  one.sort((a, b) => a.n - b.n); const h = one.map(o => o.n), fwd = one.filter(o => Math.sin(o.a) < -.9 && st.E[o.id].z > (n === 1 ? .5 : .8)).map(o => o.n).sort((a, b) => a - b);
  console.log(`ステージ${n}（${N}人・目標${st.goal}） 1発: 適当 ${q(h, .5)}人、上位1割 ${q(h, .9)}、最多 ${q(h, 1)}／手前の人を奥へ: 中央 ${q(fwd, .5)}、最多 ${q(fwd, 1)}`);
  const multi = (m, pool) => { const r = []; for (let i = 0; i < 400; i++) { const s = []; while (s.length < m) { const o = pool[Math.floor(rnd() * pool.length)]; if (!s.some(x => x.id === o.id)) s.push(o); } r.push(new B.Sim(st, s).run().n); } return r.sort((a, b) => a - b); };
  const smart = one.slice(-Math.ceil(one.length * .15)); for (const m of [2, 3, 4]) { const a = multi(m, one), b = multi(m, smart); console.log(`   ${m}発: 適当 ${q(a, .5)}人（目標に届く ${Math.round(a.filter(x => x >= st.goal).length / 4)}%）／良い手どうし ${q(b, .5)}人（届く ${Math.round(b.filter(x => x >= st.goal).length / 4)}%、全滅 ${Math.round(b.filter(x => x === N).length / 4)}%）最多 ${q(b, 1)}`); }
}
process.exit(ng ? 1 : 0);
