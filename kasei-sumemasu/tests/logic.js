/* ロジックの検証 */
const K = require('./load.js'), { play, step, PROF } = require('./bot.js'); let bad = 0; const ck = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' => ' + x : '')); if (!c) bad++; };
/* 地図：どの種でも、最初の範囲に氷・鉱石・砂があり、平地が足りる */
let ok = true, minFlat = 99; for (const s of K.SITES) for (let i = 0; i < 150; i++) { const G = K.newGame(K.newMeta(), s.id, i * 31 + 5), n = {}; G.tiles.forEach((t, j) => { if (K.inRange(G, j % K.N, Math.floor(j / K.N))) n[t.t] = (n[t.t] || 0) + 1; }); if (!(n.ice >= 2 && n.ore >= 2 && n.dune >= 2)) ok = false; if (s.id === 'arcadia') minFlat = Math.min(minFlat, n.flat); } ck('どの地図でも最初の範囲に氷・鉱石・砂がある', ok); ck('平地が30マス以上', minFlat >= 30, minFlat);
/* 図面：30種類。条件の数えかたが実際にある */
ck('機械は30種類', K.MACHINES.length === 30); const M = K.newMeta(); let inv = true, last = '';
/* 通しで遊びながら、こわれた値がないか見る */
const runs = []; for (let r = 0; r < 4; r++) { const G = K.newGame(M, K.SITES[r].id, 40 + r), o = PROF.mid; let nx = 0; while (!G.over) { K.tick(M, G, 1 / 60); if (G.q.length || G.day >= nx) { step(M, G, o); nx = G.day + o.every; } const mx = K.cap(G); for (const k of K.RES) if (!(G.s[k] >= 0 && G.s[k] <= Math.max(mx, 160) + 151)) { inv = false; last = k + G.s[k]; } if (K.crewBusy(G) > G.pop) { inv = false; last = 'crew ' + K.crewBusy(G) + '/' + G.pop; } } runs.push(K.result(M, G, true)); }
ck('資源と人数がおかしな値にならない', inv, last); ck('4回あそぶと図面がほぼそろう', Object.keys(M.un).length >= 27, Object.keys(M.un).length); ck('移住可能人数は4つの最小', runs.every(r => r.n === Math.min(...Object.values(r.capc)))); ck('点数は人数×快適度', runs.every(r => r.score === r.n * r.c)); ck('記録が残る', M.runs === 4 && M.hist.length === 4 && M.best.score === Math.max(...runs.map(r => r.score))); console.log('  ' + runs.map(r => K.RANKS[r.rank][0] + ' ' + r.n + '人/' + r.c).join('　'));
/* 図面だけが引き継がれる */
const g2 = K.newGame(M, 'arcadia', 9); ck('次のプレイは資源も建物も最初から', g2.b.length === 1 && g2.pop === 4 && g2.s.metal === 46 && g2.suit === 0); ck('図面は最初から使える', K.avail(M, g2, 'drill') && !K.avail(K.newMeta(), g2, 'drill'));
/* 保存して読みなおしても同じ結果 */
const m1 = K.newMeta(), a = K.newGame(m1, 'arcadia', 3); for (let i = 0; i < 300; i++) K.tick(m1, a, 1 / 100); const c = JSON.parse(JSON.stringify({ m: m1, a })); for (let i = 0; i < 80; i++) { K.tick(m1, a, 1 / 100); K.tick(c.m, c.a, 1 / 100); } ck('保存→再開で同じ進み方', JSON.stringify(a) === JSON.stringify(c.a));
/* できごと：全部の選択肢 */
let e = true; for (const ev of K.EV) ev.o.forEach((o, i) => { const G = K.newGame(K.newMeta(), 'arcadia', 2); for (const k of K.RES) G.s[k] = 100; G.day = 40; G.q.push({ t: 'ev', id: ev.id }); const t = K.answer(G, i); if (typeof t !== 'string' || !t || /undefined|NaN/.test(t) || G.q.length) { e = false; console.log('   ', ev.id, i, t); } }); ck('できごと ' + K.EV.length + '件の全部の選択肢が動く', e);
/* 何もしなくても止まらない。隊員は2人残る */
const mi = K.newMeta(), gi = K.newGame(mi, 'arcadia', 1); while (!gi.over) { K.tick(mi, gi, 1 / 40); while (gi.q.length) step(mi, gi, PROF.idle); } ck('放置しても最後まで進む', gi.pop >= 2 && K.result(mi, gi).rank === 0, gi.pop + '人');
/* 工事の途中で同じ種類の機械に置きかえ */
const mr = K.newMeta(); mr.un.drill = 1; const gr = K.newGame(mr, 'arcadia', 5); let q; for (let i = 0; i < K.N * K.N; i++) if (!K.placeBlock(mr, gr, 'icepit', i % K.N, Math.floor(i / K.N))) { q = [i % K.N, Math.floor(i / K.N)]; break; } K.place(mr, gr, 'icepit', ...q); ck('工事中は置きかえられない', K.place(mr, gr, 'drill', ...q) !== ''); for (let i = 0; i < 60; i++) K.tick(mr, gr, 1 / 60); ck('手作業を機械に置きかえられる', K.place(mr, gr, 'drill', ...q) === '' && K.count(gr, 'icepit') === 0 && K.count(gr, 'drill') === 1);
console.log(bad ? bad + ' 件失敗' : 'すべて成功'); process.exit(bad ? 1 : 0);
