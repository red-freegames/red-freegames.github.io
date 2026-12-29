/* そのまま動くな：見た目（人・物・店内・エフェクト）。Three.js r128 の基本図形だけで組む。 */
(function () {
  'use strict';
  const T = THREE, PI = Math.PI, lin = h => new T.Color(h).convertSRGBToLinear();
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---- 止まった時間の色：中心 uC から半径 uR まで広がる。uStop=1 で内側が、0 で外側が灰色 ---- */
  const U = { uC: { value: new T.Vector2() }, uR: { value: 0 }, uStop: { value: 1 } };
  const ramp = (() => { const t = new T.DataTexture(new Uint8Array([120, 120, 120, 205, 205, 205, 255, 255, 255]), 3, 1, T.RGBFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
  const FREEZE = `
    { float d = distance(vWP.xz, uC), ins = 1. - smoothstep(uR - .35, uR + .001, d);
      float k = mix(1. - ins, ins, uStop) * (1. - uKeep) * (1. - vKeep), l = dot(gl_FragColor.rgb, vec3(.3, .59, .11));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, l * vec3(.66, .8, 1.) + vec3(.015, .03, .06), k * .9);
      gl_FragColor.rgb += vec3(.7, .85, 1.) * smoothstep(.22, 0., abs(d - uR)) * step(.02, uR) * step(uR, 13.) * .8; }`;
  function thaw(m, keep) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { uKeep: m.userData.keep });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying float vKeep;\n#ifdef USE_INSTANCING\nattribute float aKeep;\n#endif').replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz; vKeep = aKeep;\n#else\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; vKeep = 0.;\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying float vKeep; uniform vec2 uC; uniform float uR, uStop, uKeep;').replace('#include <dithering_fragment>', '#include <dithering_fragment>' + FREEZE);
    };
    m.userData.keep = keep || { value: 0 }; return m;
  }
  const toon = (c, keep, o) => thaw(new T.MeshToonMaterial({ color: lin(c), gradientMap: ramp, ...o }), keep);
  const flat = (c, keep, o) => thaw(new T.MeshBasicMaterial({ color: lin(c), ...o }), keep);
  const ink = new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: .018 } }, vertexShader: 'uniform float w; void main(){ vec4 p = vec4(position + normal * w, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * p; }', fragmentShader: 'void main(){ gl_FragColor = vec4(.09, .055, .05, 1.); }' });

  /* ---- 形 ---- */
  const G = {}, geo = (k, f) => G[k] || (G[k] = f());
  let LO = false; // 大人数用の粗い形
  const cap = (r, l, r2 = r) => geo(`cap${r},${l},${r2},${LO}`, () => { const p = [], N = LO ? 3 : 6; for (let i = 0; i <= N; i++) { const a = -PI / 2 + i / N * PI / 2; p.push(new T.Vector2(Math.max(0, Math.cos(a) * r2), Math.sin(a) * r2 - l)); } for (let i = 0; i <= N; i++) { const a = i / N * PI / 2; p.push(new T.Vector2(Math.max(0, Math.cos(a) * r), Math.sin(a) * r)); } return new T.LatheGeometry(p, LO ? 9 : 14); });
  const ball = r => geo('b' + r + LO, () => LO ? new T.SphereGeometry(r, r > .2 ? 14 : 7, r > .2 ? 10 : 5) : new T.SphereGeometry(r, 20, 14));
  const box = (x, y, z) => geo(`x${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
  const cyl = (a, b, h, n = 18) => geo(`c${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
  const cone = (r, h, n = 8) => geo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
  const hull = g => g.userData.hull || (g.userData.hull = (() => { // 角のある形でも縁取りが割れないよう、同じ位置の法線をまとめる
    const o = g.clone(), p = o.attributes.position, n = o.attributes.normal, m = {}; const key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join();
    for (let i = 0; i < p.count; i++) { const v = m[key(i)] || (m[key(i)] = new T.Vector3()); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); }
    for (let i = 0; i < p.count; i++) { const v = m[key(i)].clone().normalize(); n.setXYZ(i, v.x, v.y, v.z); } return o; })());
  function mesh(g, m, par, x = 0, y = 0, z = 0, line = true, cast = true) {
    const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; if (line) o.add(new T.Mesh(hull(g), ink)); if (par) par.add(o); return o;
  }
  const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };

  /* ---- 顔 ---- */
  const FACE = {}, faceTex = (mood, sp) => FACE[mood + sp.id] || (FACE[mood + sp.id] = canvas(256, 224, (c) => {
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = '#1f1210'; const L = (w, ...p) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
    const eye = (x, s) => {
      if (mood === 'ko') { L(9, x - 17, 74, x + 17, 106); L(9, x + 17, 74, x - 17, 106); return; }
      if (mood === 'calm') { L(9, x - 20, 92, x + 20, 92); c.beginPath(); c.arc(x, 97, 10, 0, PI); c.fill(); L(9, x - 22, 62, x + 20, 62); return; }
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, 92, 23, mood === 'shock' ? 28 : 19, 0, 0, 7); c.fill(); c.lineWidth = 5; c.stroke(); c.fillStyle = '#1f1210'; c.beginPath(); c.arc(x + (mood === 'shock' ? 0 : s * 5), 94, mood === 'shock' ? 6 : 10, 0, 7); c.fill();
      if (mood === 'shock') L(9, x - 22, 50, x + 22, 46); else L(14, x - s * 28, 50, x + s * 26, 72);
    };
    const angry = (x, s) => { eye(x, s); };
    angry(82, 1); angry(174, -1);
    if (sp.glasses && mood !== 'ko') { c.fillStyle = '#15110f'; for (const x of [80, 176]) { c.beginPath(); c.moveTo(x - 38, 68); c.lineTo(x + 38, 68); c.lineTo(x + 30, 112); c.lineTo(x - 28, 112); c.fill(); } L(8, 60, 72, 196, 72); c.strokeStyle = '#fff8'; L(5, 62, 80, 74, 100); L(5, 160, 80, 172, 100); c.strokeStyle = '#1f1210'; }
    if (sp.scar) { L(6, 184, 40, 168, 128); L(4, 168, 60, 190, 66); L(4, 162, 104, 184, 110); }
    c.fillStyle = '#7c1f1b';
    if (mood === 'shock') { c.beginPath(); c.ellipse(128, 176, 17, 26, 0, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); }
    else if (mood === 'ko') { c.beginPath(); c.ellipse(128, 164, 26, 16, 0, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); c.fillStyle = '#ff8f8f'; c.fillRect(130, 166, 17, 28); }
    else if (mood === 'calm') L(8, 108, 164, 150, 158);
    else if (sp.id === 'boss') { L(10, 100, 172, 128, 162, 158, 172); }
    else { c.beginPath(); c.moveTo(88, 146); c.quadraticCurveTo(128, 156, 168, 146); c.quadraticCurveTo(162, 196, 128, 198); c.quadraticCurveTo(94, 196, 88, 146); c.fill(); c.lineWidth = 6; c.stroke(); c.fillStyle = '#fff'; c.fillRect(100, 150, 56, 11); }
    if (sp.beard) { c.fillStyle = '#1f1210'; c.fillRect(104, 134, 48, 9); }
  }));

  /* ---- 人 ---- */
  const aloha = () => canvas(256, 256, (c, w) => { const r = mulberry(5); c.fillStyle = '#e8483a'; c.fillRect(0, 0, w, w); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * w, s = 13 + r() * 9; c.fillStyle = r() < .6 ? '#ffe9b8' : '#ffb52e'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * s * .7, y + Math.sin(k * 1.257) * s * .7, s * .5, 0, 7); c.fill(); } c.fillStyle = '#1b6e5a'; c.beginPath(); c.arc(x, y, s * .3, 0, 7); c.fill(); } });
  const LOOK = {
    hero: { skin: '#ffd0a6', top: '#ffffff', arm: '#ffffff', leg: '#27355e', shoe: '#1a1512', mood: 'calm' },
    punch: { skin: '#f5b98a', top: '#2b2b33', arm: '#2b2b33', leg: '#4a5a85', shoe: '#e9e2d6' },
    kick: { skin: '#e2a06f', top: aloha, arm: '#e8483a', leg: '#f1e6cf', shoe: '#7a4a2c', glasses: 1, fore: 'skin' },
    chair: { skin: '#e0986a', top: '#f6f2ea', arm: 'skin', leg: '#5f6b3c', shoe: '#2a211c', big: 1.12 },
    thMug: { skin: '#f7c096', top: '#5b3a8c', arm: '#5b3a8c', leg: '#33234d', shoe: '#1a1512' },
    thSkw: { skin: '#efb184', top: '#d9a021', arm: '#d9a021', leg: '#d9a021', shoe: '#5a2f1a', beard: 1 },
    thTray: { skin: '#f3bd95', top: '#1f5f6b', arm: 'skin', leg: '#26262c', shoe: '#1a1512' },
    boss: { skin: '#e8a779', top: '#3b4a45', arm: '#3b4a45', leg: '#2b3531', shoe: '#e6d6b8', big: 1.42, wide: 1.3, scar: 1 },
    sumo: { skin: '#f3bd95', top: '#f3bd95', arm: 'skin', leg: 'skin', shoe: '#f3bd95', big: 1.5, wide: 1.75 },
  };
  function person(id) {
    const s = { id, mood: 'angry', ...LOOK[id] }, keep = { value: id === 'hero' ? 1 : 0 }, m = c => toon(c, keep), pick = c => m(c === 'skin' ? s.skin : c), skin = m(s.skin);
    const root = new T.Group(), b = grp(root, 0, .62), top = typeof s.top === 'function' ? thaw(new T.MeshToonMaterial({ map: s.top(), gradientMap: ramp }), keep) : m(s.top), arm = pick(s.arm), leg = m(s.leg), shoe = m(s.shoe), w = s.wide || 1;
    const J = { root, b }, tor = J.torso = grp(b, 0, 0);
    const body = mesh(cap(.235, .24, .2), top, tor, 0, .33); body.scale.set(1.12 * w, 1, .84 * w); mesh(cyl(.205, .2, .1), m('#2a1c15'), tor, 0, .02).scale.set(1.12 * w, 1, .88 * w);
    for (const [k, x] of [['L', 1], ['R', -1]]) {
      const l = J['leg' + k] = grp(b, .115 * x * w, .02); mesh(cap(.1, .24, .085), leg, l); const sh = J['shin' + k] = grp(l, 0, -.28); mesh(cap(.086, .2, .075), leg, sh); mesh(box(.15, .1, .27), shoe, sh, 0, -.27, .045);
      const a = J['arm' + k] = grp(tor, .275 * x * w, .42); mesh(cap(s.arm === 'skin' && id === 'chair' ? .095 : .08, .2, .068), arm, a); const f = J['fore' + k] = grp(a, 0, -.23); mesh(cap(.066, .18, .058), s.fore ? skin : arm, f); mesh(ball(.088), skin, f, 0, -.24);
    }
    const h = J.head = grp(tor, 0, .6), hd = mesh(ball(.3), skin, h, 0, .22); hd.scale.set(1, .96, .96); mesh(ball(.06), skin, h, .295, .2).scale.set(.6, 1, 1); mesh(ball(.06), skin, h, -.295, .2).scale.set(.6, 1, 1);
    const fg = geo('face', () => new T.SphereGeometry(.306, 18, 14, PI / 2 - .86, 1.72, .92, 1.5)), fm = thaw(new T.MeshBasicMaterial({ map: faceTex(s.mood, s), transparent: true, depthWrite: false }), keep), fc = mesh(fg, fm, h, 0, .22, 0, false, false); fc.scale.set(1, .96, .96); fc.renderOrder = 2;
    const hair = (c, g, x, y, z, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = mesh(g, m(c), h, x, y, z); o.rotation.set(rx, 0, rz); o.scale.set(sx, sy, sz); return o; };
    const capHair = geo('hair', () => new T.SphereGeometry(.318, 20, 10, 0, PI * 2, 0, 1.2));
    if (id === 'hero') { hair('#2b1b14', capHair, 0, .23, -.02, -.3); const band = hair('#d8321f', cyl(.312, .312, .075, 24), 0, .33, 0, -.12); band.scale.set(1.01, 1, 1); const kn = J.tail = grp(h, .27, .33, -.12); mesh(box(.07, .42, .02), m('#d8321f'), kn, .07, -.2, -.02).rotation.z = .35; mesh(box(.07, .32, .02), m('#b32415'), kn, .02, -.16, -.05).rotation.z = .1; mesh(box(.13, .05, .02), m('#e8dcc8'), tor, 0, .52, .19); }
    if (id === 'punch') { hair('#f4c531', capHair, 0, .24, -.03, -.25); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; hair('#f4c531', cone(.1, .3, 6), Math.sin(a) * .19, .5 + .03 * Math.cos(a * 2), Math.cos(a) * .17 - .04, Math.cos(a) * .7, -Math.sin(a) * .7); } hair('#f4c531', cone(.12, .32, 6), 0, .56, -.03); mesh(box(.12, .3, .02), m('#f6f2ea'), tor, 0, .36, .19); }
    if (id === 'kick') { hair('#4b2a17', capHair, 0, .24, -.03, -.35); hair('#4b2a17', ball(.17), 0, .48, -.12); mesh(geo('chain', () => new T.TorusGeometry(.13, .018, 8, 20)), m('#ffcf3f'), tor, 0, .5, .13).rotation.x = 1.0; }
    if (id === 'chair') { hair('#3a2a22', capHair, 0, .22, -.02, -.2, 0, .99, .92, .99); hair('#e9e2d6', cyl(.313, .313, .07, 24), 0, .33, 0, -.1); }
    if (id === 'thMug') { hair('#17131c', capHair, 0, .24, -.04, -.35); const p = hair('#17131c', cap(.15, .2, .13), 0, .5, .34, PI / 2 - .15); p.scale.set(1.15, 1, 1); hair('#17131c', ball(.16), 0, .44, .1); mesh(box(.3, .06, .02), m('#ffcf3f'), tor, 0, .2, .2); }
    if (id === 'thSkw') { const r = mulberry(3); for (let i = 0; i < 26; i++) { const a = i * 2.4, e = .15 + i / 26 * 1.15; hair('#2a1c18', ball(.085), Math.sin(a) * Math.sin(e) * .29, .24 + Math.cos(e) * .29, Math.cos(a) * Math.sin(e) * .27 - .05); } mesh(box(.12, .3, .02), m('#fff'), tor, 0, .36, .19); mesh(box(.05, .26, .02), m('#8c1f4b'), tor, 0, .35, .205); }
    if (id === 'thTray') { for (let i = 0; i < 6; i++) { const a = -.75 + i * .42; hair('#e2382b', cone(.09, .34, 4), 0, .22 + Math.cos(a) * .41, -Math.sin(a) * .4, -a); } mesh(geo('ear', () => new T.TorusGeometry(.04, .012, 6, 12)), m('#ffcf3f'), h, .33, .13, 0); }
    if (id === 'boss') { mesh(box(.1, .42, .02), m('#efe3cb'), tor, -.05, .4, .245).rotation.z = -.42; mesh(box(.1, .42, .02), m('#efe3cb'), tor, .05, .4, .25).rotation.z = .42; mesh(cyl(.235, .235, .16), m('#8d2c22'), tor, 0, .1).scale.set(1.35, 1, 1.12); }
    if (id === 'chair') { const p = J.hold = grp(tor, 0, .42), c = grp(p, 0, -.66, .02), wd = m('#b9743a'); mesh(box(.5, .07, .46), wd, c); for (const x of [-.2, .2]) for (const z of [-.18, .18]) mesh(box(.06, .46, .06), wd, c, x, -.26, z); mesh(box(.5, .3, .05), wd, c, 0, .2, -.21); }
    if (id === 'sumo') { const c = '#7a2e8c'; mesh(cyl(.25, .235, .2), m(c), tor, 0, .02).scale.set(1.72, 1, 1.5); mesh(box(.2, .26, .03), m(c), tor, 0, -.12, .37); hair('#17131c', capHair, 0, .24, -.04, -.35); hair('#17131c', ball(.12), 0, .55, -.03, 0, 0, 1.3, .6, .9); }
    root.scale.setScalar(s.big || 1); return { id, J, keep, spec: s, face: fc, mood(x) { if (this._m !== x) { this._m = x; fm.map = faceTex(x, s); } }, p: {}, reset() { this.p = {}; } };
  }

  /* ---- ポーズ。前に上げる＝x がマイナス、右腕を開く＝z がマイナス ---- */
  const P0 = { y: 0, tilt: 0, roll: 0, torso: [0, 0, 0], head: [0, 0, 0], armL: [0, 0, .15], armR: [0, 0, -.15], foreL: [-.15, 0, 0], foreR: [-.15, 0, 0], legL: [0, 0, .05], legR: [0, 0, -.05], shinL: [0, 0, 0], shinR: [0, 0, 0] };
  const POSE = {
    stand: {}, guard: { torso: [.12, .3, 0], armL: [-1, 0, .3], armR: [-.8, 0, -.4], foreL: [-1.7, 0, 0], foreR: [-1.9, 0, 0], legL: [-.35, 0, .12], legR: [.3, 0, -.12], shinL: [.35, 0, 0], shinR: [.2, 0, 0], y: -.04 },
    punch0: { torso: [.2, -.7, 0], head: [0, .6, 0], armL: [-1.2, 0, .3], foreL: [-1.5, 0, 0], armR: [.7, 0, -.7], foreR: [-2.1, 0, 0], legL: [-.8, 0, .1], shinL: [.7, 0, 0], legR: [.55, 0, -.1], shinR: [.3, 0, 0], y: -.08 },
    punch1: { torso: [.3, .75, 0], head: [-.1, -.6, 0], armR: [-1.5, 0, .1], foreR: [0, 0, 0], armL: [.4, 0, .6], foreL: [-1.9, 0, 0], legL: [-.95, 0, .1], shinL: [.75, 0, 0], legR: [.8, 0, -.1], shinR: [.15, 0, 0], y: -.12 },
    kick: { y: .62, tilt: -.95, torso: [.25, .2, 0], head: [.5, 0, 0], armL: [-.4, 0, 1.3], armR: [.3, 0, -1.4], foreL: [-.6, 0, 0], foreR: [-.7, 0, 0], legR: [-.75, 0, 0], shinR: [0, 0, 0], legL: [-1.35, 0, .2], shinL: [1.9, 0, 0] },
    chair0: { torso: [-.18, 0, 0], head: [.1, 0, 0], armL: [-2.75, 0, -.15], armR: [-2.75, 0, .15], foreL: [-.2, 0, 0], foreR: [-.2, 0, 0], hold: [-2.9, 0, 0], legL: [-.8, 0, .15], shinL: [.8, 0, 0], legR: [.5, 0, -.15], shinR: [.35, 0, 0] },
    chair1: { torso: [.75, 0, 0], head: [-.4, 0, 0], armL: [-1.1, 0, -.1], armR: [-1.1, 0, .1], hold: [-1.15, 0, 0], legL: [-.9, 0, .15], shinL: [.8, 0, 0], legR: [.7, 0, -.15], shinR: [.2, 0, 0], y: -.1 },
    throw0: { torso: [-.15, -.9, 0], head: [0, .8, 0], armR: [.6, 0, -1.7], foreR: [-1.6, 0, 0], armL: [-1.3, 0, .2], legL: [-.7, 0, .1], shinL: [.5, 0, 0], legR: [.3, 0, -.1] },
    throw1: { torso: [.45, .7, 0], head: [-.3, -.5, 0], armR: [-1.35, 0, .3], foreR: [-.1, 0, 0], armL: [.8, 0, .4], foreL: [-.7, 0, 0], legL: [-.7, 0, .1], shinL: [.7, 0, 0], legR: [.7, 0, -.1], shinR: [.4, 0, 0], y: -.06 },
    cross: { armL: [-.75, 0, .3], armR: [-.8, 0, -.3], foreL: [-1.25, 0, -1.15], foreR: [-1.35, 0, 1.15], head: [.08, 0, 0], legL: [0, 0, .16], legR: [0, 0, -.16] },
    guardHit: { torso: [-.12, 0, 0], armL: [-.75, 0, .3], armR: [-.8, 0, -.3], foreL: [-1.25, 0, -1.15], foreR: [-1.35, 0, 1.15], head: [-.1, 0, 0], legL: [0, 0, .16], legR: [0, 0, -.16] },
    jeer: { torso: [-.12, 0, 0], head: [-.15, 0, 0], armL: [-2.6, 0, .35], foreL: [-.4, 0, 0], armR: [-.3, 0, -.6], foreR: [-1.6, 0, .9], legL: [0, 0, .16], legR: [0, 0, -.16] },
    push: { torso: [.4, 0, 0], head: [-.3, 0, 0], armL: [-1.7, 0, -.12], armR: [-1.7, 0, .12], foreL: [0, 0, 0], foreR: [0, 0, 0], legL: [-.6, 0, .05], shinL: [.7, 0, 0], legR: [.7, 0, -.05], shinR: [.1, 0, 0], y: -.05 },
    cut: { y: .75, torso: [-.2, .5, 0], head: [-.4, 0, 0], armR: [-2.7, 0, -.3], foreR: [-.1, 0, 0], armL: [.4, 0, .9], legL: [-1, 0, .1], shinL: [1.4, 0, 0], legR: [.4, 0, -.1], shinR: [.9, 0, 0] },
    tidy: { torso: [0, .1, 0], head: [.18, .15, 0], armR: [-1.0, 0, .1], foreR: [-1.75, 0, .5], armL: [.15, 0, .5], foreL: [-1.1, 0, -.9], legL: [0, 0, .12], legR: [0, 0, -.12] },
    fly: { torso: [-.4, 0, 0], head: [-.4, 0, 0], armL: [-1.6, 0, .9], armR: [-1.9, 0, -.9], foreL: [-.5, 0, 0], foreR: [-.4, 0, 0], legL: [-1.0, 0, .3], shinL: [.5, 0, 0], legR: [-.6, 0, -.3], shinR: [.7, 0, 0] },
    lie: { torso: [0, 0, 0], armL: [-.2, 0, 1.5], armR: [-.1, 0, -1.25], foreL: [-.3, 0, 0], foreR: [-.5, 0, .4], legL: [-.05, 0, .35], legR: [-.5, 0, -.25], shinR: [.9, 0, 0] },
    dazed: { torso: [.35, 0, 0], head: [.35, 0, 0], armL: [-.2, 0, .2], armR: [-.2, 0, -.2], legL: [-.3, 0, .15], shinL: [.35, 0, 0], legR: [.2, 0, -.15], shinR: [.2, 0, 0], y: -.05 },
  };
  POSE.beaten = { torso: [-.4, 0, .12], head: [-.5, 0, .2], armL: [-.5, 0, .9], armR: [-.3, 0, -1], foreL: [-.7, 0, 0], foreR: [-.6, 0, 0], legL: [-.35, 0, .15], shinL: [.5, 0, 0], legR: [.3, 0, -.15], shinR: [.4, 0, 0], y: -.05 };
  // 連打。t は殴り始めてからの回転量で、左右の拳が交互に出る
  const rushPose = t => { const s = Math.sin(t), r = Math.max(0, s), l = Math.max(0, -s); return { y: -.08, torso: [.3, s * .55, 0], head: [-.15, -s * .4, 0], armR: [-1.0 - r * .6, 0, -.25 + r * .3], foreR: [-2.0 + r * 2, 0, 0], armL: [-1.0 - l * .6, 0, .25 - l * .3], foreL: [-2.0 + l * 2, 0, 0], legL: [-.7, 0, .12], shinL: [.7, 0, 0], legR: [.6, 0, -.12], shinR: [.2, 0, 0] }; };
  const KEYS = Object.keys(P0).filter(k => Array.isArray(P0[k])).concat('hold');
  const runPose = t => { const s = Math.sin(t), c = Math.cos(t); return { y: Math.abs(c) * .07, torso: [.32, s * .25, 0], head: [-.2, -s * .2, 0], armL: [s * 1.0, 0, .15], armR: [-s * 1.0, 0, -.15], foreL: [-1.5, 0, 0], foreR: [-1.5, 0, 0], legL: [-s * 1.0, 0, 0], legR: [s * 1.0, 0, 0], shinL: [Math.max(0, .5 - c * 1.0), 0, 0], shinR: [Math.max(0, .5 + c * 1.0), 0, 0] }; };
  // k=1 で即座に、0〜1 で今の姿勢から寄せる
  function pose(ch, p, k = 1) {
    if (typeof p === 'string') p = POSE[p]; const q = ch.p, J = ch.J;
    for (const n of ['y', 'tilt', 'roll']) { const v = p[n] ?? P0[n]; q[n] = q[n] === undefined ? v : q[n] + (v - q[n]) * k; }
    for (const n of KEYS) { const o = J[n]; if (!o) continue; const v = p[n] || P0[n] || [-1.2, 0, 0], c = q[n] || (q[n] = [...v]); for (let i = 0; i < 3; i++) c[i] += (v[i] - c[i]) * k; o.rotation.set(c[0], c[1], c[2]); }
    J.b.position.y = .62 + q.y; J.b.rotation.x = q.tilt; J.b.rotation.z = q.roll;
  }

  /* ---- 飛んでいる物 ---- */
  function prop(id) {
    const keep = { value: 0 }, m = (c, o) => toon(c, keep, o), root = new T.Group(), spin = grp(root);
    if (id === 'stone') { const o = mesh(geo('stone', () => { const q = new T.IcosahedronGeometry(.2, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .16 * Math.sin(p.getX(i) * 31 + p.getY(i) * 17 + p.getZ(i) * 23); p.setXYZ(i, p.getX(i) * 1.15 * k, p.getY(i) * .85 * k, p.getZ(i) * k); } q.computeVertexNormals(); return q; }), m('#9a8f86'), spin); o.rotation.set(.4, .7, .2); }
    else if (id === 'mug') {
      const g = grp(spin); g.rotation.set(.1, 0, -1.0); mesh(cyl(.15, .135, .34), m('#f6b322'), g); mesh(cyl(.158, .158, .1), m('#fff8e6'), g, 0, .19); for (const [x, z] of [[.08, .05], [-.07, .06], [0, -.08]]) mesh(ball(.075), m('#fff8e6'), g, x, .25, z);
      const h = mesh(geo('hdl', () => new T.TorusGeometry(.1, .028, 8, 16)), m('#ffe7a3'), g, -.19, 0, 0); h.scale.set(.9, 1.1, 1);
      const r = mulberry(9); for (let i = 0; i < 16; i++) { const t = i / 16; mesh(ball([.05, .035, .025][i % 3]), m(i % 4 ? '#f6b322' : '#fff8e6'), root, .2 - t * .95 + r() * .1, .16 + Math.sin(t * 3) * .22 + r() * .1, (r() - .5) * .3, false); }
    } else if (id === 'skewer') {
      const one = grp(spin); mesh(cyl(.014, .014, .78, 6), m('#e8cf9a'), one).rotation.z = -PI / 2; for (let i = 0; i < 4; i++) { const o = mesh(i % 2 ? cyl(.055, .055, .1, 10) : box(.13, .13, .13), m(i % 2 ? '#a9c86a' : '#a2521f'), one, -.1 + i * .13, 0, 0); if (i % 2) o.rotation.z = PI / 2; else o.rotation.x = .4 * i + .3; } const tip = mesh(cone(.022, .1, 6), m('#e8cf9a'), one, .43, 0, 0); tip.rotation.z = -PI / 2;
    } else if (id === 'tray') {
      const g = grp(spin); g.rotation.z = .14; mesh(cyl(.34, .3, .05, 28), m('#7d1a14'), g); mesh(geo('rim', () => new T.TorusGeometry(.335, .03, 8, 32)), m('#1e1310'), g, 0, .03, 0).rotation.x = PI / 2; mesh(cyl(.13, .13, .012, 20), m('#e6b23c'), g, 0, .03, 0, false);
    }
    const st = new T.Mesh(geo('streak', () => { const g = new T.PlaneGeometry(1.5, 1, 1, 1); g.translate(-.75, 0, 0); g.setAttribute('color', new T.Float32BufferAttribute([1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1], 4)); return g; }), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide })); st.rotation.x = -PI / 2; st.scale.set(1, id === 'skewer' ? .1 : id === 'tray' ? .5 : .26, 1); st.position.x = -.1; root.add(st);
    return { id, root, spin, keep, streak: st };
  }
  function lantern() {
    const keep = { value: 0 }, root = new T.Group(), g = grp(root), tex = canvas(512, 256, (c, w, h) => { c.fillStyle = '#e03420'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b0f0d'; c.font = '150px "Reggae One",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [128, 384]) { c.fillText('酒', x, 132); } c.strokeStyle = 'rgba(90,10,5,.45)'; c.lineWidth = 4; for (let y = 14; y < h; y += 19) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    const b = mesh(geo('lan', () => { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14; p.push(new T.Vector2(.42 + Math.sin(a * PI) * .32 + (i % 2) * .012, -.55 + a * 1.1)); } return new T.LatheGeometry(p, 32); }), thaw(new T.MeshToonMaterial({ map: tex, gradientMap: ramp, emissive: lin('#6b1408'), side: T.DoubleSide }), keep), g); b.rotation.y = PI * .5;
    for (const y of [-.59, .59]) mesh(cyl(.43, .43, .1, 28), toon('#1e1310', keep), g, 0, y); mesh(cyl(.06, .06, .3, 8), toon('#ffcf3f', keep), g, 0, -.8);
    const rope = mesh(cyl(.03, .03, 3, 8), toon('#e8dcc8', keep), root, 0, 2.2, 0); return { root, g, keep, rope };
  }

  /* ---- 店内 ---- */
  function room(scene) {
    const r = mulberry(11), g = grp(scene), X = 4.95, Z = 5.25, H = 3.5;
    const floor = canvas(1024, 1024, (c, w) => { for (let i = 0; i < 12; i++) { const y = i * w / 12; for (let x = -r() * 400; x < w;) { const l = 330 + r() * 260, s = 47 + r() * 9; c.fillStyle = `hsl(${24 + r() * 6},${46}%,${s}%)`; c.fillRect(x, y, l, w / 12); c.strokeStyle = 'rgba(70,30,10,.16)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const yy = y + 10 + r() * 65; c.beginPath(); c.moveTo(x + 8, yy); c.bezierCurveTo(x + l * .3, yy + 8 * r(), x + l * .6, yy - 8 * r(), x + l - 8, yy); c.stroke(); } c.strokeStyle = 'rgba(60,25,10,.75)'; c.lineWidth = 4; c.strokeRect(x, y, l, w / 12); x += l; } } });
    const fl = new T.Mesh(new T.PlaneGeometry(X * 2, Z * 2), thaw(new T.MeshToonMaterial({ map: floor, gradientMap: ramp }))); fl.rotation.x = -PI / 2; fl.receiveShadow = true; g.add(fl);
    const base = mesh(box(X * 2 + .3, .5, Z * 2 + .3), toon('#4a2413'), g, 0, -.262, 0, false, false); base.receiveShadow = false;
    const wallT = (len, items) => canvas(1024, 358, (c, w, h) => {
      c.fillStyle = '#e9cf9c'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a3d1d'; c.fillRect(0, h * .62, w, h); c.strokeStyle = '#5c2b13'; c.lineWidth = 4; for (let x = 0; x < w; x += 42) { c.beginPath(); c.moveTo(x, h * .62); c.lineTo(x, h); c.stroke(); } c.fillStyle = '#4e2310'; c.fillRect(0, h * .6, w, 12); c.fillRect(0, 0, w, 14); for (const x of [0, w / 3, w * 2 / 3, w - 16]) c.fillRect(x, 0, 16, h); items(c, w, h);
    });
    const slip = (c, x, y, s, t, red) => { c.save(); c.translate(x, y); c.rotate((r() - .5) * .07); c.fillStyle = red ? '#d8321f' : '#fffaf0'; c.fillRect(-17 * s, 0, 34 * s, (t.length * 21 + 14) * s); c.fillStyle = red ? '#fff4dc' : '#201412'; c.font = `${20 * s}px "Yusei Magic","Hiragino Kaku Gothic ProN",sans-serif`; c.textAlign = 'center'; [...t].forEach((q, i) => c.fillText(q, 0, (25 + i * 21) * s)); c.restore(); };
    const back = wallT(X * 2, (c, w, h) => { ['枝豆', '冷奴', 'だし巻き', 'ポテサラ', 'もつ煮'].forEach((t, i) => slip(c, 52 + i * 58, 34, 1.15, t)); ['生ビール', '焼き鳥', 'ハツ', 'つくね'].forEach((t, i) => slip(c, 392 + i * 66, 34, 1.15, t, i === 0)); ['いか焼き', 'お新香', '〆の茶漬', 'ホッピー'].forEach((t, i) => slip(c, 736 + i * 66, 34, 1.15, t, i === 3)); });
    const side = wallT(Z * 2, (c, w, h) => { c.fillStyle = '#1f4f7a'; c.fillRect(80, 30, 190, 130); c.fillStyle = '#fff4dc'; c.font = '74px "Reggae One",serif'; c.fillText('大漁', 100, 122); slip(c, 420, 34, 1.3, '本日のおすすめ', 1); slip(c, 478, 34, 1.15, 'ぶり照り'); slip(c, 536, 34, 1.15, '白子ポン酢'); slip(c, 800, 34, 1.15, '喧嘩禁止', 1); });
    const wall = (t, w, x, z, ry) => { const o = new T.Mesh(new T.PlaneGeometry(w, H), thaw(new T.MeshToonMaterial({ map: t, gradientMap: ramp }))); o.position.set(x, H / 2, z); o.rotation.y = ry; o.receiveShadow = true; g.add(o); };
    wall(back, X * 2, 0, -Z, 0); wall(side, Z * 2, -X, 0, PI / 2); wall(side, Z * 2, X, 0, -PI / 2);
    // 棚と酒瓶、小さい提灯の列
    mesh(box(4.6, .07, .3), toon('#5c2b13'), g, -1.6, 1.55, -Z + .16); const cs = ['#2f6b46', '#7a3d1d', '#e9e2d6', '#274d7a', '#a32b1c']; for (let i = 0; i < 15; i++) { const x = -3.75 + i * .305, c = cs[Math.floor(r() * 5)]; mesh(cyl(.075, .08, .34, 12), toon(c), g, x, 1.76, -Z + .16); mesh(cyl(.028, .05, .16, 10), toon(c), g, x, 2.0, -Z + .16); mesh(cyl(.082, .086, .14, 12), toon('#fff4dc'), g, x, 1.74, -Z + .16, false); }
    for (let i = 0; i < 6; i++) { const x = -4.1 + i * 1.64; if (Math.abs(x - 2.75) < .8) continue; const o = mesh(ball(.2), toon('#e03420', null, { emissive: lin('#7a1a0c') }), g, x, 3.05, -Z + .45); o.scale.set(1, 1.25, 1); mesh(cyl(.09, .09, .06, 12), toon('#1e1310'), g, x, 3.31, -Z + .45, false); mesh(cyl(.09, .09, .06, 12), toon('#1e1310'), g, x, 2.79, -Z + .45, false); }
    // 隅に押しやられた座卓と座布団
    const table = (x, z, ry, tip) => { const t = grp(g, x, tip ? .52 : .42, z); t.rotation.set(tip ? 1.35 : 0, ry, 0, 'YXZ'); mesh(box(1.15, .08, .78), toon('#8a4a22'), t); for (const a of [-.48, .48]) for (const b of [-.3, .3]) mesh(box(.08, .36, .08), toon('#6b3416'), t, a, -.2, b); return t; };
    const t1 = table(-3.95, 4.3, .15); mesh(cyl(.17, .1, .05, 16), toon('#fff4dc'), t1, -.25, .07, 0); mesh(cyl(.07, .06, .16, 12), toon('#f6b322'), t1, .2, .12, .1); mesh(cyl(.05, .06, .2, 10), toon('#e9e2d6'), t1, .34, .14, -.16); table(4.1, 4.45, -.3, 1); table(-4.35, .35, PI / 2 + .05); table(4.3, -.9, PI / 2 - .1);
    for (const [x, z, a, c] of [[-2.9, 4.5, .3, '#b3402f'], [2.8, 4.5, 1, '#33557a']]) { const o = mesh(ball(.34), toon(c), g, x, .06, z); o.scale.set(1, .2, 1); o.rotation.y = a; }
    return g;
  }

  /* ---- 河原。水面は時間が動いている間だけ流れる ---- */
  function river(scene) {
    const r = mulberry(31), g = grp(scene), plane = (w, h, m, x, y, z, rx = -PI / 2) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.rotation.x = rx; o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; };
    const rep = (t, x, y) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; }, tm = t => thaw(new T.MeshToonMaterial({ map: t, gradientMap: ramp }));
    const gravel = canvas(1024, 1024, (c, w) => { c.fillStyle = '#c9b193'; c.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * w, s = 5 + r() * r() * 26; for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { if (x + ox < -40 || x + ox > w + 40 || y + oy < -40 || y + oy > w + 40) continue; c.fillStyle = 'rgba(110,80,60,.4)'; c.beginPath(); c.ellipse(x + ox + 2, y + oy + s * .3, s, s * .7, i, 0, 7); c.fill(); c.fillStyle = `hsl(${28 + (i * 7) % 14},${12 + i % 12}%,${62 + (i * 13) % 20}%)`; c.beginPath(); c.ellipse(x + ox, y + oy, s, s * .7, i, 0, 7); c.fill(); } } });
    plane(44, 25, tm(rep(gravel, 5, 2.85)), 0, 0, 7.9);
    const wt = rep(canvas(512, 512, (c, w) => { c.fillStyle = '#2f8f9d'; c.fillRect(0, 0, w, w); c.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * w, l = 30 + r() * 110; c.strokeStyle = i % 3 ? '#4fb0b8' : '#ffe0a8'; c.lineWidth = 3 + r() * 6; for (const o of [-w, 0, w]) { c.beginPath(); c.moveTo(x + o, y); c.quadraticCurveTo(x + o + l / 2, y - 7, x + o + l, y); c.stroke(); } } }), 5, 1); plane(44, 7, tm(wt), 0, -.05, -8.0);
    plane(44, .35, flat('#fff4dc'), 0, .012, -4.62).receiveShadow = false;
    const grass = toon('#7fa04a'), dark = toon('#5c8240'); const far = mesh(box(44, 2.4, 6), grass, g, 0, .4, -14.4, false, false); far.rotation.x = .25; mesh(box(44, 1.4, 4), dark, g, 0, 2, -18, false, false);
    // 夕空
    const sky = canvas(8, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#6d86c2'); q.addColorStop(.3, '#f2a77c'); q.addColorStop(.5, '#ffd08a'); q.addColorStop(1, '#ffd08a'); c.fillStyle = q; c.fillRect(0, 0, w, h); }); const so = new T.Mesh(new T.SphereGeometry(29, 24, 16), thaw(new T.MeshBasicMaterial({ map: sky, side: T.BackSide }))); g.add(so);
    // 鉄橋と橋脚
    const con = toon('#b9aa9a'), iron = toon('#b5472f'); for (const x of [-8, 0, 8]) { mesh(box(1.1, 4.4, 1.3), con, g, x, 1.7, -9.6); mesh(box(1.8, .4, 1.9), con, g, x, 3.9, -9.6); } mesh(box(44, .5, .2), iron, g, 0, 4.35, -8.7); mesh(box(44, .16, .2), iron, g, 0, 6.1, -8.7); for (let i = 0; i < 22; i++) { const o = mesh(box(.14, 2.3, .14), iron, g, -21 + i * 2, 5.2, -8.7); o.rotation.z = i % 2 ? .72 : -.72; }
    // すすき、転がった石、ドラム缶
    const stalk = toon('#a9a24d'), ear = toon('#f1dfae'); for (let i = 0; i < 46; i++) { const sd = i % 2 ? 1 : -1, x = sd * (5.1 + r() * 3.6), z = -4.2 + r() * 11, h = .9 + r() * .7, q = grp(g, x, 0, z); q.rotation.set((r() - .5) * .3, 0, (r() - .5) * .4); mesh(cyl(.018, .03, 1, 5), stalk, q, 0, h / 2, 0, false).scale.y = h; const e = mesh(ball(.09), ear, q, .03, h + .1, 0, false); e.scale.set(.7, 2.4, .7); e.rotation.z = -.35; }
    for (let i = 0; i < 26; i++) { const a = r() * 7, d = 4.3 + r() * 3, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z < -4.3) continue; const s = .12 + r() * .26, o = mesh(ball(.5), toon(['#a99f94', '#c4b6a4', '#8d8983'][i % 3]), g, x, s * .3, z); o.scale.set(s * 2.2, s * 1.2, s * 1.7); o.rotation.y = a; }
    mesh(cyl(.34, .34, .9, 20), toon('#3d6d8a'), g, -4.35, .45, .5); mesh(cyl(.345, .345, .07, 20), toon('#2b4f66'), g, -4.35, .6, .5, false); const tire = mesh(geo('tire', () => new T.TorusGeometry(.3, .13, 10, 24)), toon('#2f2b2b'), g, 4.2, .14, 1.6); tire.rotation.x = PI / 2;
    return { g, flow(t) { wt.offset.x = -t * .05; } };
  }

  /* ---- 学校の屋上 ---- */
  function roof(scene) {
    const r = mulberry(41), g = grp(scene), tm = t => thaw(new T.MeshToonMaterial({ map: t, gradientMap: ramp })), con = toon('#d9d3c6'), dark = toon('#8f8a80'), steel = toon('#7fa39a');
    const tile = canvas(1024, 1024, (c, w) => { const n = 8, q = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = `hsl(${140 + r() * 12},${11 + r() * 4}%,${62 + r() * 6}%)`; c.fillRect(x * q, y * q, q, q); c.strokeStyle = 'rgba(60,80,70,.5)'; c.lineWidth = 5; c.strokeRect(x * q, y * q, q, q); if (r() < .3) { c.fillStyle = 'rgba(60,80,70,.13)'; c.beginPath(); c.ellipse(x * q + r() * q, y * q + r() * q, 20 + r() * 40, 14 + r() * 24, r() * 3, 0, 7); c.fill(); } } c.strokeStyle = 'rgba(60,80,70,.6)'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { let x = r() * w, y = r() * w; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - .5) * 90; y += r() * 40; c.lineTo(x, y); } c.stroke(); } }); tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(2.5, 2.5);
    const fl = new T.Mesh(new T.PlaneGeometry(22, 22), tm(tile)); fl.rotation.x = -PI / 2; fl.position.set(0, 0, 5.6); fl.receiveShadow = true; g.add(fl);
    // 金網フェンス（奥と左右）
    const net = canvas(128, 128, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#4f7a6c'; c.lineWidth = 7; for (const k of [-w, 0, w]) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + w, w); c.moveTo(k + w, 0); c.lineTo(k, w); c.stroke(); } }); net.wrapS = net.wrapT = T.RepeatWrapping;
    const fence = (len, x, z, ry) => { const f = grp(g, x, 0, z), t = net.clone(); t.needsUpdate = true; t.repeat.set(len * 2.4, 5); f.rotation.y = ry; mesh(box(len, .5, .3), con, f, 0, .25, 0); const p = new T.Mesh(new T.PlaneGeometry(len, 2.1), thaw(new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .4, side: T.DoubleSide }))); p.position.y = 1.55; f.add(p); for (let i = 0; i <= len / 2; i++) mesh(cyl(.045, .045, 2.2, 8), steel, f, -len / 2 + i * 2, 1.55, 0); for (const y of [.62, 2.62]) mesh(box(len, .07, .07), steel, f, 0, y, 0); };
    fence(22, 0, -5.35, 0); fence(22, -11, 5.6, PI / 2); fence(22, 11, 5.6, PI / 2);
    // 階段室、給水タンク、室外機
    const hut = grp(g, 6.9, 0, -2.6); mesh(box(3.4, 3.3, 3), con, hut, 0, 1.65, 0); mesh(box(3.7, .22, 3.3), dark, hut, 0, 3.4, 0); const door = canvas(256, 512, (c, w, h) => { c.fillStyle = '#4f8f83'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f5f57'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = '#fff'; c.fillRect(52, 90, 152, 120); c.fillStyle = '#d8321f'; c.font = '44px "Reggae One",serif'; c.textAlign = 'center'; c.fillText('立入', 128, 142); c.fillText('禁止', 128, 194); c.fillStyle = '#e9e2d6'; c.beginPath(); c.arc(212, 290, 13, 0, 7); c.fill(); }); const d1 = new T.Mesh(new T.PlaneGeometry(1.15, 2.2), tm(door)); d1.position.set(-1.71, 1.12, .3); d1.rotation.y = -PI / 2; hut.add(d1); const d2 = d1.clone(); d2.position.set(-.6, 1.12, 1.51); d2.rotation.y = 0; hut.add(d2);
    const tank = grp(g, -6.7, 0, -2.9); for (const x of [-.8, .8]) for (const z of [-.8, .8]) mesh(box(.13, 1.3, .13), steel, tank, x, .65, z); mesh(cyl(1.25, 1.25, 1.9, 28), toon('#f0ead9'), tank, 0, 2.2, 0); mesh(cone(1.3, .5, 28), toon('#e2dac4'), tank, 0, 3.4, 0); mesh(cyl(1.265, 1.265, .1, 28), steel, tank, 0, 2.5, 0, false);
    for (const z of [.4, 1.9]) { const u = grp(g, -5.3, 0, z); mesh(box(.75, .95, 1.1), toon('#efeae0'), u, 0, .5, 0); const fan = mesh(cyl(.36, .36, .04, 24), dark, u, .38, .52, 0, false); fan.rotation.z = PI / 2; }
    // 置きっぱなしの物：ほうき、バケツ、ボール、鞄
    mesh(cyl(.2, .15, .34, 18), toon('#4a86b8'), g, 4.1, .17, -4.3); const br = grp(g, 4.6, 0, -4.9); br.rotation.z = -.22; mesh(cyl(.025, .025, 1.7, 8), toon('#c98a4b'), br, 0, 1, 0); mesh(box(.34, .3, .12), toon('#d8b45e'), br, 0, .16, 0); mesh(ball(.2), toon('#f4efe4'), g, 3.9, .2, 1.9); const bag = (x, z, ry, c) => { const b = grp(g, x, .16, z); b.rotation.y = ry; mesh(box(.62, .3, .4), toon(c), b); mesh(box(.3, .06, .06), toon('#1e1310'), b, 0, .18, 0); }; bag(-3.9, -4.4, .3, '#2b2b33'); bag(-3.2, -4.55, -.4, '#5a3b2a');
    // 下の街並みと空
    for (let i = 0; i < 26; i++) { const x = -26 + i * 2.1 + r(), h = 3 + r() * 6; mesh(box(1.7 + r(), h, 2), toon(['#c7cfd6', '#b3bfc9', '#d8cdbf', '#a9b7bd'][i % 4]), g, x, h / 2 - 6.2, -13 - r() * 6, false, false); }
    const sky = canvas(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3f8fd0'); q.addColorStop(.5, '#a9dcf2'); q.addColorStop(1, '#a9dcf2'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const x = r() * w, y = 130 + r() * 90; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + k * 13, y - Math.sin(k / 5 * PI) * 12, 9 + r() * 8, 0, 7); c.fill(); } } }); g.add(new T.Mesh(new T.SphereGeometry(29, 32, 20), thaw(new T.MeshBasicMaterial({ map: sky, side: T.BackSide }))));
    return { g };
  }

  /* ---- 粒・輪・ねらい線 ---- */
  function sparks(scene, N = 220) {
    const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), N), d = new T.Object3D(), A = []; im.frustumCulled = false; im.castShadow = false; scene.add(im); let at = 0; const col = new T.Color();
    for (let i = 0; i < N; i++) { A.push({ l: 0 }); d.scale.setScalar(0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col); }
    return { burst(x, y, z, n, c, v = 4, s = .07) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, u = Math.random(), p = A[at]; Object.assign(p, { x, y, z, vx: Math.cos(a) * v * (.4 + u), vz: Math.sin(a) * v * (.4 + u), vy: 1 + Math.random() * v * .8, l: .5 + Math.random() * .5, s: s * (.5 + Math.random()), r: Math.random() * 6 }); im.setColorAt(at, lin(Array.isArray(c) ? c[i % c.length] : c)); at = (at + 1) % N; } im.instanceColor.needsUpdate = true; },
      tick(dt) { A.forEach((p, i) => { if (p.l <= 0 && !p.on) return; p.l -= dt; p.vy -= 11 * dt; p.x += p.vx * dt; p.y = Math.max(.03, p.y + p.vy * dt); p.z += p.vz * dt; p.on = p.l > 0; d.position.set(p.x, p.y, p.z); d.rotation.set(p.r + p.l * 9, p.r, p.l * 7); d.scale.setScalar(p.on ? p.s * Math.min(1, p.l * 4) : 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; } };
  }
  function ribbon(scene) {
    const g = new T.BufferGeometry(), N = 8, pos = new Float32Array(N * 12 * 3), col = new Float32Array(N * 12 * 4); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 4));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 1; scene.add(m); const c = new T.Color();
    return { m, hide() { m.visible = false; }, set(seg, hex, a, w = .1, y = .035) {
      m.visible = true; c.copy(lin(hex)); let n = 0, tot = 0, go = 0; for (let i = 1; i < seg.length; i++) tot += Math.hypot(seg[i][0] - seg[i - 1][0], seg[i][1] - seg[i - 1][1]);
      const v = (x, z, al) => { pos[n * 3] = x; pos[n * 3 + 1] = y; pos[n * 3 + 2] = z; col[n * 4] = c.r; col[n * 4 + 1] = c.g; col[n * 4 + 2] = c.b; col[n * 4 + 3] = al; n++; };
      for (let i = 1; i < seg.length; i++) { let [x0, z0] = seg[i - 1], [x1, z1] = seg[i]; const d = Math.hypot(x1 - x0, z1 - z0) || 1, ux = (x1 - x0) / d, uz = (z1 - z0) / d, last = i === seg.length - 1, h = last ? Math.min(.34, d * .6) : 0; const xe = x1 - ux * h, ze = z1 - uz * h, px = -uz * w / 2, pz = ux * w / 2, a0 = a * (.35 + .65 * go / tot), a1 = a * (.35 + .65 * (go + d) / tot);
        v(x0 + px, z0 + pz, a0); v(x0 - px, z0 - pz, a0); v(xe + px, ze + pz, a1); v(x0 - px, z0 - pz, a0); v(xe - px, ze - pz, a1); v(xe + px, ze + pz, a1); if (last) { v(xe + px * 3.4, ze + pz * 3.4, a); v(xe - px * 3.4, ze - pz * 3.4, a); v(x1, z1, a); } go += d; }
      g.setDrawRange(0, n); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
    } };
  }
  const ring = (scene, r, hex, w = .07) => { const o = new T.Mesh(new T.RingGeometry(r - w, r, 44), new T.MeshBasicMaterial({ color: lin(hex), transparent: true, opacity: .8, depthWrite: false })); o.rotation.x = -PI / 2; o.position.y = .03; o.renderOrder = 1; o.visible = false; scene.add(o); return o; };

  /* ---- 大人数をまとめて描く。関節ごとに形を1つへ焼き固め、同じ種類の人は1回で描く ---- */
  function crowd(scene, id, N) {
    LO = true; const P = person(id); LO = false; const J = P.J, joints = Object.values(J).filter((o, i, a) => a.indexOf(o) === i), keep = new T.InstancedBufferAttribute(new Float32Array(N), 1), parts = []; keep.setUsage(T.DynamicDrawUsage);
    const sc = J.root.scale.x; J.root.scale.setScalar(1); J.root.updateMatrixWorld(true); const own = o => { while (o && !joints.includes(o)) o = o.parent; return o; }, bin = new Map(), drop = [];
    J.root.traverse(o => { if (!o.isMesh || o === P.face) return; const j = own(o), k = j.uuid + (o.material === ink); if (!bin.has(k)) bin.set(k, { j, ink: o.material === ink, p: [], n: [], c: [] }); const b = bin.get(k), g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, m = new T.Matrix4().copy(j.matrixWorld).invert().multiply(o.matrixWorld), nm = new T.Matrix3().getNormalMatrix(m), v = new T.Vector3(), c = o.material.color && (o.material.map ? lin(LOOK[id].arm) : o.material.color); for (let i = 0; i < g.attributes.position.count; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); if (c) b.c.push(c.r, c.g, c.b); } });
    const add = (g, m, j, cast) => { const im = new T.InstancedMesh(g, m, N); im.frustumCulled = false; im.castShadow = cast; im.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(im); return { im, j }; }, body = thaw(new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp })), line = ink.clone();
    for (const b of bin.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); if (!b.ink) { g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); g.setAttribute('aKeep', keep); } parts.push(add(g, b.ink ? line : body, b.j, !b.ink)); }
    const fh = new T.Group(); fh.position.copy(P.face.position); fh.scale.copy(P.face.scale); const fg = P.face.geometry.clone(); fg.setAttribute('aKeep', keep); const faces = {}; for (const m of ['angry', 'shock', 'ko']) { const q = add(fg, thaw(new T.MeshBasicMaterial({ map: faceTex(m, P.spec), transparent: true, depthWrite: false })), fh, false); q.im.renderOrder = 2; faces[m] = q; }
    J.root.traverse(o => { if (o.isMesh) drop.push(o); }); drop.forEach(o => o.parent.remove(o)); J.head.add(fh); J.root.scale.setScalar(sc); const zero = new T.Matrix4().makeScale(0, 0, 0);
    return { J, p: {}, N, size: sc, // 使い方：J.root を置き、ART.pose(this, …) をしてから put(番号, 顔, 色)
      put(i, mood, k) { J.root.updateMatrixWorld(true); for (const q of parts) q.im.setMatrixAt(i, q.j.matrixWorld); for (const m in faces) faces[m].im.setMatrixAt(i, m === mood ? fh.matrixWorld : zero); keep.setX(i, k); },
      count(n) { for (const q of parts.concat(Object.values(faces))) { q.im.count = n; q.im.visible = n > 0; } }, flush() { for (const q of parts.concat(Object.values(faces))) q.im.instanceMatrix.needsUpdate = true; keep.needsUpdate = true; } };
  }
  POSE.ball = { torso: [1.25, 0, 0], head: [.75, 0, 0], armL: [-1.5, 0, .1], armR: [-1.5, 0, -.1], foreL: [-1.3, 0, -.5], foreR: [-1.3, 0, .5], legL: [-1.9, 0, .1], legR: [-1.9, 0, -.1], shinL: [2.2, 0, 0], shinR: [2.2, 0, 0] };

  window.ART = { kit: { mesh, grp, toon, flat, box, cyl, cone, ball, cap, canvas, thaw, mulberry }, crowd, U, lin, person, pose, runPose, rushPose, prop, lantern, room, river, roof, sparks, ribbon, ring };
})();
