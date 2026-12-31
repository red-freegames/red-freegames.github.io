'use strict';
/* 漫画版（試作）：絵は1枚ずつの画像。動かすのは「コマの登場・寄り・ゆれ」だけ。毎秒の描きなおしをしないので軽い */
const $ = i => document.getElementById(i), INK = '#100d0b', RED = '#ff4a28', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const KEYS = ['hand', 'fist', 'eyeman', 'half', 'hunch', 'burst', 'eye', 'face', 'back', 'wind', 'punch', 'win', 'card', 'beast', 'foe', 'foefar', 'foeface', 'foehit', 'foeburst'], IM = {};
/* 音を合成できない端末でも止まらないように */
const play = n => { if (DB.mute || !n || !AC) return; try { SND[n](); } catch (e) {} };

/* ---- 背景：集中線・流線・トーン ---- 中心 c（0〜1）、座標は紙の全体 */
const BG = {
  focus(g, w, h, [cx, cy], { ink = INK, pa = '#fff', n = 150, r = .3, seed = 0 } = {}) { g.fillStyle = pa; g.fillRect(0, 0, w, h); g.fillStyle = ink; const x = cx * w, y = cy * h, R = Math.hypot(w, h); for (let i = 0; i < n; i++) { const a = (i + rnd(i + seed) * .9) / n * 6.2832, e = r * w * (1 + rnd(i * 3 + seed) * .9), k = .004 + rnd(i * 7 + seed) * .016; g.beginPath(); g.moveTo(x + Math.cos(a) * e, y + Math.sin(a) * e); g.lineTo(x + Math.cos(a - k) * R, y + Math.sin(a - k) * R); g.lineTo(x + Math.cos(a + k) * R, y + Math.sin(a + k) * R); g.fill(); } },
  speed(g, w, h, c, { ink = INK, pa = '#fff', n = 120, an = -.2, seed = 0 } = {}) { g.fillStyle = pa; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(an); g.fillStyle = ink; const R = Math.hypot(w, h); for (let i = 0; i < n; i++) { const y = (rnd(i + seed) - .5) * R, l = R * (.25 + rnd(i * 3 + seed) * .7), x = -R / 2 + rnd(i * 5 + seed) * R * .5, t = w * (.0015 + rnd(i * 9 + seed) ** 3 * .012); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - t); g.lineTo(x + l, y + t); g.fill(); } g.restore(); },
  /* 上から下へ薄くなるトーン */
  tone(g, w, h, c, { ink = INK, pa = '#fff', a = .55, b = 0, p = 1 } = {}) { g.fillStyle = pa; g.fillRect(0, 0, w, h); g.fillStyle = ink; const s = w / 62 * p; for (let j = 0; j * s * .5 < h + s; j++) for (let i = -1; i * s < w + s; i++) { const y = j * s * .5, v = a + (b - a) * y / h, r = Math.sqrt(Math.max(0, v) / Math.PI) * s * .7; if (r > .3) { g.beginPath(); g.arc(i * s + (j % 2 ? s / 2 : 0), y, r, 0, 7); g.fill(); } } },
  fill(g, w, h, c, { pa = '#fff' } = {}) { g.fillStyle = pa; g.fillRect(0, 0, w, h); },
  /* 砂漠 */
  sand(g, w, h, [cx, cy], { a = .5, sun = 1, hy = .7 } = {}) { BG.tone(g, w, h * hy, 0, { a, b: .02 }); if (sun) { g.fillStyle = '#fff'; g.beginPath(); g.arc(cx * w, cy * h, w * .24, 0, 7); g.fill(); g.lineWidth = w * .005; g.strokeStyle = INK; g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, h * hy); for (let i = 0; i <= 20; i++) g.lineTo(w * i / 20, h * (hy + Math.sin(i * .7) * .008)); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.lineWidth = w * .006; g.strokeStyle = INK; g.stroke(); g.lineWidth = w * .003; for (let i = 0; i < 16; i++) { const y = h * (hy + .03 + (1 - hy) * rnd(i)), x = w * rnd(i + 9), l = w * (.1 + rnd(i + 4) * .25); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - w * .012, x + l, y); g.stroke(); } },
  /* 泡 */
  bub(g, w, h, [cx, cy]) { BG.focus(g, w, h, [cx, cy], { ink: '#fff', pa: INK, n: 90, r: .34, seed: 5 }); const o = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = Math.max(1, r * .07); g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x, y, r * .78, 3.5, 4.6); g.lineWidth = r * .1; g.lineCap = 'round'; g.stroke(); }; const R = w * .1; for (let i = 0; i < 34; i++) { const a = rnd(i) * 6.28, d = w * (.08 + rnd(i + 5) * .4); o(cx * w + Math.cos(a) * d, cy * h + Math.sin(a) * d * .5, w * (.006 + rnd(i + 8) * .028)); } o(cx * w, cy * h, R); }
};

