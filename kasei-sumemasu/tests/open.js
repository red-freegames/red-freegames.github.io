/* 本物の index.html を Chromium で開く。three.js は THREE_JS（ローカルのファイル）があればそれを、なければ CDN を使う */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
module.exports = async (o = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, hasTouch: !!o.touch, deviceScaleFactor: o.dpr || 1 }), p = await c.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message)); await p.route(/googlesyndication|googletagmanager/, r => r.abort());
  if (process.env.THREE_JS) await p.route(/cdnjs/, r => r.fulfill({ body: fs.readFileSync(process.env.THREE_JS), contentType: 'application/javascript' }));
  if (o.noThree) await p.route(/cdnjs/, r => r.abort());
  if (o.noStorage) await p.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  p.url_ = 'file://' + path.resolve(__dirname, '../index.html'); await p.goto(p.url_); await p.waitForTimeout(500);
  p.bot = () => p.evaluate(fs.readFileSync(path.join(__dirname, 'bot.js'), 'utf8').replace('module.exports =', 'window.BOT ='));
  /* ボットで day まで進める */
  p.fast = (day, prof) => p.evaluate(([day, prof]) => { const u = __KS_UI__, G = u.G, K = __KS__, e = K.L.emit; K.L.emit = null; let nx = 0; while (G.day < day && !G.over) { K.tick(u.M, G, 1 / 60); if (G.q.length || G.day >= nx) { BOT.step(u.M, G, BOT.PROF[prof]); nx = G.day + BOT.PROF[prof].every; } } while (G.q.length) BOT.step(u.M, G, BOT.PROF[prof]); K.L.emit = e; u.S.dirty(); }, [day, prof || 'mid']);
  return { b, p };
};
