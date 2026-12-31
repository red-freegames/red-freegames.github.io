'use strict';
/* 依頼したイラスト（art/）を使う場面とカード。座標は絵の左上が0,0、右下が1,1
   <id>.webp=絵、<id>-m.webp=形（赤=人間、緑=奥行き）、<id>-c.webp=生き物だけ、<id>-1/-2.webp=技の絵（あれば使う。sk:1 にする）
   eye=目の位置、glow=目の光、hit=こちらへ迫ってくるところ、nm=カードの名前の改行、nh=名前の長さ、fr=名前を人間より手前に出す、q=台詞の改行、w=擬音、s=音 */
const ART = {
  bee: { sk: 1, eye: [[.486, .474], [.587, .476]], glow: '#ff9a2a', hit: [.32, .78], nm: ['オオスズメ', 'バチ'], q: ['一本では、', '足りない。'], w: ['ドシュッ', 'バァァン'], s: ['dart', 'hit'] },
  gomi: { sk: 1, eye: [[.474, .474], [.576, .474]], glow: '#ff6a1a', hit: [.36, .81], nm: ['ミイデラ', 'ゴミムシ'], fr: 1, q: ['混ぜるなよ？', '……混ぜた。'], w: ['ジュッ', 'ドゴォォン'], s: ['charge', 'boom'] },
  kuro: { sk: 1, eye: [[.480, .336], [.591, .338]], glow: '#cfe4ff', hit: [.41, .61], nm: ['クロカタ', 'ゾウムシ'], fr: 1, q: ['で、終わり？'], w: ['ガキィン', 'バキバキ'], s: ['slide', 'clang'] },
  hera: { sk: 1, eye: [[.474, .469], [.583, .468]], glow: '#ffd23a', hit: [.32, .78], nm: ['ヘラクレス', 'オオカブト'], fr: 1, q: ['軽いな、', 'おまえ。'], w: ['ガシィ', 'ズドォォン'], s: ['lift', 'crash'] },
  mor: { sk: 1, eye: [[.489, .302], [.574, .303]], glow: '#4ab4ff', hit: [.3, .78], nm: ['モルフォ', 'チョウ'], fr: 1, q: ['それ、もう', '私じゃない。'], w: ['ヒラ……', 'パァァン'], s: ['flutter', 'twinkle'] },
  eel: { sk: 1, eye: [[.564, .369], [.689, .373]], glow: '#ffee3a', hit: [.36, .66], nm: ['デンキウナギ'], nh: 700, fr: 1, q: ['近づいたのは、', 'そっちだ。'], w: ['バチッ', 'ズガァァン'], s: ['buzz', 'thunder'] },
  bat: { sk: 1, eye: [[.572, .299], [.647, .304]], glow: '#ff7a2a', hit: [.38, .71], nm: ['サバクト', 'ビバッタ'], fr: 1, q: ['空が、', 'せまい。'], w: ['ダンッ', 'ズドォォン'], s: ['jump', 'hit'] },
  ari: { sk: 1, eye: [[.533, .378], [.644, .382]], glow: '#8fd0ff', hit: [.45, .78], nm: ['サハラギンアリ'], nh: 740, fr: 1, q: ['もう、', '終わってる。'], w: ['ヒュッ', 'ザンッ'], s: ['dash', 'slash'] },
  kiri: { sk: 1, eye: [[.648, .404], [.744, .433]], glow: '#7fe0f0', hit: [.44, .67], nm: ['キリアツメ', 'ゴミムシ', 'ダマシ'], nh: 400, fr: 1, q: ['一滴あれば、', '切れる。'], w: ['ピッ', 'ズバァッ'], s: ['waterjet', 'slash'] },
  shako: { sk: 1, eye: [[.462, .476], [.582, .474]], glow: '#35d0ff', hit: [.32, .8], nm: ['モンハナ', 'シャコ'], q: ['見えたか？', 'いまの一発。'], w: ['ッ！', 'バァァン'], s: ['charge', 'hit'] },
  tako: { sk: 1, eye: [[.511, .356], [.622, .345]], glow: '#39a6ff', hit: [.32, .73], nm: ['ヒョウモン', 'ダコ'], fr: 1, q: ['あーあ、', '光っちゃった。'], w: ['ニュルッ', 'バァァン'], s: ['squish', 'ping5'] },
  kura: { sk: 1, eye: [[.500, .389], [.580, .372]], glow: '#ff4a6a', hit: [.43, .755], nm: ['ベニクラゲ'], nh: 640, fr: 1, q: ['じゃ、', '最初から。'], w: ['フワ……', 'パァァン'], s: ['rewind', 'reborn'] },
  kuma: { sk: 1, eye: [[.582, .391], [.582, .391]], glow: '#ffb03a', hit: [.38, .78], nm: ['クマムシ'], nh: 580, fr: 1, q: ['……終わった？'], w: ['ズン', 'ガラガラ'], s: ['slide', 'slam'] }
};
/* 絵と形を読む。画像の記憶をためすぎないよう、手もとに置くのは3体まで */
const ARI = {}, artLoad = id => ARI[id] || (ARI[id] = new Promise((f, ng) => { const o = {}; let n = 0; for (const [k, s] of [['i', ''], ['m', '-m']]) { const m = new Image(); m.onload = () => { o[k] = m; if (++n < 2) return; for (const q of 'im') { const t = o[q + 't'] = new THREE.CanvasTexture(o[q]); t.wrapS = t.wrapT = 1002; t.minFilter = 1008; t.anisotropy = 4; } ARI[id].ok = o; const L = Object.keys(ARI).filter(k => ARI[k].ok && k !== id && ARI[k].ok.it !== ARM_.uniforms.t.value); while (L.length > 2) { const k = L.shift(); ARI[k].ok.it.dispose(); ARI[k].ok.mt.dispose(); delete ARI[k]; } f(o); }; m.onerror = () => { delete ARI[id]; ng(Error('絵を読みこめません')); }; m.src = `art/${id}${s}.webp`; } }));
const artOk = id => ARI[id] && ARI[id].ok;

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
const artView = (id, cx, cy, w, { rv = 2, pn = 0, tl = [0, 0], eg = 0, ro = 0, gn = 1.2, h = w } = {}) => { const o = ARI[id].ok, A = ART[id], u = ARM_.uniforms, a = cam.aspect; arQ.visible = true; u.t.value = o.it; u.m.value = o.mt; u.c.value.set(cx, cy); /* 縦の半分 */ const sy = a > .8 ? h / 2 : w / 2 / a / 1.25; u.s.value.set(sy * a * 1.25, sy); u.rv.value = rv; u.pn.value = pn; u.tl.value.set(...tl); u.ro.value = ro; u.gn.value = gn; u.hit.value.set(...A.hit); u.eg.value = eg; u.e0.value.set(...A.eye[0]); u.e1.value.set(...A.eye[1]); u.gl.value.set(...hex(A.glow)); u.co.value.set(...hex(BY[id].co)); };
const sway = (t, k = .012) => calm ? [0, 0] : [Math.sin(t * .7) * k, Math.cos(t * .53) * k * .6], jig = (t, k) => calm ? 0 : (rnd(Math.floor(t * 45)) - .5) * k;