/* ---- 原稿 ---- 座標は紙の横・縦を100とする。p=コマの形、bg=[背景,中心,設定]、art=[絵,中心x,中心y,幅,高さ]、tx=描き文字 [文字,x,y,大きさ,傾き,{たて,色}] */
const G = 1.6; /* コマのすきま */
const PG = [
  { hold: 1, ps: [
    { p: [[0, 0], [100, 0], [100, 24], [0, 29]], bg: ['tone', 0, { a: .5, b: .1 }], art: ['eyeman', 50, 14, 112, 30], in: 'right', cue: 'heart', tx: [['ドクン', 85, 4, 11, 8, { v: 1 }]] },
    { p: [[0, 29 + G], [100, 24 + G], [100, 100], [0, 100]], bg: ['focus', [.42, .56], { r: .36 }], art: ['hand', 52, 63, 150, 78], sk: 1, in: 'left', at: 700, cue: 'heart' }] },
  { ps: [
    { p: [[0, 0], [100, 0], [100, 38], [0, 46]], bg: ['speed', 0, { an: 1.2 }], art: ['half', 44, 0, 104, 48, 1], in: 'slam', cue: 'crack', shake: 1, tx: [['バキッ', 80, 5, 15, 10, { v: 1 }]] },
    { p: [[0, 46 + G], [100, 38 + G], [100, 55], [0, 60]], bg: ['fill', 0, { pa: INK }], art: ['eye', 50, 50, 118, 20], in: 'right', at: 620, cue: 'heart', tx: [['ギロッ', 8, 53, 9, -8]] },
    { p: [[0, 60 + G], [100, 55 + G], [100, 100], [0, 100]], bg: ['focus', [.5, .8], { ink: '#fff', pa: INK, r: .3 }], art: ['hunch', 54, 57, 112, 46, 1], in: 'left', at: 1250, cue: 'wave', shake: 1, tx: [['ゴゴゴ', 9, 64, 14, -6, { v: 1, w: 1 }]] }] },
  { ps: [
    { p: [[0, 0], [100, 0], [100, 100], [0, 100]], bg: ['focus', [.5, .38], { r: .4, n: 190 }], art: ['burst', 50, 52, 128, 100], hard: 1, in: 'slam', cue: 'awake', flash: 1, shake: 1, tx: [['ドンッ', 5, 73, 25, -9, { c: RED }], ['モンハナシャコ', 84, 4, 9.5, 0, { v: 1, f: 'd', d: 500 }]] }] },
  { ps: [
    { p: [[0, 0], [58, 0], [50, 44], [0, 44]], bg: ['sand', [.3, .16], { hy: .36 }], art: ['foefar', 27, 24, 34, 40], in: 'right', cue: 'step', shake: 1, tx: [['ズン…', 4, 34, 11, -4]] },
    { p: [[58 + G * 1.4, 0], [100, 0], [100, 44], [50 + G * 1.4, 44]], bg: ['fill', 0, { pa: INK }], art: ['foeface', 74, 26, 96, 34], in: 'left', at: 700, cue: 'step', tx: [['ギギ…', 88, 3, 8, 6, { v: 1, w: 1 }]] },
    { p: [[0, 44 + G], [100, 44 + G], [100, 100], [0, 100]], bg: ['speed', 0, { an: 1.35, n: 170 }], art: ['foe', 50, 76, 108, 64], in: 'slam', at: 1450, cue: 'wind', shake: 1, tx: [['ゴォッ', 82, 52, 17, 8, { v: 1 }]] }] },
  { ps: [
    { p: [[0, 0], [100, 0], [100, 36], [0, 42]], bg: ['sand', [.75, .14], { hy: .3 }], art: ['back', 32, 25, 70, 48], in: 'right', cue: 'slide', tx: [['ザッ', 72, 25, 14, -6]] },
    { p: [[0, 42 + G], [100, 36 + G], [100, 51], [0, 55]], bg: ['focus', [.5, .47], { r: .5, n: 120 }], art: ['face', 47, 43.5, 170, 30], in: 'left', at: 650 },
    { p: [[0, 55 + G], [100, 51 + G], [100, 100], [0, 100]], bg: ['focus', [.2, .72], { ink: '#fff', pa: INK, r: .26 }], art: ['wind', 47, 79, 118, 54], in: 'slam', at: 1200, cue: 'charge', tx: [['ギリ…', 84, 58, 13, 6, { v: 1, w: 1 }]] }] },
  { ps: [
    { p: [[0, 0], [100, 0], [100, 100], [0, 100]], bg: ['focus', [.55, .52], { r: .34, n: 240 }], art: ['punch', 50, 50, 118, 102], hard: 1, in: 'slam', cue: 'hit', flash: 1, shake: 1, tx: [['ッ！！', 6, 76, 30, -10, { c: RED }]] }] },
  { ps: [
    { p: [[0, 0], [100, 0], [100, 33], [0, 28]], bg: ['speed', 0, { ink: '#fff', pa: INK, an: .1 }], art: ['foehit', 50, 20, 118, 52], in: 'slam', shake: 1 },
    { p: [[0, 28 + G], [100, 33 + G], [100, 49], [0, 53]], bg: ['bub', [.5, .41]], in: 'fade', at: 700, cue: 'bubble', tx: [['ブクッ', 7, 39, 10, -4, { w: 1 }]] },
    { p: [[0, 53 + G], [100, 49 + G], [100, 100], [0, 100]], bg: ['focus', [.5, .76], { r: .2, n: 200 }], art: ['foeburst', 50, 77, 100, 58], hard: 1, in: 'slam', at: 1650, cue: 'boom', flash: 1, shake: 1, tx: [['バァァン', 4, 82, 21, -7, { c: RED }]] }] },
  { ps: [
    { p: [[0, 0], [100, 0], [100, 100], [0, 100]], bg: ['sand', [.5, .34], { hy: .74, a: .42 }], art: ['win', 40, 58, 118, 92], in: 'fade', cue: 'wind', say: 1 }] }
];
const SAY = ['見えたか？', 'いまの一発。'];

