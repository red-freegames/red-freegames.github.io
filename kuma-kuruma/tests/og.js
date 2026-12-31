// node kuma-kuruma/tests/og.js … og.png（1200×630）と kentei/og.png を作り直す
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForTimeout(300);
  const u = await p.evaluate(() => {
    TT.setDPR(1); const c = TT.mkc(1200, 630), g = c.getContext('2d'); TT.scene(g, 1200, 630, 0, 1200, 630, 0, true);
    const s = 270; TT.letter(g, 'く', 270, 262, s, -.1); TT.letter(g, 'ま', 930, 262, s, .08); TT.letter(g, 'る', 600, 150, s * .9, -.05); TT.lab(g, '熊が来た！', 600, 424, 40, '#d8322f', '#fff');
    g.strokeStyle = '#d8322f'; g.lineWidth = 12; g.beginPath(); g.moveTo(570, 306); g.lineTo(600, 336); g.lineTo(630, 306); g.stroke();
    g.fillStyle = '#fffdf3'; g.fillRect(0, 478, 1200, 152); g.textBaseline = 'middle'; g.font = '900 62px ' + TT.FONT; let x = 40; for (const [s, c] of [['くま', '#d8322f'], ['が来た。', '#1c2436'], ['「る」', '#c27c00'], ['を足した。', '#1c2436']]) { g.fillStyle = c; g.fillText(s, x, 556); x += g.measureText(s).width; } g.fillStyle = '#1c2436';
    g.textAlign = 'right'; g.font = '700 25px ' + TT.FONT; g.fillText('1文字で、', 1164, 538); g.fillText('ピンチを乗り切れ', 1164, 574);
    return c.toDataURL('image/png');
  });
  // 検定のリンク用（kentei/og.png）
  const k = await p.evaluate(async () => { await TT.fonts(); return TT.cert({ name: 'あなたの名前', score: null }).toDataURL('image/png'); });
  require('fs').writeFileSync(path.resolve(__dirname, '../kentei/og.png'), Buffer.from(k.split(',')[1], 'base64'));
  require('fs').writeFileSync(path.resolve(__dirname, '../og.png'), Buffer.from(u.split(',')[1], 'base64')); await b.close(); console.log('og.png');
})();
