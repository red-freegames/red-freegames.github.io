// 解釈エンジンとバランスの数値確認。使い方: node tests/logic.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const b0 = src.match(/<script>([\s\S]*?)<\/script>/)[1];
eval(b0 + ';globalThis.X={CATS,analyze,makeSim,judge,REG,cultureOf,cultureRank}');
const { CATS, analyze, makeSim, judge, REG, cultureOf, cultureRank } = X;
let ng = 0; const ok = (c, m) => { console.log((c ? 'OK ' : 'NG ') + m); if (!c) ng++; };
ok(CATS.length >= 80, 'カテゴリ数 ' + CATS.length + ' >= 80');
const play = s => { const a = analyze(s); const S = makeSim(a).run(); return { a, S, e: judge(a, S) }; };
const A = JSON.stringify(analyze('笑いが止まらない').p), B = JSON.stringify(analyze('笑いが止まらない').p);
ok(A === B, '同じ入力→同じパラメータ ' + A);
ok(play('ぬか漬けが終わらない').S.global === play('ぬか漬けが終わらない').S.global, '同じ入力→同じ結果（未対応入力）');
for (const q of ['人類を滅亡させる爆発', '咳をすると死ぬ', 'ぬか漬けが終わらない', 'しいたけが止まらない']) { const r = play(q); ok(r.S.day === 100, '毎回100日目まで流す ' + q + ' day' + r.S.day); }
const mx = play('人類を滅亡させる爆発'); ok(mx.e.id === 'soku' && mx.S.vacDay <= 15 && mx.S.day === 100, '脅威MAX→早期撲滅 vacDay' + mx.S.vacDay + ' ' + (mx.S.global * 100).toFixed(2) + '%');
const pc = play('平和を愛するようになる'); ok(pc.e.id === 'heiwa', '平和系→平和エンド ' + (pc.S.global * 100).toFixed(1) + '%');
ok(play('ゾンビっぽく笑いが止まらない').e.id === 'kaimetsu', '脅威高×感染高→壊滅エンドに届く');
ok(play('ゾンビっぽくなる').e.id !== 'kaimetsu', '脅威高だけでは壊滅しない');
ok(play('猫語しか話せなくなる').e.id === 'oogiri', '変な症状→大喜利エンド');
ok(play('家から出たくない').e.id === 'muhuu', '感染力が低い→誰も気づかないエンド');
ok(['muhuu', 'chuto'].includes(play('少し眠くなる').e.id) && play('少し眠くなる').S.global < 0.3, '弱い症状→あまり広がらない');
ok(play('笑いが止まらない').S.global < 0.95 && play('笑いが止まらない').S.global > 0.5, '感染しづらさ：強い症状でも世界の95%には届かない ' + (play('笑いが止まらない').S.global * 100).toFixed(0) + '%');
ok(play('猫が好き').S.global < 0.7, '感染しづらさ：ふつうの症状は7割未満');
ok(!analyze('ぬか漬けが終わらない').matched, '未対応入力はフォールバック');
const cmb = analyze('笑いながら踊る'); ok(cmb.parts.length === 2, '合成：' + cmb.parts.map(p => p.id).join('+'));
ok(analyze('眠れない').parts[0].neg && !analyze('褒めずにいられない').parts[0].neg && !analyze('猫語しか話せなくなる').parts[0].neg && analyze('笑いが止まらない').parts[0].int, '否定・「しか」・強調の判定');
// 文として返す（主語を残す・未対応でも自然な文に）
{ const st = q => analyze(q).stShort;
  ok(st('上司がカピバラに見える') === '上司がカピバラに見えるようになった', '見える：主語を残す ' + st('上司がカピバラに見える'));
  ok(st('猫にモテる') === '猫にモテモテになった', 'モテる相手を残す ' + st('猫にモテる'));
  ok(st('影が勝手に動く') === '影が勝手に動くようになった', '未対応でも自然な文 ' + st('影が勝手に動く'));
  ok(st('地図が読めなくなる') === '地図が読めなくなった', '未対応：〜なくなる→〜なくなった ' + st('地図が読めなくなる'));
  ok(st('怒ると湯気が出る') === '怒ると、湯気が出るようになった', '出てくる物 ' + st('怒ると湯気が出る'));
  ok(st('ぬか漬け') === '「ぬか漬け」状態になった', '名詞だけなら「〜」状態 ' + st('ぬか漬け')); }