/* ---- 組む ---- */
let two = false, PW = 0, PH = 0, at = -1, sh = -1, TM = [], EL = [];
const NS = 'http://www.w3.org/2000/svg', FF = { d: '"Dela Gothic One",sans-serif', s: '"Reggae One","Dela Gothic One",sans-serif' };
function letters(sv, [s, x, y, z, r = 0, o = {}]) {
  const H = PH / PW * 100, g = document.createElementNS(NS, 'g'), a = [...s], k = document.createElementNS(NS, 'g'); if (H < 145) z *= H / 145; k.setAttribute('transform', `translate(${x} ${y / 100 * H}) rotate(${r})`); g.setAttribute('class', 'tx'); g.style.animationDelay = (o.d || 90) + 'ms'; k.append(g); let q = 0;
  for (const [c, w, st] of [[o.w ? INK : '#fff', .34, 1], [o.c || (o.w ? '#fff' : INK), 0, 0]]) { q = 0; a.forEach((ch, i) => { const t = document.createElementNS(NS, 'text'), e = o.f ? z : z * (1 + (i % 2 ? .08 : 0) + i * .05), sm = 'ッァィゥェォャュョ'.includes(ch) ? .72 : 1; t.textContent = ch; t.setAttribute('font-size', e * sm); t.setAttribute('font-family', FF[o.f || 's']); if (o.v) { const tr = 'ー…'.includes(ch) ? `rotate(90 ${e / 2} ${q + e * .5})` : ''; t.setAttribute('x', sm < 1 ? e * .26 : 0); t.setAttribute('y', q + e * .88 * sm); if (tr) { t.setAttribute('y', q + e * .88); t.setAttribute('transform', tr); } q += e * (sm < 1 ? .8 : 1.0); } else { t.setAttribute('x', q); t.setAttribute('y', e * .88); q += e * .92 * (sm < 1 ? .82 : 1); } t.setAttribute('fill', c); if (st) { t.setAttribute('stroke', c); t.setAttribute('stroke-width', e * w); t.setAttribute('stroke-linejoin', 'round'); } g.append(t); }); } sv.append(k);
}
/* ふきだし：たて書きの決め台詞 */
function speech(sv) { const H = PH / PW * 100, g = document.createElementNS(NS, 'g'), z = Math.min(7.6, H / 20), cx = 80, cy = H * .27, rx = z * 1.95, ry = z * 4.4; g.setAttribute('class', 'tx'); g.style.animationDelay = '800ms'; const e = document.createElementNS(NS, 'path'); e.setAttribute('d', `M${cx - rx} ${cy} A${rx} ${ry} 0 1 1 ${cx - rx * .35} ${cy + ry * .937} L${cx - rx * 1.5} ${cy + ry * 1.12} L${cx - rx * .8} ${cy + ry * .6} A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}Z`); e.setAttribute('fill', '#fff'); e.setAttribute('stroke', INK); e.setAttribute('stroke-width', .8); e.setAttribute('stroke-linejoin', 'round'); g.append(e); SAY.forEach((s, j) => [...s].forEach((c, i) => { const t = document.createElementNS(NS, 'text'); t.textContent = c; const o = c === '。' ? z * .58 : 0; t.setAttribute('x', cx + (j ? -z * 1.12 : z * .12) + o); t.setAttribute('y', cy - z * 2.55 + (i + j * .35) * z * 1.03 - o * .9); t.setAttribute('font-size', z); t.setAttribute('font-family', FF.d); t.setAttribute('fill', INK); g.append(t); })); sv.append(g); }
function build(n) {
  const P = PG[n], el = document.createElement('div'); el.className = 'pg'; el.style.width = PW + 'px'; el.style.height = PH + 'px'; const d = Math.min(devicePixelRatio || 1, 2); el.pw = P.ps.map(q => {
    const w = document.createElement('div'); w.className = 'pw ' + q.in; const b = document.createElement('div'); b.className = 'pn'; b.style.clipPath = 'polygon(' + q.p.map(c => c[0] + '% ' + c[1] + '%').join(',') + ')'; const [k, c, o] = q.bg, flick = !calm && (k === 'focus' || k === 'speed');
    for (let i = 0; i < (flick ? 2 : 1); i++) { const v = document.createElement('canvas'); v.width = PW * d; v.height = PH * d; const g = v.getContext('2d'); BG[k](g, v.width, v.height, c || [.5, .5], { ...o, seed: i * 50 }); if (i) v.className = 'l2'; b.append(v); if (i) v.style.opacity = 0; }
    if (q.art) { const cm = document.createElement('div'); cm.className = 'cam' + (q.hard ? ' hard' : '') + (q.sk ? ' sk' : ''); cm.style.transformOrigin = q.art[1] + '% ' + q.art[2] + '%'; const [id, x, y, aw, ah, tp] = q.art, put = id => { const m = new Image(); m.src = IM[id].src; m.alt = ''; const ar = IM[id].naturalWidth / IM[id].naturalHeight, W = Math.max(aw / 100 * PW, ah / 100 * PH * ar); m.style.width = W + 'px'; m.style.left = x / 100 * PW - W / 2 + 'px'; m.style.top = y / 100 * PH - (tp ? 0 : W / ar / 2) + 'px'; cm.append(m); return m; }; w.a = put(id); if (P.hold && q.sk) { w.b = put('fist'); w.b.style.visibility = 'hidden'; } b.append(cm); }
    const s = document.createElementNS(NS, 'svg'), H = PH / PW * 100; s.setAttribute('viewBox', `0 0 100 ${H}`); const l = document.createElementNS(NS, 'polygon'); l.setAttribute('points', q.p.map(c => c[0] + ',' + c[1] / 100 * H).join(' ')); l.setAttribute('fill', 'none'); l.setAttribute('stroke', INK); l.setAttribute('stroke-width', 1.1); s.append(l); (q.tx || []).forEach(t => letters(s, t)); if (q.say) speech(s); w.append(b, s); el.append(w); return w; });
  if (P.hold) { const h = document.createElement('button'); h.type = 'button'; h.id = 'hb'; h.innerHTML = '<i></i><span>長押しで覚醒</span>'; h.hidden = true; el.append(h); holdOn(h, el); } return el;
}
/* 長押し：離すと戻る */
function holdOn(b, el) { let q = 0, on = 0, last = 0, raf = 0, done = 0; const f = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; const was = q; q = Math.max(0, Math.min(1, q + (on ? dt / 1.5 : -dt * 2))); b.style.setProperty('--q', q); const w = el.pw[1]; if (was < .5 && q >= .5) { w.a.style.visibility = 'hidden'; w.b.style.visibility = ''; play('crack'); blink(); shake(el); } if (was >= .5 && q < .5) { w.a.style.visibility = ''; w.b.style.visibility = 'hidden'; } if (q >= 1 && !done) { done = 1; b.hidden = true; el.classList.remove('hold'); go(1); return; } raf = on || q > 0 ? requestAnimationFrame(f) : 0; }; const dn = e => { if (e.repeat) return; e.preventDefault(); e.stopPropagation(); wake(); if (on) return; on = 1; el.classList.add('hold'); play('charge'); last = performance.now(); if (!raf) raf = requestAnimationFrame(f); }, up = () => { on = 0; el.classList.remove('hold'); }; b.addEventListener('pointerdown', dn); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') dn(e); }); b.addEventListener('keyup', up); b.addEventListener('contextmenu', e => e.preventDefault()); b.onclick = e => e.stopPropagation(); }

