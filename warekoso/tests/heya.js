/* node tests/heya.js : 刀・鎧武者・馬の部屋の出入り、映るもの、選択の保存を確かめる */
const open = require('./open.js'); (async () => {
  const { b, p, errs } = await open(), ev = s => p.evaluate(s), ng = []; const ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) ng.push(n); };
  await p.click('#tMake'); await p.waitForFunction('T.G.mode==="edit"'); const pose = await ev('T.G.c.pose'), vis = () => ev('[T.G.B.w.hips.visible,T.G.B.w.sword.visible,T.G.B.h.group.visible].map(Number).join("")');
  ok('支度に3つの部屋', await ev('[...document.querySelectorAll(".room b")].map(b=>b.textContent).join()') === '刀,鎧武者,馬');
  for (const [h, tabs, v, pick] of [['katana', '', '110', 'len'], ['musha', '兜,甲冑,顔', '100', 'hachi'], ['uma', '', '011', 'coat']]) {
    await p.click(`.room[data-h=${h}]`); ok(`${h} タブ`, await ev('[...document.querySelectorAll("#tabs .tab")].map(b=>b.textContent).join()') === tabs); ok(`${h} 映るもの`, await vis() === v || (h === 'uma' && (await vis())[0] === '0' && (await vis())[2] === '1'));
    const a = await ev(`T.G.c.${pick}`); await ev('[...document.querySelectorAll("#ops .op")].find(b=>b.getAttribute("aria-pressed")==="false"&&!b.dataset.lock).click()'); ok(`${h} 選べる`, await ev(`T.G.c.${pick}`) !== a); ok(`${h} 構えは変わらない`, await ev('T.G.c.pose') === pose && await ev(`T.G.B.solo`) === h);
    await p.click('#undo'); ok(`${h} 戻す`, await ev(`T.G.c.${pick}`) === a && await ev('T.G.B.solo') === h); ok(`${h} 出陣ボタンは隠れる`, !await p.isVisible('#eWar')); await p.click('#eBack'); ok(`${h} から戻る`, await ev('T.G.B.solo===""&&T.G.B.pi===T.G.c.pose') && await vis() === '111' && await p.isVisible('#eWar'));
  }
  await b.close(); if (errs.length) ng.push(...errs); console.log(ng.length ? 'NG ' + ng.join() : '全部OK'); process.exit(ng.length ? 1 : 0);
})();
