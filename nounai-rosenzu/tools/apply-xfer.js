// config-<都市>.js の XFER / WALK だけを、既存の data*.js に反映する。
// 時刻表から作り直す（build.js + pool.js）と「今日の5区間」が変わるので、
// 乗り換え・徒歩の分数だけを直すときはこちらを使う。出題（P）と乗車時間は変えない。
// 使い方: node tools/apply-xfer.js [都市...]（省略時は5都市）
const fs = require('fs'), path = require('path');
const cities = process.argv.slice(2).length ? process.argv.slice(2) : ['tokyo', 'osaka', 'nagoya', 'yokohama', 'fukuoka'];
for (const ct of cities) {
  const C = require('./config-' + ct + '.js');
  const file = path.join(__dirname, '../data' + (ct === 'tokyo' ? '' : '-' + ct) + '.js');
  const O = require(file);
  const lid = new Map(C.LINES.map((l, i) => [l[0], i]));
  // 駅名（別名をふくむ）から駅の番号を引く
  const byName = new Map();
  O.N.forEach((n, k) => { byName.set(n[0], k); (n[5] || '').split('・').forEach(a => { if (a && !byName.has(a)) byName.set(a, k) }) });
  let changed = 0, warned = 0;
  const setX = (k, a, b, v) => {
    const o = O.X[k] || (O.X[k] = []), p = a * 100 + b, q = b * 100 + a;
    for (let i = 0; i < o.length; i += 2) if (o[i] === p || o[i] === q) { if (o[i + 1] !== v) { o[i + 1] = v; changed++ } return }
    if (v !== 4) { o.push(p, v); changed++ } // 4分はデフォルトなので書かない（build.js と同じ）
  };
  for (const name in C.XFER) {
    const k = byName.get(name);
    if (k == null) { console.log('!! 駅がない', ct, name); warned++; continue }
    for (const x of C.XFER[name].matchAll(/([A-Za-z0-9]+)-([A-Za-z0-9]+) (\d+)/g)) {
      const a = lid.get(x[1]), b = lid.get(x[2]);
      if (a == null || b == null) { console.log('!! 路線がない', ct, name, x[0]); warned++; continue }
      setX(k, a, b, +x[3]);
    }
  }
  // 徒歩は config の一覧で置きかえる（順序も config どおり）
  const W = C.WALK.map(([a, b, t, x]) => {
    const w = [byName.get(a), byName.get(b), t];
    if (w[0] == null || w[1] == null) { console.log('!! 徒歩の駅がない', ct, a, b); warned++ }
    if (x) { const [l, m] = x.split(':'); w.push(lid.get(l), +m) }
    return w;
  });
  if (JSON.stringify(W) !== JSON.stringify(O.W)) { O.W = W; changed++ }
  fs.writeFileSync(file, '// tools/build.js と tools/pool.js で作ったデータ。手で直さない（作り方は HANDOVER.md）\nvar DATA=' + JSON.stringify(O) + ';\nif(typeof module!=="undefined")module.exports=DATA;\n');
  console.log(ct, '変更', changed, '警告', warned);
}
