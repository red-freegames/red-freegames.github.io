// node reizoko-jigoku/tests/bot.js … ルール部分だけを取り出し、必ず解けることと、辞書のつながりを確かめる
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const { Game, STAGES, LAST, W, PIN, POOL, goods, ways, put } = new Function(html.slice(html.indexOf('/*LOGIC*/'), html.indexOf('/*/LOGIC*/')) + ';return{Game,STAGES,LAST,W,PIN,POOL,goods,ways,put}')();
let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
for (const w of STAGES.flatMap(s => s.q.split(' ')).filter(Boolean)) ok(PIN[w], w + ' のピンチの文がない');
for (const w of POOL) { ok(W[w], w + ' の訳がない'); ok(PIN[w].split('◯').length === 2 && PIN[w].endsWith('！'), w + ' の文の形'); ok(goods(w).length, w + ' を変えられない'); }
for (let i = 1; i < LAST.length; i++) { const [c, to] = LAST[i], from = LAST[i - 1][1]; ok([...Array(from.length + 1)].some((_, k) => put(from, { k: 'in', c, i: k }) === to), from + '→' + to); }
// 設問と正解の全組み合わせ：1文字のちがい・訳・判定が合っていること。訳の変わらない答えがないこと
let pairs = 0;
for (const w of POOL) for (const x of goods(w)) {
  pairs++; const g = new Game(-1, 1); g.word = g.org = w; g.tpl = PIN[w]; const e = g.play({ k: x.k, i: x.i, c: x.c });
  ok(e.t === 'good' && e.to === x.to && e.jt === x.j && e.jf === W[w].j, '組 ' + w + x.to);
  ok(x.to.length === w.length + (x.k === 'in' ? 1 : 0) && x.j !== W[w].j && x.j !== w && (x.to !== 'お' + w || w === 'まけ') && x.to !== 'ご' + w, '元と意味がかぶる ' + w + '→' + x.to);
  ok(w === 'じごく' || x.end, '変わったあとのひとことがない ' + w + '→' + x.to); ok((PIN[w].replace(/！+$/, '。').replace('◯', x.j) + x.end).length <= 36, '文が長い ' + w + '→' + x.to);
}
console.log('設問と正解の組', pairs);
// 検定：5つの難易度から2問ずつ、入れる・入れ替えるが1問ずつ。まちがいは約10点
{ const tier = w => STAGES.findIndex(s => s.q.split(' ').includes(w)) / 8 | 0, seen = new Set;
  for (let s = 1; s <= 300; s++) { const g = new Game(-2, s); g.q.forEach(w => seen.add(w)); if (s <= 40) { const h = new Game(-2, s); let o = ''; while (!h.over) { o += h.hand.length; if (h.n % 3 === 2 && !h.lost.length) h.miss(); else h.play(h.answers()[0]); h.step(); } ok(o === '3333334444', '検定の手札 ' + o); } ok(g.q.map(tier).join('') === '0011223344', '検定の難易度 ' + g.q); for (let k = 0; k < 10; k += 2) ok(g.kd[g.q[k]] !== g.kd[g.q[k + 1]], '検定の2択 ' + g.q[k]); }
  const pt = miss => { const g = new Game(-2, 5); g.t = .2; for (let i = 0; i < miss; i++) ok(g.play({ k: 'in', i: 0, c: 'ぬ' }).t === 'no', 'ぬはNO'); return g.play(g.answers()[0]).pt; }, d = [pt(0) - pt(1), pt(1) - pt(2)]; ok(d.every(x => x === 10 || x === 11), '減点 ' + d); console.log('検定に出る単語', seen.size, '減点', d.join()); }
let deals = 0, two = 0, sw = 0, bad = 0;
for (let st = -1; st < STAGES.length - 1; st++) for (let seed = 1; seed <= 12; seed++) {
  const g = new Game(st, seed); let r = seed * 7919; const R = () => (r = r * 16807 % 2147483647) / 2147483647; let n = 0;
  while (!g.over && n++ < 60) {
    const a = g.answers(); deals++; ok(a.length, `解けない ${g.word} [${g.hand.map(h => h.c)}]`); ok(new Set(g.hand.map(h => h.c)).size === g.hand.length, '同じ文字の手札');
    if (new Set(a.map(x => x.c)).size > 1) two++;
    // べつのピンチの単語を作っても、元の単語と手札のまま。検定では減点もある
    const b = ways(g.word).find(w => w.bad && g.hand.some(h => h.c === w.c));
    if (b && R() < .3) { const w0 = g.word, h0 = g.hand, t0 = g.t, e = g.play({ k: b.k, i: b.i, c: b.c }); ok(e.t === 'worse' && g.word === w0 && g.hand === h0 && g.t > t0, 'べつのピンチで変わった ' + w0 + b.to); bad++; }
    const x = a[R() * a.length | 0]; if (!x) break; if (x.k === 'sw') sw++;
    const e = g.play({ k: x.k, i: x.i, c: x.c }); ok(e.t === 'good', '結果がちがう ' + e.from + e.to); g.step();
  }
  if (st >= 0) ok(g.over === 'win' && g.log.length === g.total, `ステージ${st + 1} が終わらない`);
}
{ const g = new Game(2, 1); for (let i = 0; i < 3; i++) { g.miss(); if (!g.over) g.step(); } ok(g.over === 'lose', '3回で終わる'); const h = new Game(0, 1); ok(h.hand.some(l => l.c === 'く') && h.play({ k: 'in', i: 2, c: 'く' }).to === 'おにく', 'おにく'); }
// 単語力検定：10問ちがうピンチ。すぐ解けば500点、全部のがせば0点
for (let seed = 1; seed <= 200; seed++) for (const good of [1, 0]) { const g = new Game(-2, seed); ok(new Set(g.q).size === 10 && g.q.every(w => PIN[w]), '検定の問題'); let n = 0, kin = 0; while (!g.over && n++ < 20) { const a = g.answers(); ok(a.length, '検定が解けない ' + g.word); if (good) { ok(new Set(a.map(x => x.k)).size === 1, '検定の2択 ' + g.word); kin += a[0].k === 'in'; } if (good) g.play(a[0]); else g.miss(); g.step(); } ok(!good || kin === 5, '検定の追加 ' + kin); ok(n === 10 && g.score() === good * 500, '検定の点 ' + g.score()); }
console.log(`手札 ${deals} 回：正解が2文字以上 ${Math.round(two / deals * 100)}%、入れ替え ${Math.round(sw / deals * 100)}%、べつのピンチ ${bad} 回`);
ok(new Set(STAGES.flatMap(s => s.q.split(' ').filter(Boolean))).size === POOL.length - 1, 'ステージに出ない問題がある');
console.log('ステージ', STAGES.length, ' 単語', Object.keys(W).length, ' ピンチ', POOL.length, ' ことば帳', POOL.reduce((a, s) => a + goods(s).length, 0), ng ? 'NG ' + ng : 'OK'); process.exit(ng ? 1 : 0);
