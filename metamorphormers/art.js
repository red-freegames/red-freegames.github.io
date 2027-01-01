'use strict';
/* 絵の表示：長押し artHold、覚醒 artWake、攻撃 artFight、カード artCard。
   生き物ごとの設定は data-*.js の1件にまとまっている（eye/glow/hit/nm/q/atk など）。
   絵は art/<id>.webp=カード、<id>-m.webp=人間の形（無くても動く）、<id>-c.webp=生き物だけ（無ければカードから切り出す）、
   <id>-1.webp=放つ、<id>-2.webp=決まる（-2の1枚だけでも動く）。座標は絵の左上が0,0、右下が1,1 */
const A_ = L => ({ eye: [[.46, .33], [.55, .33]], glow: L.co, hit: [.5, .6], nm: [L.n], q: [L.say || ''], atk: { k: 'hit', at: [.5, .5], dir: 0, w: ['ッ！', 'バァァン'], s: ['charge', 'hit'] }, ...L });
/* 絵と形を読む。画像の記憶をためすぎないよう、手もとに置くのは3体まで。人間の形（-m）が無くてもエラーにしない */
const ARI = {}, blankTex = () => { const c = document.createElement('canvas'); c.width = c.height = 4; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = 1002; return t; };
const artLoad = id => ARI[id] || (ARI[id] = new Promise((f, ng) => {
  const o = { m: null }; const img = src => new Promise((ok, bad) => { const m = new Image(); m.onload = () => ok(m); m.onerror = bad; m.src = src; });
  img(`art/${baseId(id)}.webp`).then(async i => {
    o.i = id === baseId(id) ? i : recolor(i, id); o.m = await img(`art/${baseId(id)}-m.webp`).catch(() => null);
    for (const q of 'im') { o[q + 't'] = o[q] ? new THREE.CanvasTexture(o[q]) : blankTex(); o[q + 't'].wrapS = o[q + 't'].wrapT = 1002; o[q + 't'].minFilter = 1008; o[q + 't'].anisotropy = 4; }
    ARI[id].ok = o;
    const L = Object.keys(ARI).filter(k => ARI[k].ok && k !== id && ARI[k].ok.it !== ARM_.uniforms.t.value);
    while (L.length > 2) { const k = L.shift(); ARI[k].ok.it.dispose(); ARI[k].ok.mt.dispose(); delete ARI[k]; }
    f(o);
  }, () => { delete ARI[id]; ng(Error('絵を読みこめません')); });
}));
const artOk = id => ARI[id] && ARI[id].ok;
/* カードのわくなど、ふつうの画像の読みこみ（覚えておく） */
const IMG = {}, imgLoad = n => IMG[n] || (IMG[n] = new Promise((f, ng) => { const m = new Image(); m.onload = () => f(m); m.onerror = ng; m.src = `art/${n}.webp`; }));

/* ---- 絵を画面いっぱいに出す板 ---- c=見る中心、s=見える広さ（半分）、tl=かたむき、pn=手前へ迫る、rv=力の広がり 0〜1、dim=暗さ */
const ARM_ = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, m: { value: null }, c: { value: new THREE.Vector2(.5, .5) }, s: { value: new THREE.Vector2(.5, .5) }, tl: { value: new THREE.Vector2() }, hit: { value: new THREE.Vector2() }, e0: { value: new THREE.Vector2() }, e1: { value: new THREE.Vector2() }, eg: { value: 0 }, gl: { value: V(.2, .8, 1) }, pn: { value: 0 }, rv: { value: 2 }, ro: { value: 0 }, gn: { value: 1.2 }, co: { value: V(1, .4, .2) }, uT: U.uT },
  vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 p;uniform sampler2D t,m;uniform vec2 c,s,tl,hit,e0,e1;uniform float pn,rv,ro,gn,uT,eg;uniform vec3 co,gl;${NOI}
