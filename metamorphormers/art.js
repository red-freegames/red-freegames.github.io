'use strict';
/* 依頼したイラストを、奥行きつきで3D空間に出す。絵がある生き物だけ。座標は絵の左上が0,0、右下が1,1
   img=絵、img-m=形（赤=人間、緑=奥行き）。eye=目の位置、hit=こちらへ迫ってくるところ、face=顔、nm=カードの名前の改行、glow=目の色 */
const ART = { shako: { eye: [[.462, .476], [.582, .474]], face: [.52, .5], hit: [.32, .8], nm: ['モンハナ', 'シャコ'], q: ['見えたか？', 'いまの一発。'], glow: '#35d0ff' } };
const ARI = {}, artLoad = id => ARI[id] || (ARI[id] = new Promise((f, ng) => { const o = {}; let n = 0; for (const [k, s] of [['i', ''], ['m', '-m']]) { const m = new Image(); m.onload = () => { o[k] = m; if (++n === 2) { for (const q of 'im') { const t = o[q + 't'] = new THREE.CanvasTexture(o[q]); t.wrapS = t.wrapT = 1002; t.minFilter = 1008; t.anisotropy = 4; t.needsUpdate = true; } ARI[id].ok = o; f(o); } }; m.onerror = () => { delete ARI[id]; ng(Error('絵を読みこめません')); }; m.src = `art/${id}${s}.webp`; } }));
const artOk = id => ART[id] && ARI[id] && ARI[id].ok;

/* ---- 絵を画面いっぱいに出す板 ---- c=見る中心、s=見える広さ（半分）、tl=かたむき、pn=手前へ迫る、rv=力の広がり 0〜1、dim=暗さ */
const ARM_ = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, m: { value: null }, c: { value: new THREE.Vector2(.5, .5) }, s: { value: new THREE.Vector2(.5, .5) }, tl: { value: new THREE.Vector2() }, hit: { value: new THREE.Vector2() }, e0: { value: new THREE.Vector2() }, e1: { value: new THREE.Vector2() }, pn: { value: 0 }, rv: { value: 2 }, eg: { value: 0 }, ro: { value: 0 }, gn: { value: 1.2 }, co: { value: V(1, .4, .2) }, gl: { value: V(.2, .8, 1) }, uT: U.uT },
  vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 p;uniform sampler2D t,m;uniform vec2 c,s,tl,hit,e0,e1;uniform float pn,rv,eg,ro,gn,uT;uniform vec3 co,gl;${NOI}
