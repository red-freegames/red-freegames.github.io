// 奪ったあとの画面・相手選びの「戻る」・銘の選択の印・コレクション。 node tests/kore.js [a|b]（a＝流れ、b＝28点を全部開く）
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; };
const flow = async () => {
  const { b, p, errs } = await open({ w: 900, h: 560 }), ev = s => p.evaluate(s), txt = s => ev(`document.querySelector('${s}').textContent`), vis = s => p.isVisible(s);
  /* 横に広い画面：部品を変えたら、銘刀の欄の印も外れる */
  await ev('T.SV.snd=false;T.SV.own={muramasa:1};T.SV.c=T.fix(T.PRESETS[1].c);T.toTitle()'); await p.click('#tCont'); await p.click('.room[data-h=katana]'); const on = () => ev('[...document.querySelectorAll("#ops .mei[aria-pressed=true]")].map(b=>b.dataset.id).join()+"/"+[...document.querySelectorAll("#ops .fx")].filter(b=>b.textContent.includes("着用中")).length');
  await p.click('.mei[data-id=muramasa]'); await p.waitForFunction('T.G.c.mk'); ok('銘刀を着けると印が付く', await on() === 'muramasa/1');
  const same = () => ev('T.ITEMS.every(it=>[...document.querySelectorAll("#ops .grp")].filter(g=>g.querySelector("h3")&&g.querySelector("h3").textContent===it.n&&!it.mei&&!it.text).every(g=>[...g.querySelectorAll(".op")].every((b,i)=>(b.getAttribute("aria-pressed")==="true")===(T.G.c[it.k]===i))))');
  ok('ほかの欄の印も今の姿と同じ', await same()); await ev('[...document.querySelectorAll("#ops .grp")].find(g=>g.querySelector("h3").textContent===T.ITEM.hamon.n).querySelectorAll(".op")[0].click()'); ok('刃文を変えると銘が外れ、印も外れる ' + await on(), await ev('T.G.c.mk===0') && await on() === '/0' && await same());
  await p.click('#undo'); ok('「戻す」で銘も印も戻る', await ev('T.G.c.mk>0') && await on() === 'muramasa/1');
  /* 合戦 → 奪う → 相手選び → 戻る */
  await ev('T.startWar(0,T.MID.raikiri)'); await p.waitForFunction('T.G.mode==="war"'); await ev('T.finish(true)'); await p.waitForSelector('.loot'); ok('「○○」を奪った ' + await txt('.loot b'), await txt('.loot b') === '「雷切」を奪った' && await txt('#sheetB .btn') === '今すぐ装備する');
  const pt = await ev('T.SV.pt'), next = () => p.click('#sheetB .btn >> text="次の敵将を探す"');
  await next(); ok('相手選びが出る', await ev('document.querySelectorAll(".foe").length===3')); await p.click('#sheetB .btn >> text="戻る"'); ok('「戻る」で結果の画面へ', await vis('.loot') && await ev('T.G.mode==="war"'));
  await next(); await p.mouse.click(8, 300); ok('外側を押しても結果の画面へ', await vis('.loot')); await p.mouse.click(8, 300); ok('結果の画面は外側を押しても閉じない・武功は増えない', await vis('.loot') && await ev('T.SV.pt') === pt);
  await p.click('#sheetB .btn >> text="今すぐ装備する"'); await p.waitForFunction('T.G.mode==="edit"&&T.G.c.mk===T.MID.raikiri.i'); ok('今すぐ装備できる', await ev('!document.querySelector("#eBack").hidden') && await on() === 'raikiri/1');
  await p.click('#eBack'); await p.click('#eWar'); await p.click('#sheetB .btn >> text="やめる"'); ok('支度からの「やめる」は支度のまま', await ev('T.G.mode==="edit"') && !await vis('#sheet'));
  await ev('T.startWar(0,T.MID.taro)'); await p.waitForFunction('T.G.mode==="war"'); await ev('T.finish(false)'); await p.waitForSelector('#sheetB .btn'); await p.click('#sheetB .btn >> text="相手を選び直す"'); await p.click('#sheetB .btn >> text="戻る"'); ok('負けたあとも結果へ戻る', await vis('#sheetB .big')); await p.click('#sheetB .btn >> text="HOME"');
  /* コレクション */
  ok('HOMEに数が出る', await txt('#tKore') === 'コレクション2 / 25'); await p.click('#tKore'); ok('25点と極みの3振りが並び、2点だけ開いている', await ev('document.querySelectorAll("#kL .mei").length===28&&document.querySelectorAll("#kL .mei:not([data-lock])").length===2'));
  await p.click('#kL .mei[data-lock] >> nth=0'); ok('持っていない物は開かない', !await vis('#kDet')); await p.click('#kL .mei[data-id=muramasa]'); await p.waitForSelector('#kDet:not([hidden])'); ok('刀だけが映る', await ev('!!T.KS()&&!T.G.B.root.visible'));
  await p.click('#kNext'); await p.waitForFunction('document.querySelector("#kD h2").textContent==="雷切"'); ok('装備中は押せない', await ev('document.querySelector("#kWear").disabled')); await p.click('#kNext'); await p.waitForFunction('document.querySelector("#kD h2").textContent==="妖刀 村正"'); await p.click('#kBack'); ok('一覧へ戻る', await vis('#kList') && await ev('!T.KS()&&T.G.B.root.visible')); await p.click('#kHome'); ok('HOMEへ戻る', await ev('T.G.mode==="title"&&T.G.B.root.visible&&T.G.B.c===T.G.c&&T.G.B.w.hips.visible&&T.G.B.h.group.visible'));
  await p.click('#tKore'); await p.click('#kL .mei[data-id=muramasa]'); await p.waitForSelector('#kDet:not([hidden])'); await p.click('#kWear'); await p.waitForFunction('T.G.mode==="edit"&&T.G.c.mk===T.MID.muramasa.i'); ok('コレクションからも装備できる', await ev('T.G.B.root.visible&&!T.KS()&&T.SV.c.mk===T.MID.muramasa.i'));
  ok('エラーなし ' + errs.join('/'), !errs.length); await b.close();
};
const all = async () => {
  const { b, p, errs } = await open({ w: 200, h: 400 }), ev = s => p.evaluate(s); await ev('T.SV.snd=false;T.SV.own=Object.fromEntries(T.MEI.map(m=>[m.id,1]));T.toTitle();T.toKore()');
  ok('28点すべてに解説がある', await ev('Object.keys(T.YURAI).length===28&&[...T.MEI,...T.HOB].every(m=>{const y=T.YURAI[m.id];return y&&y.r.length>1&&y.a.length>30&&y.b.length>30})'));
  const go = () => ev(`(async()=>{const bad=[];for(const m of [...T.MEI,...T.HOB]){const q=performance.now();await T.koShow(m);for(const x of document.querySelectorAll('#kV button')){x.click();for(let i=0;i<4;i++)T.tick(.05)}const d=document.querySelector('#kD');if(document.querySelector('#kD h2').textContent!==m.n||![T.CM.d,T.CM.t.x,T.CM.t.y,T.CM.t.z,T.CM.az].every(isFinite)||d.scrollWidth>d.clientWidth)bad.push(m.id)}T.render();return[bad.join(),T.renderer.info.memory.geometries]})()`);
  const a = await go(), c = await go(); ok('28点とも開ける ' + a[0], !a[0] && !c[0]); ok(`二周しても形が溜まらない ${a[1]}→${c[1]}`, c[1] - a[1] < 12); ok('エラーなし ' + errs.join('/'), !errs.length); await b.close();
};
(async () => { const k = process.argv[2]; if (k !== 'b') await flow(); if (k !== 'a') await all(); })();
