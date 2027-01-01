// ガチャの出かたの検査：node metamorphormers/tests/odds.js（3Dは使わない。種類数・地域数に合わせて動く）
const fs = require('fs'), path = require('path'), d = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(d, 'main.js'), 'utf8'), life = fs.readFileSync(path.join(d, 'life.js'), 'utf8');
const pick = (s, re) => { const m = s.match(re); if (!m) throw '見つからない ' + re; return m[0]; };
const INDEX = [...life.matchAll(/\{"id":"(\w+)","reg":"([\w*]+)","star":(\d)/g)].map(m => ({ id: m[1], reg: m[2], star: +m[3] }));
const REG = [...life.split('const ATT')[0].matchAll(/\{ id: '(\w+)', n:/g)].map(m => m[1]);
if (!INDEX.length || !REG.length) throw '一覧が読めない';
if (new Set(INDEX.map(l => l.id)).size !== INDEX.length) throw 'idが重複している';
const mk = new Function('DB', 'INDEX', pick(src, /const pool = [^;]+;/) + pick(src, /const WT = [^;]+;/) + pick(src, /function draw1\(r\) \{[\s\S]*?\n\}\n/) + 'return draw1;');
let tot = 0, mx = 0; const N = INDEX.length > 60 ? 300 : 4000;
for (let k = 0; k < N; k++) {
  const DB = { found: {}, dry: 0 }, draw1 = mk(DB, INDEX);
  let n = 0, r = 0;
  while (Object.keys(DB.found).length < INDEX.length) {
    while (r < REG.length - 1 && INDEX.filter(l => l.reg === REG[r]).every(l => DB.found[l.id])) r++;
    const c = draw1(REG[r]);
    if (c.reg !== '*' && c.reg !== REG[r]) throw 'ちがう地域の生き物 ' + c.id;
    if (DB.found[c.id]) throw 'まだ出ていない生き物がいるのに、かぶった ' + c.id;
    DB.dry = c.star === 6 ? 0 : DB.dry + 1; DB.found[c.id] = 1; n++;
    if (n > INDEX.length * 400) throw '終わらない';
  }
  tot += n; mx = Math.max(mx, n);
}
const DB2 = { found: {}, dry: 0 }, draw2 = mk(DB2, INDEX), cnt = {};
for (let i = 0; i < 20000; i++) { const c = draw2(REG[0]); cnt[c.star] = (cnt[c.star] || 0) + 1; }
const stars = Object.entries(cnt).map(([s, c]) => `星${s} ${(c / 200).toFixed(1)}%`).join('　');
console.log(`○ ${INDEX.length}種（${REG.length}地域）そろうまで 平均 ${(tot / N).toFixed(1)} 回　最長 ${mx} 回`);
if (mx !== INDEX.length) throw '種類の数より多く引いている';
const DB3 = { found: Object.fromEntries(INDEX.map(l => [l.id, 1])), dry: 0 }, draw3 = mk(DB3, INDEX); for (let i = 0; i < 500; i++) if (!draw3(REG[i % REG.length])) throw 'そろったあとに引けない';
console.log('  ' + REG[0] + 'の星の出かた：' + stars);
