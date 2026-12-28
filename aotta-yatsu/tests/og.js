// og.jpg（1200×630）を作る：node aotta-yatsu/tests/og.js（日本語の太字フォント Noto Sans JP が要る）。破片や煙は毎回ばらつくので、よい1枚が出るまで何度か回す。ST=秒 で撮る瞬間、H=手の武器の番号、OUT=ファイル で書き出し先を変えられる。作り直したら og:image の ?v= を上げる
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1.5 });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + path.join(__dirname, '../index.html') + '#test'); await p.waitForFunction(() => window.T_);
  const d = await p.evaluate(ST => {
    const T = T_, G = T.G, W = 1200, H = 630; T.DB.u = T.GBASE[10]; T.DB.hd = 4; T.begin(0); T.startPlay(); G.gift = 1; G.gi = 9; T.step(2);
    // 車をほどよくボコボコにしてから、手の武器（H=番号）で殴った瞬間を撮る
    for (let n = 0; n < 700 && T.J.hp > T.J.max * .5; n++) { T.tick(1 / 30); if (n % 8 === 0) T.press(600); }
    for (let i = 0; i < 90; i++) T.tick(1 / 30);
    T.J.hp = T.J.max * .5; G.cheer = 1; T.equip(ST[1], 1); T.strike(600, 330); T.CSset({ h: 9, az: Math.PI + .1, el: .27, d: 10, ty: 2.55, tx: -1.5, tz: -1 }); T.step(ST[0], 1 / 60); T.draw(1e-4);
    const k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(document.getElementById('gl'), 0, 0, W, H);
    // 右：車内の顔
    g.save(); g.beginPath(); g.moveTo(735, -10); g.lineTo(1210, -10); g.lineTo(1210, 640); g.lineTo(640, 640); g.closePath(); const q = g.createRadialGradient(950, 330, 40, 950, 330, 460); q.addColorStop(0, '#fff0a0'); q.addColorStop(.5, '#ffb81f'); q.addColorStop(1, '#e2421c'); g.fillStyle = q; g.fill(); g.lineWidth = 18; g.strokeStyle = '#21141c'; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); g.clip();
    g.save(); g.translate(950, 330); g.fillStyle = 'rgba(255,255,255,.32)'; for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(700, -60); g.lineTo(700, 60); g.fill(); } g.restore();
    g.translate(955, 318); g.rotate(.07); g.scale(2.05, 2.05); T.faceDraw(g, T.JERK[0].look, T.EXPR.scream, { t: 1.2, dmg: .55 }); g.restore();
    // 題名
    g.save(); g.translate(372, 128); g.rotate(-.055); for (const [s, y, z] of [['煽った奴が', -34, 124], ['悪い！', 104, 150]]) { T.txt(g, s, 0, y, z, '#fff', '#21141c', .34); T.txt(g, s, 0, y, z, '#fff', '#d8261c', .24); } g.restore();
    g.font = '900 36px "Noto Sans JP",sans-serif'; const s = '煽り運転の車を、ボコボコにして返り討ち。', w = g.measureText(s).width; g.fillStyle = '#21141c'; g.beginPath(); g.roundRect(22, 548, w + 44, 62, 14); g.fill(); g.fillStyle = '#ffe14a'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, 44, 580);
    return k.toDataURL('image/jpeg', .9);
  }, [+process.env.ST || .1, +process.env.H || 5]);
  fs.writeFileSync(process.env.OUT || path.join(__dirname, '../og.jpg'), Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
