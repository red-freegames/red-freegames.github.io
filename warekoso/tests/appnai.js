// アプリ内のブラウザで起きること：古い低画質の記録、出だしのもたつき、大きさの変化の知らせなし、3Dの強制停止。 node tests/appnai.js
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; };
(async () => {
  const { b, p, errs } = await open({ w: 240, h: 420, dpr: 3 }), ev = s => p.evaluate(s);
  await ev('localStorage.setItem("warekoso_q","3,"+Date.now());T.SV.snd=false;T.SV.c=T.fix(T.PRESETS[2].c);localStorage.setItem("warekoso-v1",JSON.stringify(T.SV))'); await p.reload(); await p.waitForFunction('window.T&&T.G.mode==="title"', null, { timeout: 60000 }); ok('前の版が覚えた低い画質は捨てる', await ev('T.view.q===0&&T.view.dpr===2&&!localStorage.getItem("warekoso_q")'));
  await ev('T.hold=1;T.setQ(3)'); ok('いちばん下げても、支度は画面1点に1.25画素', await ev('T.view.dpr===1.25')); await ev('T.setQ(2)'); ok('2段下げても、光のにじみは残る', await ev('T.bloom.enabled')); await ev('T.setQ(0)');
  await ev('addEventListener("resize",e=>e.isTrusted&&e.stopImmediatePropagation(),true);T.view.W=100;T.view.H=100;T.hold=1'); await p.waitForFunction('T.cam.aspect>.5&&T.cam.aspect<.6', null, { timeout: 20000 }); ok('ずれた大きさに気づく合図が出る', true);
  await ev('window.old=1;T.renderer.getContext().getExtension("WEBGL_lose_context").loseContext()'); await p.waitForFunction('!window.old&&window.T&&T.G.mode==="title"', null, { timeout: 60000 }); ok('3Dが止められたら自動で開き直し、画質を下げ、武将も残る', await ev('T.view.q===1&&T.G.c.name===T.PRESETS[2].c.name'));
  await p.waitForTimeout(500); await ev('window.old=1;T.renderer.getContext().getExtension("WEBGL_lose_context").loseContext()'); await p.waitForTimeout(2500); ok('続けて止まったら、開き直しを繰り返さず知らせる', await ev('window.old===1&&document.body.textContent.includes("ページを開き直してください")'));
  const er = errs.filter(e => !/context/i.test(e)); ok('エラーなし ' + er.join('/'), !er.length); await b.close();
})();
