// 漫画の原稿のもとを撮る：node metamorphormers/manga/tools/shoot.js 出力先 [カット名,…]。素の色(-a)と影(-b)の2枚を、背景なしで書き出す
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), out = process.argv[2], only = (process.argv[3] || '').split(',').filter(Boolean); fs.mkdirSync(out, { recursive: true });
/* 名前: [幅, 高さ, 何をするか] 。仕上がりの2倍で撮る */
const CUTS = {
  hand: [1240, 900, () => { sHero(0, GRIP, { ry: .25 }); sNear('faR', [.04, -.3, 0], [.1, .14, .46], 48, -.12); }],
  fist: [1240, 900, () => { sHero(.17, GRIP, { ry: .25 }); sNear('faR', [.04, -.3, 0], [.1, .14, .46], 48, -.12); }],
  eyeman: [1240, 480, () => { sHero(0, STAND, { ry: 0 }); sCam([0, 1.7, -2.35], [0, 1.69, -3], 17, .03); }],
  half: [900, 1100, () => { sHero(.56, GRIP, { ry: -.3 }); sCam([.22, 1.12, -1.75], [-.04, 1.36, -3], 42, .1); }],
  hunch: [1240, 1000, () => { sHero(.8, BOW, { ry: -.25 }); sCam([.35, .75, -1.75], [0, 1.18, -3], 54, .14); }],
  burst: [1800, 1900, () => { sHero(1, { ...BURST, head: [.3, .1, 0], tor: [.12, .1, 0] }, { ry: .12, y: .1 }); sCam([-.3, 1.05, -1.35], [0, 1.24, -3], 66, -.08); }],
  face: [1240, 900, () => { sHero(1, { ...STAND, head: [.14, .1, 0] }, { ry: .25 }); sCam([-.14, 1.52, -2.25], [.02, 1.72, -3], 34, .08); }],
  eye: [1240, 420, () => { sHero(1, { ...STAND, head: [.1, 0, 0] }, { ry: 0 }); sCam([0, 1.68, -2.4], [0, 1.685, -3], 16, -.06); }],
  back: [1000, 1300, () => { sHero(1, GUARD, { ry: Math.PI - .35 }); sCam([.5, 1.0, -1.5], [0, 1.2, -3], 50, 0); }],
  wind: [1240, 1000, () => { sHero(1, WIND, { ry: -.55 }); sCam([-.35, 1.05, -1.75], [-.02, 1.36, -3], 48, -.14); }],
  punch: [1240, 1900, () => { sHero(1, PUNCH, { ry: -.1, y: .25 }); sNear('faR', [0, -.36, 0], [.13, -.1, .3], 88, .16, 'tor', [0, .5, 0], .3); }],
  side: [1240, 900, () => { sHero(1, PUNCH, { ry: Math.PI / 2, y: .5 }); sCam([.2, 1.2, -1.15], [.12, 1.42, -3], 50, .06); }],
  win: [1240, 1700, () => { sHero(1, WINP, { ry: Math.PI - .55 }); sCam([.1, .75, -1.3], [0, 1.12, -3], 60, -.04); }],
  card: [1080, 1350, () => { sHero(1, CP.shako.P, { ry: CP.shako.ry }); sCam([-.3, .82, -1.25], [.14, 1.18, -3], 53, .07); }],
  beast: [1080, 1350, () => { const b = window.bs = beast('shako'); scene.add(b); b.visible = true; b.position.set(0, 1.6, -7); b.scale.setScalar(2.0); b.rotation.set(-1.15, .2, 0); b.idle(.35); sCam([0, 1.6, 0], [0, 1.6, -7], 50, 0); }],
  foe: [1240, 1500, () => { sFoe({ up: .9, ry: .25, w: .7, tw: -.2 }); sCam([.6, 1.6, -3.2], [0, 3.9, -6.4], 66, .1); }],
  foefar: [600, 900, () => { sFoe({ up: .2, w: .9 }); sCam([0, 1.6, 2], [0, 2.6, -6.4], 40, 0); }],
  foeface: [1240, 700, () => { sFoe({ ry: .3, hd: .15 }); sCam([-.4, 3.6, -4.2], [0, 4.55, -6.4], 42, .1); }],
  foehit: [1240, 1500, () => { sFoe({ up: -.4, upL: -.5, back: 1.1, ry: -.9 }); sCam([0, 2.0, -3.5], [-.1, 3.3, -6.4], 70, -.12); }],
  foeburst: [1240, 1500, () => { sFoe({ back: .9 }); RB.part(.13, blow(0, 2.6, -5.3, 13, 5, -5)); sCam([0, 1.8, -1.6], [0, 3.2, -7], 66, .05); }]
};
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const L = Object.entries(CUTS).filter(([k]) => !only.length || only.includes(k)), n = Math.min(3, L.length);
  await Promise.all(Array.from({ length: n }, async (_, w) => { const p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 400))); await p.goto('file://' + path.join(__dirname, '../../tests/look.html'));
    await p.evaluate(async () => { size(400, 300, 1); await bodies('shako'); await need('foe'); RB.fit(); hero.load('shako'); Object.assign(window, {
      GRIP: { pel: [.05, 0, 0], tor: [.12, -.1, 0], head: [.32, .28, 0], uaR: [-.75, 0, .18], faR: [-1.45, -.35, 0], uaL: [.1, 0, .2], faL: [-.4, 0, 0], thL: [-.1, .1, .12], thR: [.1, .1, .14] }, sNear(n, p, d, f, r, n2, p2, k = 0) { const a = hero.at(n, p), l = n2 ? a.clone().lerp(hero.at(n2, p2), k) : a; sCam([a.x + d[0], a.y + d[1], a.z + d[2]], [l.x, l.y, l.z], f, r); },
      GUARD: { pel: [.1, .1, 0], tor: [.22, .1, 0], head: [.05, 0, 0], uaL: [-.6, 0, .5], faL: [-1.2, 0, 0], uaR: [-.35, 0, .6], faR: [-1.7, -.2, 0], thL: [-.45, .2, .25], thR: [.2, .25, .3], shL: [.6, 0, 0], shR: [.5, 0, 0], ftL: [-.15, 0, -.1], ftR: [-.1, 0, -.1] },
      WIND: { pel: [.1, -.35, 0], tor: [.22, -.45, .05], head: [.0, .5, 0], uaL: [-1.2, .1, .25], faL: [-.9, 0, 0], uaR: [.75, 0, .55], faR: [-2.0, 0, 0], thL: [-.8, .2, .25], thR: [.35, .3, .3], shL: [.9, 0, 0], shR: [.5, 0, 0], ftL: [-.2, 0, -.1], ftR: [-.2, 0, -.1] },
      PUNCH: { pel: [.1, .45, 0], tor: [.2, .55, .05], head: [-.1, -.75, 0], uaR: [-1.42, -.25, .05], faR: [-.06, 0, 0], uaL: [.6, 0, .55], faL: [-1.9, 0, 0], thL: [-1.0, .2, .3], thR: [.55, .2, .25], shL: [1.2, 0, 0], shR: [.5, 0, 0], ftL: [-.1, 0, 0], ftR: [.3, 0, 0] },
      WINP: { pel: [0, .1, 0], tor: [.04, .1, 0], head: [-.02, .75, .08], uaL: [.1, 0, .22], faL: [-.35, 0, 0], uaR: [-.1, 0, .32], faR: [-.75, 0, 0], thL: [-.12, .15, .15], thR: [.1, .15, .18], shL: [.15, 0, 0], shR: [.12, 0, 0], ftL: [-.03, 0, -.1], ftR: [-.1, 0, -.1] },
      sOff() { if (window.bs) window.bs.visible = false; hero.show(false); RB.show(false); }, sHero(w, P, o) { hero.show(true); hero.wave(w === 1 ? 1 : w); hero.pose(P, { z: -3, t: .4, ...o }); if (w === 0) hero.wave(0); }, sFoe(o) { RB.show(true); RB.look(); RB.pose({ z: -6.4, ...o }); }, sCam(a, l, f, r) { setCam(...a, ...l, r); cam.fov = f; cam.updateProjectionMatrix(); } }); });
    for (let i = w; i < L.length; i += n) { const [k, [W, H, f]] = L[i]; const r = await p.evaluate(([W, H, f]) => { sOff(); size(W * 2, H * 2, 1); goto(null); clean(); paint({ ...flat('#ffffff'), rim: '#ffffff' }); U.uSun.value.set(-.55, .62, .56).normalize(); U.uFogR.value.set(500, 900); U.uOut.value *= 1; const o0 = U.uOut.value; U.uOut.value = o0 * 1.5; sky.visible = false; eval('(' + f + ')()'); for (const q in FX) FX[q].end(); const T = new THREE.WebGLRenderTarget(W * 2, H * 2, { samples: 4 }), out = []; R3.setClearColor(0, 0);
      for (const s of [1, 0]) { U.uLit.value.set(1, 1, 1); U.uShade.value.set(s, s, s); R3.setRenderTarget(T); R3.clear(); R3.render(scene, cam); const d = new Uint8Array(W * H * 16); R3.readRenderTargetPixels(T, 0, 0, W * 2, H * 2, d); const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'), im = g.createImageData(W * 2, H * 2), w4 = W * 8; for (let y = 0; y < H * 2; y++) im.data.set(d.subarray(y * w4, y * w4 + w4), (H * 2 - 1 - y) * w4); g.putImageData(im, 0, 0); out.push(c.toDataURL()); } T.dispose(); R3.setRenderTarget(null); U.uOut.value = o0; return out; }, [W, H, f.toString()]); r.forEach((u, j) => fs.writeFileSync(path.join(out, k + '-' + 'ab'[j] + '.png'), Buffer.from(u.split(',')[1], 'base64'))); } }));
  await b.close(); })();
