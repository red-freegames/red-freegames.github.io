// node taikyoku-nanpure/tests/rules.js <firebase-database-emulator.jar> … 模擬データベースで、対局のルール（書いてよいもの・いけないもの）を確かめる
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const E = 'http://127.0.0.1:9124', q = (p, s = '') => `${E}/nanpure/${p}.json?ns=demo${s}`; let ng = 0, n = 0; const ok = (c, m) => { n++; if (!c) { ng++; console.log('NG', m); } };
(async () => {
  const j = spawn('java', ['-jar', process.argv[2], '--host', '127.0.0.1', '--port', '9124'], { stdio: 'ignore' });
  try {
    for (let i = 0; ; i++) { try { await fetch(E); break; } catch (e) { if (i > 60) throw Error('模擬サーバーが動かない'); await new Promise(r => setTimeout(r, 300)); } }
    const pr = await fetch(E + '/.settings/rules.json?ns=demo', { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: fs.readFileSync(path.resolve(__dirname, '../../reizoko-hell/ranking/database.rules.json')) }); ok(pr.ok, 'ルール ' + await pr.text());
    const TS = { '.sv': 'timestamp' }, W = async (p, v, m = 'PUT') => { const r = await fetch(q(p, '&x-http-method-override=' + m), { method: 'POST', body: JSON.stringify(v) }); return r.ok ? await r.json() : null; }, G = async (p, s) => { const r = await fetch(q(p, s)); return r.ok ? { v: await r.json() } : null; }, own = (p, v) => fetch(q(p), { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) });
    const A = 'A'.repeat(20), B = 'B'.repeat(20), F = 'ABC234', room = x => ({ at: TS, lv: 1, h: { n: 'たろう' }, ...x }), bd = '0'.repeat(81), mv = x => ({ p: 0, c: 3, d: 5, t: 290000, at: TS, ...x });
    const a = await W('r/' + A, room()); ok(a && typeof a.at === 'number', '部屋を立てる'); ok(await W('r/' + F, room({ lv: 2 })), '友だちの部屋');
    for (const [m, p, v] of [['長さのちがう番号', 'r/ABC', room()], ['変な難しさ', 'r/' + B, room({ lv: 3 })], ['名前が長い', 'r/' + B, room({ h: { n: 'あ'.repeat(17) } })], ['余計な項目', 'r/' + B, room({ zz: 1 })], ['時刻のうそ', 'r/' + B, room({ at: 5 })], ['上書き', 'r/' + A, room()], ['ない部屋に入る', 'r/' + B + '/g', { n: 'x' }], ['ない部屋の待合室', 'lobby/' + B, { at: TS, c: 1 }], ['順番のうそ', 'lobby/' + A, { at: TS, c: 1 }], ['相手がいないのに盤面', 'r/' + A + '/s/k0', { b: bd, f: 0, at: TS }]]) ok(!(await W(p, v)), '通ってはいけない：' + m);
    ok(await W('lobby/' + A, { at: TS, c: a.at }), '待合室に出る'); ok(await W('lobby/' + A, { at: TS, c: a.at }), '待合室を更新'); ok((await G('lobby', '&orderBy="at"&limitToLast=20'))?.v[A], '待合室を見る'); ok(!(await G('lobby')), '待合室を無制限に見る'); await W('lobby/' + A, null, 'DELETE'); ok((await G('lobby', '&orderBy="at"&limitToLast=20')).v?.[A], '待っている人を他人が消せない');
    ok(await W('r/' + A + '/g', { n: 'はなこ' }), '入る'); ok(!(await W('r/' + A + '/g', { n: 'よこどり' })), '2人目は入れない'); ok(!(await W('r/' + A + '/g', null, 'DELETE')), '席を消せない'); ok(!(await W('lobby/' + A, { at: TS, c: a.at })), '埋まった部屋は待合室に出せない'); await W('lobby/' + A, null, 'DELETE'); ok(!(await G('lobby', '&orderBy="at"&limitToLast=20')).v, '埋まったら待合室から消せる');
    ok(!(await W('r/' + A + '/l/k0/m100', mv())), '盤面の前に記録'); ok(await W('r/' + A + '/s/k0', { b: bd, f: 0, at: TS }), '盤面'); ok(!(await W('r/' + A + '/s/k0', { b: bd, f: 1, at: TS })), '盤面の書きかえ');
    const m = await W('r/' + A + '/l/k0/m100', mv()); ok(m && typeof m.at === 'number' && m.c === 3, '記録'); ok(!(await W('r/' + A + '/l/k0/m100', mv({ d: 6 }))), '記録の書きかえ'); ok(!(await W('r/' + A + '/l/k0/m100', null, 'DELETE')), '記録を消す');
    for (const [k, v] of [['マスの外', mv({ c: 81 })], ['10を入れる', mv({ d: 10 })], ['小数', mv({ t: 1.5 })], ['マイナスの時間', mv({ t: -1 })], ['3人目', mv({ p: 2 })], ['変な終わり方', { p: 0, x: 'win', t: 0, at: TS }], ['余計な項目', mv({ s: 'x' })], ['時刻なし', { p: 0, c: 1, d: 1, t: 1 }]]) ok(!(await W('r/' + A + '/l/k0/m101', v)), '通ってはいけない：' + k);
    ok(!(await W('r/' + A + '/l/k0/m999', mv())), '変な番号の記録'); ok(await W('r/' + A + '/l/k0/m101', { p: 1, x: 'quit', t: 5, at: TS }), '投了');
    ok(await W('r/' + A + '/p/h', TS), '生存の知らせ'); ok(await W('r/' + A + '/p/h', TS), '生存の知らせ2'); ok(!(await W('r/' + A + '/p/q', TS)), '3人目の知らせ'); ok(!(await W('r/' + A + '/p/h', 5)), '知らせの時刻のうそ'); ok(await W('r/' + A + '/w/k1/h', true), 'もう一局'); ok(!(await W('r/' + A + '/h', { n: 'かえる' })), '名前の書きかえ'); ok(!(await W('r/' + A + '/lv', 0)), '難しさの書きかえ');
    ok((await G('r/' + A))?.v.g.n === 'はなこ', '部屋を見る'); ok(!(await G('r')), '全部の部屋を見る'); ok(!(await G('r', '&orderBy="at"&limitToFirst=3')), '部屋の一覧'); ok(!(await W('r/' + A, null, 'DELETE')) && (await G('r/' + A)).v, '途中の部屋を消せない');
    await own('r/' + B, { at: Date.now() - 9e7, lv: 0, h: { n: '古い' } }); await W('r/' + B, null, 'DELETE'); ok(!(await G('r/' + B)).v, '古い部屋を消す');
    ok(await W('r/' + A + '/z/h', true), '出る'); await W('r/' + A, null, 'DELETE'); ok((await G('r/' + A)).v, '片方だけでは消えない'); await W('r/' + A + '/z/g', true); await W('r/' + A, null, 'DELETE'); ok(!(await G('r/' + A)).v, '2人とも出たら消せる');
    ok(!(await fetch(E + '/.json?ns=demo')).ok, '全部読む');
  } catch (e) { ok(0, e.message); }
  j.kill(); console.log(ng ? 'NG ' + ng : 'OK ' + n); process.exit(ng ? 1 : 0);
})();
