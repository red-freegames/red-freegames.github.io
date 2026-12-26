// 重さの見張り：描く量の上限、自動の画質調整、影の描き直し。 node tests/omosa.js
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; };
(async () => {
  const { b, p, errs } = await open({ w: 200, h: 400 }), ev = s => p.evaluate(s); await ev('T.SV.snd=false;window.cnt=()=>{const I=T.renderer.info;I.autoReset=false;I.reset();T.render();return[Math.round(I.render.triangles/1e4),I.render.calls]}');
  for (const i of [0, 1, 2, 3, 4]) { const r = await ev(`(T.setScene(${i}),T.tick(.03),cnt())`); ok(`舞台${i} ${r[0]}万枚 ${r[1]}回`, r[0] < 105 && r[1] < 370); }
  await ev('T.setScene(1)'); const s = await ev('(()=>{T.draw();const I=T.renderer.info,a=[];for(let i=0;i<4;i++){I.reset();T.draw();a.push(I.render.calls)}return a})()'); ok('眺めている間、影は2コマに1回 ' + s, Math.max(...s) - Math.min(...s) > 9 && s[0] === s[2] && s[1] === s[3]);
  /* 速さを偽って、画質の上げ下げを確かめる。fast(q)＝その画質での1コマの時間 */
  const run = (f, n = 1500, q0 = 0, k = 'v') => ev(`(()=>{const f=${f},M=T.G.mode,q0=${q0};T.G.mode='${k}'==='w'?'war':'title';T.setQ(q0);Object.assign(T.GQ,{base:0,off:0,wait:0,bad:0,up:0,a:[],k:'${k}',mode:T.G.mode,no:{v:-1,w:-1},good:{v:0,w:0}});let ch=0,q=q0;for(let i=0;i<${n};i++){T.gauge(f(T.view.q,i));if(T.view.q!==q){q=T.view.q;ch++}}T.G.mode=M;return[q,ch]})()`);
  let r = await run('q=>16.7'); ok('速い端末はそのまま ' + r, r[0] === 0 && r[1] === 0); r = await run('q=>[40,30,24,17][q]', 1500, 0, 'w'); ok('合戦：重い端末は速くなるまで下げる ' + r, r[0] === 3); r = await run('q=>[30,18,17,16][q]', 1500, 0, 'w'); ok('合戦：足りたら止める ' + r, r[0] === 2 || r[0] === 1);
  r = await run('q=>33.3', 1500, 0, 'w'); ok('合戦：30コマに抑えられた端末は、元の画質に戻して以後さわらない ' + r, r[0] === 0 && r[1] === 2); ok('下げた画質を覚える', await ev('/^\\d,[123],/.test(localStorage.getItem("warekoso_q2"))'));
  /* 眺める画面：絵を優先し、下がっても戻る */
  r = await run('q=>33.3'); ok('支度：30コマでも画質は落とさない ' + r, r[1] === 0); r = await run('q=>[60,45,34,30][q]'); ok('支度：25コマを切る端末だけ下げる ' + r, r[0] === 2); r = await run('(q,i)=>i%6?17:150'); ok('支度：ときどきの引っかかりでは下げない ' + r, r[1] === 0); r = await run('(q,i)=>i<70?90:17'); ok('支度：出だしだけ遅くても、最後は元の画質 ' + r, r[0] === 0); r = await run('q=>17', 1500, 3); ok('支度：下がっていても、余裕があれば元に戻る ' + r, r[0] === 0 && r[1] === 3); r = await run('q=>[50,20,20,20][q]', 3000, 2); ok('支度：上げて重ければ、あきらめて行き来しない ' + r, r[0] === 1 && r[1] === 3);
  await ev('T.setQ(0);T.SV.snd=false;T.startWar(2,T.MID.gengetsu)'); await p.waitForFunction('T.G.mode==="war"'); await ev('for(let i=0;i<200;i++)T.tick(1/30)'); const w = await ev('cnt()'); ok(`合戦 ${w[0]}万枚 ${w[1]}回`, w[0] < 115 && w[1] < 380); ok('合戦の影は毎コマ', await ev('!T.calm()')); ok('エラーなし ' + errs.join('/'), !errs.length); await b.close();
})();
