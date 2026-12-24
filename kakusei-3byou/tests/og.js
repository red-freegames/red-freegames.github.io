// 使い方: node kakusei-3byou/tests/og.js  → og.png を作り直す
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForTimeout(300);
  const d = await p.evaluate(() => {
    T.G.hair = 0; const k = document.createElement('canvas'); k.width = 1200; k.height = 630; const c = k.getContext('2d');
    c.save(); T.titleArt(c, 1200, 630, -1); c.restore();
    txt('覚醒まであと3秒', 600, 420, 132, '#fff', { c, min: 1, st: 26, mw: 1120 });
    txt('ピンチになるほど強くなる。ただし、押してから3秒かかる。', 600, 555, 38, '#fff6e4', { c, st: 12, mw: 1120 });
    return k.toDataURL('image/png');
  });
  fs.writeFileSync(path.resolve(__dirname, '../og.png'), Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
