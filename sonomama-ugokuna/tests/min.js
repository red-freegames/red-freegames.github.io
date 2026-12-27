// 使い方: node sonomama-ugokuna/tests/min.js … ステージ3の最少が「2回」であることの根拠。
// 1回（向き・切る・殴るを1°刻み。立ち位置は問わない）では無理で、2回の手順は10秒以内に実際にできる
require('../sim.js'); const S = globalThis.SIM, b = S.stage(3); let n = 0, win = 0, best = 0;
const go = f => { const s = S.clone(b); f(s); s.hero = { x: 99, z: 99 }; const r = new S.Sim(s).run(); n++; best = Math.max(best, r.n); if (r.clear) win++; };
b.F.forEach((_, i) => go(s => { s.F[i].cut = true; })); for (let d = 0; d < 360; d++) { const a = d * Math.PI / 180; b.P.forEach((_, i) => go(s => { s.P[i].a = a; })); b.E.forEach((e, i) => { if (e.atk) go(s => { s.E[i].a = a; }); go(s => { s.E[i].beat = a; }); }); }
console.log(`1回だけ: ${n}通り、全員倒せた ${win}、最多 ${best}人`);
// アロハを手前へ向ける → モヒカンの左へ回って右へ殴り飛ばす → 離れる
const s = S.clone(b), kick = s.E.find(e => e.id === 'kick'), mo = s.E.find(e => e.id === 'thTray'); let h = s.hero, t = 0; const walk = p => { t += Math.hypot(p.x - h.x, p.z - h.z) / S.SPEED; h = p; };
kick.a = Math.PI / 2; walk(S.standFor(kick, kick.a, h)); t += S.ACT; walk({ x: mo.x - 1.6, z: mo.z }); const q = S.beatStand(mo, h); walk(q); mo.beat = q.a; t += S.beatTime(mo); walk({ x: -4, z: 1 }); s.hero = h; const r = new S.Sim(s).run();
console.log(`2回の手順: ${t.toFixed(1)}秒、倒した ${r.n}人、自分に当たった物 ${r.hit}`); process.exit(win || !r.clear || t > S.LIMIT ? 1 : 0);
