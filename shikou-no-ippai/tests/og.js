// 使い方: node shikou-no-ippai/tests/og.js  → og.jpg を作り直す（書体を読むのでネット接続が要る）。作り直したら og:image の ?v= を上げる
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 900, height: 630 } });
  await p.route(/googlesyndication|googletagmanager/, r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForFunction(() => window.TT);
  const d = await p.evaluate(async () => {
    await Promise.all([document.fonts.load('100px "Yuji Boku"', '至高の一杯'), document.fonts.load('700 30px "BIZ UDPGothic"', '原価近い味系統')]); TT.still();
    const s = TT.STY.find(s => s.id === 'chuka'), t = TT.styBowl(s); t.t = []; for (const i of ['hourensou', 'nori', 'nori', 'bara', 'bara', 'egg', 'menma', 'naruto', 'negi']) TT.addTop(t, i); TT.G.b = t; TT.G.reach = 2; TT.refresh();
    const k = document.createElement('canvas'); k.width = 1200; k.height = 630; const g = k.getContext('2d');
    // どんぶりは2倍で撮って縮める（ふちをなめらかに）
    g.imageSmoothingQuality = 'high'; g.drawImage(TT.photo(2400, 1260, { f: 4.35, ox: -.02, oy: .24, pitch: .82 }), 0, 0, 1200, 630); TT.steamOn(g, 1200, 630, 3.1, .5, 1.4);
    const w = 236, h = 214; for (let i = 0; i < 5; i++) { const x = i * 241; g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = '#1c2b5d'; g.fillRect(x, 16, w, h); g.restore(); const l = g.createLinearGradient(x, 0, x + w, 0); l.addColorStop(0, 'rgba(0,0,0,.24)'); l.addColorStop(.18, 'rgba(0,0,0,0)'); l.addColorStop(.48, 'rgba(255,255,255,.08)'); l.addColorStop(.8, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = l; g.fillRect(x, 16, w, h); g.fillStyle = '#fffdf3'; g.font = '400 176px "Yuji Boku"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('至高の一杯'[i], x + w / 2, 128); }
    const l = g.createLinearGradient(0, 0, 0, 22); l.addColorStop(0, '#a87b46'); l.addColorStop(1, '#5e3c1c'); g.fillStyle = l; g.fillRect(0, 6, 1200, 18);
    return k.toDataURL('image/jpeg', .9);
  });
  fs.writeFileSync(path.resolve(__dirname, '../og.jpg'), Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
