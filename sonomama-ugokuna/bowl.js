/* そのまま動くな・ボウリング版：進行・操作・カメラ・音。
   title → intro（群れが襲ってくる→停止）→ plan（時計はまだ動かない）→ act（殴る）→ resolve（ぶち抜く）→ result（→ replay） */
(function () {
  'use strict';
  const T = THREE, B = BOWL, A = ART, U = A.U, PI = Math.PI, $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = $('cv'), show = (id, on) => { $(id).toggleAttribute('hidden', !on); };

  /* ---- 音 ---- */
  const snd = (() => {
    let ac, out, noise, drone, room, on = true;
    const init = () => { if (ac) { ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } out = ac.createGain(); out.gain.value = on ? .7 : 0; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const loop = (f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return g; }; room = loop(520, .7); drone = ac.createGain(); drone.gain.value = 0; drone.connect(out); for (const f of [54, 81.5]) { const o = ac.createOscillator(); o.frequency.value = f; o.connect(drone); o.start(); } };
    const tone = (f0, f1, t, v, type = 'sine', w = 0) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + w; o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(out); o.start(n); o.stop(n + t); };
    const hiss = (f, t, v, q = .8, type = 'bandpass', w = 0) => { if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime + w; s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); s.connect(b).connect(g).connect(out); s.start(n, Math.random()); s.stop(n + t); };
    const fx = {
      tick: () => tone(1500, 1400, .04, .16, 'square'), hurry: () => tone(2100, 2000, .06, .22, 'square'), touch: () => { tone(320, 520, .1, .25, 'triangle'); hiss(1800, .06, .2); }, cut: () => { hiss(5200, .16, .5, 2); tone(900, 300, .1, .15); }, pick: () => tone(700, 760, .05, .12, 'triangle'), no: () => tone(190, 150, .14, .2, 'square'),
      stop: () => { tone(900, 40, .9, .5); hiss(3000, .7, .4, .5); tone(2600, 2590, 1.3, .06); }, go: () => { tone(45, 420, .32, .5); tone(110, 38, .7, .7, 'sine', .3); hiss(700, .5, .5, .4, 'lowpass', .3); },
      hit: () => { tone(170, 45, .2, .9); hiss(900, .12, .8, .6); }, glass: () => { for (let i = 0; i < 5; i++) tone(2200 + Math.random() * 2600, 1800, .22, .1, 'triangle', i * .025); hiss(6000, .3, .5, .6, 'highpass'); }, splash: () => { hiss(1400, .6, .8, .4); hiss(4200, .45, .4, .5); tone(260, 60, .25, .3); }, jab: () => { tone(150 + Math.random() * 60, 60, .08, .5); hiss(1100, .05, .45, .7); }, stab: () => { hiss(4000, .07, .5, 3); tone(1200, 500, .07, .2); }, gong: () => { tone(620, 600, .5, .3, 'triangle'); tone(1490, 1470, .35, .15); }, crash: () => { tone(90, 28, .7, 1); hiss(400, .5, 1, .4, 'lowpass'); hiss(2600, .4, .4, .5); }, thud: () => { tone(100, 40, .16, .5); hiss(300, .1, .4, .5, 'lowpass'); }, pin: n => { const f = 420 * Math.pow(2, Math.min(n, 50) / 22); tone(f * 1.5, f, .09, .3, 'triangle'); tone(150, 55, .12, .5); hiss(1500 + n * 40, .06, .55, 1.2); }, shot: () => { tone(220, 30, .5, 1); hiss(500, .35, 1, .4, 'lowpass'); hiss(2400, .2, .6, .5); }, roll: () => { hiss(180, 1.4, .8, .6, 'lowpass'); }, star: () => { for (const [i, f] of [1568, 2093, 2637].entries()) tone(f, f, .35, .16, 'triangle', i * .06); }, boing: () => { tone(120, 330, .16, .5, 'triangle'); tone(330, 140, .2, .3, 'triangle', .1); }, strike: () => { for (const [i, f] of [523, 659, 784, 1047].entries()) { tone(f, f, .5, .22, 'square', i * .09); tone(f / 2, f / 2, .5, .2, 'triangle', i * .09); } hiss(5000, .9, .3, .3, 'highpass', .3); }, end: () => { tone(523, 523, .5, .2, 'triangle'); tone(784, 784, .7, .2, 'triangle', .12); }, bad: () => { tone(220, 208, .4, .2, 'triangle'); tone(165, 150, .7, .2, 'triangle', .2); },
    };
    return { init, play: (n, v) => fx[n] && fx[n](v), amb(r, d) { if (!ac) return; room.gain.setTargetAtTime(r, ac.currentTime, .03); drone.gain.setTargetAtTime(d, ac.currentTime, .1); }, toggle() { on = !on; if (ac) out.gain.value = on ? .7 : 0; return on; } };
  })();

  /* ---- 画面 ---- */
  const ren = new T.WebGLRenderer({ canvas: cv, antialias: true }); ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = A.lin('#8fcdec'); const cam = new T.PerspectiveCamera(34, 1, .1, 120);
  scene.add(new T.HemisphereLight(0xf3f8ff, 0x9a7a60, .62)); const sun = new T.DirectionalLight(0xfff0cf, .74); sun.position.set(-3.5, 11, 3.5); sun.target.position.set(0, 0, -2.5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 24 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
  let hero, horde, fx, aimL, shotL, hitR, selR, tapR, W = 1, H = 1, fit = {}, low = false;
  const G = { mode: 'load', t: 0, st: B.stage(2), n: 1, hero: { x: 0, z: B.HERO.z }, time: B.LIMIT, shots: [], cmds: [], cur: null, sel: null, drag: null, best: {}, open: 1, dt: 0, stop: 0 };
  try { G.best = JSON.parse(localStorage.getItem('sonomama-bowl') || '{}'); G.open = Object.keys(G.best).reduce((m, k) => G.best[k] >= B.stage(+k).goal ? Math.max(m, +k + 1) : m, 1); } catch (e) { }

  /* ---- 商店街 ---- */
  function street() {
    const { mesh, grp, toon, flat, box, cyl, cone, ball, canvas, thaw } = A.kit, g = new T.Group(); scene.add(g);
    const tex = canvas(512, 1024, (c, w, h) => { c.fillStyle = '#e9dcc4'; c.fillRect(0, 0, w, h); const s = 64; for (let y = 0; y < h / s; y++) for (let x = 0; x < w / s; x++) { const mid = x > 1 && x < 6; c.fillStyle = mid ? ((x + y) % 2 ? '#f1e6d0' : '#e6d6ba') : ((x + y) % 2 ? '#cf8d6a' : '#c47e5c'); c.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3); } });
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 3.2); const fl = new T.Mesh(new T.PlaneGeometry(B.RX * 2 + .5, 40), thaw(new T.MeshLambertMaterial({ map: tex }))); fl.rotation.x = -PI / 2; fl.position.z = -8; fl.receiveShadow = true; g.add(fl);
    const NAME = [['魚まさ', '#2b6cb0'], ['八百源', '#3d8b4a'], ['喫茶ルル', '#8a4b2a'], ['床屋サトウ', '#c0392b'], ['肉のかどや', '#a8322a'], ['電器ナガイ', '#d08a1e'], ['文具みどり', '#2f7f78'], ['たばこ', '#b3402f'], ['団子の月見', '#7a5a9c'], ['金物いしい', '#5b6570'], ['薬局', '#2f8f5f'], ['うどん', '#33557a']];
    const wall = ['#f0e2c8', '#d9c6a6', '#e7d3bd', '#cfd6d2', '#ecd9b0'], X = B.RX + .32;
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) {
      const z = 5.2 - i * 2.6, q = (i * 2 + (s > 0 ? 5 : 0)) % 12, [name, col] = NAME[q], u = grp(g, s * X, 0, z); const h = 3.6 + (q % 3) * .5; mesh(box(1.6, h, 2.56), toon(wall[q % 5]), u, s * .8, h / 2, 0);
      if (q % 3) { mesh(box(.05, 1.7, 2.05), toon('#9fb0b8'), u, -s * .02, .85, 0, false); for (let k = 0; k < 6; k++) mesh(box(.03, .03, 2.05), toon('#7d8f98'), u, -s * .055, .25 + k * .27, 0, false, false); } else { mesh(box(.05, 1.7, 2.05), toon('#4a3528'), u, -s * .02, .85, 0, false); for (let k = 0; k < 3; k++) mesh(box(.3, .34, .56), toon(['#d96b2f', '#7fae3c', '#e0b23a'][k]), u, s * .06, .5, (k - 1) * .66, false); }
      for (let k = 0; k < 5; k++) { const a = mesh(box(.62, .04, .5), toon(k % 2 ? '#fff6e4' : col), u, -s * .2, 1.98, (k - 2) * .5, false); a.rotation.z = s * .42; }
      const sg = canvas(128, 320, (c, w, h2) => { c.fillStyle = col; c.fillRect(0, 0, w, h2); c.fillStyle = '#fff6e4'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = Math.min(80, 290 / name.length); c.font = `${f}px "Reggae One",serif`; [...name].forEach((ch, k) => { c.save(); c.translate(w / 2, h2 / 2 + (k - (name.length - 1) / 2) * f); if (ch === 'ー') c.rotate(PI / 2); c.fillText(ch, 0, 0); c.restore(); }); });
      const b = mesh(box(.5, 1.2, .1), toon('#fff6e4'), u, -s * .08, 2.95, .95); const f = new T.Mesh(new T.PlaneGeometry(.46, 1.15), thaw(new T.MeshBasicMaterial({ map: sg }))); f.position.set(-s * .08, 2.95, 1.005); u.add(f); b.castShadow = false;
    }
    // 奥のアーチと空
    const ar = grp(g, 0, 0, -13.5); for (const s of [-1, 1]) mesh(cyl(.16, .16, 5, 12), toon('#c0392b'), ar, s * 3.2, 2.5, 0); const st = canvas(1024, 192, (c, w, h) => { c.fillStyle = '#c0392b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd35a'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff6e4'; c.font = '128px "Reggae One",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('夕やけ商店街', w / 2, h / 2 + 6); });
    mesh(box(6.9, 1.35, .3), toon('#7d170c'), ar, 0, 4.9, 0); const sf = new T.Mesh(new T.PlaneGeometry(6.7, 1.25), thaw(new T.MeshBasicMaterial({ map: st }))); sf.position.set(0, 4.9, .17); ar.add(sf);
    const sky = canvas(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4a9fd8'); q.addColorStop(.46, '#c4e8f2'); q.addColorStop(.52, '#ffe7bd'); q.addColorStop(1, '#ffe7bd'); c.fillStyle = q; c.fillRect(0, 0, w, h); const r = A.kit.mulberry(4); c.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { const x = r() * w, y = 120 + r() * 100; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + k * 14, y - Math.sin(k / 5 * PI) * 13, 9 + r() * 9, 0, 7); c.fill(); } } }); g.add(new T.Mesh(new T.SphereGeometry(60, 32, 20), thaw(new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false }))));
    const gd = new T.Mesh(new T.PlaneGeometry(120, 120), thaw(new T.MeshLambertMaterial({ color: A.lin('#b9a78c') }))); gd.rotation.x = -PI / 2; gd.position.y = -.03; g.add(gd);
  }

  /* ---- 群れ：種類ごとに1体の骨組みを使い回して、全員分の姿勢を書き込む ---- */
  const SCALE = .92; // 人の大きさ
  function makeHorde() {
    const C = {}; for (const [k, n] of [['punch', 26], ['thMug', 26], ['thTray', 26], ['kick', 26], ['sumo', 2]]) C[k] = A.crowd(scene, k, n);
    const q1 = new T.Quaternion(), q2 = new T.Quaternion(), ax = new T.Vector3(), up = new T.Vector3(0, 1, 0), off = new T.Vector3();
    return {
      // e: {id,kind,x,z,y,st,...}。v は見た目だけの状態（回転など）
      draw(list, V, f) { const at = {}; for (const k in C) at[k] = 0; for (const e of list) { const c = C[e.kind], i = at[e.kind]++, v = V[e.id], o = f(e, v), r = c.J.root, s = c.size * SCALE * (o.s ?? 1); r.scale.setScalar(Math.max(.0001, s)); A.pose(c, o.pose); q1.setFromAxisAngle(up, PI / 2 - o.face);
        if (o.ang !== undefined) { ax.set(Math.sin(e.dir), 0, -Math.cos(e.dir)); q2.setFromAxisAngle(ax, o.ang); r.quaternion.copy(q2).multiply(q1); off.set(0, .72 * s, 0).applyQuaternion(q2); r.position.set(e.x - off.x, o.h * SCALE * c.size - off.y, e.z - off.z); r.position.y += e.y || 0; } else { r.quaternion.copy(q1); r.position.set(e.x, e.y || 0, e.z); }
        c.put(i, o.mood, o.k); } for (const k in C) { C[k].count(at[k]); C[k].flush(); } },
    };
  }
  const phase = id => B.noise(id, 7) * 6.28, toHero = e => Math.atan2(B.HERO.z - e.z, B.HERO.x - e.x);
  let V = []; const newV = () => { V = G.st.E.map(e => ({ ang: 0, k: 0 })); };
  // 止まっている間の群れ。back = 停止の何秒前か（襲ってくる場面用）
  function drawFrozen(back = 0, keepAll = 0) {
    const cur = G.cur && G.cur.at !== undefined ? G.cur : null, busy = new Set(G.shots.map(s => s.id)), sel = G.sel && G.sel.id, pre = G.drag && G.drag.o;
    const list = back ? G.st.E.map(e => { const a = toHero(e); return { ...e, x: e.x - Math.cos(a) * back * 3.4, z: e.z - Math.sin(a) * back * 3.4 }; }) : G.st.E;
    horde.draw(list, V, (e, v) => {
      const shot = G.shots.find(s => s.id === e.id) || (cur && cur.id === e.id ? cur : null); if (shot) { const j = cur === shot ? Math.sin(G.t * 47) * .16 : 0; return { pose: 'beaten', face: shot.a + PI + j, mood: 'ko', k: 1 }; }
      const lit = keepAll || e.id === sel || (pre && pre.id === e.id) || G.cmds.some(c => c.id === e.id); return { pose: A.runPose(phase(e.id) - back * 11), face: toHero(e), mood: 'angry', k: lit ? 1 : 0 };
    });
  }
  function drawSim(sim, dt) {
    const flee = G.flee || 0;
    horde.draw(sim.E.filter(e => e.st !== 'gone'), V, (e, v) => {
      const col = 1;
      if (e.st === 'held') return { pose: 'beaten', face: e.a + PI, mood: 'ko', k: col };
      if (e.st === 'ball') { v.ang += Math.hypot(e.vx, e.vz) / .42 * dt * .7; return { pose: 'ball', face: e.dir, mood: 'ko', k: col, ang: v.ang, h: .62 }; }
      if (e.st === 'star') { v.star = (v.star || 0) + dt; e.z -= 22 * dt; e.y = v.star * 14; return { pose: 'fly', face: e.dir, mood: 'ko', k: col, ang: v.ang += dt * 14, h: .7, s: clamp(1.1 - v.star * 1.6, 0, 1) }; }
      if (e.st === 'fling' || e.st === 'down') { const air = e.y > .02, tgt = Math.round((v.ang - PI / 2) / (2 * PI)) * 2 * PI + PI / 2; if (air) v.ang += (7 + Math.abs(e.spin)) * dt; else v.ang += (tgt - v.ang) * (1 - Math.exp(-14 * dt)); v.h = mix(v.h ?? .72, air ? .72 : .24, 1 - Math.exp(-(air ? 6 : 16) * dt)); return { pose: air || e.st === 'fling' ? 'fly' : 'lie', face: e.dir + PI, mood: 'ko', k: col, ang: v.ang, h: v.h }; }
      if (e.st === 'stop') return flee ? (e.z -= Math.min(flee, 1) * 5.5 * dt, { pose: A.runPose(G.t * 16 + phase(e.id)), face: -PI / 2, mood: 'shock', k: col }) : { pose: 'guardHit', face: toHero(e), mood: 'shock', k: col };
      return { pose: A.runPose(phase(e.id) + sim.t * 9), face: toHero(e), mood: 'angry', k: col };
    });
  }
  const heroAt = (x, z, a) => { hero.J.root.position.set(x, 0, z); hero.J.root.rotation.y = PI / 2 - a; };

  /* ---- カメラ ---- */
  const cs = { p: new T.Vector3(), l: new T.Vector3(), fov: 40 };
  const vfov = hd => clamp(2 * Math.atan(Math.tan(hd * PI / 360) / cam.aspect) * 180 / PI, 34, 82);
  function resize() {
    W = innerWidth; H = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.25 : 2)); ren.setSize(W, H, false); cam.aspect = W / H; const tall = W < H, pitch = tall ? .98 : .72, zs = G.st.E.map(e => e.z), z0 = Math.min(...zs) - .5, z1 = B.HERO.z + .5, mid = (z0 + z1) / 2; cam.fov = 34; cam.clearViewOffset(); cam.updateProjectionMatrix();
    const top = tall ? 96 : 54, bot = tall ? 128 : 62, pts = []; for (const x of [-B.RX, B.RX]) for (const z of [z0, z1]) for (const y of [0, 1.7]) pts.push(new T.Vector3(x, y, z)); const v = new T.Vector3(); let lo = 5, hi = 70, r;
    const probe = d => { cam.position.set(0, Math.sin(pitch) * d, mid + Math.cos(pitch) * d); cam.lookAt(0, .5, mid); cam.updateMatrixWorld(); let x = 0, a = 9, b = -9; for (const p of pts) { v.copy(p).project(cam); x = Math.max(x, Math.abs(v.x)); a = Math.min(a, v.y); b = Math.max(b, v.y); } return { x, a, b }; };
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; r = probe(d); if (r.x < 1 && (r.b - r.a) / 2 * H < H - top - bot) hi = d; else lo = d; } r = probe(hi); fit = { p: new T.Vector3(0, Math.sin(pitch) * hi, mid + Math.cos(pitch) * hi), l: new T.Vector3(0, .5, mid), dy: (1 - (r.a + r.b) / 2) / 2 * H - (top + (H - top - bot) / 2) };
  }
  function camera(dt, snap) {
    const p = new T.Vector3(), l = new T.Vector3(); let fov = 34, dy = 0, k = 4;
    if (G.mode === 'title') { const a = Math.sin(G.t * .3) * .2; p.set(Math.sin(a) * 7, 2.5, 9.6); l.set(0, 1.5, 0); fov = vfov(44); }
    else if (G.mode === 'intro') { p.set(0, 2.1, 9.2); l.set(0, 1.1, 0); fov = vfov(46); k = 6; if (G.stopped) { p.copy(fit.p); l.copy(fit.l); fov = 34; dy = fit.dy; k = 5; } }
    else if (G.mode === 'plan' || G.mode === 'act') { p.copy(fit.p); l.copy(fit.l); dy = fit.dy; k = 5; }
    else if (G.mode === 'resolve' || G.mode === 'result') { const z = G.fz ?? 1; p.set((G.fx || 0) * .35, 3.6, z + 6.2); l.set((G.fx || 0) * .55, .5, z - 1.4); fov = vfov(48); k = G.at < .35 ? 12 : 4.5; if (G.mode === 'result') { p.set(0, 6, 9.5); l.set(0, W < H ? -2.6 : -1.6, 1); k = 1.6; } }
    else if (G.mode === 'replay') { const q = ease(G.at / 3); p.set(mix(1.5, .4, q), mix(.75, 2.4, q), Math.min(...G.st.E.map(e => e.z)) - mix(2.3, 4.6, q)); l.set(0, .9, 2); fov = vfov(52); k = G.at < .1 ? 99 : 4; }
    k = snap ? 1 : 1 - Math.exp(-k * dt); cs.p.lerp(p, k); cs.l.lerp(l, k); cs.fov += (fov - cs.fov) * k; cs.dy = (cs.dy || 0) + (dy - (cs.dy || 0)) * k; G.shake = Math.max(0, (G.shake || 0) - dt * 2.4); const s = calmMotion ? 0 : G.shake * G.shake * .3;
    cam.position.copy(cs.p).add(new T.Vector3((Math.random() - .5) * s, (Math.random() - .5) * s, 0)); cam.lookAt(cs.l); cam.aspect = W / H; cam.fov = cs.fov; cam.setViewOffset(W, H, 0, cs.dy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  const toS = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, f: v.z < 1 }; };
  const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0); const toW = (sx, sy, y) => { ray.setFromCamera({ x: sx / W * 2 - 1, y: 1 - sy / H * 2 }, cam); pl.constant = -y; const v = new T.Vector3(); return ray.ray.intersectPlane(pl, v) ? v : null; };

  /* ---- 文字と演出 ---- */
  let capT; const cap = (s, t = 1.4, c = '') => { const e = $('cap'); clearTimeout(capT); if (!s) { e.classList.remove('on'); return; } e.textContent = s; e.className = 'on ' + c; if (t) capT = setTimeout(() => e.classList.remove('on'), t * 1000); };
  const hint = s => { $('hint').hidden = !s; if (s && $('hint').textContent !== s) $('hint').textContent = s; };
  const pop = (s, x, z, c = '', y = 1.5) => { const q = toS(x, y, z); if (!q.f) return; const d = document.createElement('div'); d.className = 'pop ' + c; d.textContent = s; document.body.appendChild(d); const w = d.offsetWidth; d.style.translate = `${clamp(q.x - w / 2, 6, W - w - 6)}px ${clamp(q.y - 20, 60, H - 60)}px`; d.style.rotate = (Math.random() * 16 - 8) + 'deg'; setTimeout(() => d.remove(), 760); };
  const flash = () => { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }, buzz = n => { try { if (navigator.vibrate && !calmMotion) navigator.vibrate(n); } catch (e) { } };
  const hideLines = () => { aimL.hide(); shotL.forEach(l => l.hide()); hitR.concat(selR, tapR).forEach(r => { r.visible = false; }); };
  function wave(on, x, z) { G.wave = 1; G.waveT = 0; U.uC.value.set(x, z); U.uStop.value = on; U.uR.value = 0; }

  /* ---- 進行 ---- */
  function mode(m) { G.mode = m; G.at = 0; }
  const WORD = { 1: ['変なのが、10人来た。', '先頭の男をつかんで、奥へスワイプ'], 2: ['30人に増えた。', '誰かをつかんで、飛ばしたい方へスワイプ'], 3: ['50人。力士もいる。', '力士は玉でしか倒れない。殴り飛ばすなら4秒かかる'] };
  function load(n) { G.n = n; G.st = B.stage(n); newV(); resize(); }
  function begin(n, skip) {
    snd.init(); load(n); Object.assign(G, { hero: { x: 0, z: B.HERO.z }, time: B.LIMIT, shots: [], cmds: [], cur: null, sel: null, drag: null, sim: null, flee: 0, stopped: false, stop: 0, last: 10 }); for (const i of ['title', 'res', 'count', 'foot', 'act', 'skip']) show(i, false); hideLines(); show('hud', false); $('go').classList.remove('call'); $('left').textContent = G.st.E.length;
    if (skip) { G.stopped = true; U.uStop.value = 1; U.uR.value = 40; G.wave = 0; plan(); } else { U.uStop.value = 0; U.uR.value = 40; G.wave = 0; mode('intro'); cap(WORD[n][0], 1.3); snd.amb(.06, 0); }
  }
  function plan() { mode('plan'); show('hud', true); show('foot', true); show('go', false); show('redo', false); snd.amb(0, .07); ask(); }
  const queued = () => G.cmds.concat(G.cur || []).reduce((s, c) => s + B.beatTime(G.st.E[c.id]) - (c.at || 0), 0), room = () => G.time - queued();
  function ask() { const s = G.sel, n = G.shots.length + G.cmds.length + (G.cur ? 1 : 0); if (G.noT > 0) return; hint(s ? '飛ばす方をタップ' : G.cur ? `${B.beatTime(G.st.E[G.cur.id])}秒殴る` : !n ? WORD[G.n][1] : room() < B.BEAT + .15 ? 'もう殴る時間がない。時間を動かす' : 'もう一人殴るか、時間を動かす'); }
  function warn(s) { snd.play('no'); hint(s); G.noT = 1.6; }
  function select(e) { if (isShot(e)) return warn('そいつは、もう十分に殴った'); const c = cost(e); if (c > room()) return warn(`そいつを殴るには${c.toFixed(1)}秒いる。もう間に合わない`); G.sel = { id: e.id }; G.noT = 0; snd.play('pick'); ask(); }
  const isShot = e => G.shots.some(s => s.id === e.id) || G.cmds.some(c => c.id === e.id) || !!(G.cur && G.cur.id === e.id);
  function cost(e, a = -PI / 2) { let p = G.hero; for (const c of (G.cur ? [G.cur] : []).concat(G.cmds)) p = c.to || B.beatStand(G.st.E[c.id], c.a); const q = B.beatStand(e, a); return B.beatTime(e) + Math.hypot(q.x - p.x, q.z - p.z) / B.SPEED; }
  function punch(e, a) { if (a === undefined) return; const c = cost(e, a); G.sel = null; if (c > room()) return warn('もう殴る時間が足りない'); if (G.mode === 'plan') mode('act'); G.noT = 0; G.cmds.push({ id: e.id, a }); snd.play('pick'); ask(); }
  function act(dt) {
    if (!G.cur && G.cmds.length) { G.cur = G.cmds.shift(); G.cur.to = B.beatStand(G.st.E[G.cur.id], G.cur.a); ask(); }
    const c = G.cur, h = G.hero; if (!c) { A.pose(hero, 'guard', .15); return; } G.time = Math.max(0, G.time - dt);
    if (c.at === undefined) { const dx = c.to.x - h.x, dz = c.to.z - h.z, d = Math.hypot(dx, dz), s = B.SPEED * dt; if (d <= s) { h.x = c.to.x; h.z = c.to.z; c.at = 0; c.ph = 0; c.k = 0; } else { h.x += dx / d * s; h.z += dz / d * s; heroAt(h.x, h.z, Math.atan2(dz, dx)); A.pose(hero, A.runPose(G.t * 17), .5); } return; }
    const e = G.st.E[c.id], all = B.beatTime(e), was = c.ph; c.at += dt; const k = clamp(c.at / all, 0, 1); c.ph += dt * (17 + 26 * k); heroAt(h.x, h.z, c.a); A.pose(hero, A.rushPose(c.ph), .7);
    if (Math.floor(c.ph / PI) !== Math.floor(was / PI)) { c.k++; snd.play('jab'); G.shake = Math.max(G.shake || 0, .3 + k * .25); fx.burst(e.x - Math.cos(c.a) * .3, .7 + (c.k % 3) * .3, e.z - Math.sin(c.a) * .3, 3, ['#fff', '#ffcf3f'], 2.6, .06); if (c.k % 4 === 2) pop(['ドカ', 'バキ', 'ボコ', 'ベシ'][(c.k >> 2) % 4], e.x + (c.k % 8 < 4 ? -.5 : .5), e.z, '', 1.3); }
    if (k >= 1) { G.shots.push({ id: c.id, a: c.a }); G.cur = null; snd.play('hit'); buzz(25); G.shake = .8; fx.burst(e.x, 1, e.z, 16, ['#fff', '#ffcf3f'], 4, .08); ask(); }
  }
  function release() {
    if (G.mode !== 'act' || !G.shots.length && (G.cur || G.cmds.length)) return; G.cmds = []; G.cur = G.sel = G.drag = null; const f = new B.Sim(G.st, G.shots).run(); G.out = { n: f.n, all: G.st.E.length, shots: G.shots.length, t: f.t };
    document.querySelectorAll('.pop').forEach(p => p.remove()); show('foot', false); show('hud', false); hideLines(); start('resolve'); snd.play('go'); snd.amb(0, 0); flash(); cap('動け。', .4); wave(0, G.hero.x, G.hero.z);
  }
  function start(m) { G.sim = new B.Sim(G.st, G.shots); const f0 = G.shots.length ? G.st.E[G.shots[0].id] : { x: 0, z: 1 }; G.fx = f0.x * .6; G.fz = Math.min(f0.z, 1.6); G.popT = 0; G.evi = 0; G.acc = 0; G.stop = 0; G.flee = 0; newV(); mode(m); show('count', false); }
  // 追うのは、いま飛んでいる人たちのまん中（玉は重め）
  function focus(sim, dt) { let x = 0, z = 0, w = 0; for (const e of sim.E) if (e.st === 'ball' || e.st === 'fling') { const k = (e.st === 'ball' ? 5 : 1) * Math.min(1, Math.hypot(e.vx, e.vz) / 3); x += e.x * k; z += e.z * k; w += k; } if (w < 2) return; const k = 1 - Math.exp(-3.2 * dt); G.fx += (x / w - G.fx) * k; G.fz += (clamp(z / w, -7.5, 2) - G.fz) * k; }
  const boom = (s, x, z, c, y) => { if (G.t < G.popT) return; G.popT = G.t + .34; pop(s, x, z, c, y); }; // 文字は続けて出しすぎない
  function events(loud) {
    const sim = G.sim; let kos = 0;
    while (G.evi < sim.ev.length) {
      const e = sim.ev[G.evi++], b = (n, c, v, s, y = 1) => fx.burst(e.x, y, e.z, n, c, v, s);
      if (e.type === 'shot') { snd.play('shot'); snd.play('roll'); buzz(60); G.shake = 1.5; b(26, ['#fff', '#ffcf3f', '#ff5a48'], 7, .11); boom(e.big ? 'ズドォォン' : 'ドゴォッ', e.x, e.z, 'r', 2.3); cap(''); num(e.n); }
      if (e.type === 'ko') { kos++; b(5, ['#fff', '#ffcf3f'], 5, .08, 1.1); G.shake = Math.max(G.shake || 0, .75); if (kos < 4) snd.play('pin', e.n); if (e.n % 6 === 0 && loud) boom(['スコーン', 'パカーン', 'ドサドサッ'][(e.n / 6) % 3], e.x, e.z, '', 2.2); num(e.n); if (e.n === G.out.n && e.n > 3) { G.stop = .3; b(30, ['#fff', '#ffcf3f', '#ff5a48'], 8, .1); } }
      if (e.type === 'wall') { snd.play(e.v > 7 ? 'crash' : 'thud'); b(8, ['#9fb0b8', '#fff', '#d96b2f'], 4, .09, .6 + e.y); if (e.v > 8) { boom('ガシャーン', e.x, e.z, 'd', 2); G.shake = Math.max(G.shake, 1); } }
      if (e.type === 'land') { b(3, '#e4cfa9', 2, .08, .1); if (e.who % 3 === 0) snd.play('thud'); }
      if (e.type === 'star') { snd.play('star'); G.star = 1; }
      if (e.type === 'boing') { snd.play('boing'); boom('ボヨーン', e.x, e.z, 'd', 2.4); }
    }
    if (kos) { G.stop = Math.max(G.stop, Math.min(.07, .02 * kos)); buzz(12); }
  }
  function num(n) { const c = $('count'); c.hidden = false; c.innerHTML = +n + '<small>人</small>'; c.classList.remove('p'); void c.offsetWidth; c.classList.add('p'); }
  function result() {
    document.querySelectorAll('.pop').forEach(p => p.remove()); mode('result'); show('skip', false); show('count', false); const o = G.out, st = G.st, left = o.all - o.n, win = o.n >= st.goal, all = !left; const old = G.best[G.n] || 0; if (o.n > old) { G.best[G.n] = o.n; try { localStorage.setItem('sonomama-bowl', JSON.stringify(G.best)); } catch (e) { } } if (win) G.open = Math.max(G.open, G.n + 1);
    $('rn').textContent = o.n; $('of').textContent = `／${o.all}人`; $('rt').textContent = all ? (o.shots === 1 ? '一人でストライク' : 'ストライク') : win ? (left <= o.all * .1 ? 'ほぼ全員' : 'だいたい片づいた') : '残りに囲まれた';
    $('rs').textContent = o.shots ? `${o.shots}人殴って、${o.n}人倒した。` : '誰も殴らずに、時間を動かした。'; $('rb').textContent = !win ? `あと${st.goal - o.n}人倒せばクリア。` : all ? (o.shots > 1 ? '殴る人数を減らすと、もっとえらい。' : 'これ以上はない。') : `残り${left}人は、走って帰った。`;
    const nx = win && G.n < 3; show('next', nx); $('again').className = nx ? 'sub' : 'big'; show('res', true); snd.play(all ? 'strike' : win ? 'end' : 'bad');
  }

  /* ---- 線と輪 ---- */
  function drawLines() {
    const d = G.drag && G.drag.o ? G.drag : G.hov && G.sel ? G.hov : null, taken = new Set(G.shots.map(s => s.id)); let n = 0; hitR.forEach(r => { r.visible = false; });
    const done = G.shots.concat(G.cur || [], G.cmds); shotL.forEach((l, i) => { const s = done[i]; if (!s) return l.hide(); const e = G.st.E[s.id]; l.set(cut(B.aim(G.st, s.id, s.a, taken).seg, 5), '#ff7a2a', .8, .3); });
    if (d && d.a !== undefined) { const r = B.aim(G.st, d.o.id, d.a, taken); aimL.set(r.seg, '#ffd84a', 1, .42, .05); for (const id of r.hits) { const q = hitR[n++]; if (!q) break; const e = G.st.E[id]; q.visible = true; q.position.set(e.x, .045, e.z); q.scale.setScalar(e.r / .36); } } else aimL.hide();
    const o = d ? d.o : G.sel ? G.st.E[G.sel.id] : null; selR.visible = !!o; if (o) { selR.position.set(o.x, .05, o.z); selR.scale.setScalar(o.r / .36 * (1 + .06 * Math.sin(G.t * 7))); }
  }
  const cut = (seg, len) => { const o = [seg[0]]; for (let i = 1; i < seg.length; i++) { const [a, b] = seg[i - 1], [c, d] = seg[i], l = Math.hypot(c - a, d - b); if (l >= len) { o.push([a + (c - a) * len / l, b + (d - b) * len / l]); break; } o.push(seg[i]); len -= l; } return o; };
  function ui() {
    const p = G.mode === 'plan' || G.mode === 'act'; if (p) { show('act', !!G.sel); show('go', G.mode === 'act' && !G.sel && !!G.shots.length); show('redo', G.mode === 'act' && !G.sel); const full = !G.cur && !G.cmds.length && room() < B.BEAT + .15; $('go').classList.toggle('call', full); $('go').disabled = !!G.cur || !!G.cmds.length; }
    const c = G.mode === 'plan' && G.n === 1 && !G.drag && !G.sel; show('coach', c || (G.mode === 'plan' && G.n === 1 && !!G.sel && !G.drag)); if (c) { const k = ease((G.t % 1.8) / 1.1), a = toS(G.st.E[0].x, .8, G.st.E[0].z), b = toS(0, .8, -3.6); $('coach').style.transform = `translate(${mix(a.x, b.x, k)}px,${mix(a.y, b.y, k)}px)`; $('coach').style.opacity = G.t % 1.8 > 1.45 ? 0 : 1; } else if (!$('coach').hidden) { const b = toS(0, .8, -3.2); $('coach').style.opacity = 1; $('coach').style.transform = `translate(${b.x}px,${b.y + 12 * Math.abs(Math.sin(G.t * 4))}px)`; }
  }

  /* ---- 毎フレーム ---- */
  function step(dt) {
    G.t += dt; G.at = (G.at || 0) + dt; if (G.noT > 0 && (G.noT -= dt) <= 0 && (G.mode === 'plan' || G.mode === 'act')) ask();
    if (G.wave) { G.waveT += dt; U.uR.value = G.waveT * 22; if (U.uR.value > 26) { U.uR.value = 40; G.wave = 0; } }
    if (G.mode === 'title') { heroAt(0, B.HERO.z, -PI / 2); A.pose(hero, 'guard', .2); drawFrozen(0, 0); U.uStop.value = 1; U.uR.value = 40; }
    if (G.mode === 'intro') { const T0 = 1.35, b = Math.max(0, T0 - G.at); heroAt(0, B.HERO.z, -PI / 2); A.pose(hero, 'guard', .3); hero.mood(G.stopped ? 'calm' : 'shock'); drawFrozen(b, G.stopped && U.uR.value > 39 ? 0 : 0); if (!G.stopped && G.at >= T0) { G.stopped = true; flash(); snd.play('stop'); snd.amb(0, .07); wave(1, 0, B.HERO.z); cap('――止まった。', 1.2); } if (G.at > T0 + .8) plan(); }
    if (G.mode === 'plan') { heroAt(G.hero.x, G.hero.z, -PI / 2); A.pose(hero, 'guard', .1); hero.mood('calm'); }
    if (G.mode === 'act') { act(dt); if (G.time <= 0 && G.shots.length) release(); }
    if (G.mode === 'plan' || G.mode === 'act') { drawFrozen(); drawLines(); $('time').textContent = G.time.toFixed(1); $('time').classList.toggle('low', G.time < 2); }
    if (G.mode === 'resolve' || G.mode === 'replay') {
      const sim = G.sim, re = G.mode === 'replay'; let r = G.at < .55 ? .22 : re ? .5 : .66; if (G.stop > 0) { G.stop -= dt; r = .06; } G.acc += dt * r; let k = 0; while (G.acc >= B.DT && !sim.done) { sim.step(); G.acc -= B.DT; k++; } if (sim.done) G.end = (G.end || 0) + dt; else G.end = 0;
      if (sim.done && sim.n < sim.E.length && G.out.n >= G.st.goal) G.flee += dt * 2; events(!re); focus(sim, dt); if (k) for (const e of sim.E) if (e.st === 'ball') fx.burst(e.x, e.big ? .5 : .3, e.z, e.big ? 4 : 2, ['#ff7a2a', '#ffcf3f', '#fff'], 1.4, e.big ? .2 : .13); drawSim(sim, dt * r); heroAt(0, B.HERO.z + .4, re ? PI / 2 : PI / 2); A.pose(hero, 'tidy', .2); hero.mood('calm');
      if (G.end && !G.said && sim.n === sim.E.length && !re) { G.said = 1; cap('ストライク！', 1.3, 'st'); flash(); }
      if (G.end > (sim.n === sim.E.length ? 1.3 : .9)) { G.said = 0; result(); }
    }
    if (G.mode === 'result' && G.sim) { if (G.flee) G.flee += dt * 2; drawSim(G.sim, dt); A.pose(hero, 'tidy', .1); }
    fx.tick(dt); ui();
  }
  function render() { camera(G.dt); ren.render(scene, cam); }

  /* ---- 操作：人をつかんで、飛ばしたい方へスワイプ。タップで選んで、方向をタップでも同じ ---- */
  function pick(x, y) { let b = null, bd = 44; for (const e of G.st.E) { const q = toS(e.x, e.big ? 1 : .75, e.z), d = Math.hypot(q.x - x, q.y - y) * (e.big ? .7 : 1); if (d < bd) { bd = d; b = e; } } return b; }
  const toward = (e, x, y) => { const w = toW(x, y, .7); return w && Math.hypot(w.x - e.x, w.z - e.z) > .15 ? Math.atan2(w.z - e.z, w.x - e.x) : undefined; };
  cv.addEventListener('pointerdown', ev => { if (G.mode !== 'plan' && G.mode !== 'act' || G.drag) return; const x = ev.clientX, y = ev.clientY, d = { id: ev.pointerId, x, y }; if (G.sel) { d.o = G.st.E[G.sel.id]; d.sel = true; d.a = toward(d.o, x, y); } else { const e = pick(x, y); if (!e) return; if (isShot(e) || cost(e) > room()) { select(e); return; } d.o = e; snd.play('touch'); } G.hov = null; G.drag = d; try { cv.setPointerCapture(ev.pointerId); } catch (e) { } });
  cv.addEventListener('pointermove', ev => { const x = ev.clientX, y = ev.clientY, d = G.drag; if (!d) { if (G.sel && ev.pointerType === 'mouse') { const o = G.st.E[G.sel.id]; G.hov = { o, a: toward(o, x, y) }; } return; } if (d.id !== ev.pointerId) return; d.a = d.sel || Math.hypot(x - d.x, y - d.y) > 18 ? toward(d.o, x, y) : undefined; });
  cv.addEventListener('pointerup', ev => { const d = G.drag; if (!d || d.id !== ev.pointerId) return; G.drag = null; const q = toS(d.o.x, .75, d.o.z), on = Math.hypot(q.x - ev.clientX, q.y - ev.clientY) < 20; if (d.sel) { if (on) { G.sel = null; ask(); } else punch(d.o, d.a); } else if (d.a !== undefined && !on) punch(d.o, d.a); else select(d.o); });
  cv.addEventListener('pointercancel', () => { G.drag = null; });
  $('mNo').onclick = () => { G.sel = null; ask(); }; $('go').onclick = release; $('redo').onclick = $('again').onclick = () => begin(G.n, true); $('next').onclick = () => begin(G.n + 1); $('start').onclick = () => begin(1); $('start2').onclick = () => begin(2); $('start3').onclick = () => begin(3);
  $('cam').onclick = () => { show('res', false); start('replay'); show('skip', true); snd.play('go'); }; $('skip').onclick = () => { if (G.mode === 'replay') result(); };
  $('mute').onclick = () => { const on = snd.toggle(); $('mute').textContent = on ? '音 入' : '音 切'; $('mute').setAttribute('aria-pressed', !on); }; addEventListener('resize', resize);

  async function boot() {
    const wait = ms => new Promise(r => setTimeout(r, ms)); try { await Promise.race([document.fonts.load('40px "Reggae One"', '夕やけ商店街魚まさ八百源'), wait(2500)]); } catch (e) { }
    street(); hero = A.person('hero'); scene.add(hero.J.root); hero.J.root.scale.setScalar(SCALE * 1.04); horde = makeHorde(); fx = A.sparks(scene, 420); aimL = A.ribbon(scene); shotL = [0, 1, 2, 3, 4].map(() => A.ribbon(scene)); hitR = [...Array(16)].map(() => A.ring(scene, .5, '#ffd84a', .09)); selR = A.ring(scene, .56, '#ff7a2a', .13); tapR = A.ring(scene, .5, '#fff', .1);
    load(2); hideLines(); mode('title'); step(0); camera(0, true); show('load', false); show('title', true); show('start2', G.open > 1); show('start3', G.open > 2);
    let last = performance.now(), slow = 0, cnt = 0; (function loop(n) { requestAnimationFrame(loop); if (G.hold) return; const raw = n - last; G.dt = clamp(raw / 1000, 0, .05); last = n; step(G.dt); render(); if (!low && raw < 200 && cnt++ > 20) { slow = slow * .95 + (raw > 27 ? .05 : 0); if (slow > .6) { low = true; ren.shadowMap.enabled = false; sun.castShadow = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); resize(); } } /* 重い端末では影と解像度を落とす */ })(last);
  }
  window.GAME = { G, B, begin, release, punch, toS, step, render, ren, result, frame(n, dt = 1 / 60) { G.dt = dt; for (let i = 0; i < n; i++) { step(dt); camera(dt); } ren.render(scene, cam); } };
  boot().catch(e => { $('load').textContent = 'この端末では3Dを表示できませんでした'; console.error(e); });
})();
