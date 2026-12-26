// 銘品の流れ：物見 → 勝って奪う → 身に着ける → 崩すと銘が外れる → 負けたら顔ぶれはそのまま。 node tests/mei.js
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; };
(async () => {
  const { b, p, errs } = await open({ w: 300, h: 560 }), ev = s => p.evaluate(s);
  ok('25人の敵将は、みな自分の銘品を正しく着けている', await ev('T.MEI.length===25&&T.MEI.every(m=>{const c=T.fix(m.foe);return c[m.k]===m.i&&c.name===m.by[0]})'));
  ok('銘品も共有URLで伝わる', await ev('T.MEI.every(m=>{const c=T.fix(m.foe);return T.encode(T.decode(T.encode(c)))===T.encode(c)&&T.decode(T.encode(c))[m.k]===m.i})'));
  ok('持っていない銘品は使えない', await ev('T.SV.own={},!T.has("sekito")'));
  await p.click('#tMake'); await p.waitForFunction('T.G.mode==="edit"'); await ev('T.G.went="x"'); await p.click('#eWar');
  const ids = await ev('[...document.querySelectorAll(".foe")].map(b=>b.dataset.id)'); ok('物見に敵将が3人 ' + ids, ids.length === 3 && new Set(ids).size === 3);
  await p.click('.foe >> nth=0'); await p.waitForFunction('T.G.go'); await p.mouse.click(150, 200); await p.waitForFunction('T.G.mode==="war"'); ok('儀は押せば飛ばせる・相手は選んだ敵将', await ev('T.W_.mei.id') === ids[0]);
  await ev('T.W_.d=T.W_.L.len;T.finish(false)'); await p.waitForFunction('!document.querySelector("#sheet").hidden'); ok('負けたら奪えず、顔ぶれも同じ', await ev(`!T.has("${ids[0]}")&&T.SV.enc.join()==="${ids}"`));
  await p.click('#sheetB .btn >> nth=0'); await p.waitForFunction('T.G.go'); await p.keyboard.press('Space'); await p.waitForFunction('T.G.mode==="war"'); await ev('T.finish(true)'); await p.waitForFunction('document.querySelector(".loot")'); ok('勝つと蔵に入る', await ev(`T.has("${ids[0]}")&&T.SV.win===1`));
  await p.click('#sheetB .btn >> nth=0'); await p.waitForFunction('T.G.mode==="edit"'); await p.waitForFunction(`T.topMei(T.G.c)&&T.topMei(T.G.c).id==="${ids[0]}"`); ok('奪って身に着けた', true);
  ok('保存される', await ev(`JSON.parse(localStorage.getItem("warekoso-v1")).own["${ids[0]}"]===1`));
  await p.click('#eBack'); await ev('[...document.querySelectorAll(".tab")].find(b=>b.textContent==="蔵").click()'); ok('蔵に25点と極みの3振りが並び、1点だけ開いている', await ev('document.querySelectorAll(".mei").length===28&&document.querySelectorAll(".mei:not([data-lock])").length===1'));
  await ev('T.SV.own.muramasa=1;T.equip(T.MID.muramasa)'); await p.waitForFunction('T.G.c.mk'); const st = await ev('T.epithet(T.G.c)'); ok('二つ名が変わる ' + st, st.includes('妖刀使い'));
  await ev('[...document.querySelectorAll(".tab")].find(b=>b.textContent==="支度").click()'); await p.click('.room[data-h=katana]'); await ev('[...document.querySelectorAll("#ops .op")].find(b=>b.textContent.startsWith("大太刀")).click()'); ok('刀の種類を変えると銘が外れる', await ev('T.G.c.mk===0&&T.G.c.len===2'));
  for (const k of ['len', 'tsuba', 'hachi', 'dou', 'coat', 'mane', 'mk', 'mg', 'mu']) for (const h of ['katana', 'musha', 'uma', '']) await ev(`T.enter("${h}");T.kime("${k}");for(let i=0;i<40;i++)T.tick(.04)`); ok('決めの動きがどの部屋でも終わる', await ev('!T.G.act&&!T.G.B.hk'));
  const mo = await ev('(()=>{const bad=[],cnt={};for(let g=0;g<4000;g++){const own={},k=g%26;T.MEI.slice().sort(()=>Math.random()-.5).slice(0,k).forEach(m=>own[m.id]=1);const e=T.monomi(own,k,g%7);if(new Set(e).size!==3||(k<25&&e.every(i=>own[i])))bad.push(k)}for(const m of T.MEI){const own=Object.fromEntries(T.MEI.filter(x=>x!==m).map(x=>[x.id,1]));for(let i=0;i<50;i++)if(!T.monomi(own,24,0).includes(m.id))bad.push(m.id)}return bad.join()})()'); ok('集めきるまで、持っていない品の将が必ず1人は出る ' + mo, !mo);
  await ev('T.toEdit();T.SV.own=Object.fromEntries(T.MEI.slice(0,24).map(m=>[m.id,1]));T.SV.enc=T.MEI.slice(0,3).map(m=>m.id);T.chooseWar()'); ok('前に保存された顔ぶれが全員奪取ずみなら、選び直す', await ev('document.querySelectorAll(".foe").length===3&&!!document.querySelector(`.foe[data-id=${T.MEI[24].id}]`)'));
  await ev('T.SV.own=Object.fromEntries(T.MEI.map(m=>[m.id,1]));T.SV.enc=null;T.chooseWar()'); ok('全部集めたあとも3人出る', await ev('document.querySelectorAll(".foe").length===3'));
  ok('エラーなし ' + errs.join('/'), !errs.length); await b.close();
})();