float gw(vec2 u,vec2 e){vec2 d=(u-e)*vec2(1.,1.25);return exp(-dot(d,d)*2600.)+.55*exp(-abs(d.y)*150.-abs(d.x)*15.);}
void main(){vec2 q=vec2(p.x,-p.y);q=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*(q*s*vec2(1.,1.25))/vec2(1.,1.25);vec2 u0=c+q,u=u0;for(int i=0;i<5;i++){float d=texture2D(m,vec2(u.x,1.-u.y)).g;u=u0-tl*(d-.35);u=mix(u,hit,pn*d*d*.75);}
vec2 o=max(abs(u-.5)-.5,0.);float ol=length(o);vec3 k=texture2D(t,vec2(u.x,1.-u.y),ol>0.?min(6.,1.5+ol*60.):0.).rgb;k=pow(k,vec3(.9))*gn;float f=exp(-length(o*vec2(1.,1.25))*4.);vec2 iv=smoothstep(vec2(0.),vec2(.13,.09),.5-abs(u-.5));k*=ol>0.?f*.16:mix(.16,1.,min(iv.x,iv.y));
if(rv<1.5){float d=length((u-hit)*vec2(1.,1.25))/1.15,n=n3(vec3(u*vec2(9.,11.),uT*.25))*.6+n3(vec3(u*38.,uT*.5))*.4,z=d+(n-.5)*.42,a=1.-smoothstep(rv-.05,rv,z);vec3 r=vec3(1.,.16,.08)*max(0.,k.r-max(k.g,k.b)*1.25)*1.5+k*.05;float g=exp(-abs(z-rv)*24.)*smoothstep(0.,.08,rv);k=mix(r,k,a)+co*g*1.5*(.35+dot(k,vec3(.8)))+co*g*g*.5;}
k+=gl*max(gw(u,e0),gw(u,e1))*eg;gl_FragColor=vec4(k,1.);}` });
const arQ = new THREE.Mesh(TRI, ARM_); arQ.frustumCulled = false; arQ.renderOrder = 1; arQ.visible = false; scene.add(arQ);
/* w=絵の横はばに対して見せる割合（1で全部）。横長の画面では h=縦の割合 も使い、せまいほうに合わせる */
const artView = (id, cx, cy, w, { rv = 2, pn = 0, tl = [0, 0], eg = 0, ro = 0, gn = 1.2, h = w } = {}) => { const o = ARI[id].ok, A = A_(FULL[id] || BY[id]), u = ARM_.uniforms, a = cam.aspect; arQ.visible = true; u.t.value = o.it; u.m.value = o.mt; u.c.value.set(cx, cy); const sy = a > .8 ? h / 2 : w / 2 / a / 1.25; u.s.value.set(sy * a * 1.25, sy); u.rv.value = rv; u.pn.value = pn; u.tl.value.set(...tl); u.ro.value = ro; u.gn.value = gn; u.hit.value.set(...A.hit); u.eg.value = eg; u.e0.value.set(...A.eye[0]); u.e1.value.set(...A.eye[1]); u.gl.value.set(...hex(A.glow)); u.co.value.set(...hex(BY[id].co)); };
const sway = (t, k = .012) => calm ? [0, 0] : [Math.sin(t * .7) * k, Math.cos(t * .53) * k * .6], jig = (t, k) => calm ? 0 : (rnd(Math.floor(t * 45)) - .5) * k;

/* ---- 長押し ---- はじめは生き物だけ。押すと光になって闇に溶け、人間の目だけが光り、力が全身に広がる */
function artHold() {
  const L = CUR, A = A_(L), X = [(A.eye[0][0] + A.eye[1][0]) / 2, (A.eye[0][1] + A.eye[1][1]) / 2]; hideAll(); show('ga', { skip: 1 }); $('msg').className = 'lo'; say('長押しで覚醒', '画面を押しつづけて、力を取りこむ'); let h = 0, hb = 0, done = 0;
  creLoad(L).catch(() => 0); for (const n of [L.id + '-1', L.id + '-2', 'foe1', 'foe2', 'foe3', 'bg-' + FROM]) texLoad(n).catch(() => 0);
  mode('hold', (t, dt) => {
    clean(); U.uT.value = t; h = cl(h + (M.down ? dt / 2 : -dt * .7)); if (M.down && t - hb > lerp(.62, .24, h)) { hb = t; snd('heart'); buzz(12); } const p = h > 0 ? Math.exp(-(t - hb) * 7) * h : 0, s = h * .008 + p * .006, v = K(h, .3, 1), k = sm(v), on = K(h, .24, .42), al = 1 - K(h, .22, .4);
    artView(L.id, lerp(X[0], .5, k) + jig(t, s), lerp(X[1], .56, k) + jig(t + 9, s), lerp(.5, .96, k) - p * .02, { h: lerp(.26, .86, k), rv: v * .82, eg: on * (.55 + .12 * Math.sin(t * 3) + p * .5), tl: sway(t), gn: (1.15 + p * .25) * on }); arQ.visible = on > 0;
    if (al > 0) { const [vw, vh] = view(6), z = Math.min(vw * .98, vh * .62) * (1 - .6 * sm(K(h, .06, .4))) * (1 + p * .5), jx = jig(t, h * .5), y = vh * .05 + Math.sin(t * 1.5) * .05; setCam(0, 0, 6, 0, 0, 0); back('bg-' + FROM, { li: .55, bl: 2, al }); FX.dot.add(jx, y, -.1, z * (.95 + h), L.co, .6 * al); sprCre(L, jx, y, .1, z, { ry: Math.sin(t * .8) * .2 * (1 - K(h, 0, .2)), li: 1.15 + h, al, ti: [L.co, K(h, .1, .34) * .9] }); ember(t, L.co, 20); }
    post.lines = (calm ? .15 : .3) * h; post.lc = L.co; if (t < .4) post.dark = 1 - K(t, 0, .4); if (h >= 1 && !done) { done = 1; say(''); artWake(); }
  });
}
/* ---- 覚醒した姿と、決め台詞 ---- */
function artWake() {
  const L = CUR, A = A_(L); hideAll(); show('ga', { skip: 1 }); say(''); $('cu').hidden = true; snd('awake'); buzz(80);
  mode('body', t => {
    clean(); U.uT.value = t; const o = eo(K(t, .06, .5)), z = eo(K(t, .5, 2.6)), sk = .03 * Math.exp(-t * 7); artView(L.id, lerp(A.hit[0], .5, o) + jig(t, sk), lerp(A.hit[1], .55, o) + jig(t + 5, sk), lerp(.3, 1.02, o) - z * .05, { h: lerp(.26, .98, o) - z * .05, ro: lerp(.16, 0, o), eg: .3 + .9 * Math.exp(-Math.max(0, t - .5) * 5) * (t > .5 ? 1 : 0), tl: [lerp(.05, -.014, z), lerp(-.03, .01, z)], gn: 1.28 });
    if (t < .16) flash(1 - K(t, .02, .16)); post.lines = (calm ? .35 : .75) * (1 - K(t, .3, .9)); if (t < .3) post.ab = .03 * (1 - K(t, 0, .3)); if (t > .75 && M.i < 1) { M.i = 1; snd('name'); const c = $('cu'); c.querySelector('p').innerHTML = A.q.map(s => `<span>${s}</span>`).join(''); c.hidden = false; } if (t > 2.6) (A.bio ? artBio : artFight)();
  });
}

/* ---- 攻撃の型（15種類） ----
   q=決まった瞬間からの秒数、o=当たる場所（画面の座標）、dir=向き（度）、co=色。
   calm（視差効果を減らす）では、ゆれ・光・粒を弱める */
const ATK_K = ['hit', 'slash', 'pierce', 'crush', 'lift', 'drop', 'bolt', 'boom', 'beam', 'swarm', 'bind', 'poison', 'freeze', 'vanish', 'counter'];
function atkFx(k, q, o, dir, co, t) {
  const [vw, vh] = view(6), rad = dir * Math.PI / 180, dx = Math.cos(rad), dy = -Math.sin(rad), F = calm ? .35 : 1, px = -dy, py = dx;
  const line = (x0, y0, x1, y1, w, c, a, core = .8) => FX.rib.add([V(x0, y0, .3), V((x0 + x1) / 2, (y0 + y1) / 2, .3), V(x1, y1, .3)], w, c, a, core, .3);
  const dots = (n, f) => { for (let i = 0; i < n * F; i++) f(i); };
  const ringAt = (r, w, c, a) => { if (r > 0 && a > 0) ring(o[0], o[1], .25, r, w, c, a, 'z', .8, .5); };
  if (k === 'hit') { // 一点への一撃、画面が割れる
    for (const m of [0, .16]) { const r = K(q, m, m + .8); ringAt(.3 + eo(r) * vh * .85, .16 * (1 - r), co, (1 - r) * .95); }
    const e = eo(K(q, 0, .28)); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .4, l = vh * (.35 + rnd(i) * .5) * e; line(o[0], o[1], o[0] + Math.cos(a) * l, o[1] + Math.sin(a) * l, .035, '#ffffff', .9 * (1 - K(q, .5, 1.4)), 1); }
    dots(36, i => { const d = sph(i), s = q * 7; FX.dot.add(o[0] + d[0] * s, o[1] + d[1] * s - q * q * 3, .3, .07 + rnd(i) * .1, co, 1 - K(q, .4, 1.3), 1); });
  } else if (k === 'slash') { // 細い線が走り、おくれてずれる
    const e = eo(K(q, 0, .22)), l = Math.max(vw, vh) * .75;
    line(o[0] - dx * l * e, o[1] - dy * l * e, o[0] + dx * l * e, o[1] + dy * l * e, .045, '#ffffff', .95 * (1 - K(q, .45, 1.2)), 1);
    line(o[0] - dx * l * e + px * .14, o[1] - dy * l * e + py * .14, o[0] + dx * l * e + px * .14, o[1] + dy * l * e + py * .14, .16, co, .5 * (1 - K(q, .3, 1)), .4);
    dots(22, i => { const s = (rnd(i) - .5) * 2 * l * .7; FX.dot.add(o[0] + dx * s + px * (q * 1.6 * (i % 2 ? 1 : -1)), o[1] + dy * s + py * (q * 1.6 * (i % 2 ? 1 : -1)), .3, .05 + rnd(i + 3) * .07, co, 1 - K(q, .3, 1.1), 1); });
  } else if (k === 'pierce') { // 奥から手前へつらぬく
    const e = eo(K(q, 0, .3)), l = Math.max(vw, vh);
    line(o[0] - dx * l, o[1] - dy * l, o[0] + dx * l * e, o[1] + dy * l * e, .07, '#ffffff', .95 * (1 - K(q, .6, 1.5)), 1);
    line(o[0] - dx * l, o[1] - dy * l, o[0] + dx * l * e, o[1] + dy * l * e, .3, co, .45 * (1 - K(q, .5, 1.3)), .3);
    ringAt(.25 + eo(K(q, .1, .9)) * vh * .5, .12, co, .8 * (1 - K(q, .5, 1.4)));
    dots(30, i => { const s = -l * rnd(i) + q * 9; FX.dot.add(o[0] + dx * s + px * (rnd(i + 2) - .5) * .5, o[1] + dy * s + py * (rnd(i + 2) - .5) * .5, .3, .06, co, .9 * (1 - K(q, .5, 1.4)), 3); });
    post.zoom = calm ? 0 : .1 * (1 - K(q, 0, .8));
  } else if (k === 'crush') { // 左右または上下からはさむ
    const e = eo(K(q, 0, .38)), gap = lerp(vh * .62, vh * .1, e), l = Math.max(vw, vh) * .8, a = .85 * (1 - K(q, 1.1, 1.9));
    for (const s of [-1, 1]) { line(o[0] - dx * l + px * gap * s, o[1] - dy * l + py * gap * s, o[0] + dx * l + px * gap * s, o[1] + dy * l + py * gap * s, .34, co, a, .25); line(o[0] - dx * l + px * gap * s, o[1] - dy * l + py * gap * s, o[0] + dx * l + px * gap * s, o[1] + dy * l + py * gap * s, .05, '#ffffff', a, 1); }
    if (q > .36) { const r = K(q, .36, 1.2); ringAt(.3 + eo(r) * vh * .7, .15 * (1 - r), co, (1 - r) * .9); dots(30, i => { const d = sph(i), s = (q - .36) * 6; FX.dot.add(o[0] + d[0] * s, o[1] + d[1] * s * .5 - (q - .36) ** 2 * 4, .3, .08, co, 1 - K(q, .8, 1.7), 4); }); }
  } else if (k === 'lift') { // 上へ投げ、画面が上に流れる
    dots(44, i => { const x = (rnd(i) - .5) * vw, y = ((rnd(i + 5) + q * (1.1 + rnd(i))) % 1 - .5) * vh; line(x, y, x, y - .7, .035, i % 3 ? co : '#ffffff', .55 * (1 - K(q, 1.2, 2)), .6); });
    const r = K(q, 0, 1); ringAt(.3 + eo(r) * vh * .75, .13 * (1 - r), co, (1 - r) * .85);
    dots(20, i => { const a = i / 20 * TAU, s = .5 + q * 2.4; FX.dot.add(o[0] + Math.cos(a) * s, o[1] + Math.sin(a) * s * .4 + q * 2.2, .3, .07, co, 1 - K(q, .6, 1.6), 1); });
  } else if (k === 'drop') { // 上から落ちる
    dots(40, i => { const x = (rnd(i) - .5) * vw, y = ((rnd(i + 5) - q * (1.3 + rnd(i))) % 1 + 1) % 1; line(x, (y - .5) * vh, x, (y - .5) * vh + .8, .035, i % 3 ? co : '#ffffff', .5 * (1 - K(q, .9, 1.7)), .6); });
    if (q > .3) { const e = q - .3, r = K(e, 0, .9); ringAt(.3 + eo(r) * vw * .55, .16 * (1 - r), co, (1 - r) * .9); dots(38, i => { const a = rnd(i) * TAU, s = e * (3 + rnd(i + 2) * 5); FX.dot.add(o[0] + Math.cos(a) * s, o[1] - vh * .18 + Math.abs(Math.sin(a)) * e * 2.2 - e * e * 5, .3, .09 + rnd(i) * .12, co, 1 - K(e, .5, 1.4), 0); }); }
  } else if (k === 'bolt') { // いなずまが走る
    const n = calm ? 2 : 4; for (let i = 0; i < n; i++) { const seed = Math.floor(q * 16) * 7 + i * 31, sx = o[0] + (rnd(seed) - .5) * vw * .5; bolt(V(sx, vh * .55, .3), V(o[0], o[1], .3), .05 + rnd(seed + 1) * .05, i ? co : '#ffffff', seed, .55, .95 * (1 - K(q, .9, 1.7)), 11); }
    ringAt(.2 + eo(K(q, 0, .7)) * vh * .45, .1, co, .8 * (1 - K(q, .6, 1.5)));
    if (!calm && q < .5 && Math.floor(q * 16) % 3 === 0) flash(.28 * (1 - q * 2), co);
  } else if (k === 'boom') { // 中心から爆発する
    for (const m of [0, .12, .3]) { const r = K(q, m, m + .9); ringAt(.25 + eo(r) * vh * .95, .2 * (1 - r), m ? co : '#ffffff', (1 - r) * .95); }
    dots(70, i => { const d = sph(i), s = q * (5 + rnd(i) * 6); FX.dot.add(o[0] + d[0] * s, o[1] + d[1] * s - q * q * 2.5, .3, .09 + rnd(i + 2) * .17, i % 4 ? co : '#ffffff', 1 - K(q, .5, 1.6), i % 3 ? 0 : 1); });
    FX.dot.add(o[0], o[1], .35, vh * .8 * (1 - K(q, 0, .45)), '#ffffff', .85 * (1 - K(q, 0, .45)), 0);
  } else if (k === 'beam') { // まっすぐな線が横切る
    const e = eo(K(q, 0, .18)), l = Math.max(vw, vh), a = 1 - K(q, 1, 1.9), wob = Math.sin(t * 40) * .02 * F;
    line(o[0] - dx * l, o[1] - dy * l, o[0] + dx * l * e, o[1] + dy * l * e, .42 + wob, co, .5 * a, .2);
    line(o[0] - dx * l, o[1] - dy * l, o[0] + dx * l * e, o[1] + dy * l * e, .11, '#ffffff', .95 * a, 1);
    dots(34, i => { const s = (rnd(i) * 2 - 1) * l * .8; FX.dot.add(o[0] + dx * s + px * (rnd(i + 3) - .5) * .6, o[1] + dy * s + py * (rnd(i + 3) - .5) * .6 + q * .8, .3, .06 + rnd(i) * .08, co, a, 3); });
    ringAt(.3 + eo(K(q, 0, .8)) * vh * .5, .12, co, .8 * a);
  } else if (k === 'swarm') { // 小さな影の群れが画面をおおう
    dots(150, i => { const sp = .55 + rnd(i + 1) * .8, x = ((rnd(i) + q * sp * (dx >= 0 ? .16 : -.16)) % 1 + 1) % 1, y = rnd(i + 7) + Math.sin(t * (2 + rnd(i) * 3) + i) * .035; FX.dot.add((x - .5) * vw, (y - .5) * vh, .3, .13 + rnd(i + 4) * .2, i % 5 ? co : '#101014', .92 * (1 - K(q, 1.4, 2.05)), i % 4 ? 1 : 3, i % 5 ? 1 : 0); });
  } else if (k === 'bind') { // 外側から巻きつき、せまくなる
    for (let j = 0; j < 3; j++) { const e = eo(K(q, j * .14, j * .14 + .8)), r = lerp(vh * .62, vh * (.16 + j * .07), e), P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU + q * (calm ? .4 : 1.4) * (j % 2 ? -1 : 1); P.push(V(o[0] + Math.cos(a) * r * 1.25, o[1] + Math.sin(a) * r * .8, .3)); } FX.rib.add(P, .09, j ? co : '#ffffff', .85 * (1 - K(q, 1.3, 2)), .7, .3, 0); }
    dots(24, i => { const a = rnd(i) * TAU + q * 2, r = lerp(vh * .6, vh * .2, eo(K(q, 0, 1))); FX.dot.add(o[0] + Math.cos(a) * r * 1.25, o[1] + Math.sin(a) * r * .8, .3, .07, co, .9, 1); });
  } else if (k === 'poison') { // 色がじわじわ広がり、動きが止まる
    const e = eo(K(q, 0, 1.5)); FX.dot.add(o[0], o[1], .28, vh * (0.4 + e * 1.7), co, .5 * e, 0);
    dots(56, i => { const a = rnd(i) * TAU, r = e * vh * (.15 + rnd(i + 2) * .55); FX.dot.add(o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r * .75 + Math.sin(t * 1.4 + i) * .12 + q * .35, .3, .1 + rnd(i + 5) * .22, co, .5 * e, 0); });
    post.sat = lerp(1, .45, e);
  } else if (k === 'freeze') { // 音と動きが止まり、一気にくだける
    const e = K(q, 0, .9); post.sat = lerp(1, .12, e); FX.dot.add(o[0], o[1], .28, vh * 1.5, '#bfe8ff', .2 * e, 0);
    dots(46, i => { FX.dot.add((rnd(i) - .5) * vw, (rnd(i + 6) - .5) * vh, .3, .05 + rnd(i) * .08, '#dff4ff', .8 * e * (1 - K(q, 1.3, 2)), 3); });
    if (q > 1.15) { const c = q - 1.15, ee = eo(K(c, 0, .25)); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .2, l = vh * (.3 + rnd(i) * .55) * ee; line(o[0], o[1], o[0] + Math.cos(a) * l, o[1] + Math.sin(a) * l, .04, '#ffffff', .95 * (1 - K(c, .4, 1.1)), 1); } dots(42, i => { const d = sph(i), s = c * 6; FX.dot.add(o[0] + d[0] * s, o[1] + d[1] * s - c * c * 4, .3, .07 + rnd(i) * .1, '#bfe8ff', 1 - K(c, .3, .95), 4); }); if (c < .14) flash(1 - c / .14, '#dff4ff'); post.sat = lerp(.12, .8, K(c, 0, .8)); }
  } else if (k === 'vanish') { // 姿が消え、別の場所から決まる
    dots(60, i => { const a = rnd(i) * TAU, r = q * (1 + rnd(i + 2) * 3.4); FX.dot.add(o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r * .7 + q * 1.1, .3, .09 + rnd(i) * .14, co, (1 - K(q, .2, 1.5)) * .95, 1); });
    const r = K(q, .25, 1); ringAt(.2 + eo(r) * vh * .6, .12 * (1 - r), co, (1 - r) * .85);
  } else if (k === 'counter') { // 相手の攻撃を受け、はね返す
    const e = eo(K(q, 0, .35)); for (let j = 0; j < 2; j++) { const P = []; for (let i = 0; i <= 26; i++) { const a = rad + Math.PI + (i / 26 - .5) * 2.1; P.push(V(o[0] + Math.cos(a) * vh * (.3 + j * .09) * e, o[1] - Math.sin(a) * vh * (.3 + j * .09) * e, .3)); } FX.rib.add(P, .08, j ? co : '#ffffff', .9 * (1 - K(q, 1, 1.9)), .9, .3, 0); }
    if (q > .32) { const c = q - .32, l = Math.max(vw, vh), ee = eo(K(c, 0, .3)); line(o[0], o[1], o[0] + dx * l * ee, o[1] + dy * l * ee, .3, co, .5 * (1 - K(c, .7, 1.6)), .25); line(o[0], o[1], o[0] + dx * l * ee, o[1] + dy * l * ee, .08, '#ffffff', .95 * (1 - K(c, .7, 1.6)), 1); dots(30, i => { const s = c * 8 * rnd(i); FX.dot.add(o[0] + dx * s + px * (rnd(i + 2) - .5) * .7, o[1] + dy * s + py * (rnd(i + 2) - .5) * .7, .3, .07, co, 1 - K(c, .5, 1.4), 3); }); }
  }
}
/* 型ごとの画面のゆれ（決まった瞬間からの秒数 q）。calm では 0 */
const atkShake = (k, q) => calm || q < 0 ? 0 : ({ hit: .16, boom: .2, crush: .13, drop: .15, bolt: .08, counter: .1, freeze: .12, pierce: .09, beam: .06, slash: .07, lift: .05, swarm: .03, bind: .04, poison: 0, vanish: .05 }[k] || .1) * Math.exp(-q * (k === 'freeze' ? 2.2 : 5)) * (k === 'crush' || k === 'drop' ? K(q, .28, .42) : k === 'freeze' ? K(q, 1.1, 1.25) : 1);

/* ---- 生態の解説 ---- 敵が来た瞬間に時が止まり、本物の能力が1行ずつ出る。最後の1行で、色と時間がもどって技へ。押すと次の行へ進む */
function artBio() {
  const L = CUR, B = L.bio, N_ = B.length, el = $('bi'), D = B.map((s, i) => (i === N_ - 1 ? 1.15 : .75) + s.length * (i === N_ - 1 ? .05 : .07)); hideAll(); $('cu').hidden = true; show('ga', { skip: 1 }); say('');
  el.hidden = false; el.style.setProperty('--co', L.co); el.innerHTML = `<small>${L.n}</small>` + B.map((s, i) => `<p${i === N_ - 1 ? ' class="la"' : ''}>${s}</p>`).join(''); const ps = el.querySelectorAll('p'); let n = -1, tn = 0, t1 = 0; snd('stop');
  const next = t => { n++; tn = t; if (n >= N_) return end(); ps.forEach((p, i) => { p.className = (i === N_ - 1 ? 'la ' : '') + (i === n ? 'on' : i < n ? 'ol' : ''); }); if (n === N_ - 1) { t1 = t; snd('name'); buzz(60); } else snd('tick'); }, end = () => { el.hidden = true; artFight(); };
  mode('bio', t => {
    clean(); U.uT.value = t; const m = M; if (n < 0 ? t > .55 : t - tn > D[n]) next(t); if (M !== m) return;
    const [vw, vh] = view(6), wide = vw > vh * 1.15, z = Math.min(vw * (wide ? .44 : .96), vh * (wide ? .84 : .5)), x = wide ? -vw * .24 : 0, y = wide ? 0 : vh * .2, la = n === N_ - 1, e = la ? t - t1 : 0, k = la ? eo(K(e, 0, .3)) : 0, pop = la ? Math.exp(-e * 6) * .16 : 0, hb = la ? Math.exp(-((e * 1.9) % 1) * 5) : 0;
    setCam(jig(t, pop * .3), jig(t + 4, pop * .3), 6, 0, 0, 0); back('bg-' + FROM, { li: lerp(.3, .5, k), bl: 2.5 }); if (has('foe1')) spr('foe1', wide ? vw * .25 : vw * .2, wide ? 0 : -vh * .2, -.4, vh * .74, { al: .2 * (1 - k * .5), li: .8 });
    FX.dot.add(x, y, -.15, z * (1.05 + hb * .12), la ? L.co : '#8c96a4', .34 + k * .4); sprCre(L, x, y + (calm ? 0 : Math.sin(t * .9) * .03), .1, z * (.86 + Math.min(t, 9) * .014 + pop + hb * .02), { ry: calm ? 0 : Math.sin(t * .5) * .16, li: 1.1 + k * .2 });
    /* 止まった時間のなかに浮くちり。最後の1行で、生き物へ吸いこまれる */
    for (let i = 0; i < (calm ? 14 : 46); i++) { const s = la ? K(e, .1, 1.1) : 0, px = (rnd(i) - .5) * vw, py = (rnd(i + 9) - .5) * vh; FX.dot.add(lerp(px, x, s * s), lerp(py, y, s * s), .4, .03 + rnd(i + 3) * .05, la ? L.co : '#ffffff', .55 * (1 - s * .6), 1); }
    post.sat = lerp(.08, 1, k); post.lines = la ? (calm ? .2 : .55) * K(e, 0, .4) : 0; post.lc = L.co; if (t < .25) flash((1 - t / .25) * (calm ? .3 : .8)); else if (la && e < .12 && !calm) flash(.45 * (1 - e / .12), L.co);
  }, { tap() { if (M.t > .3) next(M.t); } });
}

/* ---- 技 ---- -1（放つ）と -2（決まる）の絵＋型の動き。-2の1枚だけでも、-1が無ければカードの絵で放つ場面を作る。
   どちらも無いあいだは、敵の絵3枚で代わりをする */
function artFight() {
  const L = CUR, A = A_(L), atk = A.atk, B = 'bg-' + FROM, n1 = L.id + '-1', n2 = L.id + '-2';
  const S2 = has(n2), S1 = S2 && has(n1) && !atk.one, T1 = 1.1, T2 = S2 ? T1 : T1 + .4, E = T2 + 2.1;
  hideAll(); $('cu').hidden = true; show('ga', { skip: 1 }); say('');
  /* 絵を画面いっぱいに。横長の画面では、ぼかした同じ絵を敷いたうえで、当たる場所を中心に寄って大きく見せる */
  const full = (n, k, at, o = {}) => {
    const [w, h] = view(6), r = TX[n] && TX[n].r || 1;
    if (w / h > r * 1.3) {
      spr(n, 0, 0, -.15, w / r, { bl: 5, li: .42, ord: 90 });
      const fh = Math.max(.42, r / (w / h)), cy = cl(at ? at[1] : .45, fh / 2, 1 - fh / 2), H = h * k / fh;
      spr(n, o.x || 0, (o.y || 0) + (cy - .5) * H, 0, H, { uv: [0, cy - fh / 2, 1, cy + fh / 2], al: o.al == null ? 1 : o.al, feather: .06 });
      return { w: H * r, h: H, cy, fh };
    }
    const H = Math.max(h, w / r) * k; spr(n, o.x || 0, o.y || 0, 0, H, { al: o.al == null ? 1 : o.al });
    return { w: H * r, h: H, cy: .5, fh: 1 };
  };
  /* 絵の座標 at を画面の座標へ */
  const atXY = (rect, at) => [(at[0] - .5) * rect.w, (rect.cy - at[1]) * rect.h];
  const wh = atk.w || A.w, sn = atk.s || A.s;
  mode('fight', t => {
    clean(); U.uT.value = t; arQ.visible = false;
    const cue = (n, at, f) => { if (t >= at && M.i === n) { M.i = n + 1; f(); } }, q = t - T2, sk = atkShake(atk.k, q);
    const liftY = atk.k === 'lift' && q > 0 && !calm ? -eo(K(q, 0, 1.6)) * .55 : 0;
    setCam(jig(t, sk), jig(t + 3, sk) + liftY, 6, 0, liftY, 0, calm ? 0 : (atk.k === 'slash' ? .03 * Math.exp(-Math.max(q, 0) * 4) * (q > 0 ? 1 : 0) : 0));
    cue(0, .02, () => snd(sn[0])); cue(1, T1, () => { if (!S2) snd(sn[0]); word(wh[0], 50, 24, 20, -8, .7); });
    cue(2, T2, () => { snd(sn[1]); if (atk.k === 'boom' || atk.k === 'hit') snd('boom'); if (atk.k === 'freeze') snd('ice'); buzz(calm ? 30 : 90); word(wh[1], 50, 18, 24, -5, 1.1); });
    if (S2 && t < T1) { // 放つ
      if (S1) { full(n1, 1.12 - eo(K(t, 0, T1)) * .1, [.5, .45]); }
      else { const k = ei(K(t, 0, T1)); artView(L.id, lerp(.48, A.hit[0], k), lerp(.54, A.hit[1], k), lerp(.95, .36, k), { h: lerp(.85, .32, k), pn: k * .75, ro: k * -.14, gn: 1.3 }); }
      post.lines = calm ? .2 : .4; if (t < .1) flash(1 - t / .1);
      if (atk.k === 'counter') { const [vw, vh] = view(6); ring(0, 0, .25, vh * .3 * eo(K(t, .3, 1)), .07, L.co, .7 * K(t, .3, .8), 'z', .9, .4); }
      if (atk.k === 'vanish') { const e = K(t, .55, 1.05); post.sat = lerp(1, .3, e); ember(t, L.co, Math.round(30 * e)); }
    } else if (S2) { // 決まる
      const dropY = atk.k === 'drop' && !calm ? (1 - eo(K(q, 0, .34))) * 1.1 : 0;
      const off = atk.k === 'slash' && q > .2 && !calm ? .16 * Math.exp(-(q - .2) * 3) : 0;
      const al = atk.k === 'vanish' ? cl(K(q, 0, .22)) : 1;
      const rect = full(n2, 1.04 + eo(K(q, 0, 2.1)) * (atk.k === 'poison' || atk.k === 'freeze' ? .03 : .1), atk.at, { y: dropY, x: off, al });
      post.lines = (calm ? .4 : .8) * (1 - K(q, 0, .7)); post.lc = L.co;
      atkFx(atk.k, q, atXY(rect, atk.at || [.5, .5]), atk.dir || 0, atk.co || L.co, t);
      if (q >= 0 && q < .12) flash(1 - q / .12);
    } else if (t < T1) {
      back(B, { li: 1.25 }); const [w, H] = view(6), k = sm(t / T1), h = Math.min(w * 1.45, 9) * (.72 + k * .5); spr('foe1', 0, Math.min(-.5, H / 2 - h / 2 - .1) + Math.abs(Math.sin(t * 6)) * .12, 0, h); if (t < .3) post.dark = 1 - t / .3;
    } else if (t < T2) {
      const k = ei(K(t, T1, T2)); artView(L.id, lerp(.48, A.hit[0], k), lerp(.54, A.hit[1], k), lerp(.95, .36, k), { h: lerp(.85, .32, k), pn: k * .75, ro: k * -.14, gn: 1.3 }); post.lines = .5 + k * .5; post.zoom = k * .14;
    } else {
      back(B, { li: 1.25, k: 1.3 }); const [w, H] = view(6), a = q > .28, h = Math.min(w * 1.4, 7.4) * (a ? 1.05 + eo(K(q, .28, 2.1)) * .25 : 1.05); spr(a ? 'foe3' : 'foe2', 0, Math.min(.1, H / 2 - h / 2 + .1), 0, h, { al: 1 - K(q, 1.2, 1.9) }); post.lines = 1 - K(q, .1, 1.1); if (q < .28) { post.manga = 1; post.inv = Math.floor(q * 14) % 2; } if (a && q < .5) flash(1 - K(q, .28, .5));
      for (let i = 0; a && i < 26; i++) { const d = sph(i), e = q - .28, u = SHARD[i % 12], s = .25 + rnd(i) * .5; spr('amber3', d[0] * e * 9, d[1] * e * 8 - e * e * 2, Math.abs(d[2]) * e * 5, s, { uv: u, rz: i + e * (d[0] > 0 ? 5 : -5), ry: e * 3 + i, gr: ['#5a5a5e', '#ffffff'] }); }
      const [vw, vh] = view(6); atkFx(atk.k, q, [0, 0], atk.dir || 0, atk.co || L.co, t);
    }
    if (q > 0 && atk.k !== 'poison') for (const m of [0, .14]) { const r = cl((K(q, 0, .9) - m) * 1.4); if (r > 0 && r < 1) ring(0, .2, 0, .4 + eo(r) * 7, .22 * (1 - r), L.co, (calm ? .5 : 1) * (1 - r), 'z', .8, .5); }
    if (t > E - .35) post.dark = K(t, E - .35, E); if (t > E) result();
  });
}
/* こはくの破片（amber3）の切り出し位置 */
const SHARD = [[.414, .039, .606, .331], [.052, .04, .409, .394], [.67, .05, .943, .401], [.488, .263, .643, .437], [.237, .321, .463, .728], [.776, .351, .952, .811], [.048, .37, .218, .764], [.508, .441, .751, .7], [.311, .666, .597, .954], [.074, .707, .273, .953], [.646, .72, .739, .94], [.8, .777, .94, .947]];

/* ---- カード ---- 絵 → 手前の人間 → わく → 名前 の順に重ねる。 */
const CW = 1080, CH = 1350, NO = id => INDEX.findIndex(l => l.id === id) + 1, AFN = '"Noto Serif JP",serif', RANK = { 2: 'ノーマル', 3: 'ブロンズ', 4: 'シルバー', 5: 'ゴールド', 6: 'スーパーレア' }, FOIL = { 2: ['#3b3a3c', '#8d8a86', '#2c2b2d', '#a5a29c', '#3b3a3c'], 3: ['#8b5a2b', '#e7b77c', '#6f421b', '#f3d2a0', '#8b5a2b'], 4: ['#7c8794', '#f4f8fc', '#77828f', '#ffffff', '#8b96a3'], 5: ['#a8740e', '#fff0a8', '#b57d10', '#fffbe0', '#a06a08'], 6: ['#ff6b9a', '#ffe26b', '#6bffc0', '#6bb8ff', '#d07bff', '#ff6b9a'] };
async function artCard(L, ok) {
  L = FULL[L.id] || L; const A = A_(L), o = await artLoad(L.id);
  const frame = L.star > 2 ? await imgLoad('frame' + L.star).catch(() => null) : null; // 星2は絵のわくを使わず、下の細い二重線だけ
  try { await Promise.race([Promise.all([document.fonts.load(`900 90px ${AFN}`, L.n + L.say + 'メタモルフォーマーズ'), document.fonts.load('900 30px "Zen Kaku Gothic New"', '力速さ守りしぶとさ色違い★型0123456789/abcdefghijklmnopqrstuvwxyz' + L.sci + L.type)]), new Promise(f => setTimeout(f, 3000))]); } catch (e) {}
  if (ok && !ok()) return null;
  const mk = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; }, c = mk(), g = c.getContext('2d'), bg = mk(), b = bg.getContext('2d');
  b.filter = 'brightness(1.32) contrast(1.05)'; b.drawImage(o.i, 0, 0, CW, CH); b.filter = 'none';
  let cut = null;
  if (o.m) { cut = mk(); const k = cut.getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high'; k.drawImage(o.m, 0, 0, CW, CH); const im = k.getImageData(0, 0, CW, CH), d = im.data; for (let i = 0; i < d.length; i += 4) d[i + 3] = d[i]; k.putImageData(im, 0, 0); k.globalCompositeOperation = 'source-in'; k.drawImage(bg, 0, 0); k.globalCompositeOperation = 'source-over'; }
  /* 絵。上と右下を少し沈めて、文字を立たせる */ g.drawImage(bg, 0, 0);
  const gr = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(.45, `rgba(6,5,7,${a * .72})`); q.addColorStop(0, `rgba(6,5,7,${a})`); q.addColorStop(1, 'rgba(6,5,7,0)'); return q; };
  /* 名前の場所：ふつうは右上。生き物の顔が右上にある種は data の side:'l' で左上へ */
  const LS = A.side === 'l', col = A.nm, nx = (z, j) => LS ? 118 + z * .5 + (col.length - 1 - j) * z * 1.04 : CW - 118 - z * .5 - j * z * 1.04;
  let z = Math.min(col.length > 1 ? 118 : 132, (A.nh || 520) / Math.max(...col.map(s => s.length)));
  { /* 名前が人間の顔にかかるときは、かからなくなるまで小さくする */
    const e = A.eye.map(p => [p[0] * CW, p[1] * CH]), d = Math.max(60, Math.abs(e[1][0] - e[0][0])), fl = Math.min(e[0][0], e[1][0]) - d * .7, fr = Math.max(e[0][0], e[1][0]) + d * .7, cy = (e[0][1] + e[1][1]) / 2, ft = cy - d * 1.1, fb = cy + d * 1.5;
    const hit = z => col.some((s, j) => { const x = nx(z, j), y0 = 176 + z * j * .12, y1 = y0 + z * s.length * .985; return x + z * .55 > fl && x - z * .55 < fr && y1 > ft && y0 < fb; });
    while (z > 72 && hit(z)) z -= 2;
  }
  g.fillStyle = gr(LS ? 130 : CW - 130, 170, Math.min(560, 250 + col.length * z * 1.3), .78); g.fillRect(0, 0, CW, CH);
  if (cut) g.drawImage(cut, 0, 0);
  /* 下：文字の下に敷く影 */
  g.save(); g.translate(CW - 300, CH - 150); g.scale(1, .62); g.fillStyle = gr(0, 0, 540, .97); g.fillRect(-CW, -CH, CW * 2, CH * 2); g.restore();
  const q0 = g.createLinearGradient(0, CH - 260, 0, CH); q0.addColorStop(0, 'rgba(6,5,7,0)'); q0.addColorStop(1, 'rgba(6,5,7,.92)'); g.fillStyle = q0; g.fillRect(0, CH - 260, CW, 260);
  const SR = L.star === 6, RB = (x0, y0, x1, y1, a = 1) => { const q = g.createLinearGradient(x0, y0, x1, y1); ['255,110,160', '255,214,110', '120,255,200', '110,190,255', '200,130,255', '255,110,160'].forEach((v, i) => q.addColorStop(i / 5, `rgba(${v},${a})`)); return q; };
  /* スーパーレア：ふちだけに虹の光を足す（まん中の人間と生き物の色は変えない） */
  if (SR) {
    const f = mk(), k = f.getContext('2d'), cx = CW / 2, cy = CH * .46; k.fillStyle = RB(0, 0, CW, CH); k.fillRect(0, 0, CW, CH); k.globalCompositeOperation = 'destination-in';
    const q = k.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(.66, 'rgba(0,0,0,0)'); q.addColorStop(.86, 'rgba(0,0,0,.34)'); q.addColorStop(1, 'rgba(0,0,0,.8)'); k.save(); k.translate(cx, cy); k.scale(CW * .74, CH * .68); k.fillStyle = q; k.fillRect(-2, -2, 4, 4); k.restore();
    k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 64; i++) { const a = i * 2.39996, w = .012 + (i * 37 % 11) * .0022; k.fillStyle = `rgba(0,0,0,${.35 + (i * 13 % 7) * .08})`; k.beginPath(); k.moveTo(cx, cy); k.lineTo(cx + Math.cos(a - w) * 1100, cy + Math.sin(a - w) * 1100); k.lineTo(cx + Math.cos(a + w) * 1100, cy + Math.sin(a + w) * 1100); k.fill(); }
    g.globalCompositeOperation = 'screen'; g.drawImage(f, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  const fr_ = () => { if (!frame) return; g.save(); if (SR) { g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 30; g.drawImage(frame, 0, 0, CW, CH); g.shadowColor = 'rgba(255,214,120,.55)'; g.shadowBlur = 12; } g.drawImage(frame, 0, 0, CW, CH); g.restore(); };
  fr_(); // 名前は、人間とわくの飾りより必ず手前に書く（後ろに置くと字が隠れる）
  /* 名前：わくの角の飾りにかからないよう、内側へ寄せる */
  g.textAlign = 'center';
  col.forEach((s, j) => [...s].forEach((ch, i) => { const sm_ = 'ァィゥェォャュョッ'.includes(ch), x = nx(z, j) + (sm_ ? z * .1 : 0), y = 176 + z * (.86 + i * .985 + j * .12) - (sm_ ? z * .1 : 0); g.font = `900 ${z}px ${AFN}`; g.lineJoin = 'round'; g.strokeStyle = '#070608'; g.lineWidth = z * .16; const bar = ch === 'ー' ? 1 : 0, by = y - z * .38; /* 伸ばし棒は、縦書きでは縦にする（右へ90度まわして裏返す） */ g.save(); if (bar) { const m = g.measureText(ch); g.transform(0, 1, 1, 0, x, by); g.translate((m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); } const X = bar ? 0 : x, Y = bar ? 0 : y; g.strokeText(ch, X, Y); if (SR) { g.save(); g.shadowColor = 'rgba(255,190,70,.9)'; g.shadowBlur = z * .2; g.strokeStyle = RB(CW - 420, 150, CW - 80, 760); g.lineWidth = z * .075; g.strokeText(ch, X, Y); g.restore(); g.strokeStyle = '#1a0d02'; g.lineWidth = z * .03; g.strokeText(ch, X, Y); } const q = bar ? g.createLinearGradient(-z * .5, 0, z * .5, 0) : g.createLinearGradient(0, y - z * .8, 0, y + z * .1); (SR ? [[0, '#ffffff'], [.4, '#fff6cf'], [.56, '#ffd766'], [.64, '#fff3bd'], [1, '#f0b73c']] : [[0, '#ffffff'], [.55, '#ffffff'], [1, '#ffd9cd']]).forEach(v => q.addColorStop(...v)); g.fillStyle = q; g.fillText(ch, X, Y); g.restore(); }));
  g.textAlign = 'left';
  /* 決め台詞と力。わくの飾りに隠れないよう、わくより上に書く */
  const R = CW - 118, T = (s, x, y, f, colr, al = 'left', st = 0) => { g.textAlign = al; g.font = f; if (st) { g.lineJoin = 'round'; g.strokeStyle = '#070608'; g.lineWidth = st; g.strokeText(s, x, y); } g.fillStyle = colr; g.fillText(s, x, y); const w = g.measureText(s).width; g.textAlign = 'left'; return w; }, Fz = n => `900 ${n}px "Zen Kaku Gothic New",sans-serif`;
  const Y = 1046; A.q.forEach((s, i) => T(s, R + (/[。、]$/.test(s) ? 34 : 0), Y + (i + 2 - A.q.length) * 92, `900 82px ${AFN}`, '#fff', 'right', 16));
  const go_ = g.createLinearGradient(R - 330, 0, R, 0); go_.addColorStop(0, '#c8922a'); go_.addColorStop(.5, '#fff3c4'); go_.addColorStop(1, '#d9a334');
  const sy = Y - 98 + (2 - A.q.length) * 92;
  if (SR) { g.save(); g.shadowColor = 'rgba(255,200,90,.95)'; g.shadowBlur = 26; T('★★★★★★', R, sy, Fz(56), RB(R - 340, 0, R, 0), 'right', 10); g.restore(); const sh = g.createLinearGradient(0, sy - 48, 0, sy + 4); sh.addColorStop(0, 'rgba(255,255,255,.95)'); sh.addColorStop(.5, 'rgba(255,255,255,.35)'); sh.addColorStop(.52, 'rgba(255,255,255,0)'); T('★★★★★★', R, sy, Fz(56), sh, 'right'); }
  else T('★'.repeat(L.star), R, sy, Fz(46), go_, 'right', 10);
  if (L.alt) { const w = 176, h = 56, x = R - w, y = sy - (SR ? 124 : 114); g.fillStyle = 'rgba(8,7,10,.9)'; g.fillRect(x, y, w, h); g.strokeStyle = RB(x, y, x + w, y + h); g.lineWidth = 4; g.strokeRect(x, y, w, h); T('色違い', x + w / 2 , y + 41, Fz(36), RB(x, 0, x + w, 0), 'center'); }
  /* 下の番号と目盛り：暗い色の種でも読めるよう、明るさを足す */
  const LC = (() => { let v = [1, 3, 5].map(i => parseInt(L.co.slice(i, i + 2), 16)); const y = v[0] * .3 + v[1] * .59 + v[2] * .11; if (y < 120) { const m = Math.max(...v, 1); v = v.map(x => x * 225 / m); const y2 = v[0] * .3 + v[1] * .59 + v[2] * .11, k = Math.max(0, (130 - y2) / (255 - y2)); v = v.map(x => x + (255 - x) * k); } return `rgb(${v.map(Math.round)})`; })();
  const N_ = ['力', '速さ', '守り', 'しぶとさ'], bw = 104;
  N_.forEach((s, i) => { const x = R - (4 - i) * (bw + 18) + (L.star > 4 ? -62 : L.star > 3 ? -22 : 18), y = Y + 136; T(s, x, y, Fz(21), '#e9e4dc', 'left', 6); for (let j = 0; j < 5; j++) { g.fillStyle = j < L.st[i] ? LC : 'rgba(255,255,255,.2)'; g.beginPath(); const u = x + j * 21; g.moveTo(u + 5, y + 10); g.lineTo(u + 19, y + 10); g.lineTo(u + 14, y + 24); g.lineTo(u, y + 24); g.fill(); } });
  /* いちばん下：題名・番号・URL。わくの角の飾りが無い、まん中に置く */
  T('メタモルフォーマーズ', CW / 2 - 16, CH - 106, `900 23px ${AFN}`, '#fff', 'right', 7);
  T(`${NO(baseId(L.id))}/${INDEX.length}　${ATN[BY[L.id].at]}`, CW / 2 + 16, CH - 106, Fz(20), LC, 'left', 7);
  T('red-freegames.github.io/metamorphormers', CW / 2, CH - 78, Fz(16), '#cfc8bd', 'center', 6);
  if (SR) { /* わくの宝石のきらめき */
    g.save(); g.globalCompositeOperation = 'lighter';
    [[92, 88, 74], [984, 84, 74], [92, 1254, 64], [984, 1252, 64], [540, 30, 46], [540, 1322, 40], [32, 676, 40], [1048, 676, 40], [212, 40, 26], [866, 46, 24], [40, 300, 26], [1040, 436, 24], [38, 1010, 24], [1044, 960, 26], [330, 1314, 24], [760, 1312, 22]].forEach(([x, y, r], i) => { const q = g.createRadialGradient(x, y, 0, x, y, r * .6); q.addColorStop(0, 'rgba(255,246,214,.75)'); q.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + (i % 2 ? .12 : 0), d = j % 2 ? r * .07 : r * (j % 4 ? .62 : 1); g.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d); } g.fill(); });
    g.restore(); }
  if (!frame) { const fo = g.createLinearGradient(0, 0, CW, CH), F = FOIL[L.star]; for (let i = 0; i < 13; i++) fo.addColorStop(i / 12, F[i % (F.length - (L.star === 6 ? 0 : 1))]); g.strokeStyle = '#0a090b'; g.lineWidth = 34; g.strokeRect(17, 17, CW - 34, CH - 34); g.strokeStyle = fo; const box = (d, c, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(d + c, d); [[CW - d - c, d], [CW - d, d + c], [CW - d, CH - d - c], [CW - d - c, CH - d], [d + c, CH - d], [d, CH - d - c], [d, d + c]].forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); }; box(22, 30, 7); box(38, 30, 2); }
  return c;
}
