// og.jpg を作る。 node og.js
const open = require('./open.js'), path = require('path');
(async () => { const { b, p } = await open({ w: 1200, h: 630 });
  const d = await p.evaluate(async () => { const c = T.fix({ ...T.PRESETS[0].c }); T.show('edit'); T.G.c = c; await T.fonts(c); await document.fonts.load('400 120px "Yuji Syuku"', 'やあ我こそは'); T.build(c); for (let i = 0; i < 24; i++) T.tick(1 / 30);
    const s = T.snap(1200, 630, 2, { t: T.V(0, 1.76, .1), az: -.8, el: .03, d: 7.5, dx: 170 }), [o, x] = T.cv(1200, 630); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, 1200, 630);
    const g = x.createLinearGradient(1200, 0, 560, 0); g.addColorStop(0, 'rgba(6,8,18,.82)'); g.addColorStop(1, 'rgba(6,8,18,0)'); x.fillStyle = g; x.fillRect(0, 0, 1200, 630); x.shadowColor = '#000'; x.shadowBlur = 18;
    T.vtext(x, 'やあやあ', 1030, 48, 124, '#fbf3e2'); T.vtext(x, '我こそは', 885, 92, 124, '#fbf3e2'); return o.toDataURL('image/jpeg', .88); });
  require('fs').writeFileSync(path.join(__dirname, '../og.jpg'), Buffer.from(d.split(',')[1], 'base64')); await b.close(); })();
