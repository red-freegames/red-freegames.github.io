// node reizoko-hell/tests/og.js … og.png（1200×630）と kentei/og.png を作り直す
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForTimeout(300);
  const u = await p.evaluate(() => {
    TT.setDPR(1); const c = TT.mkc(1200, 630), g = c.getContext('2d'); TT.scene(g, 1200, 630, 0, 1200, 630, 0, true);
    const s = 250, u = s * .88, y = 262; [...'HELL'].forEach((ch, i) => TT.letter(g, ch, 150 + i * u, y + [8, -10, 9, -6][i], s, [-.1, .08, -.06, .11][i])); TT.lab(g, '地獄に落ちた！', 150 + 1.5 * u, 424, 40, '#d8322f', '#fff');
    TT.letter(g, 'O', 1052, 236, s * 1.06, 0); g.strokeStyle = '#d8322f'; g.lineWidth = 12; g.beginPath(); for (const [x, y] of [[912, 262]]) { g.moveTo(x + 26, y - 26); g.lineTo(x, y); g.lineTo(x + 26, y + 26); } g.stroke();
    g.fillStyle = '#fffdf3'; g.fillRect(0, 478, 1200, 152); g.textBaseline = 'middle'; g.fillStyle = '#1c2436'; g.font = '900 62px ' + TT.FONT; g.fillText('冷蔵庫に', 44, 556); const w = g.measureText('冷蔵庫に').width; g.fillStyle = '#d8322f'; g.font = '900 78px ' + TT.FONT; g.fillText('HELL', 54 + w, 553); const v = g.measureText('HELL').width; g.fillStyle = '#1c2436'; g.font = '900 62px ' + TT.FONT; g.fillText('と書いてある', 64 + w + v, 556);
    g.textAlign = 'right'; g.font = '700 25px ' + TT.FONT; g.fillText('1文字で、', 1164, 538); g.fillText('ピンチを乗り切れ', 1164, 574);
    return c.toDataURL('image/png');
  });
  // 検定のリンク用（kentei/og.png）
  const k = await p.evaluate(async () => { await TT.fonts(); return TT.cert({ name: 'Your Name', score: null, r: { from: 'BEAR', to: 'PEAR', tpl: '◯が追いかけてくる！', jt: '洋なし' }, date: '2:00 A.M.' }).toDataURL('image/png'); });
  require('fs').writeFileSync(path.resolve(__dirname, '../kentei/og.png'), Buffer.from(k.split(',')[1], 'base64'));
  require('fs').writeFileSync(path.resolve(__dirname, '../og.png'), Buffer.from(u.split(',')[1], 'base64')); await b.close(); console.log('og.png');
})();
