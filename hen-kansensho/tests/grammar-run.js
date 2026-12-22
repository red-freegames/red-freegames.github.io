// 使い方: node tests/grammar-run.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
eval(src.match(/<script>([\s\S]*?)<\/script>/)[1] + ';globalThis.X={analyze}');
const cases = require('./grammar.js');
let ok = 0; const miss = [];
for (const [q, exp, k, maxTh] of cases) {
  const a = X.analyze(q), p = a.parts[0];
  const good = p && exp.split('|').includes(p.id) && (!k || p.k === k) && (maxTh == null || a.p.th <= maxTh);
  if (good) ok++; else miss.push(`  ${q} → ${p ? p.id + (p.k && /suki|kirai|miru|kataru|atsume/.test(p.id) ? '(' + p.k + ')' : '') : '未対応'} th${a.p.th}  期待:${exp}${k ? '(' + k + ')' : ''}${maxTh != null ? ' th≤' + maxTh : ''}  [${a.parts.map(x => x.id + (x.role !== 'pred' ? ':' + x.role : '')).join(',')}]`);
}
console.log(`文法 正解率 ${ok}/${cases.length} = ${(ok / cases.length * 100).toFixed(1)}%`);
console.log(miss.join('\n'));
if (process.argv.includes('--strict') && ok / cases.length < 0.95) process.exit(1);
