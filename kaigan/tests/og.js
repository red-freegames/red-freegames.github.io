/* OG画像（og.png 1200×630）を作り直す。 node og.js */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, '../index.html'), { waitUntil: 'domcontentloaded' });
  await p.evaluate(() => document.fonts.load('800 40px "Shippori Mincho"', '開眼目を描くと特殊能力がめる覚')); console.log('明朝フォント:', await p.evaluate(() => document.fonts.check('800 40px "Shippori Mincho"', '開')));
  const u = await p.evaluate(() => {
    const k = __kg, c = k.mk(1200, 630), g = c.getContext('2d'), F = '"Shippori Mincho","IPAGothic",serif'; g.fillStyle = '#0b090f'; g.fillRect(0, 0, 1200, 630);
    [[1, 0, '#5b8cff', '#0a1f66'], [0, 600, '#ff3b46', '#5c0510']].forEach(([d, x, col, dk]) => { const ops = k.DEMO[d](), a = k.mk(900, 900), ag = a.getContext('2d', { willReadFrequently: true }); ops.forEach(o => k.applyOp(ag, o)); const r = k.analyze(a, ops), art = k.makeArt(a, r.f, col); const cx = x ? 905 : 295; g.save(); g.beginPath(); g.rect(x, 0, 600, 400); g.clip(); const q = g.createRadialGradient(cx, 200, 0, cx, 200, 400); q.addColorStop(0, '#fbeee6'); q.addColorStop(.55, col); q.addColorStop(1, dk); g.fillStyle = q; g.fillRect(x, 0, 600, 400); g.restore(); g.save(); g.beginPath(); g.rect(0, 0, 1200, 400); g.clip(); g.beginPath(); g.rect(x ? 600 : 0, 0, 600, 400); g.clip(); const t = k.mk(1800, 760), tg = t.getContext('2d'); k.drawPair(tg, 0, 0, 1800, 760, art, { rot: .3, dy: 20 }); g.drawImage(t, x ? 900 : 0, 0, 900, 760, x ? 575 : -50, -45, 675, 570); g.restore(); });
    g.fillStyle = '#fff'; g.fillRect(596, 0, 8, 400); g.fillRect(0, 398, 1200, 6); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `800 170px ${F}`; g.fillText('開眼', 60, 520); g.font = `800 48px ${F}`; g.fillText('目を描くと、', 480, 484); g.fillStyle = '#ffd23e'; g.fillText('特殊能力が目覚める。', 480, 556); return c.toDataURL('image/png');
  }); fs.writeFileSync(path.join(__dirname, '../og.png'), Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
