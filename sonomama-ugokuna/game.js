/* そのまま動くな：進行・操作・カメラ・音。
   title → intro（襲われる→停止）→ plan（最初に触るまで時計は動かない）→ act（10秒）→ resolve（スローで決着）→ cctv（防犯カメラ・等速）→ result */
(function () {
  'use strict';
  const T = THREE, S = SIM, A = ART, U = A.U, PI = Math.PI, $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = $('cv');
  const show = (id, on) => { $(id).toggleAttribute('hidden', !on); };
  const near = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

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
      hit: () => { tone(170, 45, .2, .9); hiss(900, .12, .8, .6); }, glass: () => { for (let i = 0; i < 5; i++) tone(2200 + Math.random() * 2600, 1800, .22, .1, 'triangle', i * .025); hiss(6000, .3, .5, .6, 'highpass'); }, splash: () => { hiss(1400, .6, .8, .4); hiss(4200, .45, .4, .5); tone(260, 60, .25, .3); }, jab: () => { tone(150 + Math.random() * 60, 60, .08, .5); hiss(1100, .05, .45, .7); }, stab: () => { hiss(4000, .07, .5, 3); tone(1200, 500, .07, .2); }, gong: () => { tone(620, 600, .5, .3, 'triangle'); tone(1490, 1470, .35, .15); }, crash: () => { tone(90, 28, .7, 1); hiss(400, .5, 1, .4, 'lowpass'); hiss(2600, .4, .4, .5); }, thud: () => { tone(100, 40, .16, .5); hiss(300, .1, .4, .5, 'lowpass'); }, end: () => { tone(523, 523, .5, .2, 'triangle'); tone(784, 784, .7, .2, 'triangle', .12); }, bad: () => { tone(220, 208, .4, .2, 'triangle'); tone(165, 150, .7, .2, 'triangle', .2); },
    };
    return { init, play: n => fx[n] && fx[n](), amb(r, d) { if (!ac) return; room.gain.setTargetAtTime(r, ac.currentTime, .03); drone.gain.setTargetAtTime(d, ac.currentTime, .1); }, toggle() { on = !on; if (ac) out.gain.value = on ? .7 : 0; return on; } };
  })();

  /* ---- 画面 ---- */
  const ren = new T.WebGLRenderer({ canvas: cv, antialias: true }); ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = A.lin('#1a0f0c'); const cam = new T.PerspectiveCamera(34, 1, .1, 90);
  scene.add(new T.HemisphereLight(0xfff1d8, 0x8a5a3c, .62)); const sun = new T.DirectionalLight(0xffe6bf, .72); sun.position.set(-3.5, 9, 5.5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 22 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);
  let ppl, props, allProps, lan, places, flowT = 0, fx, lines, aimLine, ringF, ringTap, rings, cand, ringSel;

  /* ---- 状態 ---- */
  let orig = S.stage(4); 
  const G = { mode: 'load', t: 0, stage: null, hero: { x: 0, z: 0, rot: 0 }, cmds: [], cur: null, used: new Set(), time: S.LIMIT, sim: null, fin: null, drag: null, best: 0, plays: 0, open: 1 };
  try { G.best = +localStorage.getItem('sonomama-ugokuna-best') || 0; G.open = +localStorage.getItem('sonomama-ugokuna-open') || 1; } catch (e) { }
  const find = id => [...G.stage.P, ...G.stage.E, ...G.stage.F].find(o => o.id === id);

  /* ---- 見た目をデータに合わせる ---- */
  const place = (ch, x, z, a, k = 1) => { const r = ch.J.root; r.position.set(x, 0, z); r.rotation.y = k === 1 ? PI / 2 - a : near(r.rotation.y, PI / 2 - a, k); };
  const BASE = { punch: 'punch0', kick: 'kick', chair: 'chair0', thMug: 'throw1', thSkw: 'throw1', thTray: 'throw1', boss: 'cross' }, baseOf = e => e.base || BASE[e.id];
  function putProp(o, x, z, a, on = true) { o.root.visible = on; o.root.position.set(x + Math.cos(a) * (o.id === 'skewer' ? .3 : 0), 1.15, z + Math.sin(a) * (o.id === 'skewer' ? .3 : 0)); o.root.rotation.y = -a; }
  function stageProps(st) { for (const q of props) { const p = st.P.find(p => p.id === q.id); putProp(q, p.x, p.z, p.a + q.off); q.spin.rotation.set(0, 0, 0); q.streak.visible = true; } }
  const setLantern = (y, cut) => { lan.root.visible = !!orig.F[0]; if (!orig.F[0]) return; lan.root.position.set(orig.F[0].x, 0, orig.F[0].z); lan.g.position.y = y; lan.g.rotation.z = 0; lan.rope.visible = !cut; lan.rope.position.y = 5.2; };
  function frozen(k = 1) { // 止まっている間の配置
    for (const e of G.stage.E) { const c = ppl[e.id]; if (e.beat !== undefined || G.cur && G.cur.beat && G.cur.id === e.id && G.cur.at) { const q = e.beat ?? G.cur.a; place(c, e.x, e.z, q + PI, k); A.pose(c, 'beaten', k); c.mood('ko'); if (e.beat === undefined) { const j = Math.sin(G.cur.at * 47) * .1; c.J.root.position.x += Math.cos(q) * j; c.J.root.position.z += Math.sin(q) * j; c.J.b.rotation.z += j; } continue; } place(c, e.x, e.z, c.va ?? e.a); A.pose(c, baseOf(e), k); c.mood('angry'); } stageProps(G.stage); for (const q of props) { const v = q.va; if (v !== undefined) { const p = find(q.id); putProp(q, p.x, p.z, v + q.off); } } setLantern(3.1, orig.F[0] && G.stage.F[0].cut);
  }
  function before(t) { // 止まる前（t<=0）。防犯カメラの冒頭にも使う
    for (const q of props) { const p = orig.P.find(p => p.id === q.id), th = orig.E.find(e => e.id === p.by), max = Math.hypot(p.x - th.x, p.z - th.z) - .5, d = Math.min(-t * p.v, max), held = d >= max; putProp(q, p.x - Math.cos(p.a) * d, p.z - Math.sin(p.a) * d, p.a + (held ? 0 : q.off)); q.streak.visible = !held; q.spin.rotation.set(0, 0, 0); const c = ppl[th.id]; place(c, th.x, th.z, th.a); A.pose(c, held ? 'throw0' : 'throw1', held ? 1 : .45); }
    for (const e of orig.E) { const c = ppl[e.id]; c.mood('angry'); if (e.id === 'boss' || e.base) { place(c, e.x, e.z, e.a); A.pose(c, baseOf(e)); } if (!e.atk) continue; const d = Math.min(-t * 4.2, 1.5); place(c, e.x - Math.cos(e.a) * d, e.z - Math.sin(e.a) * d, e.a); const run = A.runPose(t * 13 + e.x); if (e.id === 'chair') { run.armL = [-2.75, 0, -.15]; run.armR = [-2.75, 0, .15]; run.foreL = run.foreR = [-.2, 0, 0]; run.hold = [-2.9, 0, 0]; } A.pose(c, t < -.2 ? run : BASE[e.id], t < -.2 ? 1 : .4); }
    setLantern(3.1, false); ppl.hero.mood('shock'); place(ppl.hero, orig.hero.x, orig.hero.z, PI / 2); A.pose(ppl.hero, 'guard', .3);
  }
  function fallen(c, e, t) { const d = clamp((t - e.t0) / .55, 0, 1); if (!c.fl) { c.fl = 1; c.fa = Math.atan2(-e.vz, -e.vx); c.fp = Math.hypot(e.vx, e.vz) > 5.5 ? 2 * PI : 0; } place(c, e.x, e.z, c.fa, .6); A.pose(c, d < 1 ? 'fly' : 'lie', .35); const h = -.36 * ease(d * 1.3) + 2.6 * d * (1 - d) * (c.fp ? 1 : .55); c.J.b.rotation.x = c.p.tilt = -PI / 2 * ease(d * 1.4) - c.fp * ease(d); c.J.b.position.y = .62 + h; c.p.y = h; if (d >= 1) c.p.tilt = c.J.b.rotation.x = -PI / 2; c.mood('ko'); }
  function during(sim) { // 動き出したあと
    for (const e of sim.E) {
      const c = ppl[e.id]; if (sim.down(e)) { fallen(c, e, sim.t); continue; } place(c, e.x, e.z, e.a); const q = e.go / (e.atk || 1), age = sim.t - e.t0;
      if (e.st === 'stun') { place(c, e.x, e.z, e.beat + PI); A.pose(c, 'beaten', .5); c.mood('ko'); }
      else if (e.st === 'wind') A.pose(c, BASE[e.id], .5);
      else if (e.st === 'lunge') { A.pose(c, e.id === 'punch' ? (q > .35 ? 'punch1' : 'punch0') : e.id === 'chair' ? (q > .5 ? 'chair1' : 'chair0') : 'kick', .5); if (e.id === 'kick') { c.J.b.position.y = .62 + (c.p.y = .62 - .3 * q * q); } }
      else if (e.st === 'after') A.pose(c, age < .3 ? (e.id === 'punch' ? 'punch1' : e.id === 'chair' ? 'chair1' : 'kick') : 'dazed', .2);
      else A.pose(c, e.id === 'boss' || e.base ? baseOf(e) : sim.t < .5 ? 'throw1' : 'guard', .15);
    }
    sim.P.forEach((p, i) => { const q = props[i]; putProp(q, p.x, p.z, p.a, p.live); q.streak.visible = true; if (p.kind === 'stone') q.spin.rotation.set(sim.t * 9, 0, -sim.t * 14); if (p.id === 'mug') q.spin.rotation.z = -sim.t * 16; if (p.id === 'tray') q.spin.rotation.y = sim.t * 24; });
    const f = sim.F[0]; if (f) { setLantern(f.cut ? f.y + (f.down ? .12 : 0) : 3.1, f.cut); if (f.down) lan.g.rotation.z = .3; }
    const h = sim.hero, c = ppl.hero; if (sim.hit) fallen(c, h, sim.t); else { place(c, h.x, h.z, PI / 2, .12); A.pose(c, 'tidy', .12); c.mood('calm'); }
  }
  const resetLook = () => { for (const k in ppl) { ppl[k].fl = 0; ppl[k].va = undefined; ppl[k].reset(); } for (const q of props) q.va = undefined; };
  const colour = v => { for (const k in ppl) if (k !== 'hero') ppl[k].keep.value = v; for (const q of props) q.keep.value = v; lan.keep.value = v; };
  function wave(stop, x, z) { U.uStop.value = stop; U.uC.value.set(x, z); U.uR.value = 0; G.wave = 1; }

  /* ---- カメラ ---- */
  let W = 1, H = 1, tvBox = null; const cs = { p: new T.Vector3(0, 12, 12), l: new T.Vector3(), v: new T.Vector3() }, box = []; const setBox = () => { const [vx, z0, z1] = orig.view; box.length = 0; for (const x of [-vx, vx]) for (const z of [z0, z1]) for (const y of [0, 1.7]) box.push(new T.Vector3(x, y, z)); if (orig.F[0]) box.push(new T.Vector3(orig.F[0].x, 3.75, orig.F[0].z)); }; let fitD = 16, pitch = .8, dy = 0;
  function resize() {
    W = innerWidth; H = innerHeight; ren.setPixelRatio(G.mode === 'cctv' ? .75 : G.lite || Math.min(devicePixelRatio || 1, 2)); ren.setSize(W, H, false); cam.aspect = W / H; cam.fov = 34; cam.clearViewOffset(); cam.updateProjectionMatrix();
    const as = W / H; pitch = clamp(1.12 - (as - .5) * .32, .76, 1.12); const top = H < 480 ? 52 : 76, bot = H < 480 ? 64 : 112; let lo = 6, hi = 60, r; const v = new T.Vector3();
    const probe = d => { cam.position.set(0, Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(0, .5, 0); cam.updateMatrixWorld(); let x = 0, a = 9, b = -9; for (const p of box) { v.copy(p).project(cam); x = Math.max(x, Math.abs(v.x)); a = Math.min(a, v.y); b = Math.max(b, v.y); } return { x, a, b }; };
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; r = probe(d); if (r.x < .97 && (r.b - r.a) / 2 * H < H - top - bot) hi = d; else lo = d; } fitD = hi; r = probe(fitD); dy = (1 - (r.a + r.b) / 2) / 2 * H - (top + (H - top - bot) / 2);
    const m = 3 / 4, w = Math.min(W, (H - 110) / m), h = w * m; tvBox = { x: (W - w) / 2, y: Math.max(20, (H - h) / 2 - 20), w, h }; Object.assign($('tv').style, { left: tvBox.x + 'px', top: tvBox.y + 'px', width: w + 'px', height: h + 'px' });
  }
  function camera(dt, snap) {
    if (G.mode === 'cctv') { cam.clearViewOffset(); cam.fov = 58; cam.aspect = tvBox.w / tvBox.h; cam.updateProjectionMatrix(); cam.position.set(-4.3, 4.1, 5.0); cam.lookAt(.35, .1, -.75); return; }
    const p = new T.Vector3(0, Math.sin(pitch) * fitD, Math.cos(pitch) * fitD), l = new T.Vector3(0, .5, 0); let k = 5;
    if (G.mode === 'title') { const a = Math.sin(G.t * .25) * .28; p.set(Math.sin(a) * fitD * .62, Math.sin(.62) * fitD * .86, Math.cos(a) * fitD * .66); }
    if (G.mode === 'intro') { const q = ease(G.t / 2); p.multiplyScalar(W < H ? mix(.95, .84, q) : mix(.8, .62, q)); p.y *= .82; l.set(0, .7, .4); if (G.t > 2.15) { p.set(0, Math.sin(pitch) * fitD, Math.cos(pitch) * fitD); l.set(0, .5, 0); k = 3; } }
    if (G.mode === 'resolve') { const wide = W < H ? .25 : 1; p.multiplyScalar(W < H ? .97 : .84); l.lerp(cs.f || l, wide); p.x += l.x * .6; p.z += l.z * .5; k = 3; }
    if (G.mode === 'result') { p.multiplyScalar(W < H ? 1.05 : .8); l.set(0, W < H ? -.2 : -.6, W < H ? 2.4 : 1); k = 2; }
    k = snap ? 1 : 1 - Math.exp(-k * dt); cs.p.lerp(p, k); cs.l.lerp(l, k); G.shake = Math.max(0, (G.shake || 0) - dt * 2.2); const s = calmMotion ? 0 : G.shake * G.shake * .35;
    cam.position.copy(cs.p).add(new T.Vector3((Math.random() - .5) * s, (Math.random() - .5) * s, 0)); cam.lookAt(cs.l); cam.aspect = W / H; cam.fov = 34; cam.setViewOffset(W, H, 0, G.mode === 'title' ? 0 : dy, W, H);
  }
  const toS = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
  const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0); const toW = (sx, sy, y) => { ray.setFromCamera({ x: sx / W * 2 - 1, y: 1 - sy / H * 2 }, cam); pl.constant = -y; const v = new T.Vector3(); return ray.ray.intersectPlane(pl, v) ? v : null; };

  /* ---- 文字と演出 ---- */
  let capT; const cap = (s, t = 1.4) => { const c = $('cap'); clearTimeout(capT); if (!s) { c.classList.remove('on'); return; } c.textContent = s; c.classList.add('on'); if (t) capT = setTimeout(() => c.classList.remove('on'), t * 1000); };
  const hint = s => { $('hint').hidden = !s; if (s) $('hint').textContent = s; };
  const pop = (s, x, z, c = '', y = 1.5) => { const q = toS(x, y, z), d = document.createElement('div'); d.className = 'pop ' + c; d.textContent = s; document.body.appendChild(d); const w = d.offsetWidth; d.style.translate = `${clamp(q.x - w / 2, 6, W - w - 6)}px ${clamp(q.y - 20, 60, H - 60)}px`; d.style.rotate = (Math.random() * 16 - 8) + 'deg'; setTimeout(() => d.remove(), 760); };
  const flash = () => { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); };
  const SM = { stone: ['ゴンッ', 'thud', ['#c4b6a4', '#8d8983']], mug: ['ガシャッ', 'glass', ['#f6b322', '#fff8e6', '#ffe7a3']], skewer: ['プスッ', 'stab', ['#a2521f', '#e8cf9a']], tray: ['カコーン', 'gong', ['#8fc23f', '#7d1a14']] };
  const smOf = id => SM[id] || SM.stone;
  function events(sim, loud) {
    while (G.evi < sim.ev.length) {
      const e = sim.ev[G.evi++], b = (n, c, v, s, y = 1) => fx.burst(e.x, y, e.z, n, c, v, s), say = (s, c) => loud && pop(s, e.x, e.z, c);
      if (e.type === 'smash') { const m = smOf(e.p); b(16, m[2], 4.5, .08, 1.2); snd.play(m[1]); say(m[0]); }
      if (e.type === 'wall' && e.p !== 'skewer') { b(10, smOf(e.p)[2], 3, .07, 1.2); snd.play(smOf(e.p)[1]); }
      if (e.type === 'bounce') { b(5, '#ffe9b8', 3, .05, 1.2); snd.play('gong'); say('カンッ', 'd'); }
      if (e.type === 'blow') { snd.play('hit'); b(12, ['#fff', '#ffcf3f'], 5, .08, 1.1); say(e.cross ? 'クロスカウンター' : 'ドゴッ', 'r'); G.shake = 1; }
      if (e.type === 'fist') { snd.play('hit'); b(18, ['#fff', '#ffcf3f', '#ff5a48'], 6, .09, 1); say('ボコォッ', 'r'); G.shake = 1; }
      if (e.type === 'bump') { snd.play('hit'); say('ゴツン'); }
      if (e.type === 'miss') { snd.play('thud'); say('スカッ', 'd'); }
      if (e.type === 'guard') { snd.play('thud'); say('効かぬ', 'd'); }
      if (e.type === 'thud' && orig.place === 'river' && e.z < -4) { snd.play('splash'); b(34, ['#dff4f2', '#4fb0b8', '#fff'], 5, .09, .2); say('ザバーン', 'd'); }
      else if (e.type === 'thud' || e.type === 'land') { snd.play('thud'); b(6, '#e4cfa9', 2, .08, .1); G.shake = Math.max(G.shake || 0, .5); }
      if (e.type === 'crash') { snd.play('crash'); b(30, ['#e03420', '#1e1310', '#ffcf3f'], 5, .11, .5); say('ズドーン', 'r'); G.shake = 1.4; }
      if (e.type === 'hero') { snd.play('hit'); G.shake = 1.3; say('自分にも当たった', 'r'); if (loud) G.stopT = .3; }
      if (e.type === 'ko') { G.shake = Math.max(G.shake || 0, .8); if (loud) { const c = $('count'); c.hidden = false; c.innerHTML = +e.n + '<small>人</small>'; c.classList.remove('p'); void c.offsetWidth; c.classList.add('p'); G.stopT = e.n === sim.E.length ? .5 : .09; cs.f = (cs.f || new T.Vector3(e.x * .4, .5, e.z * .4)).lerp(new T.Vector3(e.x * .55, .5, e.z * .55), .5); } }
    }
  }

  /* ---- 進行 ---- */
  function load(n) { // ステージの人と物だけを出す
    orig = S.stage(n); for (const k in ppl) ppl[k].J.root.visible = k === 'hero' || orig.E.some(e => e.id === k); props = allProps.filter(q => orig.P.some(p => p.id === q.id)); for (const q of allProps) q.root.visible = props.includes(q); setBox(); resize(); for (const k in places) { const on = k === orig.place; places[k].g.visible = on; }
    scene.background = A.lin({ river: '#c9b193', roof: '#a9dcf2' }[orig.place] || '#1a0f0c');
  }
  function begin(skipIntro, n = orig.n) {
    load(n);
    snd.init(); G.plays++; G.stage = S.clone(orig); G.hero = { x: orig.hero.x, z: orig.hero.z, a: PI / 2 }; G.cmds = []; G.cur = null; G.used = new Set(); G.time = S.LIMIT; G.sim = null; G.drag = G.sel = G.hov = G.coach = null; G.noT = 0; cs.f = null; G.stopT = 0;
    resetLook(); colour(0); for (const i of ['title', 'res', 'count', 'tv', 'skip', 'go', 'foot']) show(i, false); hideLines(); $('go').classList.remove('call'); $('hands').style.visibility = orig.guide ? 'hidden' : ''; for (const i of ['act', 'redo']) show(i, false); G.step = ''; $('hn').textContent = '0'; $('time').textContent = '10.0'; $('time').className = '';
    if (skipIntro) { frozen(); flash(); snd.play('stop'); wave(1, G.hero.x, G.hero.z); plan(); } else { mode('intro'); show('hud', false); U.uStop.value = 0; U.uR.value = 30; G.wave = 0; snd.amb(.05, 0); cap(TXT[orig.n].intro, 1.5); }
  }
  function mode(m) { const tv = G.mode === 'cctv' || m === 'cctv'; G.mode = m; G.t = 0; if (tv) { cv.classList.toggle('tv', m === 'cctv'); resize(); } }
  function plan() { mode('plan'); ppl.hero.mood('calm'); show('hud', true); show('foot', true); show('go', false); snd.amb(0, .07); if (orig.guide) guide(); else hint('赤い線は自分に当たる。' + IDLE); }
  function command(c) { if (G.mode === 'plan') { mode('act'); G.lastS = 10; } if (G.mode !== 'act') return; if (!c.walk) G.cmds = G.cmds.filter(q => q.id !== c.id); G.cmds = G.cmds.filter(q => !q.walk); G.cmds.push(c); }
  // ステージごとの文句。task は [選ぶ前, 選んだ後]。操作はいつも「動かすものをタップ → 向ける先をタップ」
  const TXT = {
    1: { intro: '石が、二つ飛んでくる。', hour: 17, cam: 'CAM 07　河川監視', seen: '川の監視カメラには、こう映っていた', task: { stoneA: ['まず石をタップ。そばまで走る', '投げた相手をタップ。石がそっちを向く'], stoneB: ['もう一つの石も同じ。石をタップ', '投げた相手をタップ'] }, ready: '動けるのは合計10秒。動いた分だけ減る。準備ができたら時間を動かす', away: 'そこは危ない。床をタップして、少し離れる',
      win: ['投げ返すのは得意な人', '石を二つ返しただけで、後ろの一人まで倒れた。', '次は学校の屋上。今度は、人の向きを変える。'], tip: '' },
    2: { intro: '二人同時に、殴りかかってくる。', hour: 12, cam: 'CAM 04　屋上', seen: '学校の防犯カメラには、こう映っていた', task: { punch: ['人の向きも変えられる。金髪をタップ', '金髪を向ける相手をタップ。アロハにぶつけよう'], kick: ['次はアロハをタップ', '金髪をタップ。向かい合えば相打ちになる'] }, ready: '安全な場所に立てた。時間を動かす', away: 'ここにいると、吹っ飛んだ人に当たる。床をタップして離れる',
      win: ['もう、こつはつかんだ人', '誰も殴っていないのに、四人とも倒れた。', '次は居酒屋。いよいよ、自分でも殴る。'], tip: '金髪とアロハを向かい合わせて、自分は線の先から離れる。' },
    3: { intro: '飲みに来ただけなのに。', hour: 19, cam: 'CAM 02　座敷', seen: '店の防犯カメラには、こう映っていた', task: { mug: ['ジョッキをタップ', '投げたリーゼントをタップ'], lantern: ['親分の上の大ちょうちんをタップ。切って落とす'], thTray: ['残りは丸腰。殴るしかない。モヒカンをタップ', 'パンチパーマをタップ。そっちへ殴り飛ばす'] }, ready: '準備完了。時間を動かす', away: 'ここは巻き込まれる。床をタップして離れる',
      win: ['殴る相手を選べる人', '一人殴って、二人倒した。', '次は同じ店の、満席の日。7人いっぺんに来る。'], tip: '殴るのは一人2秒。飛ばした先に人がいれば、まとめて倒せる。' },
    4: { intro: '全員、こっちに来る。', hour: 22, cam: 'CAM 02　座敷', seen: '店の防犯カメラには、こう映っていた', tip: '投げ返すだけでは足りない。人を向かい合わせるか、殴り飛ばすか。' },
  };
  const canBeat = () => orig.n >= 3, IDLE = '動かしたい物か人をタップ';
  // 何かを選んだとき・選び終えたときの一文
  function ask() { const q = G.sel, o = q && find(q.id); hint(!q ? IDLE : q.menu ? `${o.name}をどうする？` : q.beat ? `${o.name}を、どっちへ殴り飛ばす？ 相手か床をタップ` : o.hp ? `${o.name}を、誰に向ける？ 相手か床をタップ` : `${o.name}を、どこへ飛ばす？ 相手か床をタップ`); }
  function warn(s) { snd.play('no'); hint(s); G.step = ''; G.noT = 1.7; }
  function select(o) {
    if (o.beat !== undefined) return warn(`${o.name}は、もう十分に殴った`); if (o.hp && !o.atk && !canBeat()) return warn(`${o.name}は、触らなくていい`);
    const beat = !!o.hp && !o.atk, menu = !!o.atk && canBeat(); if (beat && G.time < S.beatTime(o)) return warn(`${o.name}を殴るには${S.beatTime(o)}秒いる。もう時間が足りない`);
    lit(false); G.sel = { id: o.id, beat, menu }; lit(true); G.noT = 0; G.hov = null; snd.play('pick'); ask();
    if (orig.n === 1 && Math.hypot(o.x - G.hero.x, o.z - G.hero.z) > 1) { const sd = G.hero.x < o.x ? -1 : 1; command({ walk: { x: o.x + sd * .8, z: o.z + .3 } }); } // 最初だけは、先にそばまで走って見せる
  }
  // 選んでいる間だけ色を戻す。やめたら灰色へ
  function lit(on) { const q = G.sel; if (!q || G.used.has(q.id) || G.used.has('beat-' + q.id) || !on && G.cmds.concat(G.cur || []).some(c => c.id === q.id)) return; const v = ppl[q.id] || props.find(p => p.id === q.id); if (v) v.keep.value = on ? 1 : 0; }
  function unselect() { lit(false); G.sel = null; G.hov = null; G.step = ''; if (!orig.guide) ask(); }
  // 練習の案内。いまの配置から次にやることを決めるので、順番を間違えても戻ってこられる
  function guide() {
    if (G.noT > 0) return; const st = G.stage, x = TXT[orig.n]; st.hero = { x: G.hero.x, z: G.hero.z };
    const done = t => { const o = find(t.id); return t.cut ? o.cut : t.beat ? o.beat !== undefined : S.trace(st, o, o.a).hits.includes(t.to); }, t = G.sel ? st.tasks.find(t => t.id === G.sel.id) : st.tasks.find(t => !done(t)), o = t && find(t.id); let n, s, c = null;
    if (G.sel && t) { const e = find(t.to); n = t.id + '2'; s = x.task[t.id][1]; c = { x: e.x, y: .8, z: e.z }; } else if (G.sel) return;
    else if (t) { n = t.id + '1'; s = G.used.has(t.id) ? `外れる向きになっている。もう一度、${o.name}をタップ` : x.task[t.id][0]; c = { x: o.x, y: t.cut ? 3.1 : o.hp ? .8 : 1.15, z: o.z }; }
    else if (new S.Sim(st).run().clear) { n = 'ready'; s = x.ready; } else if (new S.Sim({ ...st, hero: st.safe }).run().clear) { n = 'away'; s = x.away; c = { x: st.safe.x, y: 0, z: st.safe.z }; } else { n = 'stuck'; s = 'これだと誰か残りそう。向きを直すか、仕込み直す'; }
    G.coach = c; if (n === G.step) return; if (G.step) snd.play('pick'); G.step = n; hint(s);
  }
  function release() {
    if (G.mode !== 'act') return; G.stage.hero = { x: G.hero.x, z: G.hero.z }; G.fin = S.clone(G.stage); G.sim = new S.Sim(G.fin); G.evi = 0; G.acc = 0; G.drag = G.sel = G.hov = null; G.cmds = []; G.cur = null; mode('resolve'); show('foot', false); show('hud', false); snd.play('go'); snd.amb(0, 0); flash(); cap('動け。', .9); wave(0, G.hero.x, G.hero.z); hideLines();
    const t = new S.Sim(G.fin).run(); const hi = t.ev.findIndex(e => e.type === 'hero'), fly = hi > 0 && t.ev[hi - 1].type === 'bump'; /* 攻撃ではなく、吹っ飛んだ人がぶつかった */ G.out = { fly, n: t.n, hit: t.hit, clear: t.clear, left: t.E.filter(e => !t.down(e)).map(e => e.name), hands: G.used.size, spent: S.LIMIT - G.time };
  }
  function cctv() { mode('cctv'); G.sim = new S.Sim(G.fin); G.evi = 0; G.acc = 0; resetLook(); U.uStop.value = 0; U.uR.value = 30; G.wave = 0; show('count', false); show('res', false); show('tv', true); show('skip', true); G.at = -2.1; G.shown = false; before(-1.2); $('tv').firstElementChild.textContent = TXT[orig.n].cam; cap(TXT[orig.n].seen, 2); }
  const HIT = { stoneA: '石', stoneB: '石', mug: 'ジョッキ', skewer: '焼き鳥', tray: 'お盆', lantern: '大ちょうちん', punch: '金髪の拳', kick: 'アロハの飛び蹴り', chair: '椅子' };
  function result() {
    const o = G.out; mode('result'); U.uStop.value = 0; U.uR.value = 30; for (const i of ['tv', 'skip', 'count']) show(i, false); cap(''); if (!G.sim.done) { G.sim.run(); } for (let i = 0; i < 40; i++) during(G.sim); show('res', true); snd.amb(.02, 0); snd.play(o.clear ? 'end' : 'bad');
    $('of').textContent = `／${orig.E.length}人`; const lesson = orig.guide && o.clear; show('next', lesson); $('again').className = lesson ? 'sub' : 'big'; if (lesson) { G.open = Math.max(G.open, orig.n + 1); try { localStorage.setItem('sonomama-ugokuna-open', G.open); } catch (e) { } }
    $('rn').textContent = o.n; const sec = o.spent.toFixed(1), left = o.left.join('と');
    $('rt').textContent = o.hit ? `${o.fly ? '飛んできた' + orig.E.find(e => e.id === o.hit).name : HIT[o.hit]}を忘れていた人` : o.clear ? (o.hands <= 2 ? '二手で済ませた達人' : o.hands <= 4 ? '無駄のない仕事人' : o.hands <= 6 ? '10秒あれば十分な人' : 'まめな働き者') : o.left.length === 1 ? 'あと一人が遠い人' : o.n >= orig.E.length / 2 ? '詰めの甘い人' : 'ただ散歩した人';
    $('rs').textContent = o.hit ? `${o.n}人倒したけれど、自分も倒れた。` : o.clear ? `触った回数 ${o.hands}回、使った時間 ${sec}秒。` : `${left}が残った。このあと、ふつうに殴られた。`;
    if (lesson) { ['rt', 'rs', 'rb'].forEach((k, i) => { $(k).textContent = TXT[orig.n].win[i]; }); return; }
    if (o.clear && (!G.best || o.hands < G.best)) { G.best = o.hands; try { localStorage.setItem('sonomama-ugokuna-best', G.best); } catch (e) { } }
    $('rb').textContent = o.clear ? (o.hands > 2 ? `自己最少 ${G.best}回。この店は、2回触るだけでも片づく。` : '最少記録。これ以上は減らせないはず。') : o.fly ? '人が吹っ飛ぶ先には、立たない。' : o.hit ? '時間を動かす前に、赤い線から離れておく。' : (!orig.guide && G.best ? `自己最少 ${G.best}回` : TXT[orig.n].tip);
  }

  function step(dt) {
    G.t += dt; if (G.noT > 0 && (G.noT -= dt) <= 0 && !orig.guide) ask(); if (G.mode === 'intro' && G.t < 1.9) flowT += dt * .5; else if (G.mode === 'resolve') flowT += dt * .4; else if (G.mode === 'cctv' || G.mode === 'result') flowT += dt; places.river.flow(flowT);
    if (G.wave) { U.uR.value += dt * (G.mode === 'resolve' ? 11 : 15); if (U.uR.value > 30) G.wave = 0; }
    if (G.mode === 'title') { frozen(); A.pose(ppl.hero, 'tidy', .1); place(ppl.hero, orig.hero.x, orig.hero.z, PI / 2); U.uStop.value = 1; U.uR.value = 30; G.wave = 0; }
    else if (G.mode === 'intro') { // 1.9秒かけて、止まる直前までをゆっくり見せる
      if (G.t < 1.9) before(-1.15 * (1 - G.t / 1.9)); else if (!G.stopped || G.t < 1.95) { if (G.stopped !== G.plays) { G.stopped = G.plays; frozen(.5); flash(); snd.play('stop'); snd.amb(0, .07); wave(1, 0, .7); cap('——止まった。', 1.3); } }
      if (G.t >= 1.95) { frozen(.4); A.pose(ppl.hero, 'stand', .1); if (G.t > 2.5) ppl.hero.mood('calm'); } if (G.t > 3.1) plan();
    }
    else if (G.mode === 'plan') { frozen(.4); A.pose(ppl.hero, 'stand', .12); place(ppl.hero, G.hero.x, G.hero.z, PI / 2, .1); if (orig.guide) guide(); drawLines(); }
    else if (G.mode === 'act') act(dt);
    else if (G.mode === 'resolve') {
      const sim = G.sim; if (G.t < .45) { frozen(); A.pose(ppl.hero, 'tidy', .1); } else if (G.stopT > 0) G.stopT -= dt; else { const rate = sim.t < .12 ? .2 : .36; G.acc += dt * (sim.done ? 1 : rate); while (G.acc > S.DT && !sim.done && !(G.stopT > 0)) { G.acc -= S.DT; sim.step(); events(sim, true); } if (sim.done) { sim.t += dt; G.end = (G.end || 0) + dt; } during(sim); }
      if (G.end > .9) { G.end = 0; cctv(); }
    }
    else if (G.mode === 'cctv') {
      const sim = G.sim; G.at += dt; const s = 14 * 60 + 7 + G.at + 2, f = v => String(Math.floor(v)).padStart(2, '0'); $('clock').textContent = `${TXT[orig.n].hour}:${f(s / 60)}:${f(s % 60)}.${f(s % 1 * 100)}`; if (G.at > -1.1 && G.at < -1) snd.amb(.05, 0);
      if (G.at < 0) before(Math.max(G.at, -1.2)); else { if (!G.shown) { G.shown = true; resetLook(); place(ppl.hero, G.fin.hero.x, G.fin.hero.z, PI / 2); A.pose(ppl.hero, 'tidy'); ppl.hero.mood('calm'); for (const e of G.fin.E) { place(ppl[e.id], e.x, e.z, e.a); A.pose(ppl[e.id], baseOf(e)); } } G.acc += dt; while (G.acc > S.DT && !sim.done) { G.acc -= S.DT; sim.step(); events(sim, false); } if (sim.done) sim.t += dt; during(sim); }
      if (G.at > 3.3) result();
    }
    else if (G.mode === 'result') { G.sim.t += dt; during(G.sim); }
    if (ppl.hero.J.tail) ppl.hero.J.tail.rotation.x = Math.sin(performance.now() / 260) * .18; fx.tick(G.mode === 'resolve' ? dt * (G.stopT > 0 ? .05 : .45) : dt); ui();
  }
  function act(dt) {
    const idle = !G.cur && !G.cmds.length; if (orig.guide && idle) guide(); if (!idle) G.time = Math.max(0, G.time - dt); /* 時計は、動いた分だけ減る */ $('time').textContent = G.time.toFixed(1); const s = Math.ceil(G.time); if (s !== G.lastS) { G.lastS = s; snd.play(s <= 3 ? 'hurry' : 'tick'); if (s <= 3) $('time').className = 'low'; }
    const h = G.hero, c = ppl.hero; if (!G.cur && G.cmds.length) { G.cur = G.cmds.shift(); G.cur.at = 0; const o = G.cur.walk ? null : find(G.cur.id); if (G.cur.beat) G.cur.to = S.beatStand(o, G.cur.a); else G.cur.to = o ? S.standFor(o, G.cur.a, h) : G.cur.walk; if (o) G.cur.from = o.a; }
    const q = G.cur;
    if (q) {
      const dx = q.to.x - h.x, dz = q.to.z - h.z, d = Math.hypot(dx, dz), mv = S.SPEED * dt;
      if (d > .02 && !q.at) { const k = Math.min(1, mv / d); h.x += dx * k; h.z += dz * k; h.a = Math.atan2(dz, dx); G.run = (G.run || 0) + dt * 17; place(c, h.x, h.z, h.a, .35); A.pose(c, A.runPose(G.run), .5); if (q.walk && k === 1) G.cur = null; }
      else if (q.walk) G.cur = null;
      else if (q.beat) { // 殴る。だんだん速くなり、最後に大きく1発
        const o = find(q.id), all = S.beatTime(o), was = q.ph || 0; if (!q.at) pop(`${all}秒かかる`, o.x, o.z, 'd', 2.1); q.at += dt; const k = clamp(q.at / all, 0, 1); q.ph = was + dt * (15 + 22 * k); place(c, h.x, h.z, q.a, .5); A.pose(c, A.rushPose(q.ph), .7); ppl[o.id].keep.value = Math.max(ppl[o.id].keep.value, Math.min(1, k * 3));
        if (Math.floor(q.ph / PI) !== Math.floor(was / PI)) { q.n = (q.n || 0) + 1; snd.play('jab'); G.shake = Math.max(G.shake || 0, .38); const m = .5 + (q.n % 3) * .3; fx.burst(o.x - Math.cos(q.a) * .3, m + .3, o.z - Math.sin(q.a) * .3, 3, ['#fff', '#ffcf3f'], 2.4, .06); if (q.n % 4 === 3) pop(['ドカ', 'バキ', 'ボコ', 'ベシ'][(q.n >> 2) % 4], o.x + (q.n % 8 < 4 ? -.5 : .5), o.z, '', 1.2 + (q.n % 3) * .3); }
        if (k >= 1) { o.beat = q.a; ppl[o.id].keep.value = 1; G.used.add('beat-' + o.id); $('hn').textContent = G.used.size; snd.play('hit'); G.shake = .8; fx.burst(o.x, 1, o.z, 16, ['#fff', '#ffcf3f'], 4, .08); G.cur = null; if (!orig.guide) ask(); }
      }
      else { // 触っているところ
        const o = find(q.id), cut = 'cut' in o; if (!q.at) G.cur.p0 = 1; q.at += dt; const k = clamp(q.at / S.ACT, 0, 1); h.a = cut ? Math.atan2(o.z - h.z, o.x - h.x) : q.a; place(c, h.x, h.z, h.a, .5); A.pose(c, cut ? 'cut' : 'push', .4);
        const vis = cut ? [lan] : o.hp ? [ppl[o.id]] : props.filter(p => p.id === o.id); for (const v of vis) { v.keep.value = Math.max(v.keep.value, k); if (!cut) v.va = near(q.from, q.a, ease(k)); }
        if (k >= .5 && !q.fx) { q.fx = 1; snd.play(cut ? 'cut' : 'touch'); fx.burst(o.x, cut ? 3.6 : 1.1, o.z, 7, ['#fff', '#ffcf3f'], 2, .05); }
        if (k >= 1) { if (cut) o.cut = true; else o.a = q.a; for (const v of vis) v.va = cut ? undefined : q.a; G.used.add(o.id); $('hn').textContent = G.used.size; G.cur = null; }
      }
    } else { A.pose(c, 'stand', .15); place(c, h.x, h.z, PI / 2, .1); }
    frozen(.4); G.stage.hero = { x: h.x, z: h.z }; drawLines(); if (G.time <= 0) release();
  }

  /* ---- 線と案内 ---- */
  const hideLines = () => { for (const k in lines) lines[k].forEach(l => l.hide()); aimLine.forEach(l => l.hide()); rings.concat(cand).forEach(r => { r.visible = false; }); ringF.visible = ringSel.visible = false; };
  const fan = (o, a) => o.fan ? [a - o.fan, a, a + o.fan] : [a];
  function drawLines() {
    const st = G.stage; st.hero = { x: G.hero.x, z: G.hero.z }; const wait = {}; for (const c of G.cmds.concat(G.cur || [])) if (c.id) wait[c.id] = c;
    for (const o of st.E) { const w = wait[o.id], a = o.beat ?? (w && w.beat ? w.a : undefined); if (a === undefined) { if (!o.atk) lines[o.id][0].hide(); continue; } lines[o.id][0].set([[o.x + Math.cos(a) * .4, o.z + Math.sin(a) * .4], [clamp(o.x + Math.cos(a) * 2.6, -S.RX, S.RX), clamp(o.z + Math.sin(a) * 2.6, -S.RZ, S.RZ)]], '#ff8a2a', .95, .24); }
    for (const o of st.P.concat(st.E.filter(e => e.atk && e.beat === undefined && !(wait[e.id] && wait[e.id].beat)))) { const w = wait[o.id], a = w ? w.a : o.a; fan(o, a).forEach((b, i) => { const t = S.trace(st, o, b), bad = t.hits.includes('hero') && !w; lines[o.id][i].set(t.seg, bad ? '#ff2a12' : w || G.used.has(o.id) ? '#ffc23a' : '#ffffff', G.drag && G.drag.o === o ? .15 : bad ? .95 : w || G.used.has(o.id) ? .85 : .15, o.atk ? .2 : .09); }); }
    const f = st.F[0]; ringF.visible = !!f; if (f) { ringF.position.set(f.x, .03, f.z); ringF.material.opacity = f.cut || wait.lantern ? .95 : .4; ringF.material.color.copy(A.lin(f.cut || wait.lantern ? '#ffc23a' : '#ffffff')); }
    aimLine.forEach(l => l.hide()); rings.forEach(r => { r.visible = false; }); const d = G.drag && G.drag.o && !(G.sel && G.sel.menu) ? G.drag : G.hov || (G.sel && { o: find(G.sel.id) }), beat = d && d.o && (G.sel ? G.sel.beat : d.o.hp && !d.o.atk); ringSel.material.color.copy(A.lin(beat && !(G.sel && G.sel.menu) ? '#ff7a2a' : '#ffd84a')); cand.forEach((r, i) => { const e = G.sel && !G.sel.menu && st.E[i]; r.visible = !!e && e.id !== G.sel.id; if (r.visible) { r.position.set(e.x, .04, e.z); r.scale.setScalar((e.r || S.R) / S.R * (1 + .08 * Math.sin(G.t * 5))); } }); ringSel.visible = !!(d && d.o); if (d && d.o) { ringSel.position.set(d.o.x, .04, d.o.z); if (d.a !== undefined) { let n = 0; fan(d.o, d.a).forEach((b, i) => { const t = beat ? S.trace(st, { ...d.o, atk: 2.4 }, b, d.o.id) : S.trace(st, d.o, b); aimLine[i].set(t.seg, beat ? '#ff8a2a' : '#ffd84a', 1, d.o.atk || beat ? .26 : .13, .05); for (const id of t.hits) { const e = st.E.find(e => e.id === id); if (e && rings[n]) { rings[n].visible = true; rings[n].position.set(e.x, .05, e.z); rings[n++].scale.setScalar((e.r || S.R) / S.R); } } }); } }
  }
  function ui() {
    const play = G.mode === 'plan' || G.mode === 'act', idle = !G.cur && !G.cmds.length, s = G.coach, on = !!orig.guide && play && idle && !G.drag && !!s; show('coach', on); ringTap.visible = on && s.y < 2;
    if (on) { ringTap.position.set(s.x, .045, s.z); ringTap.scale.setScalar(.95 + .2 * Math.sin(G.t * 6)); const q = toS(s.x, s.y, s.z), k = Math.abs(Math.sin(G.t * 4)); $('coach').style.transform = `translate(${q.x}px,${q.y + 14 * k}px)`; }
    if (play) { // 下の段：選んでいる間は「どう動かすか」、そうでなければ「時間を動かす」
      const o = G.sel && find(G.sel.id), act = G.mode === 'act' && !o; show('act', !!o && canBeat()); show('go', act && (orig.n > 1 || G.step === 'ready')); show('redo', act && orig.n > 1); $('go').classList.toggle('call', G.step === 'ready');
    }
    // 殴りかかってくる人を選んだら、すぐ横に2つのボタン。押したあとは、選んだ方を頭の上に出す
    const so = play && G.sel && find(G.sel.id), menu = !!so && !!G.sel.menu, tag = !!so && !menu && !!so.hp && canBeat(); show('menu', menu); show('tag', tag);
    if (menu) { const m = $('menu'), q = toS(so.x, .8, so.z), w = m.offsetWidth, h = m.offsetHeight, g = 34, right = q.x + g + w < W - 6; const c = S.beatTime(so), no = G.time < c; $('mBeat').disabled = no; $('mBeatS').textContent = no ? '時間が足りない' : `${c}秒使う`; m.style.transform = `translate(${right ? q.x + g : Math.max(6, q.x - g - w)}px,${clamp(q.y - h / 2, 70, Math.max(70, $('foot').offsetTop - h - 6))}px)`; }
    if (tag) { const t = $('tag'), q = toS(so.x, 2.4, so.z), s = G.sel.beat ? '殴り飛ばす' : '向きを変える'; if (t.textContent !== s) t.textContent = s; t.className = G.sel.beat ? 'beat' : ''; t.style.transform = `translate(${clamp(q.x - t.offsetWidth / 2, 6, W - t.offsetWidth - 6)}px,${q.y - t.offsetHeight - 6}px)`; }
    const l = play && !!orig.F[0] && !G.stage.F[0].cut && !G.cmds.concat(G.cur || []).some(c => c.id === 'lantern'); show('tapL', l); if (l) { const q = toS(orig.F[0].x, 3.1, orig.F[0].z), w = $('tapL').offsetWidth; $('tapL').style.transform = `translate(${clamp(q.x - w / 2, 6, W - w - 6)}px,${q.y - 14}px)`; }
  }

  /* ---- 操作：動かすものをタップ → 向ける先（人か床）をタップ。つかんだまま引いても同じ。何も選んでいなければ床へ歩く ---- */
  const bodyY = e => e.id === 'boss' ? 1.1 : .8, off = (o, h, x, y) => { const q = toS(o.x, h, o.z); return Math.hypot(q.x - x, q.y - y); };
  function pick(x, y) {
    let best = null, bd = 46; const c = (o, d) => { if (d < bd) { bd = d; best = o; } };
    for (const p of G.stage.P) c(p, off(p, 1.15, x, y) - 8); for (const e of G.stage.E) c(e, off(e, bodyY(e), x, y) + (e.atk ? 0 : 6)); const f = G.stage.F[0]; if (f && !f.cut) c(f, Math.min(off(f, 3.1, x, y) - 14, off(f, 2.6, x, y) - 6)); return best;
  }
  const person = (o, x, y, r) => { let b = null, bd = r; for (const e of G.stage.E) { const d = Math.min(off(e, bodyY(e), x, y), off(e, .3, x, y)); if (e !== o && d < bd) { bd = d; b = e; } } return b; };
  const snapR = () => clamp((toS(1, 0, 0).x - toS(0, 0, 0).x) * .8, 22, 42); // 小さい画面では、人に吸い付く範囲も狭くする
  function toward(o, x, y, grab) { const e = person(o, x, y, grab ? Math.min(30, snapR()) : snapR()), w = e || toW(x, y, grab ? (o.hp ? .8 : 1.15) : 0); return w ? Math.atan2(w.z - o.z, w.x - o.x) : undefined; }
  function decide(o, a, beat) { if (a === undefined) return; if (beat && G.time < S.beatTime(o)) return warn('もう殴る時間が足りない'); command({ id: o.id, a, beat }); unselect(); if (beat) hint(`${o.name}を殴る。${S.beatTime(o)}秒使う`); }
  cv.addEventListener('pointerdown', e => {
    if (G.mode !== 'plan' && G.mode !== 'act' || G.drag) return; const x = e.clientX, y = e.clientY, d = G.drag = { id: e.pointerId, x, y };
    if (G.sel && G.sel.menu) { d.was = G.sel.id; unselect(); } // ボタン以外を押したら閉じる
    if (G.sel) { d.o = find(G.sel.id); d.sel = true; d.a = toward(d.o, x, y); } else d.o = pick(x, y); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
  });
  cv.addEventListener('pointermove', e => {
    const d = G.drag, x = e.clientX, y = e.clientY; if (!d) { if (G.sel && !G.sel.menu && e.pointerType === 'mouse') { const o = find(G.sel.id); G.hov = { o, a: toward(o, x, y) }; } return; } if (d.id !== e.pointerId || !d.o || 'cut' in d.o) return;
    if (d.sel) d.a = toward(d.o, x, y); else if (d.o.beat === undefined && (!d.o.hp || d.o.atk || canBeat())) d.a = Math.hypot(x - d.x, y - d.y) < 16 ? undefined : toward(d.o, x, y, true);
  });
  cv.addEventListener('pointerup', e => {
    const d = G.drag, x = e.clientX, y = e.clientY; if (!d || d.id !== e.pointerId) return; G.drag = null; if (G.mode !== 'plan' && G.mode !== 'act') return; const moved = Math.hypot(x - d.x, y - d.y) > 16;
    if (d.sel) { if (!G.sel) return; const o = d.o, h = o.hp ? bodyY(o) : 1.15; if (!moved && !person(o, x, y, 24)) { if (off(o, h, x, y) < 26) return o.atk && canBeat() ? select(o) : unselect(); /* 本人をもう一度押すと選び直し */ const p = pick(x, y), r = snapR() * .7; if (p && !p.hp && p !== o && ('cut' in p ? Math.min(off(p, 3.1, x, y), off(p, 2.6, x, y)) : off(p, 1.15, x, y)) < r) { unselect(); return 'cut' in p ? command({ id: 'lantern', a: 0 }) : select(p); } } return decide(o, d.a, G.sel.beat); }
    if (d.o && 'cut' in d.o) return command({ id: 'lantern', a: 0 }); if (d.o && d.a !== undefined) return decide(d.o, d.a, !!d.o.hp && !d.o.atk); if (d.o) return moved || d.was === d.o.id ? undefined : select(d.o); if (moved || d.was) return;
    const w = toW(x, y, 0); if (w && Math.abs(w.x) < S.RX + .3 && Math.abs(w.z) < S.RZ + .3) command({ walk: { x: clamp(w.x, -S.RX + .3, S.RX - .3), z: clamp(w.z, -S.RZ + .3, S.RZ - .3) } });
  });
  cv.addEventListener('pointercancel', () => { G.drag = null; });
  const choose = beat => () => { if (!G.sel) return; G.sel.beat = beat; G.sel.menu = false; snd.play('pick'); ask(); }; $('mTurn').onclick = choose(false); $('mBeat').onclick = choose(true); $('mNo').onclick = unselect; $('redo').onclick = () => begin(true);
  $('start').onclick = () => begin(false, 1); $('start2').onclick = () => begin(false, 2); $('start3').onclick = () => begin(false, 3); $('start4').onclick = () => begin(false, 4); $('next').onclick = () => begin(false, orig.n + 1); $('again').onclick = () => begin(true); $('cam').onclick = cctv; $('go').onclick = release; $('skip').onclick = () => { if (G.mode === 'cctv') result(); }; $('mute').onclick = () => { const on = snd.toggle(); $('mute').textContent = on ? '音 入' : '音 切'; $('mute').setAttribute('aria-pressed', !on); };
  addEventListener('resize', resize);

  function render() {
    camera(G.dt, false); if (G.mode !== 'cctv') { ren.setScissorTest(false); ren.setViewport(0, 0, W, H); ren.render(scene, cam); return; }
    ren.setScissorTest(false); ren.setViewport(0, 0, W, H); ren.setClearColor(0x0b0706); const bg = scene.background; scene.background = null; ren.clear(); const b = tvBox, y = H - b.y - b.h; ren.setViewport(b.x, y, b.w, b.h); ren.setScissor(b.x, y, b.w, b.h); ren.setScissorTest(true); if (G.at > -1.2) ren.render(scene, cam); scene.background = bg;
  }
  async function boot() {
    const wait = ms => new Promise(r => setTimeout(r, ms)); try { await Promise.race([Promise.all([document.fonts.load('40px "Reggae One"', '酒大漁'), document.fonts.load('40px "Yusei Magic"', '枝豆生ビール焼き鳥')]), wait(2500)]); } catch (e) { }
    places = { izakaya: { g: A.room(scene) }, river: A.river(scene), roof: A.roof(scene) }; const les = S.stage(1); ppl = {}; for (const id of ['hero', ...orig.E.map(e => e.id)]) { ppl[id] = A.person(id); scene.add(ppl[id].J.root); } allProps = []; for (const p of les.P.concat(orig.P)) for (const o of p.fan ? [-p.fan, 0, p.fan] : [0]) { const q = A.prop(p.kind || p.id); q.id = p.id; q.off = o; scene.add(q.root); allProps.push(q); }
    lan = A.lantern(); scene.add(lan.root); fx = A.sparks(scene); lines = {}; for (const o of les.P.concat(orig.P, orig.E)) lines[o.id] = fan(o, 0).map(() => A.ribbon(scene)); aimLine = [0, 1, 2].map(() => A.ribbon(scene)); ringF = A.ring(scene, orig.F[0].r, '#ffffff'); ringTap = A.ring(scene, .55, '#ffd84a', .1); rings = [0, 1, 2, 3, 4, 5].map(() => A.ring(scene, .62, '#ffd84a', .1)); cand = [0, 1, 2, 3, 4, 5, 6].map(() => A.ring(scene, .58, '#ffffff', .05)); ringSel = A.ring(scene, .66, '#ffd84a', .12);
    load(4); G.stage = S.clone(orig); resetLook(); hideLines(); mode('title'); step(0); camera(0, true); show('load', false); show('title', true); show('start2', G.open > 1); show('start3', G.open > 2); show('start4', G.open > 3);
    let last = performance.now(); (function loop(n) { requestAnimationFrame(loop); if (G.hold) return; G.dt = clamp((n - last) / 1000, 0, .05); last = n; step(G.dt); render(); })(last);
  }
  window.GAME = { G, S, begin, release, command, cctv, result, toS, step, render, orig: () => orig, frame(n, dt = 1 / 60) { G.dt = dt; for (let i = 0; i < n; i++) { step(dt); camera(dt); } render(); } };
  boot().catch(e => { $('load').textContent = 'この端末では3Dを表示できませんでした'; console.error(e); });
})();