// 地域性
const rk = s => cultureRank(cultureOf(analyze(s)));
ok(rk('アニメしか見なくなる').easy[0].r.id === 'jp', '地域性：アニメ→日本が一番広がりやすい');
ok(rk('サンバを踊りたくなる').easy[0].r.id === 'la', '地域性：サンバ→中南米が一番');
ok(rk('お酒が止まらない').hard.r.id === 'me', '地域性：お酒→中東が一番広がりにくい');
ok(rk('お酒が飲めなくなる').easy[0].r.id === 'me', '地域性：「お酒が飲めない」は中東で逆に広がりやすい');
ok(JSON.stringify(cultureOf(analyze('ぬか漬けが終わらない')).aff) === JSON.stringify(cultureOf(analyze('ぬか漬けが終わらない')).aff), '地域性：未対応入力も同じ入力→同じ相性');
{ const S = makeSim(analyze('アニメしか見なくなる')).run(); ok(S.half[0] && S.half[0] <= Math.min(...S.half.filter(Boolean)), '地域性：アニメは日本で最初に半数を超える'); }
{ const S = makeSim(analyze('ゾンビっぽく笑いが止まらない')).run(); ok(S.closed.some(Boolean) && S.log.some(l => /張り紙/.test(l.text)), '脅威度が高いと国境を閉じる'); }
// 危険ワードの誤爆
ok(analyze('呪文を唱える').p.th < 30 && analyze('毒舌になる').p.th < 30 && analyze('気の毒になる').p.th < 30, '「呪文」「毒舌」「気の毒」は物騒あつかいしない');
// 文の構造（時間差・潜伏）
const ph = q => { const a = analyze(q); return (a.phases || []).map(f => f.latent ? 'latent' + f.from : (f.a ? f.a.parts[0].id : a.parts[0].id) + '@' + f.from).join('>'); };
const phLat = q => analyze(q).latent || 0;
ok(ph('笑いが止まらなくなった後にゾンビになる') === 'warai@0>zombie@10', '構造：「AのあとにB」→2段階 ' + ph('笑いが止まらなくなった後にゾンビになる'));
ok(ph('笑いが止まらなくなって5日後にゾンビになる') === 'warai@0>zombie@5', '構造：「A、5日後にB」');
ok(ph('笑いが止まらない→眠くなる→ゾンビになる').split('>').length === 3, '構造：矢印で3段階');
ok(phLat('7日間潜伏してゾンビになる') === 7 && phLat('三日後に踊り出す') === 3 && phLat('1週間たつと猫になる') === 7 && phLat('潜伏期間が長い猫') === 21, '構造：潜伏期間（数字・漢数字・週・「長い」）');
ok(phLat('1年後に猫になる') === 40, '構造：長すぎる期間は40日にちぢめる');
['一目惚れしてしまう', '金曜になると踊り出す', '布団から出られない', '笑いながら踊る', 'だんだん眠くなる'].forEach(q => ok((analyze(q).phases || []).length === 1, '構造：1段階のまま ' + q));
{ const a = analyze('20日潜伏してから人類を滅亡させる'), S = makeSim(a); for (let d = 0; d < 20; d++) S.step(); ok(S.vac === 0, '潜伏中はワクチン開発が始まらない'); }
ok(play('笑いが止まらなくなって40日後に人類を滅亡させる').e.id === 'kaimetsu', '時間差作戦：笑いで広げてから物騒に→壊滅');
ok(play('笑いが止まらなくなって5日後に人類を滅亡させる').e.id === 'soku', '時間差が短すぎると撲滅される');
// ブラック系：単体でも0%では終わらず、工夫すると壊滅、潜伏＋うつりやすい症状で完全制覇（かくしエンド）
{ const d = play('死ぬ'); ok(d.S.global > 0.05 && d.e.id !== 'kaimetsu', 'ブラック単体：0%で終わらないが壊滅もしない ' + (d.S.global * 100).toFixed(1) + '%'); }
ok(play('咳をすると死ぬ').e.id === 'kaimetsu' && play('30日間潜伏して咳をすると死ぬ').e.id === 'kaimetsu', 'ブラック＋工夫→壊滅エンド');
{ const k = play('40日間潜伏して咳をすると死ぬ'); ok(k.e.id === 'kanzen' && k.S.global >= 0.985, '潜伏＋うつりやすい症状→完全制覇エンド ' + (k.S.global * 100).toFixed(1) + '%'); }
ok(play('40日間潜伏して死ぬ').e.id !== 'kanzen', '潜伏だけでは完全制覇しない');
{ const a = analyze('20日間潜伏して笑う'), S = makeSim(a); for (let d = 0; d < 20; d++) S.step(); ok(S.global > 0 && S.vac === 0, '潜伏中は気づかれずワクチンも進まない'); }
// 表記ゆれ
ok(analyze('ねむーい').parts[0].id === 'nemuru' && analyze('わらいがとまらな〜い').parts[0].int, '表記ゆれ：のばし棒・波線');
ok(!analyze('人類を滅亡させる').parts.some(p => p.id === 'kaimono'), '「させる」を「セール」と読まない');
ok(analyze('😂').parts[0].id === 'warai', '絵文字だけでも読める');
// 称号
{ const qs = ['笑いが止まらない', '平和を愛するようになる', 'ゾンビっぽく笑いが止まらない', '人類を滅亡させる', '家から出たくない', 'しりとりが終わらない', '7日間潜伏してゾンビになる'];
  ok(qs.every(q => { const a = play(q).e.title, b = play(q).e.title; return a && a === b; }), '称号：同じ入力→同じ称号');
  const all = new Set(); CATS.slice(0, 60).forEach(c => all.add(play(c.kw[0] + 'が止まらない').e.title)); ok(all.size >= 30, '称号のバリエーション ' + all.size + '種（60入力）'); }
