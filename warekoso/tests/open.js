// 確認用の共通部分。three.js は既定で CDN から読む。オフラインでは THREE_DIR に npm の three@0.179.1 の場所を渡す
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '../..');
module.exports = async (o = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: o.w || 390, height: o.h || 780 }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.route('**/*', r => { const u = r.request().url(), C = 'https://cdn.jsdelivr.net/npm/three@0.179.1/'; let f; if (u.startsWith(C)) { if (!process.env.THREE_DIR) return r.continue(); f = path.join(process.env.THREE_DIR, u.slice(C.length)); } else if (u.startsWith('http://game/')) { f = path.join(root, new URL(u).pathname); if (f.endsWith('/') || !path.extname(f)) f = path.join(f, 'index.html'); } else return /fonts\.g/.test(u) ? r.continue() : r.abort(); r.fulfill({ body: fs.readFileSync(f), contentType: { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto('http://game/warekoso/#test' + (o.hash || '')); await p.waitForFunction('window.T&&T.G.mode==="title"', null, { timeout: 60000 }); await p.evaluate('T.hold=1'); return { b, p, errs };
};
