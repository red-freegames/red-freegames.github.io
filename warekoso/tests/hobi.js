// 極みの銘刀：蔵の銘品が15・20・25点で授かる（結果の画面・前から集めていた人・まだの人・共有・保存）。 node tests/hobi.js [画像の出力先]
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; }, out = process.argv[2];
(async () => {
  const { b, p, errs } = await open({ w: 390, h: 780 }), ev = s => p.evaluate(s), own = k => ev(`T.SV.own=Object.fromEntries(T.MEI.slice(0,${k}).map(m=>[m.id,1]));T.SV.hobi={}`), has = () => ev('T.HOB.filter(m=>T.has(m.id)).map(m=>m.id).join()'); let n = 0; const shot = async () => { if (out) { await p.waitForTimeout(500); await p.screenshot({ path: `${out}_${n++}.png` }); } };
  await ev('T.SV.snd=false;T.SV.c=T.fix(T.PRESETS[1].c)');
  for (const [k, w] of [[0, ''], [14, ''], [15, 'nene'], [19, 'nene'], [20, 'nene,gakuhi'], [24, 'nene,gakuhi'], [25, 'nene,gakuhi,musashi']]) { await own(k); ok(`${k}点で ${w || 'なし'}`, await has() === w); }
  ok('大太刀・斬馬刀・二刀流の順', await ev('T.HOB.map(m=>T.ITEM.len.opts[T.fix(m.foe).len].n).join()') === '大太刀,斬馬刀,二刀流');
  ok('専用の奥義と二つ名を持つ', await ev('T.HOB.every(m=>{const c=T.fix(m.foe);return c.mk===m.i&&T.ogOf(c).n===T.OGS[m.id].n&&T.epithet(c).includes(m.ep)})')); ok('共有しても伝わる', await ev('T.HOB.every(m=>{const c=T.decode(T.encode(T.fix(m.foe)));return c.mk===m.i})'));
  ok('敵将は持って出てこない', await ev('(()=>{for(let i=0;i<600;i++){const o=Object.fromEntries(T.MEI.slice(0,i%26).map(m=>[m.id,1]));if(T.monomi(o,i,i%6).some(x=>T.MID[x].need))return false}return true})()'));
  for (const [k, id] of [[14, 'nene'], [19, 'gakuhi'], [24, 'musashi']]) {
    await own(k); await ev(`T.toTitle();T.startWar(0,T.MEI[${k}])`); await p.waitForFunction('T.G.mode==="war"'); await ev('T.finish(true)'); await p.waitForSelector('.loot.hob'); const nm = await ev(`T.MID.${id}.n`);
    ok(`${k + 1}点目を奪うと「${nm}」を授かる`, await ev(`document.querySelectorAll('.loot').length===2&&document.querySelector('.loot.hob b').textContent==='「${nm}」を授かった'&&T.SV.hobi.${id}===1`)); await shot();
    await p.click(`#sheetB .btn >> text="「${nm}」を装備する"`); await p.waitForFunction(`T.G.mode==="edit"&&T.G.c.mk===T.MID.${id}.i`); ok('その場で装備できて、保存される', await ev('JSON.parse(localStorage.getItem("warekoso-v1")).c.mk===T.G.c.mk')); await ev('for(let i=0;i<60;i++)T.tick(.04);T.render()'); await shot();
  }
  await own(3); await ev('T.toTitle();T.startWar(0,T.MEI[3])'); await p.waitForFunction('T.G.mode==="war"'); await ev('T.finish(true)'); await p.waitForSelector('.loot'); ok('途中なら、次に授かる刀と残りの数が出る', await ev('!document.querySelector(".loot.hob")&&document.querySelector("#sheetB").textContent.includes("銘品があと11点で、大太刀「祢々切丸」を授かる")'));
  /* 前から集めていた人 */
  await ev('document.querySelector("#sheet").hidden=true'); await own(21); await ev('T.toTitle()'); ok('前から21点ある人は、HOMEに新着が出る', (await p.textContent('#tKore')).includes('新着')); await shot(); await p.click('#tKore'); ok('2振りが開き、1振りはまだ', await ev('["nene","gakuhi","musashi"].map(i=>+document.querySelector(`#kL .mei[data-id=${i}]`).hasAttribute("data-lock")).join()') === '0,0,1');
  await p.click('#kL .mei[data-id=musashi]'); ok('まだの刀は開かない', !await p.isVisible('#kDet')); for (const i of ['nene', 'gakuhi']) { await p.click(`#kL .mei[data-id=${i}]`); await p.waitForSelector('#kDet:not([hidden])'); await p.click('#kBack'); } await p.click('#kHome'); ok('見たら新着は消える', !(await p.textContent('#tKore')).includes('新着'));
  /* 刀の部屋 */
  await p.click('#tCont'); await p.waitForFunction('T.G.mode==="edit"'); await ev('T.enter("katana")'); await p.waitForTimeout(300); await ev('[...document.querySelectorAll("button")].find(b=>b.offsetParent&&b.textContent===T.ITEM.tsuba.n).click()'); await p.waitForTimeout(300); await shot(); ok('海鼠透かしは、武蔵の大小を授かるまで使えない', await ev('!T.has("musashi")&&[...document.querySelectorAll("#ops .op")].some(b=>b.textContent.includes("海鼠透かし")&&b.textContent.includes("解放"))'));
  ok('エラーなし ' + errs.join('/'), !errs.length); await b.close();
})();
