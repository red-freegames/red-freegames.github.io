// 二つ名を自分で付ける：入力・保存・共有・空にすると自動・変な文字。 node tests/futatsuna.js [画像の出力先]
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; }, out = process.argv[2];
(async () => {
  const { b, p, errs } = await open({ w: 390, h: 780 }), ev = s => p.evaluate(s), inp = 'input[aria-label="二つ名"]', set = async v => { await p.fill(inp, v); await p.press(inp, 'Enter'); await p.waitForTimeout(400); };
  let n = 0; const shot = async () => { if (out) { await ev('T.render()'); await p.screenshot({ path: `${out}_${n++}.png` }); } };
  await ev('T.SV.snd=false;T.SV.c=T.fix(T.PRESETS[1].c);T.toTitle()'); const old = await ev('T.encode(T.SV.c)'); ok('二つ名なしのURLは、これまでと同じ形', old.split('.').length === 3 && await ev(`T.decode("${old}").ep===""`));
  await p.click('#tCont'); await ev('[...document.querySelectorAll(".tab")].find(b=>b.textContent==="名乗り").click()'); const auto = await ev('T.epithet(T.G.c)'); ok('はじめは空で、自動の二つ名が薄く見える ' + auto, await p.inputValue(inp) === '' && await p.getAttribute(inp, 'placeholder') === auto); await shot();
  await set('西国一の暴れん坊'); ok('入力した二つ名になる', await ev('T.epithet(T.G.c)') === '西国一の暴れん坊' && (await p.textContent('#who')).startsWith('西国一の暴れん坊')); await shot();
  ok('保存される', await ev('JSON.parse(localStorage.getItem("warekoso-v1")).c.ep') === '西国一の暴れん坊'); ok('リンクでも伝わる', await ev('T.epithet(T.decode(T.encode(T.G.c)))') === '西国一の暴れん坊');
  await ev('[...document.querySelectorAll(".tab")].find(b=>b.textContent==="支度").click()'); await p.click('.room[data-h=katana]'); await ev('[...document.querySelectorAll("#ops .op")].find(b=>b.getAttribute("aria-pressed")==="false"&&!b.dataset.lock).click()'); ok('装備を変えても残る', await ev('T.G.c.ep') === '西国一の暴れん坊');
  await ev('T.SV.own.muramasa=1;T.equip(T.MID.muramasa)'); await p.waitForFunction('T.G.c.mk'); ok('銘刀を着けても残る', await ev('T.epithet(T.G.c)') === '西国一の暴れん坊'); await p.click('#eBack'); await ev('[...document.querySelectorAll(".tab")].find(b=>b.textContent==="名乗り").click()');
  await set('一二三四五六七八九十百千'); ok('10文字で切る', await p.inputValue(inp) === '一二三四五六七八九十'); await ev('T.toFuda()'); await p.waitForFunction('T.G.mode==="fuda"&&document.querySelector("#fImg").src', null, { timeout: 20000 }); await p.waitForTimeout(500); if (out) await p.screenshot({ path: `${out}_${n++}.png` });
  await ev('T.toEdit();[...document.querySelectorAll(".tab")].find(b=>b.textContent==="名乗り").click()'); await set('<img src=x.%'); ok('記号もただの文字として扱う', await ev('T.epithet(T.decode(T.encode(T.G.c)))') === '<img src=x' && await ev('!document.querySelector("#who img")')); await set('a.b%&#c'); ok('区切りの記号が入ってもリンクが壊れない', await ev('T.decode(T.encode(T.G.c)).ep') === 'a.b%&#c');
  await set('   '); ok('空白だけなら自動に戻る', await ev('T.G.c.ep===""&&T.epithet(T.G.c).length>1')); await ev(`document.querySelector('${inp}').parentElement.querySelector('button').click()`); await p.waitForTimeout(400); const r = await p.inputValue(inp); ok('おまかせ ' + r, r.length > 2 && await ev('T.epithet(T.G.c)') === r);
  await ev('document.querySelector("#undo").click()'); ok('「戻す」で戻る', await ev('T.G.c.ep===""')); await p.waitForTimeout(300);
  /* 名乗りの映像と、受け取った人の画面 */
  await set('一二三四五六七八九十'); await ev('T.hold=0;void T.nanori()'); await p.waitForFunction('document.querySelector("#nm small")&&document.querySelector("#nm").textContent.length>10', null, { timeout: 40000 }); await p.waitForTimeout(2500); if (out) await p.screenshot({ path: `${out}_${n++}.png` }); ok('名乗りに出る', (await p.textContent('#nm small')) === '一二三四五六七八九十');
  const code = await ev('T.encode(T.G.c)'); ok('エラーなし ' + errs.join('/'), !errs.length); await b.close();
  const g = await open({ hash: '&b=' + code }); ok('受け取った人のHOMEに出る', (await g.p.textContent('#guest')).startsWith('一二三四五六七八九十')); if (out) await g.p.screenshot({ path: `${out}_${n++}.png` }); await g.b.close();
})();
