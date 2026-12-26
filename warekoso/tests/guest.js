// 共有URLの流れ：友達の武将が出る → 戦う → 自分の武将を作る／壊れたURL／元に戻す。 node guest.js
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; };
(async () => {
  const a = await open(), code = await a.p.evaluate('T.encode(T.fix({...T.PRESETS[5].c,name:"試し斬り丸"}))'); console.log(code); await a.b.close();
  const g = await open({ hash: '&b=' + code }), txt = s => g.p.evaluate(q => document.querySelector(q).textContent, s);
  ok('友達の名前が出る', (await txt('#guest')).includes('試し斬り丸')); ok('友達の装備で表示', await g.p.evaluate(`T.encode(T.G.c)===${JSON.stringify(code)}`));
  if (process.argv[2]) { await g.p.evaluate('T.CM.k=1e6;T.tick(.03);T.render()'); await g.p.screenshot({ path: process.argv[2] }); }
  await g.p.click('#tWar'); ok('敵将として名指し', (await txt('#sheetB')).includes('試し斬り丸'));
  await g.p.click('#sheetB .btn >> nth=0'); await g.p.waitForFunction('T.G.mode==="war"'); ok('敵将＝友達、自分は別', await g.p.evaluate('T.W_.fc.name==="試し斬り丸"&&T.G.c.name!=="試し斬り丸"'));
  await g.p.click('#wQuit'); ok('退却で編集へ', await g.p.evaluate('T.G.mode==="edit"'));
  await g.p.click('.room[data-h=musha]'); const k = await g.p.evaluate('T.encode(T.G.c)'); await g.p.evaluate('[...document.querySelectorAll("#ops .op")].find(b=>b.getAttribute("aria-pressed")!=="true"&&!b.disabled).click()'); await g.p.waitForTimeout(300);
  ok('変更が反映', k !== await g.p.evaluate('T.encode(T.G.c)')); await g.p.click('#undo'); await g.p.waitForTimeout(300); ok('戻すで元どおり', k === await g.p.evaluate('T.encode(T.G.c)')); ok('エラーなし ' + g.errs.join('/'), !g.errs.length); await g.b.close();
  const x = await open({ hash: '&b=1zzzz!!' }); ok('壊れたURLでも始まる', await x.p.evaluate('!T.G.guest&&T.G.mode==="title"')); await x.b.close();
})();
