/* 「ぐるぐるまゆ」の見分け。まゆのぬりつぶしや一筆がきのまつ毛をまちがえず、本当に巻いたまゆは見のがさないこと。
   node guru.js [1種類あたりの枚数]。HTML=別の版.html でくらべられる。まちがい 2% 以下、正解 90% 以上で合格 */
const { chromium } = require('playwright'), path = require('path'), N = +process.argv[2] || 60;
(async () => {
  const b = await chromium.launch(), KINDS = ['ふつうのまゆ', 'まゆを往復でぬる', 'まゆをくるくるぬる', '一筆のまつ毛', '輪のまつ毛', 'まぶたの影をぬる', '前髪を一筆で', 'まゆを行って戻る', '先がかぎ形のまゆ', '巻いたまゆ', '巻いたまゆ（両端）', '短い線を往復して進む', 'もじゃもじゃにぬる', '雲形のまゆ', '巻き髪の前髪'];
  const run = async ks => { const p = await b.newPage(); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.goto('file://' + (process.env.HTML || path.join(__dirname, '../index.html')), { waitUntil: 'domcontentloaded' });
    return p.evaluate(([ks, N]) => ks.map(kd => { const k = __kg, { pen, circ, fil, EC, bz } = k; let q = 7919 * (kd + 3) + 13; const R = () => (q = q * 16807 % 2147483647) / 2147483647, r = () => R() - .5, P = a => a[R() * a.length | 0], c = { guru: 0, uz: 0, kai: 0 };
      const dens = p => { const o = []; for (let i = 0; i + 1 < p.length; i++) { const n = Math.max(1, Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 9 | 0); for (let j = 0; j < n; j++) o.push([p[i][0] + (p[i + 1][0] - p[i][0]) * j / n + r() * 2.5, p[i][1] + (p[i + 1][1] - p[i][1]) * j / n + r() * 2.5]); } o.push(p[p.length - 1]); return o; };
      for (let i = 0; i < N; i++) { k.useShape(k.makeShape(P(['std', 'std', 'maru', 'kire', 'tsuri', 'tare', 'neko', 'ikari']))); const LID = k.LID, x0 = 180 + R() * 80, x1 = 640 + R() * 110, y = 130 + R() * 70, h = 30 + R() * 60, by = t => y + 30 - Math.sin(t * 3) * h, w = P([5, 12, 12, 24]), pts = [], T = t => x0 + (x1 - x0) * t;
        if (kd === 0) for (let t = 0; t <= 1; t += .05) pts.push([T(t), by(t)]);
        if (kd === 1) { const n = 8 + R() * 16 | 0, a = 18 + R() * 25; for (let j = 0; j <= n; j++) pts.push([T(j / n) + r() * 24, by(j / n) + (j % 2 ? a : -a) + r() * 14]); }
        if (kd === 2) { const n = 5 + R() * 9, a = 16 + R() * 24; for (let t = 0; t <= 1; t += .008) pts.push([T(t) + Math.cos(t * n * 6.283) * a, by(t) + Math.sin(t * n * 6.283) * a]); }
        if (kd === 3) { const n = 5 + R() * 9 | 0, l = 50 + R() * 50; for (let j = 0; j <= n * 2; j++) { const z = bz(LID.u, .08 + j / n / 2 * .84); pts.push([z[0] + r() * 14 + (j % 2 ? (j / n / 2 - .5) * 60 : 0), z[1] - (j % 2 ? l : 4) + r() * 10]); } }
        if (kd === 4) { const n = 4 + R() * 6, a = 20 + R() * 16; for (let t = 0; t <= 1; t += .008) { const z = bz(LID.u, .1 + t * .8); pts.push([z[0] + Math.cos(t * n * 6.283) * a, z[1] - a - 6 + Math.sin(t * n * 6.283) * a]); } }
        if (kd === 5) { const n = 3 + R() * 5 | 0; for (let j = 0; j <= n; j++) for (let t = 0; t <= 1; t += .1) { const z = bz(LID.u, .08 + .84 * (j % 2 ? 1 - t : t)); pts.push([z[0] + r() * 8, z[1] - 18 - j * 14 + r() * 8]); } }
        if (kd === 6) { const n = 5 + R() * 7 | 0; for (let j = 0; j <= n * 2; j++) pts.push([60 + j / n / 2 * 780 + r() * 30, j % 2 ? 130 + R() * 70 : 20 + R() * 20]); }
        if (kd === 7) { const n = 2 + R() * 4 | 0; for (let j = 0; j < n; j++) for (let t = 0; t <= 1; t += .06) { const u = j % 2 ? 1 - t : t; pts.push([T(u), by(u) + j * 7 + r() * 5]); } }
        if (kd === 8) { for (let t = 0; t <= 1; t += .05) pts.push([T(t), by(t)]); const e = pts[pts.length - 1], a = 18 + R() * 20, m = 2.5 + R() * 1.6; for (let t = 0; t <= m; t += .2) pts.push([e[0] + Math.sin(t) * a, e[1] + a - Math.cos(t) * a]); }
        if (kd === 9 || kd === 10) { const curl = (e, s, dn) => { const a = 34 + R() * 34, m = 6.6 + R() * 6, o = []; for (let t = 0; t <= m; t += .12) { const d = a * (1 - t / m * .82); o.push([e[0] + s * Math.sin(t) * d, e[1] + dn * (a - Math.cos(t) * d)]); } return o; }, L = []; for (let t = 0; t <= 1; t += .04) L.push([T(t), y + 20 - Math.sin(t * 3) * h * .6]); const dn = P([1, 1, 1, -1]), s = P([1, -1]), A = curl(L[L.length - 1], 1, dn), B = curl(L[0], -1, dn).reverse(); if (kd === 10) pts.push(...B, ...L, ...A); else if (s > 0) pts.push(...L, ...A); else pts.push(...B, ...L); if (R() < .4) pts.reverse(); }
        if (kd === 11) { let u = 0; while (u < 1) { const l = .12 + R() * .14; for (const v of [u, u + l, u + l * .35]) pts.push([T(Math.min(1, v)) + r() * 10, by(Math.min(1, v)) + r() * 26]); u += l * .45; } }
        if (kd === 12) { const n = 14 + R() * 22 | 0; for (let j = 0; j < n; j++) { const t = R(); pts.push([T(t), by(t) + r() * 60]); } }
        if (kd === 13) { const n = 4 + R() * 4 | 0; for (let j = 0; j < n; j++) for (let t = 0; t <= 1; t += .1) { const u = (j + t) / n; pts.push([T(u), by(u) - Math.sin(t * 3.14) * 34]); } }
        if (kd === 14) { const n = 3 + R() * 4 | 0; for (let t = 0; t <= 1; t += .006) pts.push([80 + t * 740 + Math.cos(t * n * 6.283) * 55, 110 + Math.sin(t * n * 6.283) * 65]); }
        const ir = P(['#e0182d', '#2458e6', '#17141b', '#7a4a24', '#1fae5b', '#ffcc1f', '#8a3be0', '#ff6fae']), rad = 110 + R() * 60, ops = [circ('#17141b', 12, rad, EC.x, EC.y), fil(ir, EC.x, EC.y), pen('#17141b', 48, [[EC.x, EC.y], [EC.x + 2, EC.y + 1]]), pen(P(['#17141b', '#17141b', '#17141b', '#ffcc1f', '#7a4a24', '#e0182d']), w, dens(pts))];
        const a = k.analyze(k.render(ops).c, ops); if (a.a.me && a.a.me.guru) c.guru++; if (a.main === 'n-uzumayu') c.uz++; if (a.main === 'n-kaihou') c.kai++; }
      return [kd, c]; }), [ks, N]); };
  const o = (await Promise.all([[0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11]].map(run))).flat().sort((a, b) => a[0] - b[0]); let bad = 0;
  for (const [kd, c] of o) { const g = c.guru / N, ok = kd === 9 || kd === 10 ? g >= .9 : g <= .02; if (!ok) bad++; console.log(ok ? '✓' : '✗', KINDS[kd], `巻きと判定 ${(g * 100).toFixed(0)}%　渦眉眼 ${(c.uz / N * 100).toFixed(0)}%　解放眼 ${(c.kai / N * 100).toFixed(0)}%`); }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