/* ---- 長押し：闇の中で目だけが光り、力が全身に広がる ---- */
function artHold() {
  const L = CUR, A = ART[L.id], X = [(A.eye[0][0] + A.eye[1][0]) / 2, (A.eye[0][1] + A.eye[1][1]) / 2]; hideAll(); show('ga', { skip: 1 }); $('msg').className = 'lo'; say('長押しで覚醒', '画面を押しつづけて、力を取りこむ'); let h = 0, hb = 0, done = 0; for (const n of ART[L.id].sk ? [1, 2].map(i => `${L.id}-${i}`) : ['foe1', 'foe2', 'foe3', 'bg-' + FROM]) texLoad(n).catch(() => 0);
  mode('hold', (t, dt) => {
    clean(); U.uT.value = t; h = cl(h + (M.down ? dt / 1.3 : -dt * .7)); if (M.down && t - hb > lerp(.62, .24, h)) { hb = t; snd('heart'); buzz(12); } const p = h > 0 ? Math.exp(-(t - hb) * 7) * h : 0, s = h * .008 + p * .006, k = sm(h);
    artView(L.id, lerp(X[0], .5, k) + jig(t, s), lerp(X[1], .56, k) + jig(t + 9, s), lerp(.5, .96, k) - p * .02, { h: lerp(.26, .86, k), rv: h * .82, eg: K(t, .15, .7) * (.55 + .12 * Math.sin(t * 3) + p * .5), tl: sway(t), gn: 1.15 + p * .25 }); post.lines = h * .3; post.lc = L.co; if (t < .4) post.dark = 1 - K(t, 0, .4); if (h >= 1 && !done) { done = 1; say(''); artWake(); }
  });
}
/* ---- 覚醒した姿と、決め台詞 ---- */
function artWake() {
  const L = CUR, A = ART[L.id]; hideAll(); show('ga', { skip: 1 }); say(''); $('cu').hidden = true; snd('awake'); buzz(80);
  mode('body', t => {
    clean(); U.uT.value = t; const o = eo(K(t, .06, .5)), z = eo(K(t, .5, 2.6)), sk = .03 * Math.exp(-t * 7); artView(L.id, lerp(A.hit[0], .5, o) + jig(t, sk), lerp(A.hit[1], .55, o) + jig(t + 5, sk), lerp(.3, 1.02, o) - z * .05, { h: lerp(.26, .98, o) - z * .05, ro: lerp(.16, 0, o), eg: .3 + .9 * Math.exp(-Math.max(0, t - .5) * 5) * (t > .5 ? 1 : 0), tl: [lerp(.05, -.014, z), lerp(-.03, .01, z)], gn: 1.28 });
    if (t < .16) flash(1 - K(t, .02, .16)); post.lines = .75 * (1 - K(t, .3, .9)); if (t < .3) post.ab = .03 * (1 - K(t, 0, .3)); if (t > .75 && M.i < 1) { M.i = 1; snd('name'); const c = $('cu'); c.querySelector('p').innerHTML = A.q.map(s => `<span>${s}</span>`).join(''); c.hidden = false; } if (t > 2.6) artFight();
  });
}
/* ---- 技 ---- 絵を切りかえて見せるだけ。技の絵（-1、-2）が無いあいだは、敵の絵3枚で代わりをする */
function artFight() {
  const L = CUR, A = ART[L.id], S = A.sk, B = 'bg-' + FROM, n1 = L.id + '-1', n2 = L.id + '-2', T1 = S ? 1.1 : 1.0, T2 = S ? T1 : T1 + .4, E = T2 + 2.1; hideAll(); $('cu').hidden = true; show('ga', { skip: 1 }); say('');
  const full = (n, k, o) => { const [w, h] = view(6), r = TX[n] && TX[n].r || 1; if (w / h > r * 1.35) { spr(n, 0, 0, -.1, w / r, { bl: 5, li: .3 }); spr(n, 0, 0, 0, h * k, o); } else spr(n, 0, 0, 0, Math.max(h, w / r) * k, o); }, wh = [A.w[0], A.w[1]];
  mode('fight', t => {
    clean(); U.uT.value = t; arQ.visible = false; const cue = (n, at, f) => { if (t >= at && M.i === n) { M.i = n + 1; f(); } }, q = t - T2, sk = q >= 0 ? .16 * Math.exp(-q * 5) : 0; setCam(jig(t, sk), jig(t + 3, sk), 6, 0, 0, 0);
    cue(0, .02, () => snd(S ? A.s[0] : 'step')); cue(1, T1, () => { if (!S) snd(A.s[0]); word(wh[0], 50, 24, 20, -8, .7); }); cue(2, T2, () => { snd(A.s[1]); snd('boom'); buzz(90); word(wh[1], 50, 18, 24, -5, 1.1); });
    if (S) { if (t < T1) { full(n1, 1.12 - eo(K(t, 0, T1)) * .1); post.lines = .4; if (t < .1) flash(1 - t / .1); } else { full(n2, 1.04 + eo(K(q, 0, 2.1)) * .1); post.lines = .8 * (1 - K(q, 0, .7)); } }
    else if (t < T1) { back(B, { li: 1.25 }); const [w, H] = view(6), k = sm(t / T1), h = Math.min(w * 1.45, 9) * (.72 + k * .5); spr('foe1', 0, Math.min(-.5, H / 2 - h / 2 - .1) + Math.abs(Math.sin(t * 6)) * .12, 0, h); if (t < .3) post.dark = 1 - t / .3; }
    else if (t < T2) { const k = ei(K(t, T1, T2)); artView(L.id, lerp(.48, A.hit[0], k), lerp(.54, A.hit[1], k), lerp(.95, .36, k), { h: lerp(.85, .32, k), pn: k * .75, ro: k * -.14, gn: 1.3 }); post.lines = .5 + k * .5; post.zoom = k * .14; }
    else { back(B, { li: 1.25, k: 1.3 }); const [w, H] = view(6), a = q > .28, h = Math.min(w * 1.4, 7.4) * (a ? 1.05 + eo(K(q, .28, 2.1)) * .25 : 1.05); spr(a ? 'foe3' : 'foe2', 0, Math.min(.1, H / 2 - h / 2 + .1), 0, h, { al: 1 - K(q, 1.2, 1.9) }); post.lines = 1 - K(q, .1, 1.1); if (q < .28) { post.manga = 1; post.inv = Math.floor(q * 14) % 2; } if (a && q < .5) flash(1 - K(q, .28, .5)); for (let i = 0; a && i < 26; i++) { const d = sph(i), e = q - .28, u = SHARD[i % 12], s = .25 + rnd(i) * .5; spr('amber3', d[0] * e * 9, d[1] * e * 8 - e * e * 2, Math.abs(d[2]) * e * 5, s, { uv: u, rz: i + e * (d[0] > 0 ? 5 : -5), ry: e * 3 + i, gr: ['#5a5a5e', '#ffffff'] }); } }
    if (q > 0) for (const m of [0, .14]) { const r = cl((K(q, 0, .9) - m) * 1.4); if (r > 0 && r < 1) ring(0, .2, 0, .4 + eo(r) * 7, .22 * (1 - r), L.co, 1 - r, 'z', .8, .5); } if (S && q >= 0 && q < .12) flash(1 - q / .12); if (t > E - .35) post.dark = K(t, E - .35, E); if (t > E) result();
  });
}
/* こはくの破片（amber3）の切り出し位置 */
const SHARD = [[.414, .039, .606, .331], [.052, .04, .409, .394], [.67, .05, .943, .401], [.488, .263, .643, .437], [.237, .321, .463, .728], [.776, .351, .952, .811], [.048, .37, .218, .764], [.508, .441, .751, .7], [.311, .666, .597, .954], [.074, .707, .273, .953], [.646, .72, .739, .94], [.8, .777, .94, .947]];

