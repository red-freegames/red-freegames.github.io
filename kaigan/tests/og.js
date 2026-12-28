/* OG画像（og.png 1200×630）を作り直す。 node og.js
   英語・韓国語は LANG_=en / LANG_=ko（../en/og.jpg ../ko/og.jpg を作る） */
const LG = process.env.LANG_ || '', TX = { '': ['開眼', '目を描くと、', '特殊能力が目覚める。', 170, 480], en: ['KAIGAN', 'Draw an eye,', 'awaken a power.', 128, 716], ko: ['개안', '눈을 그리면,', '특수 능력이 깨어난다.', 170, 480] }[LG];
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); if (process.env.SRV) await require(process.env.SRV).route(p); await p.goto('file://' + path.join(__dirname, '..', LG, 'index.html'), { waitUntil: 'domcontentloaded' });
  await p.evaluate(t => document.fonts.load(`800 40px ${t[5] ? '"Noto Serif KR"' : '"Shippori Mincho"'}`, '開眼目を描くと特殊能力がめる覚' + t.join('')), [...TX, LG === 'ko']); console.log('明朝フォント:', await p.evaluate(() => document.fonts.check('800 40px "Shippori Mincho"', '開')));
  const u = await p.evaluate(([TX, LG]) => {
    const k = __kg, c = k.mk(1200, 630), g = c.getContext('2d'), F = LG === 'ko' ? '"Noto Serif KR",serif' : '"Shippori Mincho","IPAGothic",serif'; g.fillStyle = '#0b090f'; g.fillRect(0, 0, 1200, 630);
    [[1, 0, '#5b8cff', '#0a1f66'], [0, 600, '#ff3b46', '#5c0510']].forEach(([d, x, col, dk]) => { const ops = k.DEMO[d](), a = k.render(ops); const r = k.analyze(a.c, ops), art = k.makeArt(a, r.f, col); const cx = x ? 905 : 295; g.save(); g.beginPath(); g.rect(x, 0, 600, 400); g.clip(); const q = g.createRadialGradient(cx, 200, 0, cx, 200, 400); q.addColorStop(0, '#fbeee6'); q.addColorStop(.55, col); q.addColorStop(1, dk); g.fillStyle = q; g.fillRect(x, 0, 600, 400); g.restore(); g.save(); g.beginPath(); g.rect(0, 0, 1200, 400); g.clip(); g.beginPath(); g.rect(x ? 600 : 0, 0, 600, 400); g.clip(); const t = k.mk(1800, 760), tg = t.getContext('2d'); k.drawPair(tg, 0, 0, 1800, 760, art, { rot: .3, dy: 20 }); g.drawImage(t, x ? 900 : 0, 0, 900, 760, x ? 575 : -50, -45, 675, 570); g.restore(); });
    g.fillStyle = '#fff'; g.fillRect(596, 0, 8, 400); g.fillRect(0, 398, 1200, 6); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `800 ${TX[3]}px ${F}`; g.fillText(TX[0], 60, 520); g.font = `800 48px ${F}`; g.fillText(TX[1], TX[4], 484); g.fillStyle = '#ffd23e'; g.fillText(TX[2], TX[4], 556); return LG ? c.toDataURL('image/jpeg', .86) : c.toDataURL('image/png');
  }, [TX, LG]); fs.writeFileSync(path.join(__dirname, '..', LG, LG ? 'og.jpg' : 'og.png'), Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
