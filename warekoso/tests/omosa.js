// 重さの見張り：描く量の上限、自動の画質調整、影の描き直し。 node tests/omosa.js
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; };
(async () => {
  const { b, p, errs } = await open({ w: 200, h: 400 }), ev = s => p.evaluate(s); await ev('T.SV.snd=false;window.cnt=()=>{const I=T.renderer.info;I.autoReset=false;I.reset();T.render();return[Math.round(I.render.triangles/1e4),I.render.calls]}');
  for (const i of [0, 1, 2, 3, 4]) { const r = await ev(`(T.setScene(${i}),T.tick(.03),cnt())`); ok(`舞台${i} ${r[0]}万枚 ${r[1]}回`, r[0] < 105 && r[1] < 370); }
  await ev('T.setScene(1)'); const s = await ev('(()=>{T.draw();const I=T.renderer.info,a=[];for(let i=0;i<4;i++){I.reset();T.draw();a.push(I.render.calls)}return a})()'); ok('眺めている間、影は2コマに1回 ' + s, Math.max(...s) - Math.min(...s) > 9 && s[0] === s[2] && s[1] === s[3]);
  /* 速さを偽って、画質の上げ下げを確かめる。fast(q)＝その画質での1コマの時間 */
  const run = (f, n = 600) => ev(`(()=>{const f=${f};T.setQ(0);Object.assign(T.GQ,{n:0,sum:0,base:0,off:0,wait:0,mode:T.G.mode});let ch=0,q=0;for(let i=0;i<${n};i++){T.gauge(f(T.view.q));if(T.view.q!==q){q=T.view.q;ch++}}return[q,ch]})()`);
  let r = await run('q=>16.7'); ok('速い端末はそのまま ' + r, r[0] === 0 && r[1] === 0); r = await run('q=>[40,30,24,17][q]'); ok('重い端末は速くなるまで下げる ' + r, r[0] === 3); r = await run('q=>[30,18,17,16][q]'); ok('足りたら止める ' + r, r[0] === 2 || r[0] === 1);
  r = await run('q=>33.3'); ok('30コマに抑えられた端末は、元の画質に戻して以後さわらない ' + r, r[0] === 0 && r[1] === 2); ok('下げた画質を覚える', await ev('/^[123],/.test(localStorage.getItem("warekoso_q"))'));
  await ev('T.setQ(0);T.SV.snd=false;T.startWar(2,T.MID.gengetsu)'); await p.waitForFunction('T.G.mode==="war"'); await ev('for(let i=0;i<200;i++)T.tick(1/30)'); const w = await ev('cnt()'); ok(`合戦 ${w[0]}万枚 ${w[1]}回`, w[0] < 115 && w[1] < 380); ok('合戦の影は毎コマ', await ev('!T.calm()')); ok('エラーなし ' + errs.join('/'), !errs.length); await b.close();
})();
