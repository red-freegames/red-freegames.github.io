/* そのまま動くな・ボウリング版：進行・操作・カメラ・音。
   title → intro（群れが襲ってくる→停止）→ plan（時計はまだ動かない）→ act（殴る）→ resolve（ぶち抜く）→ result（→ replay） */
(function () {
  'use strict';
  const T = THREE, B = BOWL, A = ART, U = A.U, PI = Math.PI, $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = $('cv'), show = (id, on) => { $(id).toggleAttribute('hidden', !on); };

  /* ---- 音 ---- */
  const snd = (() => {
    let ac, out, noise, drone, room, on = true;
    const init = () => { if (ac) { ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } out = ac.createGain(); out.gain.value = on ? .7 : 0; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -20; cp.ratio.value = 8; cp.attack.value = .002; cp.release.value = .16; const mk = ac.createGain(); mk.gain.value = 1.5; cp.connect(mk).connect(ac.destination); out.connect(cp); const rv = ac.createConvolver(), ir = ac.createBuffer(2, ac.sampleRate * 1.3, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2); } rv.buffer = ir; const wet = ac.createGain(); wet.gain.value = .3; out.connect(rv).connect(wet).connect(cp); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const loop = (f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return g; }; room = loop(520, .7); drone = ac.createGain(); drone.gain.value = 0; drone.connect(out); for (const f of [54, 81.5]) { const o = ac.createOscillator(); o.frequency.value = f; o.connect(drone); o.start(); } };
    const tone = (f0, f1, t, v, type = 'sine', w = 0) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + w; o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(out); o.start(n); o.stop(n + t); };
    const hiss = (f, t, v, q = .8, type = 'bandpass', w = 0) => { if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime + w; s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); s.connect(b).connect(g).connect(out); s.start(n, Math.random()); s.stop(n + t); };
    const voice = (f, t, v, w = 0) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + w; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, n); o.frequency.linearRampToValueAtTime(f * 1.25, n + t * .25); o.frequency.exponentialRampToValueAtTime(f * .45, n + t); g.gain.setValueAtTime(.001, n); g.gain.linearRampToValueAtTime(v, n + .03); g.gain.exponentialRampToValueAtTime(.001, n + t); for (const [q, k] of [[820, 1], [1250, .7], [2700, .25]]) { const b = ac.createBiquadFilter(), h = ac.createGain(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = 6; h.gain.value = k; o.connect(b).connect(h).connect(g); } g.connect(out); o.start(n); o.stop(n + t); };
    const fx = {
      tick: () => tone(1500, 1400, .04, .16, 'square'), hurry: () => tone(2100, 2000, .06, .22, 'square'), touch: () => { tone(320, 520, .1, .25, 'triangle'); hiss(1800, .06, .2); }, cut: () => { hiss(5200, .16, .5, 2); tone(900, 300, .1, .15); }, pick: () => tone(700, 760, .05, .12, 'triangle'), no: () => tone(190, 150, .14, .2, 'square'),
      stop: () => { tone(900, 40, .9, .5); hiss(3000, .7, .4, .5); tone(2600, 2590, 1.3, .06); }, go: () => { tone(45, 420, .32, .5); tone(110, 38, .7, .7, 'sine', .3); hiss(700, .5, .5, .4, 'lowpass', .3); },
      hit: () => { tone(170, 45, .2, .9); hiss(900, .12, .8, .6); }, glass: () => { for (let i = 0; i < 5; i++) tone(2200 + Math.random() * 2600, 1800, .22, .1, 'triangle', i * .025); hiss(6000, .3, .5, .6, 'highpass'); }, splash: () => { hiss(1400, .6, .8, .4); hiss(4200, .45, .4, .5); tone(260, 60, .25, .3); }, jab: () => { tone(150 + Math.random() * 60, 60, .08, .5); hiss(1100, .05, .45, .7); }, stab: () => { hiss(4000, .07, .5, 3); tone(1200, 500, .07, .2); }, gong: () => { tone(620, 600, .5, .3, 'triangle'); tone(1490, 1470, .35, .15); }, crash: () => { tone(90, 28, .7, 1); hiss(400, .5, 1, .4, 'lowpass'); hiss(2600, .4, .4, .5); }, thud: () => { tone(100, 40, .16, .5); hiss(300, .1, .4, .5, 'lowpass'); }, pin: n => { const f = 380 * Math.pow(2, Math.min(n, 100) / 40); for (const [k, w] of [[1, 0], [1.52, .012], [2.31, .03]]) hiss(f * 2.2 * k, .075, 1.1, 9, 'bandpass', w + Math.random() * .015); tone(f, f * .8, .08, .22, 'triangle'); tone(190, 42, .16, .75); }, scream: () => voice(210 + Math.random() * 260, .5 + Math.random() * .5, .22), shot: p => { tone(120, 24, 1.1, 1.2); tone(300, 40, .22, .9, 'square'); hiss(420, .6, 1.3, .4, 'lowpass'); hiss(3200, .12, 1, .5, 'highpass'); hiss(1500, .5 + p * .4, .6, .4); }, boom: () => { tone(80, 22, 1.4, 1.2); for (let i = 0; i < 9; i++) hiss(260 + Math.random() * 300, .16, .8, .6, 'lowpass', i * .035 + Math.random() * .03); hiss(180, 1.1, 1, .5, 'lowpass'); }, slow: () => { tone(420, 60, .5, .3); hiss(900, 1.2, .25, .5); }, fall: () => { tone(150, 34, .28, 1); hiss(320, .14, .9, .6, 'lowpass'); }, smash: () => { hiss(2300, .3, 1, .5); for (let i = 0; i < 6; i++) tone(900 + Math.random() * 1800, 500, .16, .12, 'square', i * .03); tone(110, 30, .5, .9); }, clock: k => { tone(2300 * k, 2100 * k, .03, .5, 'square'); hiss(5200 * k, .035, .8, 4); tone(820 * k, 700 * k, .06, .3, 'triangle', .012); }, halt: () => { hiss(600, .5, .9, .3, 'lowpass'); tone(1400, 28, 1.1, .9, 'sawtooth'); tone(64, 26, 1.9, 1.2); hiss(3800, .9, .5, .6); tone(2900, 2880, 1.8, .05); for (const [i, w] of [.62, 1.0, 1.5].entries()) { tone(1500 - i * 380, 1300 - i * 380, .05, .4 - i * .1, 'square', w); } }, unhalt: () => { tone(38, 760, .3, .9, 'sawtooth'); hiss(900, .3, .9, .4); tone(90, 24, 1.3, 1.2, 'sine', .24); hiss(5200, .5, .7, .5, 'highpass', .24); }, splat: () => { hiss(700, .16, 1.4, .8, 'lowpass'); tone(240, 50, .2, 1.1); hiss(5200, .4, .6, 1, 'highpass', .02); }, rush: k => { tone(170 + 190 * k, 60, .07, .7); hiss(900 + 1500 * k, .05, .7, .8); }, roll: () => { hiss(180, 1.4, .8, .6, 'lowpass'); }, star: () => { for (const [i, f] of [1568, 2093, 2637].entries()) tone(f, f, .35, .16, 'triangle', i * .06); }, boing: () => { tone(120, 330, .16, .5, 'triangle'); tone(330, 140, .2, .3, 'triangle', .1); }, strike: () => { for (const [i, f] of [523, 659, 784, 1047].entries()) { tone(f, f, .5, .22, 'square', i * .09); tone(f / 2, f / 2, .5, .2, 'triangle', i * .09); } hiss(5000, .9, .3, .3, 'highpass', .3); }, end: () => { tone(523, 523, .5, .2, 'triangle'); tone(784, 784, .7, .2, 'triangle', .12); }, bad: () => { tone(220, 208, .4, .2, 'triangle'); tone(165, 150, .7, .2, 'triangle', .2); },
    };
    return { init, play: (n, v) => fx[n] && fx[n](v), amb(r, d) { if (!ac) return; room.gain.setTargetAtTime(r, ac.currentTime, .03); drone.gain.setTargetAtTime(d, ac.currentTime, .1); }, toggle() { on = !on; if (ac) out.gain.value = on ? .7 : 0; return on; } };
  })();

  /* ---- 画面 ---- */
  const ren = new T.WebGLRenderer({ canvas: cv, antialias: true }); ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = A.lin('#8fcdec'); const cam = new T.PerspectiveCamera(34, 1, .1, 120);
  scene.add(new T.HemisphereLight(0xf3f8ff, 0x9a7a60, .62)); const sun = new T.DirectionalLight(0xfff0cf, .74); sun.position.set(-3.5, 11, 3.5); sun.target.position.set(0, 0, -2.5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 24 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
  let hero, horde, fx, aimL, shotL, hitR, selR, tapR, W = 1, H = 1, fit = {}, near = {}, rear = {}, arch, low = false;
  const KEY = 'sonomama-bowl50b'; // ステージ番号 → [星, 倒した人数, 殴った数]
  const G = { mode: 'load', t: 0, st: B.stage(8), n: 1, hero: { x: 0, z: B.HERO.z }, time: B.LIMIT, shots: [], cmds: [], cur: null, sel: null, drag: null, best: {}, open: 1, dt: 0, stop: 0 };
  try { G.best = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }

  /* ---- 商店街 ---- */
  const shops = [];
  let widen = () => { }; // 道幅をステージに合わせる
  function street() {
    const { mesh, grp, toon, flat, box, cyl, cone, ball, canvas, thaw } = A.kit, g = new T.Group(), side = { '-1': new T.Group(), 1: new T.Group() }; scene.add(g); g.add(side[-1], side[1]);
    const tex = canvas(512, 1024, (c, w, h) => { c.fillStyle = '#e9dcc4'; c.fillRect(0, 0, w, h); const s = 64; for (let y = 0; y < h / s; y++) for (let x = 0; x < w / s; x++) { const mid = x > 1 && x < 6; c.fillStyle = mid ? ((x + y) % 2 ? '#f1e6d0' : '#e6d6ba') : ((x + y) % 2 ? '#cf8d6a' : '#c47e5c'); c.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3); } });
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 3.2); const fl = new T.Mesh(new T.PlaneGeometry(B.RX * 2 + .5, 40), thaw(new T.MeshLambertMaterial({ map: tex }))); fl.rotation.x = -PI / 2; fl.position.z = -8; fl.receiveShadow = true; g.add(fl);
    const NAME = [['魚まさ', '#2b6cb0'], ['八百源', '#3d8b4a'], ['喫茶ルル', '#8a4b2a'], ['床屋サトウ', '#c0392b'], ['肉のかどや', '#a8322a'], ['電器ナガイ', '#d08a1e'], ['文具みどり', '#2f7f78'], ['たばこ', '#b3402f'], ['団子の月見', '#7a5a9c'], ['金物いしい', '#5b6570'], ['薬局', '#2f8f5f'], ['うどん', '#33557a']];
    const wall = ['#f0e2c8', '#d9c6a6', '#e7d3bd', '#cfd6d2', '#ecd9b0'], X = B.RX + .32;
    for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
      const z = 5.2 - i * 2.6, q = (i * 2 + (s > 0 ? 5 : 0)) % 12, [name, col] = NAME[q], u = grp(side[s], s * X, 0, z), aw = grp(u, 0, 2.1, 0), sb = grp(u, -s * .08, 2.95, .95); shops.push({ z, s, aw, sb, t: -1 }); const h = 3.6 + (q % 3) * .5; mesh(box(1.6, h, 2.56), toon(wall[q % 5]), u, s * .8, h / 2, 0);
      if (q % 3) { mesh(box(.05, 1.7, 2.05), toon('#9fb0b8'), u, -s * .02, .85, 0, false); for (let k = 0; k < 6; k++) mesh(box(.03, .03, 2.05), toon('#7d8f98'), u, -s * .055, .25 + k * .27, 0, false, false); } else { mesh(box(.05, 1.7, 2.05), toon('#4a3528'), u, -s * .02, .85, 0, false); for (let k = 0; k < 3; k++) mesh(box(.3, .34, .56), toon(['#d96b2f', '#7fae3c', '#e0b23a'][k]), u, s * .06, .5, (k - 1) * .66, false); }
      for (let k = 0; k < 5; k++) { const a = mesh(box(.62, .04, .5), toon(k % 2 ? '#fff6e4' : col), aw, -s * .24, -.12, (k - 2) * .5, false); a.rotation.z = s * .42; }
      const sg = canvas(128, 320, (c, w, h2) => { c.fillStyle = col; c.fillRect(0, 0, w, h2); c.fillStyle = '#fff6e4'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = Math.min(80, 290 / name.length); c.font = `${f}px "Reggae One",serif`; [...name].forEach((ch, k) => { c.save(); c.translate(w / 2, h2 / 2 + (k - (name.length - 1) / 2) * f); if (ch === 'ー') c.rotate(PI / 2); c.fillText(ch, 0, 0); c.restore(); }); });
      const b = mesh(box(.5, 1.2, .1), toon('#fff6e4'), sb); const f = new T.Mesh(new T.PlaneGeometry(.46, 1.15), thaw(new T.MeshBasicMaterial({ map: sg }))); f.position.z = .055; sb.add(f); b.castShadow = false;
    }
    // 奥のアーチと空
    const ar = arch = grp(g, 0, 0, -17.5); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0), hh = 1.6 + B.noise(k, 21) * 1.6; mesh(box(5 + B.noise(k, 22), hh, 3.5), toon(['#e8dcc0', '#d8cbb0', '#dfd2ba'][k % 3]), side[s], s * (B.RX + 6.6), hh / 2, 3.4 - i * 3.9, false); mesh(box(5.6, .24, 3.8), toon(['#8a4a38', '#5b6a78', '#6d7a55'][(k + i) % 3]), side[s], s * (B.RX + 6.6), hh + .1, 3.4 - i * 3.9, false); } for (const s of [-1, 1]) mesh(cyl(.16, .16, 5, 12), toon('#c0392b'), ar, s * 3.5, 2.5, 0); const st = canvas(1024, 192, (c, w, h) => { c.fillStyle = '#c0392b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd35a'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff6e4'; c.font = '128px "Reggae One",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('夕やけ商店街', w / 2, h / 2 + 6); });
    mesh(box(7.5, 1.35, .3), toon('#7d170c'), ar, 0, 4.9, 0); const sf = new T.Mesh(new T.PlaneGeometry(6.7, 1.25), thaw(new T.MeshBasicMaterial({ map: st }))); sf.position.set(0, 4.9, .17); ar.add(sf);
    const sky = canvas(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4a9fd8'); q.addColorStop(.46, '#c4e8f2'); q.addColorStop(.52, '#ffe7bd'); q.addColorStop(1, '#ffe7bd'); c.fillStyle = q; c.fillRect(0, 0, w, h); const r = A.kit.mulberry(4); c.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { const x = r() * w, y = 120 + r() * 100; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + k * 14, y - Math.sin(k / 5 * PI) * 13, 9 + r() * 9, 0, 7); c.fill(); } } }); g.add(new T.Mesh(new T.SphereGeometry(60, 32, 20), thaw(new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false }))));
    const gd = new T.Mesh(new T.PlaneGeometry(120, 120), thaw(new T.MeshLambertMaterial({ color: A.lin('#b9a78c') }))); gd.rotation.x = -PI / 2; gd.position.y = -.03; g.add(gd);
    widen = rx => { for (const s of [-1, 1]) side[s].position.x = s * (rx - B.RX); fl.scale.x = (rx * 2 + .5) / (B.RX * 2 + .5); ar.scale.setScalar(rx / B.RX); };
  }

  /* ---- 置き物：屋台と花火の箱 ---- */
  const carts = [], fires = [];
  function props() {
    const { mesh, grp, toon, box, cyl, canvas, thaw } = A.kit, sign = (t, c1) => canvas(256, 96, (c, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e4'; c.font = '64px "Reggae One",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h / 2 + 4); });
    [['たこ焼', '#c0392b'], ['お面', '#2b6cb0'], ['金魚', '#2f8f5f'], ['りんご飴', '#a8322a'], ['焼そば', '#d08a1e']].forEach(([t, col]) => { const g = grp(scene, 0, 0, 0); mesh(box(1.4, .75, .95), toon('#8a5a34'), g, 0, .52, 0); mesh(box(1.5, .08, 1.05), toon('#e0c08a'), g, 0, .93, 0); for (const x of [-.64, .64]) { mesh(cyl(.04, .04, 1.2, 6), toon('#6b4426'), g, x, 1.45, -.4); mesh(cyl(.04, .04, 1.2, 6), toon('#6b4426'), g, x, 1.45, .4); const w = mesh(cyl(.2, .2, .08, 14), toon('#3a2a20'), g, x * 1.14, .2, 0); w.rotation.z = PI / 2; } for (let k = 0; k < 5; k++) mesh(box(.33, .07, 1.3), toon(k % 2 ? '#fff6e4' : col), g, (k - 2) * .33, 2.05, 0); for (const s of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(1.36, .5), thaw(new T.MeshBasicMaterial({ map: sign(t, col) }))); f.position.set(0, .54, s * .49); if (s < 0) f.rotation.y = PI; g.add(f); } g.visible = false; carts.push({ g, t: 9 }); });
    const lab = sign('花火', '#b3231a'); for (let i = 0; i < 5; i++) { const g = grp(scene, 0, 0, 0); mesh(box(.78, .5, .78), toon('#c8955a'), g, 0, .26, 0); for (const s of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(.74, .4), thaw(new T.MeshBasicMaterial({ map: lab }))); f.position.set(0, .27, s * .4); if (s < 0) f.rotation.y = PI; g.add(f); } [['#e0392b', -.2, -.18, .5], ['#f6b322', .2, -.14, .62], ['#2b8fd0', -.08, .2, .42], ['#3dae5a', .22, .2, .5]].forEach(([c, x, z, h]) => mesh(cyl(.11, .11, h, 10), toon(c), g, x, .5 + h / 2, z)); const r = A.ring(scene, B.BLAST, '#ff7a2a', .13); g.visible = r.visible = false; fires.push({ g, r }); }
  }
  const things = f => { let c = 0, k = 0; for (const o of G.st.obj) f(o, o.type === 'cart' ? carts[c++] : fires[k++]); };
  function setProps() { for (const q of carts.concat(fires)) q.g.visible = false; for (const q of fires) q.r.visible = false; things((o, q) => { q.g.visible = true; q.t = 9; q.g.position.set(o.x, 0, o.z); q.g.rotation.set(0, (B.noise(o.i, 11) - .5) * .5, 0); }); }
  function propsTick(dt) { const on = G.mode === 'plan' || G.mode === 'act'; things((o, q) => { if (q.r) { q.r.visible = on; q.r.position.set(o.x, .035, o.z); } else if (q.t < 1) { q.t += dt; q.g.rotation.z = Math.sin(q.t * 26) * .16 * Math.exp(-q.t * 5); } }); }

  function wreck(x, z) { const q = shops.filter(o => o.t < 0 && o.s === Math.sign(x) && Math.abs(o.z - z) < 1.5)[0]; if (!q) return false; q.t = 0; return true; }
  function shopsTick(dt) { for (const o of shops) { if (o.t < 0) continue; o.t += dt; const t = o.t, k = Math.min(1, t * 3.2); o.aw.rotation.z = o.s * (1.35 * k + Math.sin(t * 16) * .22 * Math.exp(-t * 3)); o.sb.position.y = Math.max(.35, 2.95 + 1.2 * t - 7 * t * t); o.sb.position.x = -o.s * (.08 + Math.min(t, .62) * 1.1); if (o.sb.position.y > .36) o.sb.rotation.set(t * 5, 0, t * 7 * o.s); else { o.sb.rotation.x += (-PI / 2 - o.sb.rotation.x) * .3; o.sb.position.y = .08; } } }
  const shopsReset = () => shops.forEach(o => { o.t = -1; o.aw.rotation.z = 0; o.sb.position.set(-o.s * .08, 2.95, .95); o.sb.rotation.set(0, 0, 0); });

  /* ---- 群れ：種類ごとに1体の骨組みを使い回して、全員分の姿勢を書き込む ---- */
  const SCALE = .92; // 人の大きさ
  function makeHorde() {
    const C = {}; for (const [k, n] of [['punch', 46], ['thMug', 46], ['thTray', 46], ['kick', 46], ['sumo', 10]]) C[k] = A.crowd(scene, k, n);
    const q1 = new T.Quaternion(), q2 = new T.Quaternion(), ax = new T.Vector3(), up = new T.Vector3(0, 1, 0), off = new T.Vector3();
    return {
      // e: {id,kind,x,z,y,st,...}。v は見た目だけの状態（回転など）
      draw(list, V, f) { const at = {}; for (const k in C) at[k] = 0; for (const e of list) { const c = C[e.kind], i = at[e.kind]++, v = V[e.id], o = f(e, v), r = c.J.root, s = c.size * SCALE * (o.s ?? 1); r.scale.setScalar(Math.max(.0001, s)); A.pose(c, o.pose); q1.setFromAxisAngle(up, PI / 2 - (o.face || 0));
        if (o.pos) { r.quaternion.copy(o.q); r.position.copy(o.pos).sub(off.set(0, .75 * s, 0).applyQuaternion(o.q)); } else
        if (o.ang !== undefined) { ax.set(Math.sin(e.dir), 0, -Math.cos(e.dir)); q2.setFromAxisAngle(ax, o.ang); r.quaternion.copy(q2).multiply(q1); off.set(0, .72 * s, 0).applyQuaternion(q2); r.position.set(e.x - off.x, o.h * SCALE * c.size - off.y, e.z - off.z); r.position.y += e.y || 0; } else { r.quaternion.copy(q1); r.position.set(e.x, e.y || 0, e.z); }
        c.put(i, o.mood, o.k); } for (const k in C) { C[k].count(at[k]); C[k].flush(); } },
    };
  }
  const phase = id => B.noise(id, 7) * 6.28, toHero = e => Math.atan2(G.st.hero.z - e.z, G.st.hero.x - e.x);
  let V = []; const newV = () => { V = G.st.E.map(e => ({ ang: 0, k: 0 })); };
  // 止まっている間の群れ。back = 停止の何秒前か（襲ってくる場面用）
  // 飛びかかってくる人（宙に浮いて止まる）の姿勢
  const JUMP = [{ torso: [-.25, .3, 0], head: [.2, 0, 0], armL: [-.6, 0, 1.1], armR: [-.4, 0, -1.2], foreL: [-.8, 0, 0], foreR: [-.7, 0, 0], legL: [.5, 0, .1], shinL: [1.7, 0, 0], legR: [-1.5, 0, -.05], shinR: [.1, 0, 0] }, { torso: [.35, .4, 0], head: [-.3, -.2, 0], armL: [-2.7, 0, .3], armR: [-2.9, 0, -.2], foreL: [-.5, 0, 0], foreR: [-.4, 0, 0], legL: [-.9, 0, .15], shinL: [1.6, 0, 0], legR: [.4, 0, -.15], shinR: [1.3, 0, 0] }, { torso: [.1, 0, 0], head: [0, 0, 0], armL: [-.9, 0, 1.5], armR: [-.9, 0, -1.5], foreL: [-.3, 0, 0], foreR: [-.3, 0, 0], legL: [-1.2, 0, .5], shinL: [1.5, 0, 0], legR: [-1.2, 0, -.5], shinR: [1.5, 0, 0] }], jump = e => JUMP[Math.floor(B.noise(e.id, 9) * 3)];
  function drawFrozen(back = 0, keepAll = 0) {
    const cur = G.cur && G.cur.at !== undefined ? G.cur : null, busy = new Set(G.shots.map(s => s.id)), sel = G.sel && G.sel.id, pre = G.drag && G.drag.o;
    const goes = e => e.mv && G.mode !== 'title' && !back && !(cur && cur.id === e.id); const list = back ? G.st.E.map(e => { const a = toHero(e), d = back * (e.y ? 1.4 : 2.2 + 2.6 * B.noise(e.id, 8)); return G.st.side && !e.y ? { ...e, x: e.x + Math.sign(e.x) * d } : { ...e, x: e.x - Math.cos(a) * d, z: e.z - Math.sin(a) * d, y: e.y ? e.y + back * 2.2 : 0 }; }) : G.st.E; // 走る速さは人ごとにちがう
    horde.draw(list, V, (e, v) => {
      const shot = G.shots.find(s => s.id === e.id) || (cur && cur.id === e.id ? cur : null); if (shot) { const j = cur === shot ? Math.sin(G.t * 47) * .16 : 0; return { pose: 'beaten', face: shot.a + PI + j, mood: 'ko', k: 1, s: 1 + .28 * (shot.p || 0) + (cur === shot ? .05 * Math.sin(G.t * 60) : 0) }; }
      const lit = keepAll || e.id === sel || (pre && pre.id === e.id) || G.cmds.some(c => c.id === e.id); if (goes(e)) return { pose: A.runPose(phase(e.id) + (G.walk || 0) * 9), face: e.fc ?? headTo(e), mood: 'angry', k: 1 }; // 時の中を歩く人は、灰色にならない
      return { pose: e.y ? jump(e) : A.runPose(phase(e.id) - back * 11), face: toHero(e), mood: 'angry', k: lit ? 1 : 0 };
    });
  }
  const headTo = e => { if (e.mv.k === 'hunt') return toHero(e); const [x, z] = B.where(e, (e.u || 0) + .05); return Math.atan2(z - e.z, x - e.x); };
  // 時の中を歩く人の足元の輪と、これから通る所の点（0.5秒ごとに4つ）。まとめて描く
  let marks; function makeMarks() { const mk = (g, n) => { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ transparent: true, opacity: .95, depthWrite: false }), n); g.rotateX(-PI / 2); m.frustumCulled = false; m.setColorAt(0, new T.Color(1, 1, 1)); m.count = 0; m.renderOrder = 1; scene.add(m); return m; }; marks = { ring: mk(new T.RingGeometry(.4, .54, 28), 100), dot: mk(new T.CircleGeometry(.12, 12), 400) }; }
  const cPat = new T.Color('#b14dff').convertSRGBToLinear(), cHunt = new T.Color('#ff3020').convertSRGBToLinear(), mM = new T.Matrix4();
  function drawMarks() {
    let a = 0, b = 0; if (G.mode === 'plan' || G.mode === 'act') for (const e of G.st.E) {
      if (!e.mv || isShot(e) && !(G.cmds.some(c => c.id === e.id) || G.cur && G.cur.id === e.id && G.cur.at === undefined)) continue; const h = e.mv.k === 'hunt', col = h ? cHunt : cPat, k = e.r / .36 * (h ? 1 + .1 * Math.sin(G.t * 9) : 1); marks.ring.setMatrixAt(a, mM.makeScale(k, 1, k).setPosition(e.x, .05, e.z)); marks.ring.setColorAt(a++, col);
      const dx = G.hero.x - e.x, dz = G.hero.z - e.z, d = Math.hypot(dx, dz) || 1; for (let i = 1; i <= 4; i++) { const l = i * .5 * e.mv.v; if (h && l > d - .5) break; const [x, z] = h ? [e.x + dx / d * l, e.z + dz / d * l] : B.where(e, e.u + i * .5), s = 1.25 - i * .17; marks.dot.setMatrixAt(b, mM.makeScale(s, 1, s).setPosition(x, .045, z)); marks.dot.setColorAt(b++, col); }
    }
    for (const [m, n] of [[marks.ring, a], [marks.dot, b]]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  function drawSim(sim, dt, real) {
    const flee = G.flee || 0;
    horde.draw(sim.E, V, (e, v) => {
      const col = G.pre > 0 ? 0 : 1; // 溜めの間は、まだ灰色
      if (e.st === 'held') return { pose: 'beaten', face: e.a + PI + (Math.random() - .5) * .5, mood: 'ko', k: 1, s: 1 + .28 * e.p };
      if (e.st === 'ball') { v.ang += Math.hypot(e.vx, e.vz) / .42 * dt * .7; return { pose: 'ball', face: e.dir, mood: 'ko', k: col, ang: v.ang, h: .62 * (1 + .5 * e.p), s: 1 + .5 * e.p }; }
      if (e.st === 'fling' || e.st === 'down') { const air = e.y > .02, tgt = Math.round((v.ang - PI / 2) / (2 * PI)) * 2 * PI + PI / 2; if (air) v.ang += (7 + Math.abs(e.spin)) * dt; else v.ang += (tgt - v.ang) * (1 - Math.exp(-14 * dt)); v.h = mix(v.h ?? .72, air ? .72 : .24, 1 - Math.exp(-(air ? 6 : 16) * dt)); return { pose: air || e.st === 'fling' ? 'fly' : 'lie', face: e.dir + PI, mood: 'ko', k: col, ang: v.ang, h: v.h }; }
      if (e.y > .02 && (e.st === 'run' || e.st === 'stop')) return { pose: jump(e), face: toHero(e), mood: 'shock', k: col };
      const way = e.z > G.st.hero.z && G.st.hero.z < 3 ? 1 : -1; // 逃げる向き
      if (e.st === 'stop') return flee ? (e.z += way * Math.min(flee, 1) * 5.5 * dt, { pose: A.runPose(G.t * 16 + phase(e.id)), face: way * PI / 2, mood: 'shock', k: col }) : { pose: 'guardHit', face: toHero(e), mood: 'shock', k: col };
      return { pose: A.runPose(phase(e.id) + sim.t * 9), face: toHero(e), mood: 'angry', k: col };
    });
  }
  const heroAt = (x, z, a, y = 0) => { hero.J.root.position.set(x, y, z); hero.J.root.rotation.y = PI / 2 - a; };

  /* ---- カメラ ---- */
  const cs = { p: new T.Vector3(), l: new T.Vector3(), fov: 40 };
  const vfov = hd => clamp(2 * Math.atan(Math.tan(hd * PI / 360) / cam.aspect) * 180 / PI, 34, 82);
  function resize() {
    W = innerWidth; H = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.25 : 2)); ren.setSize(W, H, false); cam.aspect = W / H; const tall = W < H, E = G.st.E, { x: hx, z: hz } = G.st.hero, me = [[hx - .8, 0, hz + .5], [hx + .8, 0, hz + .5], [hx, 1.8, hz]], zs = E.map(e => e.z), za = Math.max(hz, ...zs), zb = Math.min(hz, ...zs);
    // 狙うとき：主人公と敵全員が収まるまで寄って、そこから15%引く（ぴったりだと「近すぎてわかりづらい」と言われた）。見下ろす角度は、群れのあたりの床の広さ×人の高さがいちばん大きく映るもの（＝指で狙いやすい）を選ぶ。真上に近づけると人が頭だけになるので上限あり
    const cx = E.reduce((a, e) => a + e.x, 0) / E.length, cz = zs.reduce((a, b) => a + b, 0) / zs.length, P = me.concat([[-3, 0, 1], [3, 0, 1]], ...E.map(e => [-1, 1].flatMap(s => [[e.x + s * (e.r + .12), 0, e.z], [e.x + s * (e.r + .12), e.y + (e.big ? 2.3 : 1.5), e.z]]))); let bestA = 0;
    for (let a = tall ? .54 : .46; a < (tall ? .75 : .6); a += .04) { const f = frame(a, tall ? 60 : 46, tall ? 82 : 50, tall ? 94 : 56, zb, za, P, 1.15), s = area(f, cx, cz) * (toS(cx, 0, cz).y - toS(cx, 1.5, cz).y); if (s > bestA) { bestA = s; near = f; } }
    // 動き出したあと：通りの幅と、いちばん高く飛んだ人（B.TOP）までが収まるまで引く
    const z0 = Math.min(-7, zb) - .5, z1 = Math.max(...zs) + .4, X = G.st.rx + .35; fit = frame(tall ? .46 : .34, tall ? 68 : 56, tall ? 14 : 8, tall ? 128 : 62, z0, za, me.concat([[0, B.TOP + .6 + (E.some(e => e.y > 0) ? 1 : 0), zs.reduce((a, b) => a + b, 0) / zs.length - 1.5]], ...[-X, X].map(x => [[x, 0, z1], [x, 1.7, z1], [x, 0, z0], [x, 1.7, z0]])));
    if (G.mode === 'replay') rearFit();
  }
  // その場所の床1m四方が、画面で何ピクセル四方分に映るか
  function area(f, x, z) { cam.fov = f.fov; cam.position.copy(f.p); cam.lookAt(f.l); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const a = toS(x - .5, 0, z), b = toS(x + .5, 0, z), c = toS(x, 0, z - .5), d = toS(x, 0, z + .5); return Math.abs((b.x - a.x) * (d.y - c.y)); }
  // 点が全部、画面の上下の余白（top・bot）の内側に入る、いちばん近いカメラ
  // 奥から見る：先に最後まで計算して、並んでいた所・主人公・飛んでいった人が、向こう側から全部入る位置を決める
  const DIRS = []; for (let a = 0; a < 16; a++) for (const u of [-.6, 0, .35, .7, .95]) DIRS.push([Math.cos(a * PI / 8) * Math.sqrt(1 - u * u), u, Math.sin(a * PI / 8) * Math.sqrt(1 - u * u)]);
  function rearFit() {
    const tall = W < H, far = DIRS.map(() => -1e9), P = DIRS.map(() => null), add = (x, y, z) => { for (let i = 0; i < DIRS.length; i++) { const d = DIRS[i], v = x * d[0] + y * d[1] + z * d[2]; if (v > far[i]) { far[i] = v; P[i] = [x, y, z]; } } };
    const s = new B.Sim(G.st, G.shots); add(G.hero.x, 0, G.hero.z + .5); add(G.hero.x, 1.8, G.hero.z); for (let k = 0; !s.done; k++) { if (k % 8 === 0) for (const e of s.E) { add(e.x, e.y, e.z); add(e.x, e.y + 1.7, e.z); } s.step(); }
    const zs = P.map(p => p[2]); rear = frame(tall ? .62 : .46, tall ? 60 : 50, tall ? 40 : 14, tall ? 130 : 40, Math.min(...zs), Math.max(...zs), P, 1, -1);
  }
  function frame(pitch, fov, top, bot, z0, za, P, back = 1, side = 1) {
    const mid = (z0 + za) / 2, pts = P.map(q => new T.Vector3(...q)), v = new T.Vector3(); let lo = 4, hi = 70, r; cam.fov = fov; cam.clearViewOffset(); cam.updateProjectionMatrix();
    const probe = d => { cam.position.set(0, Math.sin(pitch) * d, mid + side * Math.cos(pitch) * d); cam.lookAt(0, .5, mid); cam.updateMatrixWorld(); let x = 0, a = 9, b = -9; for (const p of pts) { v.copy(p).project(cam); x = Math.max(x, Math.abs(v.x)); a = Math.min(a, v.y); b = Math.max(b, v.y); if (v.z > 1) x = 9; } return { x, a, b }; };
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; r = probe(d); if (r.x < .97 && (r.b - r.a) / 2 * H < H - top - bot) hi = d; else lo = d; } hi *= back; r = probe(hi); return { p: new T.Vector3(0, Math.sin(pitch) * hi, mid + side * Math.cos(pitch) * hi), l: new T.Vector3(0, .5, mid), fov, dy: (1 - r.a) / 2 * H - (H - bot) }; // 主人公を画面の下に置く
  }
  function camera(dt, snap) {
    const p = new T.Vector3(), l = new T.Vector3(); let fov = 34, dy = 0, k = 4;
    if (G.mode === 'title') { const a = Math.sin(G.t * .3) * .2; p.set(Math.sin(a) * 7, 2.5, 9.6); l.set(0, 1.5, 0); fov = vfov(44); }
    else if (G.mode !== 'replay') { const f = G.mode === 'intro' || G.mode === 'plan' || G.mode === 'act' ? near : fit; p.copy(f.p); l.copy(f.l); fov = f.fov; dy = f.dy; k = G.mode === 'intro' && G.at < .1 ? 99 : 6; } // 狙うときは寄り、動き出したら引く。それ以外は動かさない
    else { p.copy(rear.p); l.copy(rear.l); fov = rear.fov; dy = rear.dy; k = 99; } arch.visible = G.mode !== 'replay'; // 奥のアーチは、向こう側から見るとじゃまになる
    k = snap ? 1 : 1 - Math.exp(-k * dt); cs.p.lerp(p, k); cs.l.lerp(l, k); cs.fov += (fov - cs.fov) * k; cs.dy = (cs.dy || 0) + (dy - (cs.dy || 0)) * k; G.shake = Math.max(0, (G.shake || 0) - dt * 2.4); const s = calmMotion ? 0 : G.shake * G.shake * .16;
    cam.position.copy(cs.p).add(new T.Vector3((Math.random() - .5) * s, (Math.random() - .5) * s, 0)); cam.lookAt(cs.l); cam.aspect = W / H; cam.fov = Math.min(120, cs.fov + (G.kick || 0)); cam.setViewOffset(W, H, 0, cs.dy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  const toS = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, f: v.z < 1 }; };
  const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0); const toW = (sx, sy, y) => { ray.setFromCamera({ x: sx / W * 2 - 1, y: 1 - sy / H * 2 }, cam); pl.constant = -y; const v = new T.Vector3(); return ray.ray.intersectPlane(pl, v) ? v : null; };

  /* ---- 文字と演出 ---- */
  let capT; const cap = (s, t = 1.4, c = '') => { const e = $('cap'); clearTimeout(capT); if (!s) { e.classList.remove('on'); return; } e.textContent = s; e.className = 'on ' + c; if (t) capT = setTimeout(() => e.classList.remove('on'), t * 1000); };
  const hint = (s, sub = '') => { $('hint').hidden = !s; if (s && $('tip').textContent !== s) $('tip').textContent = s; $('rule').textContent = sub; show('rule', !!sub); };
  const pop = (s, x, z, c = '', y = 1.5) => { const q = toS(x, y, z); if (!q.f) return; const d = document.createElement('div'); d.className = 'pop ' + c; d.textContent = s; document.body.appendChild(d); const w = d.offsetWidth; d.style.translate = `${clamp(q.x - w / 2, 6, W - w - 6)}px ${clamp(q.y - 20, 60, H - 60)}px`; d.style.rotate = (Math.random() * 16 - 8) + 'deg'; setTimeout(() => d.remove(), 760); };
  const flash = () => { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }, buzz = n => { try { if (navigator.vibrate && !calmMotion) navigator.vibrate(n); } catch (e) { } };
  const hideLines = () => { aimL.hide(); shotL.forEach(l => l.hide()); hitR.concat(selR, tapR).forEach(r => { r.visible = false; }); };
  const R0 = () => Math.hypot(W, H), HALT = { torso: [.05, -.35, 0], head: [0, .3, 0], armR: [-1.55, 0, .1], foreR: [-.05, 0, 0], armL: [.35, 0, .35], foreL: [-.6, 0, 0], legL: [-.35, 0, .12], legR: [.35, 0, -.14], shinL: [.2, 0, 0], shinR: [.15, 0, 0], y: -.05 };
  function warp(type) { const q = toS(G.hero.x, 1, G.hero.z); G.warp = { type, t: 0, x: clamp(q.x, 0, W), y: clamp(q.y, 0, H) }; if (calmMotion) { G.warp = null; if (type === 'stop') { U.uStop.value = 1; U.uR.value = 90; } } }
  function warpTick(dt) {
    const w = G.warp; if (!w) return; w.t += dt; const t = w.t, L = R0(); let rad = 0;
    if (w.type === 'stop') { if (t < .34) rad = Math.pow(t / .34, 1.6) * L; else if (t < .5) rad = L; else rad = L * Math.pow(1 - clamp((t - .5) / .42, 0, 1), 1.5); if (t > .4 && !w.g) { w.g = 1; G.wave = 0; U.uStop.value = 1; U.uR.value = 90; } G.kick = t < .34 ? 14 * t / .34 : 14 * Math.exp(-(t - .34) * 5); if (t > .94) G.warp = null; }
    else { rad = L * Math.pow(clamp((t - .07) / .26, 0, 1), 1.4); G.kick = -16 * Math.exp(-t * 7); if (t > .34) G.warp = null; } // 一瞬で全部が反転し、主人公から元の色が戻る
    const n = $('neg'), g = $('negr'), on = !!G.warp; show('neg', on); show('negr', on); if (!on) { G.kick = 0; return; } if (w.type === 'stop') { n.style.clipPath = `circle(${rad}px at ${w.x}px ${w.y}px)`; n.style.maskImage = n.style.webkitMaskImage = 'none'; } else { n.style.clipPath = 'none'; n.style.maskImage = n.style.webkitMaskImage = `radial-gradient(circle at ${w.x}px ${w.y}px,#0000 ${rad}px,#000 ${rad + 1}px)`; } g.style.transform = `translate(${w.x}px,${w.y}px) scale(${rad / 100})`;
  }
  function wave(on, x, z) { G.wave = 1; G.waveT = 0; U.uC.value.set(x, z); U.uStop.value = on; U.uR.value = 0; }

  /* ---- 進行 ---- */
  function mode(m) { G.mode = m; G.at = 0; }
  function load(n) { G.n = n; G.st = B.stage(n); G.shots = []; newV(); widen(G.st.rx); setProps(); resize(); }
  function begin(n, skip) {
    snd.init(); load(n); Object.assign(G, { hero: { ...G.st.hero, y: 0 }, time: B.LIMIT, shots: [], cmds: [], cur: null, sel: null, drag: null, sim: null, flee: 0, stopped: false, stop: 0, last: 10, auto: 0, caught: false, tk2: 0, walk: 0 }); shopsReset(); for (const i of ['title', 'stages', 'res', 'count', 'foot', 'act', 'skip']) show(i, false); hideLines(); show('hud', false); $('go').classList.remove('call'); $('left').textContent = G.st.E.length;
    if (skip) { G.stopped = true; U.uStop.value = 1; U.uR.value = 90; G.wave = 0; plan(); } else { U.uStop.value = 0; U.uR.value = 90; G.wave = 0; mode('intro'); cap(G.st.say, 1.3); snd.amb(.06, 0); }
  }
  // Xへのシェア。画像は og.jpg がリンクのカードとして出る
  const track = (n, p) => { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) { } }, post = t => 'https://x.com/intent/post?text=' + encodeURIComponent(t + '\n#そのまま動くな #REDFREEGAMES') + '&url=' + encodeURIComponent('https://red-freegames.github.io/sonomama-ugokuna/');
  const rule = st => `${st.par}発${st.par > 1 ? '以内' : ''}で${st.three === st.E.length ? '全員' : st.three + '人'}`; // 三ツ星の条件
  function plan() { mode('plan'); show('hud', true); show('foot', true); show('go', false); show('redo', false); snd.amb(0, .07); ask(); }
  const queued = () => G.cmds.concat(G.cur || []).reduce((s, c) => s + B.beatTime(G.st.E[c.id]) - (c.at || 0), 0), room = () => G.time - queued();
  function ask() { const s = G.sel, n = G.shots.length + G.cmds.length + (G.cur ? 1 : 0); if (G.noT > 0) return; if (!s && !n) return hint(G.st.tip, `三ツ星　${rule(G.st)}`); hint(s ? '飛ばす方をタップ' : spent() ? '時間が動く' : 'もう一人殴るか、時間を動かす'); }
  const spent = () => room() < B.BEAT + .15 || G.st.E.every(e => isShot(e) || cost(e) > room()); // もう誰も殴れない
  function warn(s) { snd.play('no'); hint(s); G.noT = 1.6; }
  function select(e) { if (isShot(e)) return warn('そいつは、もう十分に殴った'); const c = cost(e); if (c > room()) return warn(`そいつを殴るには${c.toFixed(1)}秒いる。もう間に合わない`); G.sel = { id: e.id }; G.noT = 0; snd.play('pick'); ask(); }
  const isShot = e => G.shots.some(s => s.id === e.id) || G.cmds.some(c => c.id === e.id) || !!(G.cur && G.cur.id === e.id);
  function cost(e, a = -PI / 2) { let p = G.hero; for (const c of (G.cur ? [G.cur] : []).concat(G.cmds)) p = c.to || B.beatStand(G.st.E[c.id], c.a); const q = B.beatStand(e, a); return B.beatTime(e) + Math.hypot(q.x - p.x, q.z - p.z) / B.SPEED; }
  function punch(e, a) { if (a === undefined) return; const c = cost(e, a); G.sel = null; if (c > room()) return warn('もう殴る時間が足りない'); if (G.mode === 'plan') mode('act'); G.noT = 0; G.cmds.push({ id: e.id, a }); snd.play('pick'); ask(); }
  function act(dt) {
    const h = G.hero; if (!G.cur && !G.cmds.length) { G.tk2 = 0; h.y = (h.y || 0) * Math.exp(-14 * dt); heroAt(h.x, h.z, -PI / 2, h.y); A.pose(hero, 'guard', .15); return; }
    G.tk2 = (G.tk2 || 0) + dt; G.walk = (G.walk || 0) + dt; const fresh = !G.cur;
    while (G.tk2 >= B.DT && (G.cur || G.cmds.length)) {
      G.tk2 -= B.DT; const r = B.tick(G);
      if (r === 'caught') return caught();
      if (r === 'hit') { const q = G.shots[G.shots.length - 1], e = G.st.E[q.id]; snd.play('hit'); buzz(40); G.shake = 1.1; G.stop = .1; fx.burst(e.x, 1 + e.y, e.z, 24, ['#fff', '#ffcf3f', '#ff5a48'], 6, .1); pop('ドゴッ', e.x, e.z, 'r', 1.7 + e.y); }
      if (G.time <= 0) return release(true);
    }
    const c = G.cur; if (fresh || !c) ask(); if (!c) return;
    const e = G.st.E[c.id]; h.y = (h.y || 0) + (e.y - (h.y || 0)) * (1 - Math.exp(-14 * dt));
    if (c.at === undefined) { heroAt(h.x, h.z, c.dir, h.y); A.pose(hero, A.runPose(G.t * 17), .5); return; }
    const was = c.ph || 0, k = clamp(c.at / B.beatTime(e), 0, 1); c.k = c.k || 0; c.p = .25 + (B.POW - .25) * k; c.ph = was + dt * (22 + 34 * c.p); heroAt(h.x, h.z, c.a, h.y); A.pose(hero, A.rushPose(c.ph), .7);
    if (Math.floor(c.ph / PI) !== Math.floor(was / PI)) jab(c, e);
  }
  // 追ってくる人に捕まった：殴りかけの分は無しで、その場で時間が動き出す
  function caught() {
    const e = G.st.E[G.by]; snd.play('hit'); snd.play('no'); buzz([80, 30, 80]); G.shake = 1.8; fx.burst(G.hero.x, 1.1, G.hero.z, 30, ['#ff5a48', '#c77dff', '#fff'], 6, .12); G.caught = true; release(true); pop('ガシッ', e.x, e.z, 'r', 1.9);
  }
  function jab(c, e) { c.k++; const p = c.p; snd.play('rush', p); buzz(8); G.shake = Math.max(G.shake || 0, .3 + p * .6); fx.burst(e.x - Math.cos(c.a) * .25, .6 + e.y + (c.k % 4) * .28, e.z - Math.sin(c.a) * .25, 4 + Math.round(p * 5), p > .6 ? ['#ff7a2a', '#ffcf3f', '#fff'] : ['#fff', '#ffcf3f'], 2.6 + p * 3, .06 + p * .04); if (c.k % 3 === 1) pop(['ドカ', 'バキ', 'ボコ', 'ベシ'][(c.k / 3 | 0) % 4], e.x + (c.k % 2 ? -.7 : .7), e.z, p > .6 ? 'r' : '', 1 + e.y + (c.k % 5) * .3); }
  function release(force) {
    if (G.mode !== 'act' || force !== true && !G.shots.length && (G.cur || G.cmds.length)) return; G.cmds = []; G.cur = G.sel = G.drag = null; const f = new B.Sim(G.st, G.shots); let most = 0; G.peak = 0; while (!f.done) { f.step(); let a = 0; for (const e of f.E) if (e.st === 'fling' && e.y > 1.1) a++; if (a > most) { most = a; G.peak = f.t; } } if (most < 4) G.peak = 99; G.out = { n: f.n, all: G.st.E.length, shots: G.shots.length, t: f.t };
    document.querySelectorAll('.pop').forEach(p => p.remove()); show('foot', false); show('hud', false); hideLines(); start('resolve'); G.pre = PRE; G.tk = 0; G.hero = { x: G.st.hero.x, z: G.st.hero.z + .4, y: 0 }; snd.amb(0, .12); cap(G.caught ? '捕まった！' : '動いていいぞ。', .95, 'za go');
  }
  const PRE = 1.0; // 動き出す前のため
  function start(m) { G.pre = 0; setProps(); G.sim = new B.Sim(G.st, G.shots); G.popT = 0; G.first = 0; G.bt = 0; shopsReset(); G.evi = 0; G.acc = 0; G.stop = 0; G.flee = 0; newV(); mode(m); if (m === 'replay') rearFit(); show('count', false); }
  // 追うのは、いま飛んでいる人たちのまん中（玉は重め）

  const boom = (s, x, z, c, y) => { if (G.t < G.popT) return; G.popT = G.t + .34; pop(s, x, z, c, y); }; // 文字は続けて出しすぎない
  function events(loud) {
    const sim = G.sim; let kos = 0;
    while (G.evi < sim.ev.length) {
      const e = sim.ev[G.evi++], b = (n, c, v, s, y = 1) => fx.burst(e.x, y, e.z, n, c, v, s);
      if (e.type === 'shot') { snd.play('shot', e.p || 0); snd.play('roll'); buzz(80); G.shake = 1.9; if (!G.first) { G.first = 1; G.stop = .13; impact(); } b(40, ['#fff', '#ffcf3f', '#ff5a48'], 7, .11); boom(e.big ? 'ズドォォン' : 'ドゴォッ', e.x, e.z, 'r', 2.3); cap(''); num(e.n); }
      if (e.type === 'ko') { kos++; b(5, ['#fff', '#ffcf3f'], 6, .09, 1.1); G.shake = Math.max(G.shake || 0, .8); if (kos < 4) snd.play('pin', e.n); if (e.n % 4 === 0) snd.play('scream'); if (e.n % 6 === 0 && loud) boom(['スコーン', 'パカーン', 'ドサドサッ'][(e.n / 6) % 3], e.x, e.z, '', 2.2); num(e.n); }
      if (e.type === 'wall') { const br = e.v > 4 && wreck(e.x, e.z); snd.play(br ? 'smash' : 'thud'); b(br ? 26 : 6, ['#9fb0b8', '#fff', '#d96b2f', '#7fae3c', '#e0b23a'], br ? 6 : 4, br ? .16 : .09, .6 + e.y); if (br) { boom('ガシャーン', e.x, e.z, 'd', 2); G.shake = Math.max(G.shake, 1); } }
      if (e.type === 'land') { const hv = e.v > 9; b(hv ? 12 : 3, '#e4cfa9', hv ? 4 : 2, hv ? .14 : .08, .1); if (hv) { snd.play('fall'); G.shake = Math.max(G.shake || 0, .7); boom('ドサッ', e.x, e.z, '', .6); } else if (e.who % 3 === 0) snd.play('thud'); }
      if (e.type === 'hop' && e.v > 3) { b(e.v > 5 ? 8 : 3, '#e4cfa9', 3, .1, .1); if (G.st.E[e.who].big) { snd.play('fall'); G.shake = Math.max(G.shake || 0, 1.2); boom('ズシン', e.x, e.z, 'r', .8); } }
      if (e.type === 'clank') { snd.play('thud'); b(8, ['#fff', '#c8955a'], 4, .1, .8); boom('ガコン', e.x, e.z, 'd', 2.2); things((o, q) => { if (o.i === e.who) q.t = 0; }); G.shake = Math.max(G.shake || 0, .7); }
      if (e.type === 'blast') { things((o, q) => { if (o.i === e.who) q.g.visible = false; }); snd.play('boom'); snd.play('smash'); buzz([50, 20, 90]); G.shake = 2; G.stop = Math.max(G.stop, .06); b(60, ['#ff5a48', '#ffcf3f', '#fff'], 8, .2); b(70, ['#2b9fe0', '#3dbb5a', '#ff5aa8', '#ffb400'], 12, .18, 2.2); G.popT = 0; boom('ドカーン', e.x, e.z, 'r', 2.8); }
      if (e.type === 'boing') { snd.play('boing'); boom('ボヨーン', e.x, e.z, 'd', 2.4); }
    }
    if (kos) { G.stop = Math.max(G.stop, Math.min(.045, .012 * kos)); buzz(12); }
  }
  // 当たった瞬間だけ、画面を白黒にして止める
  function impact() { if (calmMotion) return; cv.classList.add('hit'); setTimeout(() => cv.classList.remove('hit'), 90); }
  function num(n) { const c = $('count'); c.hidden = false; c.innerHTML = +n + '<small>人</small>'; c.classList.remove('p'); void c.offsetWidth; c.classList.add('p'); }
  function result() {
    document.querySelectorAll('.pop').forEach(p => p.remove()); mode('result'); cap(''); show('skip', false); show('count', false); const o = G.out, st = G.st, all = o.n === o.all, s = B.stars(st, o.n, o.shots), old = G.best[G.n] || [0, 0, 9], up = s > old[0];
    if (up || s === old[0] && (o.n > old[1] || o.n === old[1] && o.shots < old[2])) { G.best[G.n] = [s, o.n, o.shots]; try { localStorage.setItem(KEY, JSON.stringify(G.best)); } catch (e) { } }
    $('rn').textContent = o.n; $('of').textContent = `／${o.all}人`; $('stars').innerHTML = [1, 2, 3].map(k => `<i class="${k <= s ? 'on' : ''}" style="--w:${k * .16}s">★</i>`).join(''); $('stars').setAttribute('aria-label', `星${s}つ`); $('rl').textContent = !s ? '' : up ? '称号を獲得' : '称号'; $('rt').textContent = s ? `「${B.name(st, s)}」` : '残りに囲まれた';
    $('rs').textContent = o.shots ? `${o.shots}人殴って、${o.n}人倒した。` : G.caught ? '誰も殴れないうちに、捕まった。' : '誰も殴らずに、時間を動かした。'; if (G.caught && o.shots) $('rs').textContent = `捕まるまでに${o.shots}人殴って、${o.n}人倒した。`;
    $('rb').textContent = s === 0 ? `あと${st.goal - o.n}人倒せば、一ツ星。` : s === 1 ? `あと${st.two - o.n}人倒せば、二ツ星。` : s === 2 ? `三ツ星は、${rule(st)}。` : o.shots < st.par ? `${st.par}発でいいところを、${o.shots}発で決めた。` : all ? '文句なしの三ツ星。' : `三ツ星。残り${o.all - o.n}人は、走って帰った。`;
    $('xR').href = post(s ? `『そのまま動くな』ステージ${G.n} ${'★'.repeat(s)}${'☆'.repeat(3 - s)}\n称号「${B.name(st, s)}」\n${o.shots}人殴って、${all ? `${o.all}人全員` : `${o.all}人中${o.n}人`}ぶっ飛ばした。` : `『そのまま動くな』ステージ${G.n}\n残り${o.all - o.n}人に囲まれた。`);
    const nx = s > 0 && G.n < B.STAGES; show('next', nx); $('again').className = nx ? 'sub' : 'big'; show('res', true); $('res').scrollTop = 0; snd.play(s === 3 ? 'strike' : s ? 'end' : 'bad');
  }

  /* ---- 線と輪 ---- */
  function drawLines() {
    const d = G.drag && G.drag.o ? G.drag : G.hov && G.sel ? G.hov : null, taken = new Set(G.shots.map(s => s.id)); let n = 0; hitR.forEach(r => { r.visible = false; });
    const done = G.shots.concat(G.cur || [], G.cmds); shotL.forEach((l, i) => { const s = done[i]; if (!s) return l.hide(); const e = G.st.E[s.id]; l.set(cut(B.aim(G.st, s.id, s.a, taken).seg, 5), '#ff7a2a', .8, .3); });
    if (d && d.a !== undefined) { const r = B.aim(G.st, d.o.id, d.a, taken); aimL.set(r.seg, '#ffd84a', 1, .42, .05); for (const id of r.hits) { const q = hitR[n++]; if (!q) break; const e = G.st.E[id]; q.visible = true; q.position.set(e.x, .045 + e.y, e.z); q.scale.setScalar(e.r / .36); } } else aimL.hide();
    const o = d ? d.o : G.sel ? G.st.E[G.sel.id] : null; selR.visible = !!o; if (o) { selR.position.set(o.x, .05 + o.y, o.z); selR.scale.setScalar(o.r / .36 * (1 + .06 * Math.sin(G.t * 7))); }
  }
  const cut = (seg, len) => { const o = [seg[0]]; for (let i = 1; i < seg.length; i++) { const [a, b] = seg[i - 1], [c, d] = seg[i], l = Math.hypot(c - a, d - b); if (l >= len) { o.push([a + (c - a) * len / l, b + (d - b) * len / l]); break; } o.push(seg[i]); len -= l; } return o; };
  function ui() {
    const p = G.mode === 'plan' || G.mode === 'act'; if (p) { show('act', !!G.sel); show('go', G.mode === 'act' && !G.sel && !!G.shots.length); show('redo', G.mode === 'act' && !G.sel); const full = !G.cur && !G.cmds.length && spent(); $('go').classList.toggle('call', full && !G.auto); $('go').disabled = !!G.cur || !!G.cmds.length; }

    const c = G.mode === 'plan' && G.n === 1 && !G.drag && !G.sel; show('coach', c || (G.mode === 'plan' && G.n === 1 && !!G.sel && !G.drag)); if (c) { const k = ease((G.t % 1.8) / 1.1), a = toS(G.st.E[0].x, .8, G.st.E[0].z), b = toS(0, .8, -3.6); $('coach').style.transform = `translate(${mix(a.x, b.x, k)}px,${mix(a.y, b.y, k)}px)`; $('coach').style.opacity = G.t % 1.8 > 1.45 ? 0 : 1; } else if (!$('coach').hidden) { const b = toS(0, .8, -3.2); $('coach').style.opacity = 1; $('coach').style.transform = `translate(${b.x}px,${b.y + 12 * Math.abs(Math.sin(G.t * 4))}px)`; }
  }

  /* ---- 毎フレーム ---- */
  function step(dt) {
    G.t += dt; G.at = (G.at || 0) + dt; if (G.noT > 0 && (G.noT -= dt) <= 0 && (G.mode === 'plan' || G.mode === 'act')) ask();
    warpTick(dt); if (G.wave) { G.waveT += dt; U.uR.value = G.waveT * (G.mode === 'resolve' ? 60 : 22); if (U.uR.value > 26) { U.uR.value = 90; G.wave = 0; } }
    if (G.mode === 'title') { heroAt(G.st.hero.x, G.st.hero.z, -PI / 2); A.pose(hero, 'guard', .2); drawFrozen(0, 0); U.uStop.value = 1; U.uR.value = 90; }
    if (G.mode === 'intro') {
      const T0 = 1.5, b = Math.max(0, T0 - G.at), n = [.3, .7, 1.1].filter(v => G.at >= v).length; if (n > (G.tk || 0)) { G.tk = n; snd.play('clock', 1); } heroAt(G.st.hero.x, G.st.hero.z, -PI / 2); A.pose(hero, G.stopped ? HALT : 'guard', G.stopped ? .5 : .3); hero.mood(G.stopped ? 'calm' : 'shock'); drawFrozen(b);
      if (!G.stopped && G.at >= T0) { G.stopped = true; G.tk = 0; snd.play('halt'); snd.amb(0, .09); buzz([30, 40, 120]); G.shake = 1.4; warp('stop'); cap('動くな。', 1.25, 'za'); } if (G.at > T0 + 1.05) plan();
    }
    if (G.mode === 'plan') { heroAt(G.hero.x, G.hero.z, -PI / 2); A.pose(hero, 'guard', .1); hero.mood('calm'); }
    if (G.mode === 'act') { act(dt); if (G.shots.length && !G.cur && !G.cmds.length && !G.sel && !G.drag && spent()) { G.auto += dt; if (G.auto > .55) release(); } }
    if (G.mode === 'plan' || G.mode === 'act') { G.shots.forEach(q => { if (Math.random() < .25 + q.p * .5) { const e = G.st.E[q.id]; fx.burst(e.x, e.y + .5 + Math.random(), e.z, 1, ['#ff7a2a', '#ffcf3f'], 1, .07 + .05 * q.p); } }); drawFrozen(); drawLines(); $('time').textContent = G.time.toFixed(1); $('time').classList.toggle('low', G.time < 1.2); }
    if (G.mode === 'resolve' || G.mode === 'replay') {
      const sim = G.sim, re = G.mode === 'replay';
      if (G.pre > 0) { G.pre -= dt; const n = [0, .3, .6].filter(v => PRE - G.pre >= v).length; if (n > G.tk) { G.tk = n; snd.play('clock', .8 + n * .12); G.shake = .3 + n * .2; buzz(10); } G.at = 0; drawSim(sim, 0, 0); heroAt(G.hero.x, G.hero.z, PI / 2); A.pose(hero, 'tidy', .3); hero.mood('calm'); for (const q of G.shots) { const e = G.st.E[q.id]; fx.burst(e.x, e.y + .3 + Math.random() * 1.2, e.z, 2, ['#ff7a2a', '#ffcf3f', '#fff'], 2.2, .1); } if (G.pre <= 0) { G.pre = 0; snd.play('unhalt'); snd.amb(0, 0); buzz(90); warp('go'); wave(0, G.st.hero.x, G.st.hero.z); G.shake = 1.6; } fx.tick(dt); ui(); return; } const pk = !calmMotion && sim.t > G.peak - .04 && sim.t < G.peak + .12; if (pk && !G.bt) { G.bt = 1; snd.play('slow'); document.querySelectorAll('.pop').forEach(p => p.remove()); } if (!pk && G.bt === 1) { G.bt = 0; G.peak = 99; G.slam = .28; } if (G.slam > 0 && (G.slam -= dt * 1.1) <= 0) { snd.play('boom'); buzz([60, 30, 90]); G.shake = 1.8; for (const e of sim.E) if (e.st === 'fling' || e.st === 'down') fx.burst(e.x, .1, e.z, 2, '#e4cfa9', 3, .13); } let r = G.at < .3 ? .4 : pk ? .16 : re ? .7 : .95; if (G.stop > 0) { G.stop -= dt; r = .02; } G.acc += dt * r; let k = 0; while (G.acc >= B.DT && !sim.done) { sim.step(); G.acc -= B.DT; k++; } if (sim.done) G.end = (G.end || 0) + dt; else G.end = 0;
      if (sim.done && sim.n < sim.E.length && G.out.n >= G.st.goal) G.flee += dt * 2; events(!re); if (k) for (const e of sim.E) if (e.st === 'ball') fx.burst(e.x, e.y + (e.big ? .5 : .3), e.z, e.big ? 4 : 2, ['#ff7a2a', '#ffcf3f', '#fff'], 1.4, e.big ? .2 : .13); drawSim(sim, dt * r, dt); heroAt(G.hero.x, G.hero.z, PI / 2); A.pose(hero, 'tidy', .2); hero.mood('calm');
      if (G.end && !G.said && sim.n === sim.E.length && !re) { G.said = 1; cap('ストライク！', 1.3, 'st'); flash(); }
      if (G.end > (sim.n === sim.E.length ? 1.3 : .9)) { G.said = 0; result(); }
    }
    if (G.mode === 'result' && G.sim) { if (G.flee) G.flee += dt * 2; drawSim(G.sim, dt, dt); A.pose(hero, 'tidy', .1); }
    propsTick(dt); drawMarks(); shopsTick(dt * (G.bt ? .15 : 1)); fx.tick(dt * (G.bt ? .15 : 1)); ui();
  }
  function render() { camera(G.dt); ren.render(scene, cam); }

  /* ---- 操作：人をつかんで、飛ばしたい方へスワイプ。タップで選んで、方向をタップでも同じ ---- */
  function pick(x, y) { let b = null, bd = 44; for (const e of G.st.E) { const q = toS(e.x, e.y + (e.big ? 1 : .75), e.z), d = Math.hypot(q.x - x, q.y - y) * (e.big ? .7 : 1); if (d < bd) { bd = d; b = e; } } return b; }
  const toward = (e, x, y) => { const w = toW(x, y, .7 + e.y); return w && Math.hypot(w.x - e.x, w.z - e.z) > .15 ? Math.atan2(w.z - e.z, w.x - e.x) : undefined; };
  cv.addEventListener('pointerdown', ev => { if (G.mode !== 'plan' && G.mode !== 'act' || G.drag) return; G.auto = 0; const x = ev.clientX, y = ev.clientY, d = { id: ev.pointerId, x, y }; if (G.sel) { d.o = G.st.E[G.sel.id]; d.sel = true; d.a = toward(d.o, x, y); } else { const e = pick(x, y); if (!e) return; if (isShot(e) || cost(e) > room()) { select(e); return; } d.o = e; snd.play('touch'); } G.hov = null; G.drag = d; try { cv.setPointerCapture(ev.pointerId); } catch (e) { } });
  cv.addEventListener('pointermove', ev => { const x = ev.clientX, y = ev.clientY, d = G.drag; if (!d) { if (G.sel && ev.pointerType === 'mouse') { const o = G.st.E[G.sel.id]; G.hov = { o, a: toward(o, x, y) }; } return; } if (d.id !== ev.pointerId) return; d.a = d.sel || Math.hypot(x - d.x, y - d.y) > 18 ? toward(d.o, x, y) : undefined; });
  cv.addEventListener('pointerup', ev => { const d = G.drag; if (!d || d.id !== ev.pointerId) return; G.drag = null; const q = toS(d.o.x, .75 + d.o.y, d.o.z), on = Math.hypot(q.x - ev.clientX, q.y - ev.clientY) < 20; if (d.sel) { if (on) { G.sel = null; ask(); } else punch(d.o, d.a); } else if (d.a !== undefined && !on) punch(d.o, d.a); else select(d.o); });
  cv.addEventListener('pointercancel', () => { G.drag = null; });
  $('mNo').onclick = () => { G.sel = null; ask(); }; $('go').onclick = () => release(); $('redo').onclick = $('again').onclick = () => begin(G.n, true); $('next').onclick = () => begin(G.n + 1); $('start').onclick = () => begin(G.next);
  /* ---- 題名とステージ一覧 ---- */
  const KEYSVG = '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2.5" y="7" width="11" height="8" rx="1.5" fill="currentColor"/></svg>';
  const TITLE = 8; // 題名の後ろに立っている群れ
  const star = s => '★★★'.slice(0, s) + '<s>' + '★★★'.slice(s) + '</s>', cells = [];
  for (let i = 1; i <= B.STAGES; i++) { const b = document.createElement('button'); b.onclick = () => begin(i); $('pick').append(b); cells.push([b, B.stage(i)]); }
  const starOf = n => (G.best[n] || [0])[0], open = n => n === 1 || starOf(n - 1) > 0 || starOf(n) > 0; // 前の面で一ツ星を取ると開く
  function picks() { let sum = 0, got = 0, nx = 0; cells.forEach(([b, st], i) => { const s = starOf(i + 1), ok = open(i + 1); sum += s; got += s > 0; if (!s && !nx) nx = i + 1; b.className = 's' + s + (ok ? '' : ' lock'); b.disabled = !ok; b.innerHTML = `<b>${i + 1}</b><span class="st">${ok ? star(s) : KEYSVG}</span><span class="nm">${s ? B.name(st, s) : 'まだない'}</span>`; b.setAttribute('aria-label', `ステージ${i + 1} ${ok ? `星${s}つ${s ? ' ' + B.name(st, s) : ''}` : '前のステージで一ツ星を取ると開く'}`); }); G.next = nx || 1; $('sum').textContent = `★ ${sum}／${B.STAGES * 3}　称号 ${got}／${B.STAGES}`; $('xT').href = post(got ? `『そのまま動くな』\n★${sum}／${B.STAGES * 3}、称号${got}個。\n時間が止まった5秒で、一人殴って全員ぶっ飛ばす。` : '『そのまま動くな』\n大勢に襲われた瞬間、時間が止まった。\n一人殴って、全員ぶっ飛ばせ。'); $('start').textContent = G.next > 1 ? `ステージ${G.next}へ` : 'はじめる'; }
  function home(id) { show('res', false); show('hud', false); show('foot', false); Object.assign(G, { sim: null, shots: [], cmds: [], cur: null, sel: null, drag: null, flee: 0, stopped: false, warp: null }); hideLines(); const n = G.n; load(TITLE); shopsReset(); G.hero = { ...G.st.hero, y: 0 }; mode('title'); step(0); camera(0, true); picks(); show('title', id === 'title'); $('title').scrollTop = 0; show('stages', id === 'stages'); if (id === 'stages') cells[n - 1][0].scrollIntoView({ block: 'center' }); }
  $('list').onclick = () => home('stages'); $('all').onclick = () => { show('title', false); show('stages', true); cells[G.next - 1][0].scrollIntoView({ block: 'center' }); }; $('back').onclick = () => { show('stages', false); show('title', true); };
  $('xT').onclick = () => track('sonomama_share', { from: 'title' }); $('xR').onclick = () => track('sonomama_share', { from: 'result', stage: G.n });
  $('names').onclick = () => { const on = $('pick').classList.toggle('names'); $('names').textContent = on ? '番号で見る' : '称号を見る'; $('pick').scrollTop = 0; };
  const replay = () => { show('res', false); start('replay'); show('skip', true); snd.play('go'); }; $('cam').onclick = replay; $('skip').onclick = () => { if (G.mode === 'replay') result(); };
  $('mute').onclick = () => { const on = snd.toggle(); $('mute').textContent = on ? '音 入' : '音 切'; $('mute').setAttribute('aria-pressed', !on); }; addEventListener('resize', resize);

  async function boot() {
    const wait = ms => new Promise(r => setTimeout(r, ms)); try { await Promise.race([document.fonts.load('40px "Reggae One"', '夕やけ商店街魚まさ八百源'), wait(2500)]); } catch (e) { }
    street(); props(); makeMarks(); hero = A.person('hero'); scene.add(hero.J.root); hero.J.root.scale.setScalar(SCALE * 1.04); horde = makeHorde(); fx = A.sparks(scene, 900); aimL = A.ribbon(scene); shotL = [0, 1, 2, 3, 4].map(() => A.ribbon(scene)); hitR = [...Array(26)].map(() => A.ring(scene, .5, '#ffd84a', .09)); selR = A.ring(scene, .56, '#ff7a2a', .13); tapR = A.ring(scene, .5, '#fff', .1);
    load(TITLE); hideLines(); mode('title'); step(0); camera(0, true); show('load', false); picks(); show('title', true);
    let last = performance.now(), slow = 0, cnt = 0; (function loop(n) { requestAnimationFrame(loop); if (G.hold) return; const raw = n - last; G.dt = clamp(raw / 1000, 0, .05); last = n; step(G.dt); render(); if (!low && raw < 200 && cnt++ > 20) { slow = slow * .95 + (raw > 27 ? .05 : 0); if (slow > .6) { low = true; ren.shadowMap.enabled = false; sun.castShadow = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); resize(); } } /* 重い端末では影と解像度を落とす */ })(last);
  }
  window.GAME = { G, B, cam, scene, home, replay, cut: () => camera(0, true), fit: () => fit, near: () => near, rear: () => rear, area, begin, release, punch, toS, step, render, ren, result, frame(n, dt = 1 / 60) { G.dt = dt; for (let i = 0; i < n; i++) { step(dt); camera(dt); } ren.render(scene, cam); } };
  boot().catch(e => { $('load').textContent = 'この端末では3Dを表示できませんでした'; console.error(e); });
})();
