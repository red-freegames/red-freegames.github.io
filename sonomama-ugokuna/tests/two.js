// 使い方: node sonomama-ugokuna/tests/two.js … 「2回触るだけ」では片づかないことを5°刻みで総当たりする（結果画面の「3回」の根拠）
require('../sim.js'); const S = globalThis.SIM, b = S.stage(), objs = [...b.P, ...b.E.filter(e => e.atk), ...b.F], N = 72, part = +process.argv[2];
if (process.argv[2] === undefined) { const { spawn } = require('child_process'); for (let i = 0; i < 4; i++) spawn(process.execPath, [__filename, i], { stdio: 'inherit' }).on('exit', c => { if (c) process.exitCode = 1; }); }
else { let n = 0, win = 0, best = 0, k = 0; const set = (s, i, a) => { const o = [...s.P, ...s.E, ...s.F].find(q => q.id === objs[i].id); if ('cut' in o) o.cut = true; else o.a = a * 2 * Math.PI / N; }, na = i => 'cut' in objs[i] ? 1 : N;
  for (let i = 0; i < objs.length; i++) for (let j = i + 1; j < objs.length; j++) for (let a = 0; a < na(i); a++) { if (k++ % 4 !== part) continue; for (let c = 0; c < na(j); c++) { const s = S.clone(b); set(s, i, a); set(s, j, c); s.hero = { x: 99, z: 99 }; const r = new S.Sim(s).run(); n++; best = Math.max(best, r.n); if (r.clear) win++; } }
  console.log(`組 ${part}: ${n}通り、全員倒せた ${win}、最多 ${best}人`); if (win) process.exitCode = 1; }
