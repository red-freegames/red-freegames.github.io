// og.jpg（1200×630）を作る：THREE_JS=three.min.jsの場所 node sonomama-ugokuna/tests/og.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  if (process.env.THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ path: process.env.THREE_JS, contentType: 'text/javascript' }));
  await p.goto('file://' + path.join(__dirname, '../index.html')); await p.waitForFunction(() => window.GAME && GAME.G.mode === 'title');
  await p.evaluate(() => { const { G, B } = GAME; G.hold = 1; GAME.begin(8, true); GAME.cut(); GAME.punch(G.st.E[0], -Math.PI / 2 + .06); for (let i = 0; i < 300 && (G.cur || G.cmds.length); i++) GAME.step(1 / 60); GAME.release(); for (let i = 0; i < 900 && !(G.mode === 'resolve' && G.sim && G.sim.t > .62); i++) GAME.step(1 / 60);
    const { cam } = GAME; cam.clearViewOffset(); cam.fov = 40; cam.aspect = 1200 / 630; cam.position.set(-1.1, 3.1, 9.6); cam.lookAt(-1.5, 1.75, -3); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); GAME.ren.render(GAME.scene, cam);
    const s = document.createElement('style'); s.textContent = 'body>*:not(#cv):not(#og){display:none!important}#og{position:fixed;inset:0;font-family:"Reggae One";color:#fff;background:linear-gradient(90deg,#1a0f0ccc,#1a0f0c66 38%,#1a0f0c00 62%)}#og b{position:absolute;left:46px;top:128px;font:400 132px/1.12 "Reggae One";-webkit-text-stroke:18px #1a0f0c;paint-order:stroke fill}#og p{position:absolute;left:50px;bottom:52px;margin:0;font:400 38px/1.4 "Reggae One";background:#d8321f;padding:8px 22px;border-radius:6px}'; document.head.append(s); const o = document.createElement('div'); o.id = 'og'; o.innerHTML = '<b>そのまま<br>動くな</b><p>一人殴って、全員ぶっ飛ばせ。</p>'; document.body.append(o); });
  await p.waitForTimeout(600); await p.screenshot({ path: path.join(__dirname, '../og.jpg'), type: 'jpeg', quality: 86 }); await b.close();
})();