float gw(vec2 u,vec2 e){vec2 d=(u-e)*vec2(1.,1.25);return exp(-dot(d,d)*2600.)+.55*exp(-abs(d.y)*150.-abs(d.x)*15.);}
void main(){vec2 q=vec2(p.x,-p.y);q=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*(q*s*vec2(1.,1.25))/vec2(1.,1.25);vec2 u0=c+q,u=u0;for(int i=0;i<5;i++){float d=texture2D(m,vec2(u.x,1.-u.y)).g;u=u0-tl*(d-.35);u=mix(u,hit,pn*d*d*.75);}
vec2 o=max(abs(u-.5)-.5,0.);float ol=length(o);vec3 k=texture2D(t,vec2(u.x,1.-u.y),ol>0.?min(6.,1.5+ol*60.):0.).rgb;k=pow(k,vec3(.9))*gn;float f=exp(-length(o*vec2(1.,1.25))*4.);vec2 iv=smoothstep(vec2(0.),vec2(.13,.09),.5-abs(u-.5));k*=ol>0.?f*.16:mix(.16,1.,min(iv.x,iv.y));
if(rv<1.5){float d=length((u-hit)*vec2(1.,1.25))/1.15,n=n3(vec3(u*vec2(9.,11.),uT*.25))*.6+n3(vec3(u*38.,uT*.5))*.4,z=d+(n-.5)*.42,a=1.-smoothstep(rv-.05,rv,z);vec3 r=vec3(1.,.16,.08)*max(0.,k.r-max(k.g,k.b)*1.25)*1.5+k*.05;float g=exp(-abs(z-rv)*24.)*smoothstep(0.,.08,rv);k=mix(r,k,a)+co*g*1.5*(.35+dot(k,vec3(.8)))+co*g*g*.5;}
k+=gl*(gw(u,e0)+gw(u,e1))*eg;gl_FragColor=vec4(k,1.);}` });
const arQ = new THREE.Mesh(TRI, ARM_); arQ.frustumCulled = false; arQ.renderOrder = 90; arQ.visible = false; scene.add(arQ);
/* w=絵の横はばに対して見せる割合（1で全部）。横長の画面では h=縦の割合 も使い、せまいほうに合わせる */
const artView = (id, cx, cy, w, { rv = 2, pn = 0, tl = [0, 0], eg = 0, ro = 0, gn = 1.2, h = w } = {}) => { const o = ARI[id].ok, A = ART[id], u = ARM_.uniforms, a = cam.aspect; arQ.visible = true; u.t.value = o.it; u.m.value = o.mt; u.c.value.set(cx, cy); /* 縦の半分 */ const sy = a > .8 ? h / 2 : w / 2 / a / 1.25; u.s.value.set(sy * a * 1.25, sy); u.rv.value = rv; u.pn.value = pn; u.tl.value.set(...tl); u.eg.value = eg; u.ro.value = ro; u.gn.value = gn; u.hit.value.set(...A.hit); u.e0.value.set(...A.eye[0]); u.e1.value.set(...A.eye[1]); u.co.value.set(...hex(BY[id].co)); u.gl.value.set(...hex(A.glow)); };
const sway = (t, k = .012) => calm ? [0, 0] : [Math.sin(t * .7) * k, Math.cos(t * .53) * k * .6], jig = (t, k) => calm ? 0 : (rnd(Math.floor(t * 45)) - .5) * k;

/* ---- 長押し：闇の中で目だけが光り、拳から力が広がる ---- */
function artHold() {
  const L = CUR, A = ART[L.id], E = [(A.eye[0][0] + A.eye[1][0]) / 2, A.eye[0][1]]; hideAll(); need('foe'); show('ga', { skip: 1 }); $('msg').className = 'lo'; say('長押しで覚醒', '画面を押しつづけて、力を取りこむ'); goto(null); let h = 0, hb = 0, done = 0;
  mode('hold', (t, dt) => {
    clean(); U.uT.value = t; h = cl(h + (M.down ? dt / 1.5 : -dt * .7)); if (M.down && t - hb > lerp(.62, .24, h)) { hb = t; snd('heart'); buzz(12); } const p = h > 0 ? Math.exp(-(t - hb) * 7) * h : 0, k = sm(h), s = h * .008 + p * .006;
    artView(L.id, lerp(E[0], .5, k) + jig(t, s), lerp(E[1], .56, k) + jig(t + 9, s), lerp(.5, .96, k) - p * .02, { h: lerp(.26, .86, k), rv: h * .82, eg: K(t, .15, .7) * (.55 + .12 * Math.sin(t * 3) + p * .5), tl: sway(t), gn: 1.15 + p * .25 }); post.lines = h * .3; post.lc = L.co; if (t < .5) post.dark = 1 - K(t, 0, .5);
    if (h >= 1 && !done) { done = 1; say(''); artWake(); }
  });
}
/* ---- 覚醒した姿と、決め台詞 ---- */
function artWake() {
  const L = CUR, A = ART[L.id]; hideAll(); show('ga', { skip: 1 }); say(''); $('cu').hidden = true; snd('awake'); buzz(80);
  mode('body', t => {
    clean(); U.uT.value = t; const o = eo(K(t, .06, .5)), z = eo(K(t, .5, 2.6)), sk = .03 * Math.exp(-t * 7); artView(L.id, lerp(A.hit[0], .5, o) + jig(t, sk), lerp(A.hit[1], .55, o) + jig(t + 5, sk), lerp(.3, 1.02, o) - z * .05, { h: lerp(.26, .98, o) - z * .05, ro: lerp(.16, 0, o), eg: .3 + .9 * Math.exp(-Math.max(0, t - .5) * 5) * (t > .5 ? 1 : 0), tl: [lerp(.05, -.014, z), lerp(-.03, .01, z)], gn: 1.28 });
    if (t < .16) flash(1 - K(t, .02, .16)); post.lines = .75 * (1 - K(t, .3, .9)); if (t < .3) post.ab = .03 * (1 - K(t, 0, .3)); if (t > .75 && M.i < 1) { M.i = 1; snd('name'); const c = $('cu'); c.className = 'sc ar'; c.querySelector('p').innerHTML = A.q.map(s => `<span>${s}</span>`).join(''); c.hidden = false; } if (t > 2.6) artFight();
  });
}
/* ---- 一撃 ---- 敵 → こちらへ迫る拳 → 吹き飛ぶ */
const AF = 1.05, AP = .42, AE = 2.0;
function artFight() {
  const L = CUR, A = ART[L.id], z = -6.4; hideAll(); $('cu').hidden = true; show('ga', { skip: 1 }); say(''); goto(FROM); need('foe').then(() => RB.fit());
  mode('fight', t => {
    const cue = (n, at, f) => { if (t >= at && M.i === n) { M.i = n + 1; f(); } }; clean(); U.uT.value = t; arQ.visible = false; cue(0, .05, () => { snd('step'); word('ズン', 24, 26, 17, -8, .8); }); cue(1, .55, () => snd('step')); cue(2, AF, () => { snd('charge'); }); cue(3, AF + AP, () => { snd('hit'); buzz(60); word('ッ！', 50, 26, 30, -8, .5); }); cue(4, AF + AP + .3, () => { snd('boom'); buzz(90); word('バァァン', 50, 22, 24, -5, 1); });
    const ink = (inv = 0) => { post.manga = 1; post.inv = inv; post.rd = 1; }; if (t < AF) { ink(); const w = t * 3.4; RB.show(true); RB.fit(); RB.look(); RB.pose({ z: z + t * .5, w, up: sm(K(t, .5, 1)) * .8 }); const s = Math.exp(-((t % .5) * 9)) * .05; setCam(-.6, .55 + jig(t, s), -2.1, .1, 3.0 + jig(t + 3, s), z, .09, 1.02); dust(t % .5 < .5 && t - .05, .6, z + .4, 1.4); return; }
    const q = t - AF; if (q < AP) { RB.show(false); const k = ei(K(q, 0, AP)); artView(L.id, lerp(.46, A.hit[0], k) + jig(t, .02 * k), lerp(.52, A.hit[1], k) + jig(t + 4, .02 * k), lerp(.9, .34, k), { h: lerp(.8, .3, k), pn: k * .75, ro: k * -.14, eg: .9 * (1 - k), tl: [k * .05, -k * .04], gn: 1.3 }); post.lines = .5 + k * .5; post.zoom = k * .16; if (q < .07) flash(.8 * (1 - q / .07)); return; }
    const e = q - AP, b = e - .3, X = 0, Y = 2.7, Z = z + 1; RB.show(true); if (b < 0) { RB.look('#ffffff', 0, 1); RB.pose({ z: z - .25, up: -.2, back: .95, jit: .05 }); setCam(-.3 + jig(t, .12), 1.3 + jig(t + 2, .12), -1.3, 0, 2.8, z, -.07, .98); ink(Math.floor(e * 16) % 2); post.lines = .8; post.lc = '#ffffff'; if (e < .05) flash(1); return; }
    const s = .5 * Math.exp(-b * 5); setCam(-.3 - b * .15 + jig(t, s), 1.3 + jig(t + 2, s), -1.0 + eo(K(b, 0, AE)) * 1.0, 0, 2.6, z, -.05, 1.05); RB.part(b, blow(0, 2.6, Z, 16, 6, -20)); if (b < .3) flash(1 - K(b, .03, .3)); post.lines = .95 * (1 - K(b, 0, 1.1)); post.lc = '#ffffff'; ink(b < .12 ? 1 : 0); for (const m of [0, .15, .3]) { const r = cl((K(b, 0, .9) - m) * 1.5); if (r > 0 && r < 1) ring(X, Y, Z, .6 + eo(r) * 10, .32 * (1 - r), '#ffffff', 1 - r, 'z'); } bits(b, 0, 2, z - 1, .3, { c: '#e4dfcf', v: 13, up: 7 }); bits(b, 0, 2.4, z, .2, { n: 40, c: '#ff2a10', v: 17, up: 9, seed: 40 }); if (b > AE - .35) post.dark = K(b, AE - .35, AE); if (b > AE) result();
  });
}
/* ---- 題名の絵 ---- */
function artTitle(t, id) { clean(); U.uT.value = t; const w = cam.aspect > 1, p = Math.sin(t * .35) * .5 + .5; artView(id, w ? .28 - p * .01 : .5, w ? .5 : .54, 1.04 - p * .03, { h: .86 - p * .03, eg: .35 + .3 * Math.max(0, Math.sin(t * 1.1)) ** 4, tl: sway(t, .022), rv: t < 1.1 ? .02 + ei(K(t, .15, 1.1)) * 1.5 : 2, gn: 1.15 }); if (t < .3) post.dark = 1 - K(t, 0, .3); }

/* ---- カード ---- 絵 → 名前 → 手前の人間 の順に重ねる。戻り値の cut は、いちばん手前の人間だけの絵 */
const AFN = '"Noto Serif JP",serif';
async function artCard(L, ok) {
  const A = ART[L.id], o = await artLoad(L.id); try { await Promise.race([Promise.all([document.fonts.load(`900 90px ${AFN}`, L.n + L.say + 'メタモルフォーマーズ'), document.fonts.load('900 30px "Zen Kaku Gothic New"', '力速さ守りしぶとさ★型0123456789/abcdefghijklmnopqrstuvwxyz' + L.sci + L.type)]), new Promise(f => setTimeout(f, 3000))]); } catch (e) {} if (ok && !ok()) return null;
  const mk = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; }, c = mk(), g = c.getContext('2d'), bg = mk(), b = bg.getContext('2d'); b.filter = 'brightness(1.32) contrast(1.05)'; b.drawImage(o.i, 0, 0, CW, CH); b.filter = 'none';
  const cut = mk(), k = cut.getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high'; k.drawImage(o.m, 0, 0, CW, CH); const im = k.getImageData(0, 0, CW, CH), d = im.data; for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i]; } k.putImageData(im, 0, 0); k.globalCompositeOperation = 'source-in'; k.drawImage(bg, 0, 0); k.globalCompositeOperation = 'source-over';
  /* 絵。上と右下を少し沈めて、文字を立たせる */ g.drawImage(bg, 0, 0); const gr = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(.45, `rgba(6,5,7,${a * .72})`); q.addColorStop(0, `rgba(6,5,7,${a})`); q.addColorStop(1, 'rgba(6,5,7,0)'); return q; }; g.fillStyle = gr(CW - 60, 120, 620, .8); g.fillRect(0, 0, CW, CH);
  /* 名前：生き物の前、人間のうしろ */ const col = A.nm, z = Math.min(150, 540 / Math.max(...col.map(s => s.length))); g.textAlign = 'center'; col.forEach((s, j) => [...s].forEach((ch, i) => { const sm_ = 'ァィゥェォャュョッ'.includes(ch), x = CW - 58 - z * .5 - j * z * 1.04 + (sm_ ? z * .1 : 0), y = 62 + z * (.86 + i * .985 + j * .12) - (sm_ ? z * .1 : 0); g.font = `900 ${z}px ${AFN}`; g.lineJoin = 'round'; g.strokeStyle = '#070608'; g.lineWidth = z * .16; g.strokeText(ch, x, y); const q = g.createLinearGradient(0, y - z * .8, 0, y + z * .1); q.addColorStop(0, '#ffffff'); q.addColorStop(.55, '#ffffff'); q.addColorStop(1, '#ffd9cd'); g.fillStyle = q; g.fillText(ch, x, y); })); g.textAlign = 'left';
  g.drawImage(cut, 0, 0);
  /* 下：決め台詞と力 */ g.save(); g.translate(CW - 240, CH - 90); g.scale(1, .62); g.fillStyle = gr(0, 0, 520, .97); g.fillRect(-CW, -CH, CW * 2, CH * 2); g.restore(); const q0 = g.createLinearGradient(0, CH - 190, 0, CH); q0.addColorStop(0, 'rgba(6,5,7,0)'); q0.addColorStop(1, 'rgba(6,5,7,.9)'); g.fillStyle = q0; g.fillRect(0, CH - 190, CW, 190);
  const R = CW - 58, T = (s, x, y, f, col, al = 'left', st = 0) => { g.textAlign = al; g.font = f; if (st) { g.lineJoin = 'round'; g.strokeStyle = '#070608'; g.lineWidth = st; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); const w = g.measureText(s).width; g.textAlign = 'left'; return w; }, Fz = n => `900 ${n}px "Zen Kaku Gothic New",sans-serif`; const Y = 1150; A.q.forEach((s, i) => T(s, R + (/[。、]$/.test(s) ? 34 : 0), Y + i * 92, `900 82px ${AFN}`, '#fff', 'right', 16));
  const go_ = g.createLinearGradient(R - 330, 0, R, 0); go_.addColorStop(0, '#c8922a'); go_.addColorStop(.5, '#fff3c4'); go_.addColorStop(1, '#d9a334'); T('★'.repeat(L.star), R, Y - 98, Fz(46), go_, 'right', 10);
  const N_ = ['力', '速さ', '守り', 'しぶとさ'], bw = 104; N_.forEach((s, i) => { const x = R - (4 - i) * (bw + 18) + 18, y = Y + 136; T(s, x, y, Fz(21), '#e9e4dc', 'left', 6); for (let j = 0; j < 5; j++) { g.fillStyle = j < L.st[i] ? L.co : 'rgba(255,255,255,.2)'; g.beginPath(); const u = x + j * 21; g.moveTo(u + 5, y + 10); g.lineTo(u + 19, y + 10); g.lineTo(u + 14, y + 24); g.lineTo(u, y + 24); g.fill(); } });
  /* わく：細い箔 */ const fo = g.createLinearGradient(0, 0, CW, CH), F = FOIL[L.star]; for (let i = 0; i < 13; i++) fo.addColorStop(i / 12, F[i % (F.length - (L.star === 6 ? 0 : 1))]); g.fillStyle = '#070608'; g.fillRect(0, CH - 42, CW, 42); T('メタモルフォーマーズ', 34, CH - 15, `900 25px ${AFN}`, '#fff'); T(`${NO(L.id)}/${ALL}　${L.type}型`, CW / 2 + 10, CH - 15, Fz(21), L.co, 'center'); T('red-freegames.github.io/metamorphormers', CW - 34, CH - 15, Fz(19), '#cfc8bd', 'right'); g.lineWidth = 12; g.strokeStyle = fo; g.strokeRect(6, 6, CW - 12, CH - 12); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeRect(13, 13, CW - 26, CH - 26); c.cut = cut; return c;
}
