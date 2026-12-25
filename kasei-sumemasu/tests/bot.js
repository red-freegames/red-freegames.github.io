/* 自動プレイ。skill: 'good'=よく見る人 / 'casual'=ときどき見る人 */
const K = globalThis.__KS__;
const PRODUCTS = { food: ['vfarm', 'meat', 'hydro', 'potato'], water: ['pump', 'drill', 'conden', 'icepit'], o2: ['moxie', 'electro', 'crank'], ore: ['bigmine', 'miner', 'orepit'], sand: ['loader', 'sandpit'], metal: ['blast', 'smelter', 'kiln'], glass: ['floatg', 'gfurn', 'gkiln'], fiber: ['loom', 'flax'], parts: ['factory', 'asm', 'bench'], house: ['domecity', 'cave', 'printer', 'module', 'tent'] };
const POW = ['reactor', 'geo', 'wind', 'solar'];
function spots(M, G, k) {
  const o = [], d = K.B[k];
  for (let y = 0; y < K.N; y++) for (let x = 0; x < K.N; x++) {
    if (K.placeBlock(M, G, k, x, y)) continue; const T = K.tileAt(G, x, y); if (d.on === 'flat' && T.t === 'ridge' && d.fam !== 'power') continue;
    let s = (d.on !== 'flat' ? T.r * 3 : 0) - K.dist(x, y) * .05 + (T.t === 'ridge' ? 3 : 0); if (K.bAt(G, x, y)) s += 2;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = K.bAt(G, x + a, y + b); if (q && d.fam && K.B[q.k].fam === d.fam) s += .5; }
    o.push([s, x, y]);
  }
  return o.sort((a, b) => b[0] - a[0]);
}
function tryBuild(M, G, k) { if (!K.avail(M, G, k) || K.limitHit(G, k) || !K.afford(G, K.costOf(G, k))) return false; const s = spots(M, G, k)[0]; if (!s) return false; return K.place(M, G, k, s[1], s[2]) === ''; }
function tryUp(M, G, f) { const c = G.b.filter(b => K.done(b) && f(b) && !K.upBlock(G, b)).sort((a, b) => a.lv - b.lv)[0]; return c ? K.upgrade(G, c) === '' : false; }
const pend = (G, ks) => G.b.filter(b => b.p < 1 && ks.includes(b.k)).length;
function wantOf(M, G, prod) { /* 建てたい候補。機械優先 */ return PRODUCTS[prod].filter(k => K.avail(M, G, k) && !K.limitHit(G, k) && spots(M, G, k).length); }
function step(M, G, opt) {
  while (G.q.length) {
    const q = G.q[0];
    if (q.t === 'ship') { const pr = ['parts', 'metal', 'glass', 'bit', 'seed', 'cata', 'sheet', 'team', 'film', 'map', 'fiber', 'game', 'wall', 'kit', 'life']; const k = opt.rand ? q.o[0] : pr.find(p => q.o.includes(p)); K.takeShip(M, G, k, K.shipMax(G, q)); }
    else { let i = opt.rand ? Math.floor(Math.random() * 2) : 0; if (K.answer(G, i) === null) K.answer(G, 1); }
  }
  for (const p of G.pk.slice()) if (Math.random() < opt.pick) K.takePk(M, G, p.u);
  for (const b of G.b) if (b.dmg) K.repair(G, b);
  for (let i = 0; i < K.N * K.N; i++) if (G.tiles[i].rel !== undefined) K.takeRelic(M, G, i % K.N, Math.floor(i / K.N));
  K.autoAssign(G, G.pop > 5 ? 1 : 0);
  if (!K.suitBlock(G)) K.makeSuit(G); else if (G.suit < 3 && !G.suitP && K.has(G, 'suitshop|suitpr') && K.idle(G) < 1 && K.afford(G, K.suitCost(G))) { const b = G.b.find(b => b.w); if (b) b.w--; K.makeSuit(G); }
  if (G.exp.length < 2 && !G.storm) { let best = null, bd = 99; for (let y = 0; y < K.N; y++) for (let x = 0; x < K.N; x++) { const T = K.tileAt(G, x, y), q = K.dist(x, y); if (!T.s && q < bd && K.inRange(G, x, y)) { bd = q; best = [x, y]; } } if (best) { if (K.idle(G) < 1) { const b = G.b.find(b => b.w && !['food', 'water', 'o2'].includes(K.B[b.k].fam)); if (b) b.w--; } K.explore(G, best[0], best[1]); } }
  if (Math.random() > opt.act) return;
  if (G.b.filter(b => b.p < 1).length >= 3) return;
  /* 1手だけ建てる */
  const f = K.flows(G, true), cp = K.capacity(G).c, P = f.P, free = P.sup - P.dem;
  const chG = K.CH[G.ch].goals.filter(g => K.goalVal(G, g) < g[2]);
  for (const g of chG) if (g[0] === 'has' || g[0] === 'house') { const k = g[4]; if (!g[1].split('|').some(q => pend(G, [q])) && tryBuild(M, G, k)) return; if (!opt.greedy) return; }
  const best = Math.max(0, free + G.b.filter(b => b.p < 1).reduce((s, b) => s + (K.B[b.k].pow || 0) - (K.B[b.k].use || 0), 0));
  const goalN = Math.max(12, Math.min(cp.house, 9999));
  const reserve = G.suit < 3 && K.has(G, 'suitshop|suitpr') && !G.suitP && G.day > 20 ? K.suitCost(G) : {};
  const ok = k => { const c = K.costOf(G, k); for (const r in c) if (G.s[r] - c[r] < (r === 'parts' || r === 'fiber' ? (reserve[r] || 0) * .5 : 0)) return false; return true; };
  const flat = opt.fl = spots(M, G, 'potato').length;
  if (flat < 5) { const s = spots(M, G, 'clear')[0]; if (s && !pend(G, ['clear'])) { K.place(M, G, 'clear', s[1], s[2]); return; } }
  if (flat < 4 && G.suit < 3 && !K.has(G, 'suitshop|suitpr')) return;
  const go = prod => {
    const big = G.b.filter(b => K.B[b.k].fam === prod || (prod === 'house' && K.B[b.k].house)).length;
    if (big > 3 && Math.random() < .6 && tryUp(M, G, b => (K.B[b.k].fam === prod || (prod === 'house' && K.B[b.k].house && b.k !== 'lander')) && (K.B[b.k].use || 0) * .6 <= best)) return true;
    for (const k of wantOf(M, G, prod)) { const u = K.B[k].use || 0; if (u > best + .1) { if (powr()) return true; continue; } if (K.B[k].kind === 'hand' && K.count(G, k) >= 4 && !['icepit','orepit','sandpit'].includes(k)) continue; if (ok(k) && tryBuild(M, G, k)) return true; if (K.B[k].kind === 'machine' && G.day < 95 && K.costOf(G, k).parts <= 6) continue; }
    if (tryUp(M, G, b => (K.B[b.k].fam === prod || (prod === 'house' && K.B[b.k].house)) && (K.B[b.k].use || 0) * .6 <= best)) return true;
    return false;
  };
  const powr = () => { if (K.count(G, 'solar') > 5 && Math.random() < .6 && tryUp(M, G, b => K.B[b.k].pow && b.k !== 'lander')) return true; for (const k of POW) if (tryBuild(M, G, k)) return true; return tryUp(M, G, b => K.B[b.k].pow && b.k !== 'lander'); };
  if (best < 4 && flat > 2 && powr()) return;
  const mats = { ore: 1, sand: 1, metal: 1, glass: 1 }; 
  if (G.ch >= 3) { mats.fiber = .5; mats.parts = .9; }
  const net = r => f.out[r] - f.inp[r];
  /* 材料：在庫が少なく、伸びしろの小さいものから */
  if (Math.random() < .45) {
    const mx = K.cap(G), R = [];
    R.push([G.s.metal / mx, 'metal']); R.push([G.s.glass / mx * 1.3, 'glass']); if (G.ch >= 3) { R.push([G.s.fiber / mx * 2.2 + (G.suit > 2 ? .4 : 0), 'fiber']); R.push([G.s.parts / mx * 1.6, 'parts']); }
    R.sort((a, b) => a[0] - b[0]); let [v, r] = R[0];
    if (v < .45) { if (r === 'metal' && net('ore') < 2 && G.s.ore < 25) r = 'ore'; if (r === 'glass' && net('sand') < 2 && G.s.sand < 25) r = 'sand'; if (go(r)) return; }
  }
  if (!K.has(G, 'depot') && K.avail(M, G, 'depot') && G.day > 20 && tryBuild(M, G, 'depot')) return;
  if (K.count(G, 'depot') < G.day / 40 && tryBuild(M, G, 'depot')) return;
  for (const k of ['suitshop', 'drone', 'builder', 'fixer', 'rover']) if (!(k === 'suitshop' && K.has(G, 'suitpr')) && K.count(G, k) < 1 && best >= (K.B[k].use || 0) && tryBuild(M, G, k)) return;
  const st = K.status(G);
  if (st.com.n < Math.min(85, 20 + st.cap.n * .35) && G.ch >= 3) {
    const c = Object.keys(K.B).filter(k => K.B[k].joy && K.avail(M, G, k)).map(k => { const sv = G.b.reduce((s, b) => s + (b.k === k ? K.B[k].serve * K.LV[b.lv] : 0), 0); return [K.B[k].joy * Math.max(0, 1 - sv / Math.max(20, st.cap.n * 1.2)), k]; }).sort((a, b) => b[0] - a[0]);
    for (const [v, k] of c.slice(0, 4)) if (v > .5 && best >= (K.B[k].use || 0) && tryBuild(M, G, k)) return;
    for (const k of ['terra', 'magnet', 'butler']) if (best >= K.B[k].use && K.count(G, k) < (k === 'terra' ? 4 : 1) && tryBuild(M, G, k)) return;
  }
  const lim = ['house', 'food', 'water', 'o2'].map(k => [cp[k] + pend(G, PRODUCTS[k]) * 8, k]).sort((a, b) => a[0] - b[0]);
  if (K.foodTypes(G).length < 3 && K.avail(M, G, 'coop') && !K.count(G, 'coop') && tryBuild(M, G, 'coop')) return;
  for (const [, k] of lim.slice(0, 2)) if (go(k)) return;
  /* 岩をくだく */
  if (spots(M, G, 'potato').length < 4) { const s = spots(M, G, 'clear')[0]; if (s) K.place(M, G, 'clear', s[1], s[2]); }
}
const PROF = { good: { act: 1, pick: .8, every: .08, greedy: 1 }, mid: { act: .8, pick: .5, every: .2, greedy: 1 }, slow: { act: .6, pick: .2, every: .7, greedy: 0, rand: 1 }, idle: { act: 0, pick: 0, every: 5, greedy: 0, rand: 1 }, casual: { act: .7, pick: .3, every: .45, greedy: 0, rand: 1 } };
function play(M, site, seed, prof, trace) {
  const opt = PROF[prof], G = K.newGame(M, site, seed); let nx = 0; const un = [];
  while (!G.over) { K.tick(M, G, 1 / 60); if (G.q.length || G.day >= nx) { step(M, G, opt); nx = G.day + opt.every; }
    if (trace && Math.floor(G.day * 60) % (60 * trace) === 0) { const s = K.status(G); console.log(`d${G.day.toFixed(0)} ch${G.ch} suit${G.suit} pop${G.pop} b${G.b.length} cap`, JSON.stringify(s.cap.c), 'com', s.com.n, 'pw', K.power(G, true).sup.toFixed(0) + '/' + K.power(G, true).dem.toFixed(0), 'stock', K.RES.map(r => r + ':' + Math.round(G.s[r])).join(' '), 'lack', G.lack.toFixed(1), 'un', Object.keys(M.un).length); } }
  return K.result(M, G, true);
}
module.exports = { play, step, PROF };
