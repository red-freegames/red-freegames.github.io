// 使い方: node shibou-flag/tests/og.js  → og.jpg を作り直す（太字の日本語フォント Noto Sans JP 900 が要る）
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForTimeout(500);
  const d = await p.evaluate(() => {
    const k = document.createElement('canvas'); k.width = 1200; k.height = 630; const g = k.getContext('2d'), f = '"Noto Sans JP",sans-serif';
    TT.setT(1.3); g.save(); g.translate(-640, 0); TT.paint(g, 1840, 630, { id: 'camp', ph: 'title', t: 9, flags: [{ k: 1 }, { k: 0 }, { k: 0 }, { k: 0 }, { k: 2 }] }); g.restore();
    g.lineJoin = 'round'; g.beginPath(); g.moveTo(524, 352); g.lineTo(440, 330); g.lineTo(524, 300); g.lineWidth = 9; g.strokeStyle = '#241a2e'; g.fillStyle = '#fff';
    g.roundRect(516, 70, 640, 384, 44); g.stroke(); g.fill();
    g.fillStyle = '#241a2e'; g.textAlign = 'center'; g.font = '900 80px ' + f; ['俺、この戦いが', '終わったら', '結婚するんだ'].forEach((t, i) => g.fillText(t, 836, 178 + i * 112));
    g.fillStyle = '#fff'; g.font = '900 38px ' + f; g.fillText('死亡フラグを立てて、生き残れ。', 836, 528);
    g.fillStyle = '#ffcf3f'; g.font = '900 32px ' + f; g.fillText('勇者になれる確率、1.6%', 836, 584);
    return k.toDataURL('image/jpeg', .9);
  });
  fs.writeFileSync(path.resolve(__dirname, '../og.jpg'), Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
