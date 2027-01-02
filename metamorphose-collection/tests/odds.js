// ガチャの出かたの検査：node metamorphose-collection/tests/odds.js（3Dは使わない。種類数・地域数に合わせて動く）
const fs = require('fs'), path = require('path'), d = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(d, 'main.js'), 'utf8'), life = fs.readFileSync(path.join(d, 'life.js'), 'utf8');
const pick = (s, re) => { const m = s.match(re); if (!m) throw '見つからない ' + re; return m[0]; };
const INDEX = [...life.matchAll(/\{"id":"(\w+)","reg":"([\w*]+)","star":(\d)/g)].map(m => ({ id: m[1], reg: m[2], star: +m[3] }));
const REG = [...life.split('const ATT')[0].matchAll(/\{ id: '(\w+)', n:/g)].map(m => m[1]);
if (!INDEX.length || !REG.length) throw '一覧が読めない';
if (new Set(INDEX.map(l => l.id)).size !== INDEX.length) throw 'idが重複している';
const mk = new Function('DB', 'INDEX', pick(src, /const pool = [^;]+;/) + pick(src, /function draw1\(r\) \{[\s\S]*?\n\}\n/) + 'return draw1;');
let tot = 0, mx = 0; const N = INDEX.length > 60 ? 300 : 4000;
for (let k = 0; k < N; k++) {
  const DB = { found: {} }, draw1 = mk(DB, INDEX);
  let n = 0, r = 0;
  while (Object.keys(DB.found).length < INDEX.length) {
    while (r < REG.length - 1 && INDEX.filter(l => l.reg === REG[r]).every(l => DB.found[l.id])) r++;
    const c = draw1(REG[r]);
    if (c.reg !== '*' && c.reg !== REG[r]) throw 'ちがう地域の生き物 ' + c.id;
    if (DB.found[c.id]) throw 'まだ出ていない生き物がいるのに、かぶった ' + c.id;
    DB.found[c.id] = 1; n++;
    if (n > INDEX.length * 400) throw '終わらない';
  }
  tot += n; mx = Math.max(mx, n);
}
const DB2 = { found: {} }, draw2 = mk(DB2, INDEX), cnt = {};
for (let i = 0; i < 20000; i++) { const c = draw2(REG[0]); cnt[c.star] = (cnt[c.star] || 0) + 1; }
const stars = Object.entries(cnt).map(([s, c]) => `星${s} ${(c / 200).toFixed(1)}%`).join('　');
console.log(`○ ${INDEX.length}種（${REG.length}地域）そろうまで 平均 ${(tot / N).toFixed(1)} 回　最長 ${mx} 回`);
if (mx !== INDEX.length) throw '種類の数より多く引いている';
const DB3 = { found: Object.fromEntries(INDEX.map(l => [l.id, 1])) }, draw3 = mk(DB3, INDEX); for (let i = 0; i < 500; i++) if (!draw3(REG[i % REG.length])) throw 'そろったあとに引けない';
console.log('  ' + REG[0] + 'の星の出かた：' + stars);
/* 星6が最後に固まらないか：地域ごとに、星6が出た順番の平均（0=最初、1=最後）と、最後の3回が全部星6になる割合 */
for (const r of REG) { const P = INDEX.filter(l => l.reg === r), k6 = P.filter(l => l.star === 6).length; if (!k6) continue; let s = 0, c = 0, t3 = 0; const T = 4000; for (let k = 0; k < T; k++) { const D = { found: {} }, dr = mk(D, INDEX), o = []; for (let i = 0; i <= P.length; i++) { const x = dr(r); D.found[x.id] = 1; o.push(x.star); } o.forEach((v, i) => { if (v === 6) { s += i / (o.length - 1); c++; } }); if (o.slice(-3).every(v => v === 6)) t3++; } const m = s / c; console.log(`  ${r}：星6は${k6}種　出る順番の平均 ${m.toFixed(2)}　最後が3連続で星6 ${(t3 / T * 100).toFixed(2)}%`); if (Math.abs(m - .5) > .03) throw '星6の出る順番がかたよっている ' + r; }
/* 全地域から引いても、かぶらずに全種そろう */
{ const D = { found: {} }, dr = mk(D, INDEX); for (let i = 0; i < INDEX.length; i++) { const c = dr('all'); if (D.found[c.id]) throw '全地域でかぶった ' + c.id; D.found[c.id] = 1; } console.log('○ 全地域から：かぶりなしで全種そろう'); }
