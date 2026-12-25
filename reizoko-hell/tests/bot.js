// node reizoko-hell/tests/bot.js … ルール部分だけを取り出して自動プレイし、難しさと、進めなくなる場面がないかを見る
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const src = html.slice(html.indexOf('/*LOGIC*/'), html.indexOf('/*/LOGIC*/'));
const { Game, STAGES, W, POOL, SRC, recipes, FAM, AZ, PL } = new Function(src + ';return{Game,STAGES,W,POOL,SRC,recipes,FAM,AZ,PL}')();
let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
for (const c of AZ) ok(FAM[c], c + ' の当たりかたがない');
for (const w of STAGES.flatMap(s => [...s.q.split(' '), s.b]).concat(POOL)) if (w) { ok(W[w] && W[w].f === '-', w + ' が悪い言葉になっていない'); ok(w === 'STARTLING' || w.length < 8, w + ' が長い'); }
{ // 手で決めた手順
  const g = new Game(0, 1), w = g.words[0]; ok(g.hand[0].c === 'I', '最初の手札'); g.throwAt(0, w.x + 3); ok(g.conv[0].to === 'MONEY', 'MONKEY−K');
  const h = new Game(1, 1); h.words = []; const b = h.put('BEAR', 3); h.hand = h.mk('SDTIO'); h.insertAt(0, b, 4); ok(h.words.filter(x => h.str(x) === 'BEAR').length === 2, 'Sでふえる');
  h.insertAt(h.hand.findIndex(l => l.c === 'D'), b, 4); ok(h.conv.some(c => c.to === 'BEARD'), 'BEAR+D');
  const z = new Game(9, 1), s = z.words[0]; z.hand = z.mk('TIIII'); z.throwAt(0, s.x + 4); ok(z.str(s) === 'STARTLING', '最終ボスはまとめてはがれない');
}
function run(st, skill, seed) {
  const g = new Game(st, seed); let r = seed * 7919 % 2147483647, n = 0; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
  while (!g.over && n++ < 300) {
    const m = g.moves(); if (!m.length) { g.redraw(); continue; }
    const th = m.filter(x => x.k === 'th' && x.v < 95), c = R() < skill || !th.length ? m[0] : th[R() * Math.min(8, th.length) | 0];
    c.k === 'in' ? g.insertAt(c.hi, c.w, c.g) : g.throwAt(c.hi, c.c);
    const rows = g.words.map(w => w.r); ok(new Set(rows).size === rows.length, '同じ段に2語'); for (const w of g.words) ok(w.x >= 0 && w.x + w.ls.length <= 9, 'はみ出し');
  }
  ok(g.over, `終わらない ステージ${st + 1} seed${seed}`); return g;
}
console.log('うまさ | ステージ1〜10の勝率(%) | 夜ふかし：進んだ手数/点（中央値）');
for (const sk of [1, .5, .15, 0]) {
  const l = STAGES.map((_, s) => { let w = 0; for (let i = 1; i <= 24; i++) w += run(s, sk, i * 31 + s).over === 'win'; return Math.round(w / 24 * 100); });
  const e = []; for (let i = 1; i <= 9; i++) { const g = run(-1, sk, i); e.push([g.turn, g.score]); } e.sort((a, b) => a[1] - b[1]);
  if (sk === 1) ok(l.every(x => x === 100), 'うまい人が負ける'); console.log(sk, '|', l.join(' '), '|', e[4].join('/'));
}
console.log('単語', Object.keys(W).length, ' ことば帳', SRC.reduce((a, s) => a + recipes(s).length, 0), ng ? 'NG ' + ng : 'OK'); process.exit(ng ? 1 : 0);
