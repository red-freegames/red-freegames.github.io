// og.jpg（1200×630）を作る：node taikyoku-nanpure/tests/og.js（日本語の太字フォント Noto Sans JP が要る）
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(__dirname, '../index.html') + '#test'); await p.waitForTimeout(500);
  const d = await p.evaluate(async () => {
    await Promise.all(['800 90px TNLogo', '700 40px TNDig', '600 60px TNClk'].map(f => document.fonts.load(f, '対局ナンプレ0123456789:')));
    const T = TT, c = document.createElement('canvas'); c.width = 1200; c.height = 630; const g = c.getContext('2d'); T.bgCard(g, 1200, 630);
    let g0; for (;;) { g0 = T.make(40); if (T.solve(g0)) break; } const st = T.init(g0, T.solve(g0), 0, 3e5); let last = 0; for (let i = 0; i < 17; i++) { const x = T.singles(st.b)[0]; last = x.c; T.apply(st, { p: st.turn, c: x.c, d: x.d, t: 1e5 }); }
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.fillStyle = '#8a6220'; g.fillRect(44, 48, 534, 540); g.restore(); T.paint(g, 44, 45, 534, { b: st.b, by: st.by, me: 0, last });
    T.txt(g, '対局', 620, 146, 118, '#fff6e0', 'l'); T.txt(g, 'ナンプレ', 620, 272, 128, '#e9c46a', 'l');
    T.txt(g, '1マスずつ、交代で。', 626, 336, 33, '#f4ecd9', 's', 'left', 530); T.txt(g, 'ミスは、マイナス10秒。', 626, 382, 33, '#f4ecd9', 's', 'left', 530);
    T.clockBox(g, 622, 412, 534, 82, '#3f7be0', 'あなた', '1:24', true); T.clockBox(g, 622, 506, 534, 82, '#d8392e', '相手', '1:19', false);
    return c.toDataURL('image/jpeg', .9);
  });
  fs.writeFileSync(path.join(__dirname, '../og.jpg'), Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
