/* 能力ごとのシェア用カードを作る：../r/<id>.html（og:image つき。人が開くとゲームへ移る）と ../r/<id>.jpg。
   能力を足したり、名前・説明を変えたら必ず作り直す。 node cards.js [id,id…（省くと全部）] */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), OUT = path.join(__dirname, '../r'), only = process.argv[2] && process.argv[2].split(',');
const FONT = process.env.FONT || '', V = 1, SITE = 'https://red-freegames.github.io/kaigan/', esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), fonts = FONT && [600, 800].map(w => [w, FONT + `/shippori-mincho-japanese-${w}-normal.woff2`]).map(([w, f]) => [w, fs.readFileSync(f).toString('base64')]);
  const open = async () => { const p = await b.newPage(); p.on('pageerror', e => { throw e; }); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.goto('file://' + path.join(__dirname, '../index.html'), { waitUntil: 'domcontentloaded' });
    if (fonts) await p.evaluate(async F => { for (const [w, d] of F) { const f = new FontFace('CardMin', `url(data:font/woff2;base64,${d})`, { weight: String(w) }); await f.load(); document.fonts.add(f); } }, fonts); return p; };
  const P = await Promise.all([0, 1, 2, 3].map(open)), ids = (await P[0].evaluate(() => Object.keys(__kg.AB))).filter(i => !only || only.includes(i)); if (ids.some(i => !/^[\w-]+$/.test(i))) throw Error('URLにできない id');
  if (!only) for (const f of fs.readdirSync(OUT)) if (!ids.includes(f.replace(/\.\w+$/, ''))) fs.unlinkSync(path.join(OUT, f));
  let bytes = 0; const draw = id => {
    const k = __kg, a = k.AB[id], K = window.CK || (window.CK = {}), C = k.CR, B = '#17141b', F = '"CardMin","IPAMincho",serif', KC = { 破壊: 'red', 威圧: 'red', 看視: 'blue', 幻惑: 'purple', 呪い: 'purple', 空間: 'blue', 時間: 'cyan', 魅了: 'pink', 治癒: 'green', 生命: 'green', 裁き: 'yellow', 召喚: 'orange', 創造: 'yellow', 暴走: 'red', 虚無: 'purple', 日常: 'orange' }, hues = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink']; let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const cn = a.color && C[a.color] ? a.color : a.tint && C[a.tint] ? a.tint : KC[a.kind] || hues[h % 8], col = cn === 'black' ? '#a79fb8' : C[cn][2], dk = C[cn][3];
    if (!K[cn]) { k.useShape(k.makeShape('std')); const c = k.mk(1200, 340), g = c.getContext('2d'), ops = [k.circ(B, 14, 178), k.fil(cn === 'black' ? '#3a3445' : C[cn][2], k.EC.x, k.EC.y)], L = k.render(ops), r = k.analyze(L.c, ops); const q = g.createRadialGradient(600, 170, 0, 600, 170, 660); q.addColorStop(0, '#fbeee6'); q.addColorStop(.6, col); q.addColorStop(1, dk); g.fillStyle = q; g.fillRect(0, 0, 1200, 340); k.drawPair(g, 0, 0, 1200, 340, k.makeArt(L, r.f, col), { dy: 0 }); K[cn] = c; }
    const c = k.mk(1200, 630), g = c.getContext('2d'), n = [...a.core.replace(/眼$/, '')], f = (s, w = 800) => g.font = `${w} ${s}px ${F}`, put = (t, x, y, z, max, cl, w = 800) => { f(z, w); while (g.measureText(t).width > max && z > 14) f(--z, w); g.fillStyle = cl; g.fillText(t, x, y); };
    g.fillStyle = '#0b090f'; g.fillRect(0, 0, 1200, 630); g.drawImage(K[cn], 0, 0); g.fillStyle = col; g.fillRect(0, 340, 1200, 6);
    // 瞳の中に、能力の名の字
    const s = Math.min(1200 / 1800, 340 / 760), ex = (26 + k.EC.x) * s; g.textAlign = 'center'; g.textBaseline = 'middle'; f(96); [[600 - ex, n[0]], [600 + ex, n[1] || n[0]]].forEach(([x, t]) => { g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = 'rgba(23,20,27,.92)'; g.strokeText(t, x, 174); g.fillStyle = '#fff'; g.fillText(t, x, 174); });
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; put(`${a.kana}　${a.kind}系`, 56, 392, 26, 700, '#c9c3d4', 600); put(a.core, 50, 488, 98, 800, col); const nw = g.measureText(a.core).width; put('に開眼した。', 62 + nw, 484, 44, 1090 - nw, '#fff'); put(k.descLine(a), 56, 534, 29, 1088, '#fff', 600); g.textAlign = 'right'; put('開眼｜目を描いて、特殊能力に目覚める', 1144, 392, 21, 400, '#c9c3d4', 600);   // 下の余白は、Xがカードの題名を重ねる所
    const o = k.mk(800, 420), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, 800, 420); return { id, n: a.core, d: k.descLine(a), u: o.toDataURL('image/jpeg', .6) };
  };
  await Promise.all(P.map(async (p, w) => { const mine = ids.filter((_, i) => i % 4 === w); for (let i = 0; i < mine.length; i += 20) for (const x of await p.evaluate(([f, L]) => { const d = eval('(' + f + ')'); return L.map(d); }, [draw.toString(), mine.slice(i, i + 20)])) {
    const j = Buffer.from(x.u.split(',')[1], 'base64'), T = esc(`「${x.n}」に開眼した`), D = esc(x.d), img = `${SITE}r/${x.id}.jpg?v=${V}`; bytes += j.length; fs.writeFileSync(path.join(OUT, x.id + '.jpg'), j);
    fs.writeFileSync(path.join(OUT, x.id + '.html'), `<!DOCTYPE html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${T}｜開眼｜RED FREE GAMES</title>
<meta name="description" content="${D}">
<meta property="og:title" content="${T}｜目を描いて、特殊能力に目覚める"><meta property="og:description" content="${D}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}r/${x.id}"><meta property="og:site_name" content="RED FREE GAMES"><meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="800"><meta property="og:image:height" content="420"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${img}">
<script>location.replace('../?utm_source=x&utm_medium=social&utm_campaign=ability_card')</script>
</head><body style="background:#121016;color:#fff;font-family:sans-serif;text-align:center;padding:20vh 20px"><p><a href="../" style="color:#fff">『開眼』で目を描いて、能力に目覚める</a></p></body></html>
`); } }));
  await b.close(); console.log(`${ids.length}枚　画像の合計 ${(bytes / 1e6).toFixed(1)}MB（1枚 ${(bytes / ids.length / 1e3).toFixed(0)}KB）`);
})();