const later = (f, t) => TM.push(setTimeout(f, t)), stopT = () => { TM.forEach(clearTimeout); TM = []; }, blink = () => { if (calm) return; const f = $('fl'); f.className = ''; void f.offsetWidth; f.className = 'go'; }, shake = el => { if (calm) return; el.classList.remove('sh'); void el.offsetWidth; el.classList.add('sh'); };
const fit = () => { const w = innerWidth, h = innerHeight; two = w > h * 1.15; if (two) { PH = h; PW = Math.floor(Math.min(h * .7, w / 2)); } else { PW = Math.min(w, h * .72); PH = Math.min(h, PW / .46); } PW = Math.round(PW); PH = Math.round(PH); };
/* n ページ目を出す。quiet=動かさずに全部 */
function go(n, quiet) {
  stopT(); if (n >= PG.length) return end(); at = n; $('mu').hidden = !two; const bk = $('bk'), s = two ? n - n % 2 : n, sm = bk.firstChild && sh === s && !quiet; if (!sm) { bk.textContent = ''; EL = []; for (let i = s; i < Math.min(PG.length, s + (two ? 2 : 1)); i++) { const e = build(i); EL[i] = e; bk.append(e); if (i < n) e.pw.forEach(w => w.classList.add('on')); } sh = s; }
  const el = EL[n]; $('nx') && $('nx').remove(); const P = PG[n]; let last = 0; P.ps.forEach((q, i) => { const f = () => { el.pw[i].classList.add('on'); if (quiet) return; play(q.cue); if (q.flash) blink(); if (q.shake) shake(el); }; if (quiet) f(); else if (!q.at) f(); else later(f, q.at); last = Math.max(last, q.at || 0); }); el.done = 0; quiet ? ready() : later(ready, last + (P.ps[0].say ? 1500 : 650));
}
function ready() { const el = EL[at], P = PG[at]; if (!el || el.done) return; el.done = 1; if (P.hold) { el.querySelector('#hb').hidden = false; return; } const n = document.createElement('div'); n.id = 'nx'; n.textContent = '◀ タップでめくる'; el.append(n); }
function tap() { if (at < 0) return; const el = EL[at]; if (!el.done) { stopT(); el.pw.forEach(w => w.classList.add('on')); ready(); return; } if (!PG[at].hold) go(at + 1); }

