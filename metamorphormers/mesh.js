'use strict';
/* 形を作る部品。球・カプセル・箱をなめらかにつないだ「かたまり」を、その場で3Dの網目にする（外の3Dデータは使わない） */
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, K = (t, a, b) => cl((t - a) / (b - a)), sm = t => t * t * (3 - 2 * t), eo = t => 1 - (1 - t) ** 3, ei = t => t * t * t;
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hex = s => { if (Array.isArray(s)) return s; const n = parseInt(s.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const mixc = (a, b, t) => { a = hex(a); b = hex(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
const noise3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = sm(x - i), g = sm(y - j), h = sm(z - k), n = (a, b, c) => rnd((i + a) * 1.13 + (j + b) * 57.3 + (k + c) * 113.7); return lerp(lerp(lerp(n(0, 0, 0), n(1, 0, 0), f), lerp(n(0, 1, 0), n(1, 1, 0), f), g), lerp(lerp(n(0, 0, 1), n(1, 0, 1), f), lerp(n(0, 1, 1), n(1, 1, 1), f), g), h); };

/* ---- 部品 ---- c 色、k つなぎ目のなめらかさ、R 向き */
const cap = (a, b, r, s, c, k = .03) => ({ t: 0, a, b, r, s, c: hex(c), k });
const ell = (p, r, c, k = .03, R) => ({ t: 1, a: p, r: typeof r === 'number' ? [r, r, r] : r, c: hex(c), k, R });
const box = (p, h, q, c, k = .03, R) => ({ t: 2, a: p, r: h, q, c: hex(c), k, R });
/* 左右対称：x を反転した写しを足す */
const mir = l => l.concat(l.map(p => { const f = v => [-v[0], v[1], v[2]]; return { ...p, a: f(p.a), b: p.b && f(p.b), R: p.R && [p.R[0], -p.R[1], -p.R[2]] }; }));
/* 曲がった太さのちがう管を、かたまりの部品で */
const chain = (pts, r0, r1, c, k = .02) => pts.slice(1).map((p, i) => cap(pts[i], p, lerp(r0, r1, i / (pts.length - 1)), lerp(r0, r1, (i + 1) / (pts.length - 1)), c, k));

function prep(p) {
  const o = p.a, m = [Infinity, Infinity, Infinity], M = [-Infinity, -Infinity, -Infinity];
  if (p.t === 0) { p.v = [p.b[0] - o[0], p.b[1] - o[1], p.b[2] - o[2]]; p.l = p.v[0] ** 2 + p.v[1] ** 2 + p.v[2] ** 2 || 1e-9; for (let i = 0; i < 3; i++) { m[i] = Math.min(o[i] - p.r, p.b[i] - p.s); M[i] = Math.max(o[i] + p.r, p.b[i] + p.s); } }
  else { if (p.R) p.m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...p.R)).transpose().elements; const q = p.R ? Math.hypot(...p.r) : 0; for (let i = 0; i < 3; i++) { const e = q || p.r[i]; m[i] = o[i] - e; M[i] = o[i] + e; } }
  p.lo = m; p.hi = M; return p;
}
function sd(p, x, y, z) {
  if (p.t === 0) { x -= p.a[0]; y -= p.a[1]; z -= p.a[2]; const v = p.v; let h = (x * v[0] + y * v[1] + z * v[2]) / p.l; h = h < 0 ? 0 : h > 1 ? 1 : h; x -= v[0] * h; y -= v[1] * h; z -= v[2] * h; return Math.sqrt(x * x + y * y + z * z) - p.r - (p.s - p.r) * h; }
  x -= p.a[0]; y -= p.a[1]; z -= p.a[2]; const r = p.r;
  if (p.m) { const e = p.m, X = e[0] * x + e[4] * y + e[8] * z, Y = e[1] * x + e[5] * y + e[9] * z; z = e[2] * x + e[6] * y + e[10] * z; x = X; y = Y; }
  if (p.t === 1) { const a = x / r[0], b = y / r[1], c = z / r[2], k0 = Math.sqrt(a * a + b * b + c * c), A = a / r[0], B = b / r[1], C = c / r[2], k1 = Math.sqrt(A * A + B * B + C * C); return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1; }
  const q = p.q, X = Math.abs(x) - r[0] + q, Y = Math.abs(y) - r[1] + q, Z = Math.abs(z) - r[2] + q; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - q;
}
const uni = (L, x, y, z) => { let d = 1e9; for (let i = 0; i < L.length; i++) { const e = sd(L[i], x, y, z), k = L[i].k, h = k - Math.abs(d - e); d = h > 0 ? Math.min(d, e) - h * h / (4 * k) : e < d ? e : d; } return d; };

/* かたまり → 網目。cell 細かさ、bump(x,y,z) 表面のでこぼこ、paint(p,n,色)→色、w(p) 覚醒の波がとどく順番 */
function solid(prims, { cell = .03, bump, paint, w, soft = 90 } = {}) {
  prims.forEach(prep); const lo = [0, 1, 2].map(i => Math.min(...prims.map(p => p.lo[i])) - cell * 3), n = [0, 1, 2].map(i => Math.ceil((Math.max(...prims.map(p => p.hi[i])) + cell * 3 - lo[i]) / cell) + 1), [nx, ny, nz] = n, nxy = nx * ny, F = new Float32Array(nxy * nz), B = 6, bn = n.map(v => Math.ceil(v / B)), act = new Array(bn[0] * bn[1] * bn[2]), hd = B * cell * .87 + cell * 2;
  const f = (L, x, y, z) => { const d = uni(L, x, y, z); return bump ? d - bump(x, y, z) : d; };
  for (let c = 0; c < bn[2]; c++) for (let b = 0; b < bn[1]; b++) for (let a = 0; a < bn[0]; a++) {
    const cx = lo[0] + (a + .5) * B * cell, cy = lo[1] + (b + .5) * B * cell, cz = lo[2] + (c + .5) * B * cell, L = prims.filter(p => sd(p, cx, cy, cz) < hd * 1.6 + p.k * 1.5), d = L.length ? uni(L, cx, cy, cz) : 9, skip = !L.length || d < -hd * 1.5; if (!skip) act[a + bn[0] * (b + bn[1] * c)] = L;
    const X = Math.min(nx, (a + 1) * B), Y = Math.min(ny, (b + 1) * B), Z = Math.min(nz, (c + 1) * B);
    for (let z = c * B; z < Z; z++) for (let y = b * B; y < Y; y++) for (let x = a * B; x < X; x++) F[x + nx * y + nxy * z] = skip ? (d > 0 ? 1 : -1) : f(L, lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell);
  }
  const id = new Int32Array(nxy * nz).fill(-1), pos = [], blk = [], idx = [], co = [0, 1, nx, nx + 1, nxy, nxy + 1, nxy + nx, nxy + nx + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const o = x + nx * y + nxy * z; let m = 0; for (let i = 0; i < 8; i++) if (F[o + co[i]] < 0) m |= 1 << i; if (!m || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, q = 0; for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const u = F[o + co[a]], v = F[o + co[b]], t = u / (u - v); sx += lerp(a & 1, b & 1, t); sy += lerp(a >> 1 & 1, b >> 1 & 1, t); sz += lerp(a >> 2, b >> 2, t); q++; }
    id[o] = pos.length / 3; pos.push(lo[0] + (x + sx / q) * cell, lo[1] + (y + sy / q) * cell, lo[2] + (z + sz / q) * cell); blk.push((x / B | 0) + bn[0] * ((y / B | 0) + bn[1] * (z / B | 0)));
    const s = m & 1, quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; s ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
    if (y && z && s !== (m >> 1 & 1)) quad(id[o], id[o - nx], id[o - nx - nxy], id[o - nxy]);
    if (x && z && s !== (m >> 2 & 1)) quad(id[o], id[o - nxy], id[o - nxy - 1], id[o - 1]);
    if (x && y && s !== (m >> 4 & 1)) quad(id[o], id[o - 1], id[o - 1 - nx], id[o - nx]);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), wv = new Float32Array(N), e = cell * .6;
  for (let i = 0; i < N; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], L = act[blk[i]] || prims; let a = f(L, x + e, y, z) - f(L, x - e, y, z), b = f(L, x, y + e, z) - f(L, x, y - e, z), c = f(L, x, y, z + e) - f(L, x, y, z - e); const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; nor.set([a, b, c], i * 3);
    let mn = 1e9; const D = L.map(p => { const d = sd(p, x, y, z); if (d < mn) mn = d; return d; }); let s = 0, C = [0, 0, 0]; L.forEach((p, j) => { const q = Math.exp((mn - D[j]) * soft / cell * .03); s += q; C[0] += p.c[0] * q; C[1] += p.c[1] * q; C[2] += p.c[2] * q; }); C = C.map(v => v / s);
    if (paint) C = hex(paint([x, y, z], [a, b, c], C) || C); col.set(C, i * 3); if (w) wv[i] = w(x, y, z);
  }
  return { pos: new Float32Array(pos), nor, col, wv, idx };
}
/* 細い管（あし・触角・すじ）。pts をなめらかに通る */
function tube(pts, r0, r1, c, { n = 7, seg = 0, w = 0, bend = 0 } = {}) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', bend), S = seg || (pts.length - 1) * 3, pos = [], nor = [], col = [], wv = [], idx = [], C = hex(c), P = V(), T = V(), A = V(), B = V(), up = V(.3, 1, .2).normalize();
  for (let i = 0; i <= S; i++) { const t = i / S; cu.getPoint(t, P); cu.getTangent(t, T); A.crossVectors(T, up).normalize(); B.crossVectors(A, T); const r = lerp(r0, r1, t); for (let j = 0; j < n; j++) { const a = j / n * TAU, x = Math.cos(a), y = Math.sin(a), q = [A.x * x + B.x * y, A.y * x + B.y * y, A.z * x + B.z * y]; pos.push(P.x + q[0] * r, P.y + q[1] * r, P.z + q[2] * r); nor.push(...q); col.push(...C); wv.push(w); if (i < S) { const o = i * n + j, k = i * n + (j + 1) % n; idx.push(o, k, o + n, k, k + n, o + n); } } }
  return { pos, nor, col, wv, idx };
}
const flipX = g => ({ pos: Array.from(g.pos, (v, i) => i % 3 ? v : -v), nor: Array.from(g.nor, (v, i) => i % 3 ? v : -v), col: Array.from(g.col), wv: Array.from(g.wv), idx: g.idx.map((v, i, a) => a[i - i % 3 + [0, 2, 1][i % 3]]) });
const both = l => l.concat(l.map(flipX));
/* いくつかの網目を1つにして、GPUに渡す形にする */
function pack(...gs) {
  gs = gs.flat(); const N = gs.reduce((s, g) => s + g.pos.length / 3, 0), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3), wv = new Float32Array(N), on = new Float32Array(N * 3), idx = new (N > 65535 ? Uint32Array : Uint16Array)(gs.reduce((s, g) => s + g.idx.length, 0)); let o = 0, k = 0;
  for (const g of gs) { pos.set(g.pos, o * 3); nor.set(g.nor, o * 3); col.set(g.col, o * 3); on.set(g.on || g.nor, o * 3); if (g.wv) wv.set(g.wv, o); for (const i of g.idx) idx[k++] = i + o; o += g.pos.length / 3; }
  return { pos, nor, col, on, wv, idx };
}
function toGeo(p) { const G = new THREE.BufferGeometry(), at = (n, a, s) => G.setAttribute(n, new THREE.BufferAttribute(a, s)); at('position', p.pos, 3); at('normal', p.nor, 3); at('col', p.col, 3); at('on', p.on, 3); at('wv', p.wv, 1); G.setIndex(new THREE.BufferAttribute(p.idx, 1)); return G; }
const geo = (...gs) => toGeo(pack(...gs));
/* 角のある箱（機械用）。on は、ふちどりが角で切れないための向き */
function brick(w, h, d, c, x = 0, y = 0, z = 0, tp = 1) {
  const pos = [], nor = [], col = [], on = [], idx = [], C = hex(c), F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  F.forEach(([a, b, e], i) => { const u = a ? [0, 0, -a] : e ? [e, 0, 0] : [1, 0, 0], v = b ? [0, 0, -b] : [0, 1, 0]; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => { const s = [a + u[0] * p + v[0] * q, b + u[1] * p + v[1] * q, e + u[2] * p + v[2] * q], k = s[1] > 0 ? tp : 1; pos.push(x + s[0] * w / 2 * k, y + s[1] * h / 2, z + s[2] * d / 2 * k); nor.push(a, b, e); on.push(s[0] * .577, s[1] * .577, s[2] * .577); col.push(...C); }); const o = i * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  return { pos, nor, col, on, wv: new Array(24).fill(0), idx };
}
/* three の形をそのまま使う（色つき） */
function from(g, c, m) { if (m) g.applyMatrix4(m); const p = g.attributes.position, n = p.count, C = hex(c), col = []; for (let i = 0; i < n; i++) col.push(...C); return { pos: Array.from(p.array), nor: Array.from(g.attributes.normal.array), col, wv: new Array(n).fill(0), idx: g.index ? Array.from(g.index.array) : [...Array(n).keys()] }; }