/* ---- カード ---- 絵 → 名前 → 手前の人間 の順に重ねる。戻り値の cut は、いちばん手前の人間だけの絵 */
const CW = 1080, CH = 1350, NO = id => LIFE.findIndex(l => l.id === id) + 1, AFN = '"Noto Serif JP",serif', FOIL = { 3: ['#8b5a2b', '#e7b77c', '#6f421b', '#f3d2a0', '#8b5a2b'], 4: ['#7c8794', '#f4f8fc', '#77828f', '#ffffff', '#8b96a3'], 5: ['#a8740e', '#fff0a8', '#b57d10', '#fffbe0', '#a06a08'], 6: ['#ff6b9a', '#ffe26b', '#6bffc0', '#6bb8ff', '#d07bff', '#ff6b9a'] };
async function artCard(L, ok) {
  const A = ART[L.id], o = await artLoad(L.id); try { await Promise.race([Promise.all([document.fonts.load(`900 90px ${AFN}`, L.n + L.say + 'メタモルフォーマーズ'), document.fonts.load('900 30px "Zen Kaku Gothic New"', '力速さ守りしぶとさ★型0123456789/abcdefghijklmnopqrstuvwxyz' + L.sci + L.type)]), new Promise(f => setTimeout(f, 3000))]); } catch (e) {} if (ok && !ok()) return null;
  const mk = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; }, c = mk(), g = c.getContext('2d'), bg = mk(), b = bg.getContext('2d'); b.filter = 'brightness(1.32) contrast(1.05)'; b.drawImage(o.i, 0, 0, CW, CH); b.filter = 'none';
  const cut = mk(), k = cut.getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high'; k.drawImage(o.m, 0, 0, CW, CH); const im = k.getImageData(0, 0, CW, CH), d = im.data; for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i]; } k.putImageData(im, 0, 0); k.globalCompositeOperation = 'source-in'; k.drawImage(bg, 0, 0); k.globalCompositeOperation = 'source-over';
  /* 絵。上と右下を少し沈めて、文字を立たせる */ g.drawImage(bg, 0, 0); const gr = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(.45, `rgba(6,5,7,${a * .72})`); q.addColorStop(0, `rgba(6,5,7,${a})`); q.addColorStop(1, 'rgba(6,5,7,0)'); return q; }; g.fillStyle = gr(CW - 60, 120, 620, .8); g.fillRect(0, 0, CW, CH);
  if (A.fr) g.drawImage(cut, 0, 0);
  /* 名前：生き物の前、人間のうしろ */ const col = A.nm, z = Math.min(150, (A.nh || 540) / Math.max(...col.map(s => s.length))); g.textAlign = 'center'; col.forEach((s, j) => [...s].forEach((ch, i) => { const sm_ = 'ァィゥェォャュョッ'.includes(ch), x = CW - 58 - z * .5 - j * z * 1.04 + (sm_ ? z * .1 : 0), y = 62 + z * (.86 + i * .985 + j * .12) - (sm_ ? z * .1 : 0); g.font = `900 ${z}px ${AFN}`; g.lineJoin = 'round'; g.strokeStyle = '#070608'; g.lineWidth = z * .16; g.strokeText(ch, x, y); const q = g.createLinearGradient(0, y - z * .8, 0, y + z * .1); q.addColorStop(0, '#ffffff'); q.addColorStop(.55, '#ffffff'); q.addColorStop(1, '#ffd9cd'); g.fillStyle = q; g.fillText(ch, x, y); })); g.textAlign = 'left';
  if (!A.fr) g.drawImage(cut, 0, 0);
  /* 下：決め台詞と力 */ g.save(); g.translate(CW - 240, CH - 90); g.scale(1, .62); g.fillStyle = gr(0, 0, 520, .97); g.fillRect(-CW, -CH, CW * 2, CH * 2); g.restore(); const q0 = g.createLinearGradient(0, CH - 190, 0, CH); q0.addColorStop(0, 'rgba(6,5,7,0)'); q0.addColorStop(1, 'rgba(6,5,7,.9)'); g.fillStyle = q0; g.fillRect(0, CH - 190, CW, 190);
  const R = CW - 58, T = (s, x, y, f, col, al = 'left', st = 0) => { g.textAlign = al; g.font = f; if (st) { g.lineJoin = 'round'; g.strokeStyle = '#070608'; g.lineWidth = st; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); const w = g.measureText(s).width; g.textAlign = 'left'; return w; }, Fz = n => `900 ${n}px "Zen Kaku Gothic New",sans-serif`; const Y = 1150; A.q.forEach((s, i) => T(s, R + (/[。、]$/.test(s) ? 34 : 0), Y + (i + 2 - A.q.length) * 92, `900 82px ${AFN}`, '#fff', 'right', 16));
  const go_ = g.createLinearGradient(R - 330, 0, R, 0); go_.addColorStop(0, '#c8922a'); go_.addColorStop(.5, '#fff3c4'); go_.addColorStop(1, '#d9a334'); T('★'.repeat(L.star), R, Y - 98 + (2 - A.q.length) * 92, Fz(46), go_, 'right', 10);
  const N_ = ['力', '速さ', '守り', 'しぶとさ'], bw = 104; N_.forEach((s, i) => { const x = R - (4 - i) * (bw + 18) + 18, y = Y + 136; T(s, x, y, Fz(21), '#e9e4dc', 'left', 6); for (let j = 0; j < 5; j++) { g.fillStyle = j < L.st[i] ? L.co : 'rgba(255,255,255,.2)'; g.beginPath(); const u = x + j * 21; g.moveTo(u + 5, y + 10); g.lineTo(u + 19, y + 10); g.lineTo(u + 14, y + 24); g.lineTo(u, y + 24); g.fill(); } });
  /* わく：細い箔 */ const fo = g.createLinearGradient(0, 0, CW, CH), F = FOIL[L.star]; for (let i = 0; i < 13; i++) fo.addColorStop(i / 12, F[i % (F.length - (L.star === 6 ? 0 : 1))]); g.fillStyle = '#070608'; g.fillRect(0, CH - 42, CW, 42); T('メタモルフォーマーズ', 34, CH - 15, `900 25px ${AFN}`, '#fff'); T(`${NO(L.id)}/${ALL}　${L.type}型`, CW / 2 + 10, CH - 15, Fz(21), L.co, 'center'); T('red-freegames.github.io/metamorphormers', CW - 34, CH - 15, Fz(19), '#cfc8bd', 'right'); g.lineWidth = 12; g.strokeStyle = fo; g.strokeRect(6, 6, CW - 12, CH - 12); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeRect(13, 13, CW - 26, CH - 26); c.cut = A.fr ? null : cut; return c;
}