/* ---- カード ---- */
let card = null;
function draw() {
  if (card) return card; const c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1350, g = c.getContext('2d'), M = 30; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.moveTo(M + 60, M); g.lineTo(W - M, M); g.lineTo(W - M, H - M - 60); g.lineTo(W - M - 60, H - M); g.lineTo(M, H - M); g.lineTo(M, M + 60); g.closePath(); g.save(); g.clip();
  const b = document.createElement('canvas'); b.width = W; b.height = H; BG.focus(b.getContext('2d'), W, H, [.46, .42], { ink: '#d92f10', pa: RED, r: .3, n: 130 }); g.drawImage(b, 0, 0); const B = document.createElement('canvas'); B.width = W; B.height = H; const q = B.getContext('2d'); q.drawImage(IM.beast, 0, 0, W, H); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(16,13,11,.8)'; q.fillRect(0, 0, W, H); g.drawImage(B, 90, -120, W * 1.12, H * 1.12); g.drawImage(IM.card, -50, 62, W, H);
  const T = (s, x, y, z, f, col, st, mw) => { g.font = `${f === 'k' ? 900 : 400} ${z}px ${f === 'k' ? '"Zen Kaku Gothic New",sans-serif' : FF.d}`; if (mw) { const w = g.measureText(s).width; if (w > mw) g.font = `400 ${z * mw / w}px ${FF.d}`; } g.lineJoin = 'round'; if (st) { g.strokeStyle = st; g.lineWidth = z * .26; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
  g.fillStyle = INK; g.beginPath(); g.moveTo(0, 1090); g.lineTo(W, 1030); g.lineTo(W, H); g.lineTo(0, H); g.fill(); [...'モンハナシャコ'].forEach((ch, i) => { const z = 118; g.textAlign = 'center'; T(ch, W - 120 + (ch === 'ャ' ? 14 : 0), 160 + i * z, z, 'd', '#fff', INK); }); g.textAlign = 'left'; T('★★★★★', M + 74, M + 72, 48, 'k', '#fff', INK); T('打撃型', M + 40, M + 128, 38, 'd', '#fff', INK); T('「' + SAY[0] + '　' + SAY[1] + '」', M + 14, 1162, 80, 'd', '#fff', 0, W - M * 2 - 40);
  ['力', '速さ', '守り', 'しぶとさ'].forEach((s, i) => { const x = M + 40 + i * 245; T(s, x, 1218, 30, 'k', '#fff'); for (let j = 0; j < 5; j++) { g.fillStyle = j < ST[i] ? RED : '#4a433b'; g.fillRect(x + j * 43, 1232, 38, 22); } }); g.fillStyle = '#fff'; g.fillRect(0, 1270, W, 60); T('メタモルフォーマーズ', M + 34, 1312, 42, 'd', INK); g.restore(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.restore(); return card = c;
}
const ST = [5, 5, 3, 2];
function end() { at = -1; $('mu').hidden = innerWidth < 900; $('bk').hidden = true; try { $('ci').src = draw().toDataURL('image/png'); } catch (e) { $('ci').replaceWith(Object.assign(card, { id: 'ci' })); card.style.cssText = 'width:100%;max-width:430px'; } $('en').hidden = false; $('en').scrollTop = 0; play('star5'); $('ag').focus({ preventScroll: true }); }
function start() { wake(); $('co').hidden = $('en').hidden = true; $('bk').hidden = false; sh = -1; go(0); }

const cover = () => { const a = $('ca'); a.textContent = ''; const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; BG.focus(c.getContext('2d'), c.width, c.height, [.5, .36], { ink: '#fff', pa: RED, r: Math.max(.2, .34 * innerHeight / innerWidth * .7), n: 90 }); a.append(c); if (IM.burst && IM.burst.complete) { const m = new Image(); m.src = IM.burst.src; m.alt = ''; a.append(m); } };
$('go').onclick = $('ag').onclick = start; $('bk').addEventListener('pointerdown', e => { if (e.button === 0 && !e.target.closest('#hb')) { wake(); tap(); } });
addEventListener('keydown', e => { if (at >= 0 && !PG[at].hold && !e.repeat && ['Enter', ' ', 'ArrowLeft'].includes(e.key) && e.target !== $('mu')) { e.preventDefault(); tap(); } });
const mu = () => { $('mu').textContent = DB.mute ? '音 オフ' : '音 オン'; }; $('mu').onclick = () => { DB.mute = !DB.mute; if (DB.mute) { AC && AC.suspend(); } else { wake(); AC && AC.resume(); } save(); mu(); }; mu();
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const o = PW + 'x' + PH; fit(); if (!$('co').hidden) cover(); if (at >= 0 && o !== PW + 'x' + PH) { sh = -1; go(at, 1); } }, 120); });
fit(); cover(); let ok = 0; const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('400 40px "Dela Gothic One"', 'メタモルフォーマーズ見えたか？いまの一発。シャコハナン打撃型長押しで覚醒'), document.fonts.load('400 40px "Reggae One"', 'ドクンバキッギロゴズ…ォザリブァ！')]).catch(() => 0), new Promise(f => setTimeout(f, 3000))]) : 0;
Promise.all(KEYS.map(k => new Promise((f, ng) => { const m = IM[k] = new Image(); m.onload = () => { $('li').style.transform = `scaleX(${++ok / KEYS.length})`; if (k === 'burst') cover(); f(); }; m.onerror = ng; m.src = k + '.webp'; }))).then(() => fonts).then(() => { $('lb').hidden = true; $('gt').textContent = '漫画版を読む'; $('go').disabled = false; }, () => { $('gt').textContent = '読みこめませんでした。開きなおしてください'; });
