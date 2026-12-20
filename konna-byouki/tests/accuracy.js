// 症状解釈の正解率。使い方: node tests/accuracy.js [-v]
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
eval(src.match(/<script>([\s\S]*?)<\/script>/)[1] + ';globalThis.X={CATS,analyze}');
const corpus = require(process.argv.includes('--holdout') ? './holdout.js' : './corpus.js');
const ids = new Set(X.CATS.map(c => c.id));
let ok = 0; const miss = [];
for (const [q, exp, neg] of corpus) {
  const a = X.analyze(q), p = a.parts[0];
  const want = exp.split('|');
  want.forEach(w => { if (!ids.has(w)) miss.push(`  (未定義カテゴリ ${w})`); });
  const good = p && want.includes(p.id) && !!p.neg === !!neg;
  if (good) ok++; else miss.push(`  ${q} → ${p ? p.id + (p.neg ? '(否定)' : '') : '未対応'}  期待:${exp}${neg ? '(否定)' : ''}  [${a.parts.map(x => x.id).join(',')}]`);
}
console.log(`正解率 ${ok}/${corpus.length} = ${(ok / corpus.length * 100).toFixed(1)}%  カテゴリ数 ${X.CATS.length}`);
console.log([...new Set(miss)].join('\n'));
if (process.argv.includes('--strict') && ok / corpus.length < 0.97) process.exit(1);
