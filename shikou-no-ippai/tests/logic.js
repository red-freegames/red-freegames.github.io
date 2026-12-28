// 使い方: node shikou-no-ippai/tests/logic.js  → 味の計算・原価・系統の判定を確かめる（ブラウザ不要）
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b); if (i < 0 || j < 0) throw new Error('見出しが見つからない: ' + a); return h.slice(i, j); };
const src = cut('/* ================= 立体を作る', '/* ================= 描画（WebGL2）') + cut('/* ================= 食材', '/* ================= 画面 =');
const A = new Function(src + ';return{STY,ING,TOP,SPR,BAN,FLOUR,calc,near,styBowl,newBowl,addTop,autoName,comment,mulberry,TRAIT,PART,ALL5,partP,nearP,nearOne,advise,diff,mapXY,MW,MH}')();
let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
const fin = o => JSON.stringify(o, (k, v) => typeof v === 'number' && !isFinite(v) ? 'BAD' : v).includes('BAD') === false;
for (const id in A.TOP) ok(A.SPR[id], '絵がない具: ' + id);
for (const id in A.ING) { const I = A.ING[id]; ok(I.def <= I.max && I.step > 0 && I.yen > 0, '材料の数字: ' + id); }
let lo = 1e9, hi = 0;
for (const s of A.STY) {
  for (const k in s.d) ok(A.ING[k] && s.d[k] <= A.ING[k].max, `${s.n} の ${k} が上限をこえている`);
  for (const k in s.t) ok(A.TOP[k], `${s.n} の ${k} がない`);
  const b = A.styBowl(s), c = A.calc(b), n = A.near(c.v);
  ok(n[0].s === s && n[0].p > 99.9, `${s.n} のお手本が1位にならない（${n[0].s.n}）`); ok(n[1].p < 85, `${s.n} と ${n[1].s.n} が近すぎる ${n[1].p.toFixed(0)}%`);
  ok(fin(c), s.n + ' に数字でない値'); ok(c.total > 120 && c.total < 800, `${s.n} の原価 ${c.total}`); ok(c.salt > .8 && c.salt < 3.6, `${s.n} の塩分 ${c.salt}`); lo = Math.min(lo, c.total); hi = Math.max(hi, c.total);
  ok(Math.abs(c.items.reduce((t, i) => t + i[3], 0) - c.total) < 1, s.n + ' の内訳と合計がちがう');
}
// トッピングなしでも、スープと麺が同じなら系統がわかる
let hit = 0; for (const s of A.STY) { const b = A.styBowl(s); b.t = []; if (A.near(A.calc(b).v)[0].s === s) hit++; } ok(hit >= 38, 'トッピングなしの的中 ' + hit);
// でたらめな一杯でも止まらない
const r = A.mulberry(3), I = Object.keys(A.ING), T = Object.keys(A.TOP); let mx = 0;
for (let k = 0; k < 3000; k++) { const b = A.newBowl(); for (let i = 0; i < r() * 9; i++) { const q = I[r() * I.length | 0]; b.d[q] = A.ING[q].max * r() + .1; } b.fire = r() * 3 | 0; b.h = 1 + (r() * 24 | 0); b.vol = 220 + r() * 220; b.n = { ban: A.BAN[r() * 10 | 0], wave: r() * 4 | 0, flat: r() * 2 | 0, hyd: 26 + r() * 19, flour: r() * 4 | 0, g: 80 + r() * 320, boil: r() * 4 | 0 }; for (let i = 0; i < r() * 12; i++) A.addTop(b, T[r() * T.length | 0]);
  const c = A.calc(b), n = A.near(c.v); mx = Math.max(mx, n[0].p); ok(fin(c) && fin(n[0].p), 'でたらめな一杯で数字でない値'); ok(A.autoName(b, c) && A.comment(b, c, n[0]).length, '名前かひとことが空'); }
// 系統の特徴：全系統に説明があり、5つの値を掛けると全体の近さになる。助言のとおりに直していくと、その系統になる
ok(Object.keys(A.TRAIT).length === A.STY.length, '特徴の数'); let st = 0;
for (const s of A.STY) {
  ok(s.key.length === 3 && s.key.every(k => k.length <= 14), s.n + ' の見分けるポイント'); ok(s.x > 0 && s.x < A.MW && s.y > 0 && s.y < A.MH, s.n + ' が地図の外');
  for (const o of A.STY) if (Math.abs(A.nearOne(o.v, s, A.ALL5) - A.near(o.v).find(q => q.s === s).p) > .01) ok(0, '5つの積が合わない ' + s.n);
  let b = A.newBowl(), p = 0, k = 0; for (; k < 60; k++) { const l = A.advise(b, s, A.ALL5, 1)[0]; if (!l) break; ok(l.p > p, s.n + ' の助言で遠ざかる'); p = l.p; l.f(b); if (p > 97) break; } st = Math.max(st, k); ok(p > 85, `${s.n} は助言どおりでも ${p.toFixed(0)}%`);
  const m = A.mapXY(A.calc(A.styBowl(s))); ok(Math.hypot(m[0] - s.x, m[1] - s.y) < 14, s.n + ' のお手本が地図でずれる');
}
const e = A.newBowl(), ec = A.calc(e); ok(fin(ec) && A.comment(e, ec, A.near(ec.v)[0]).length === 1, '空のどんぶり');
console.log('助言は最多', st, '回で到着'); console.log(ng ? `NG ${ng}件` : 'OK', `系統 ${A.STY.length} / 材料 ${I.length} / 具 ${T.length} / お手本の原価 ¥${lo}〜¥${hi} / 具なしの的中 ${hit} / でたらめの最高 ${mx.toFixed(0)}%`); process.exit(ng ? 1 : 0);
