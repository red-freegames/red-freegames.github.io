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
ok(play('しりとりが終わらない').S.global === play('しりとりが終わらない').S.global, '同じ入力→同じ結果（未対応入力）');
const mx = play('人類を滅亡させる爆発'); ok(mx.e.id === 'soku' && mx.S.day <= 15, '脅威MAX→早期撲滅 day' + mx.S.day + ' ' + (mx.S.global * 100).toFixed(2) + '%');
const pc = play('平和を愛するようになる'); ok(pc.e.id === 'heiwa', '平和系→平和エンド ' + (pc.S.global * 100).toFixed(1) + '%');
ok(play('ゾンビっぽく笑いが止まらない').e.id === 'kaimetsu', '脅威高×感染高→壊滅エンドに届く');
ok(play('ゾンビっぽくなる').e.id !== 'kaimetsu', '脅威高だけでは壊滅しない');
ok(play('猫語しか話せなくなる').e.id === 'oogiri', '変な症状→大喜利エンド');
ok(play('家から出たくない').e.id === 'muhuu', '感染力が低い→誰も気づかないエンド');
ok(play('少し眠くなる').e.id === 'chuto', '弱い症状→中途半端エンド');
ok(!analyze('しりとりが終わらない').matched, '未対応入力はフォールバック');
const cmb = analyze('笑いながら踊る'); ok(cmb.parts.length === 2, '合成：' + cmb.parts.map(p => p.id).join('+'));
ok(analyze('眠れない').parts[0].neg && !analyze('褒めずにいられない').parts[0].neg && !analyze('猫語しか話せなくなる').parts[0].neg && analyze('笑いが止まらない').parts[0].int, '否定・「しか」・強調の判定');
// 地域性
const rk = s => cultureRank(cultureOf(analyze(s)));
ok(rk('アニメしか見なくなる').easy[0].r.id === 'jp', '地域性：アニメ→日本が一番広がりやすい');
ok(rk('サンバを踊りたくなる').easy[0].r.id === 'la', '地域性：サンバ→中南米が一番');
ok(rk('お酒が止まらない').hard.r.id === 'me', '地域性：お酒→中東が一番広がりにくい');
ok(rk('お酒が飲めなくなる').easy[0].r.id === 'me', '地域性：「お酒が飲めない」は中東で逆に広がりやすい');
ok(JSON.stringify(cultureOf(analyze('しりとりが終わらない')).aff) === JSON.stringify(cultureOf(analyze('しりとりが終わらない')).aff), '地域性：未対応入力も同じ入力→同じ相性');
{ const S = makeSim(analyze('アニメしか見なくなる')).run(); ok(S.half[0] && S.half[0] <= Math.min(...S.half.filter(Boolean)), '地域性：アニメは日本で最初に半数を超える'); }
{ const S = makeSim(analyze('ゾンビっぽく笑いが止まらない')).run(); ok(S.closed.some(Boolean) && S.log.some(l => /張り紙/.test(l.text)), '脅威度が高いと国境を閉じる'); }
// 危険ワードの誤爆
ok(analyze('呪文を唱える').p.th < 30 && analyze('毒舌になる').p.th < 30 && analyze('気の毒になる').p.th < 30, '「呪文」「毒舌」「気の毒」は物騒あつかいしない');
const ids = new Set(); CATS.forEach(c => { ok(!ids.has(c.id), 'id重複なし ' + c.id) || 0; ids.add(c.id); });
if (ng) { console.log('FAIL', ng); process.exit(1); } else console.log('LOGIC OK');