// 文法の読み取り
{ const g = require('./grammar.js'); let n = 0; g.forEach(([q, exp, k, maxTh]) => { const a = analyze(q), p = a.parts[0]; if (p && exp.split('|').includes(p.id) && (!k || p.k === k) && (maxTh == null || a.p.th <= maxTh)) n++; }); ok(n / g.length >= 0.95, '文法の読み取り ' + n + '/' + g.length); }
ok(analyze('爆弾が好きになる').p.th <= 20 && analyze('ゾンビが好き').parts[0].id === 'suki', '「Xが好き」はXの症状に引っぱられない');
// 地域の環境：人口密度が低いと遅く、衛生が悪いと速い
{ const a = analyze('笑いが止まらない'), S = makeSim(a).run(), H = id => S.half[REG.findIndex(r => r.id === id)] || 999;
  ok(H('sa') < H('eu') && H('af') < H('na') && H('oc') > H('jp'), '人口密度・衛生で広がる速さが変わる sa' + H('sa') + ' eu' + H('eu') + ' af' + H('af') + ' na' + H('na') + ' oc' + H('oc') + ' jp' + H('jp')); }
// 表示する感染率は「一度でも感染した人」なので、途中で下がらない
{ let okm = true; ['咳が止まらなくなって30日後に死ぬ', '死ぬ', '笑いが止まらない', '20日間潜伏して死ぬ'].forEach(q => { const S = makeSim(analyze(q)); let p = S.global; while (!S.done) { S.step(); if (S.global < p - 1e-12 || S.i.some((x, k) => x < S.now[k] - 1e-12)) okm = false; p = S.global; } }); ok(okm, '感染率は途中で下がらない'); }
const ids = new Set(); CATS.forEach(c => { ok(!ids.has(c.id), 'id重複なし ' + c.id) || 0; ids.add(c.id); });
if (ng) { console.log('FAIL', ng); process.exit(1); } else console.log('LOGIC OK');
