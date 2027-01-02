'use strict';
/* 流れ：題名 → 地域 → こはくのガチャ → 長押しで覚醒 → 戦い → 結果 */
const $ = i => document.getElementById(i), SITE = 'https://red-freegames.github.io/metamorphose-collection/', TEST = !!window.TESTPLAY, ALL = INDEX.length;
const track = (n, p) => { try { window.gtag && gtag('event', n, p || {}); } catch (e) {} };
let M = null, CUR = null, FROM = ''; const SC = ['ti', 'ma', 'ga', 'cd', 'cu', 're', 'zk', 'tt', 'tv'];
const show = (id, o = {}) => { SC.forEach(s => { $(s).hidden = s !== id; }); $('home').hidden = !(o.home); $('mute').hidden = !!(o.skip || o.none); $('skip').hidden = !o.skip; $('fx').textContent = ''; };
const mode = (k, upd, o = {}) => { M = { k, t: 0, upd, i: 0, ...o }; clean(); };
const word = (s, x, y, z, r, l = .95) => { const e = document.createElement('span'); e.textContent = s; const w = Math.min(innerWidth, innerHeight * .8); e.style.cssText = `left:${x}%;top:${y}%;font-size:${Math.min(z * w / 100, innerWidth * .9 / s.length)}px;--r:${r}deg;--l:${l}s`; $('fx').append(e); setTimeout(() => e.remove(), l * 1000 + 60); };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const nFound = () => INDEX.filter(l => DB.found[l.id]).length;
const FIRST13 = INDEX.slice(0, 13).map(l => l.id), got13 = () => FIRST13.every(id => DB.found[id]);
/* 生き物だけの絵。無ければ、カードの絵から生き物の部分を切り出し、ふちをぼかして出す */
const CRE = {}, CREV = {};
const creLoad = l => CREV[l.id] && texLoad(CREV[l.id].n) && CRE[l.id] || CRE[l.id] || (CRE[l.id] = texLoad(l.id + '-c').then(() => CREV[l.id] = { n: l.id + '-c' }).catch(() => texLoad(l.id).then(() => CREV[l.id] = { n: l.id, uv: l.cr || [0, 0, .6, .45], feather: .34 })));
const creDrop = n => { const id = n.replace(/-c$/, ''); if (CREV[id] && CREV[id].n === n) { delete CRE[id]; delete CREV[id]; } };
const sprCre = (l, x, y, z, h, o = {}) => { const c = CREV[l.id]; if (c) spr(c.n, x, y, z, c.uv ? h * Math.min(1, 1.25 * (c.uv[3] - c.uv[1]) / (c.uv[2] - c.uv[0])) : h, { ...o, uv: c.uv, feather: c.feather || 0 }); };
const hideAll = () => { arQ.visible = false; };

/* ---- 題名 ---- 横長は題名の絵、縦長は人物の絵 */
const HERO = 'shako', wide = () => cam.aspect > 1; function title() {
  hideAll(); show('ti'); $('ti').scrollTop = 0; $('tz').textContent = `図鑑　${nFound()} / ${ALL}`;
  for (const n of ['amber1', 'amber2', 'amber3', 'bg-' + DB.reg, wide() ? 'title' : 'title-v']) texLoad(n).catch(() => 0);
  mode('title', t => {
    clean(); U.uT.value = t; arQ.visible = false; setCam(calm ? 0 : Math.sin(t * .3) * .12, 0, 6, 0, 0, 0);
    if (wide()) { if (has('title')) back('title', { z: 0, k: 1.06, li: 1.1 }); else texLoad('title').catch(() => 0); }
    else if (has('title-v')) back('title-v', { z: 0, k: 1.03, li: 1.02 }); // スマホの題名の絵。文字は上、ボタンは下に重なる
    else if (artOk(HERO)) { const p = Math.sin(t * .35) * .5 + .5; artView(HERO, .5, .54, 1.04 - p * .03, { h: .86, tl: sway(t, .022), rv: t < 1.1 ? .02 + ei(K(t, .15, 1.1)) * 1.5 : 2, gn: 1.15 }); }
    else { texLoad('title-v').catch(() => 0); artLoad(HERO).catch(() => 0); }
    if (t < .3) post.dark = 1 - K(t, 0, .3); ember(t, '#ff6a40');
  });
}
/* 火の粉 */
const ember = (t, c, n = 26) => { for (let i = 0; i < n; i++) { const [w, h] = view(6), v = (rnd(i) + t * (.03 + rnd(i + 4) * .05)) % 1; FX.dot.add((rnd(i + 2) - .5) * w + Math.sin(t + i) * .1, (v - .5) * h, .1, .03 + rnd(i + 7) * .05, c, Math.sin(v * Math.PI) * .8); } };

/* ---- 地域 ---- */
$('rg').innerHTML = REG.map(r => `<button type="button" data-r="${r.id}">${r.n}<small>${r.d}</small></button>`).join(''); $('rg').classList.toggle('many', REG.length > 6);
const pool = r => INDEX.filter(l => r === 'all' || l.reg === r || l.reg === '*'); let RG = null, RGshow = [];
/* かくし生き物：その属性の生き物を全部見つけると出るようになる */
const hidOpen = h => INDEX.every(l => l.at !== h.at || DB.found[l.id]), hidWait = () => HID.some(h => hidOpen(h) && !DB.found[h.id]);
function pick(id, q) {
  RG = REG.find(r => r.id === id) || REG[0]; DB.reg = RG.id; save();
  for (const b of $('rg').children) { b.classList.toggle('on', b.dataset.r === RG.id); b.setAttribute('aria-pressed', b.dataset.r === RG.id); }
  const n = INDEX.filter(l => l.reg === RG.id), f = n.filter(l => DB.found[l.id]);
  $('rn').textContent = hidWait() ? 'こはくの奥で、見たことのないなにかが動いている……' : f.length === n.length ? (INDEX.some(l => l.reg === '*' && !DB.found[l.id]) ? 'この地域の生き物は見つけた。でも、まだなにかがいる……？' : 'この地域の生き物は、ぜんぶ見つけた。') : `見つけた生き物　${f.length} / ${n.length}`;
  /* 見せるのは数体だけ（未発見をまぜて、そのつど選ぶ）。絵も見せる分だけ読む */
  const sh = [...n].sort(() => Math.random() - .5);
  RGshow = [...sh.filter(l => !DB.found[l.id]).slice(0, 3), ...sh.filter(l => DB.found[l.id])].slice(0, 5);
  if (RGshow.length < Math.min(5, n.length)) RGshow = [...RGshow, ...sh.filter(l => !RGshow.includes(l))].slice(0, 5);
  RGshow.sort((a, b) => INDEX.indexOf(a) - INDEX.indexOf(b));
  texTrim(); texLoad('bg-' + RG.id).catch(() => 0); for (const l of RGshow) creLoad(l).catch(() => 0);
  if (!q) snd('pick'); if (M && M.k === 'map') M.t1 = M.t;
}
/* 板にかくれないところの真ん中 [x, y] と、使える [幅, 高さ] */
const free = el => { const [w, h] = view(6), r = el.getBoundingClientRect(), sd = r.width < innerWidth * .9 && r.height > innerHeight * .6; return sd ? [-w * r.width / innerWidth / 2, 0, w * (1 - r.width / innerWidth), h] : [0, h * (1 - r.top / innerHeight) / 2, w, h * r.top / innerHeight]; };
function map() {
  hideAll(); show('ma', { home: 1 }); let on = null, old = null, t0 = 0; mode('map', t => {
    clean(); arQ.visible = false; setCam(0, 0, 6, 0, 0, 0); const [x, y, w, h] = free($('ma').firstElementChild), n = 'bg-' + RG.id; if (n !== on && has(n)) { old = on; on = n; t0 = t; } const k = K(t, t0, t0 + .35); if (old && k < 1) back(old, { x, y }); if (on) back(on, { x, y, k: 1.3 - eo(k) * .08, al: k, li: 1.25 });
    const e = t - (M.t1 || 0), m = RGshow.length, z = Math.min(w * .36, h * .5, m > 3 ? w / (m * .78) : 9);
    RGshow.forEach((l, i) => { const q = eo(K(e, .1 + i * .08, .45 + i * .08)), kn = DB.found[l.id], px = x + (i - (m - 1) / 2) * z * .86; if (q > 0) { FX.dot.add(px, y - h * .06, -.1, z * .75, kn ? l.co : '#000000', .5 * q); sprCre(l, px, y - h * .06 - (1 - q) * .5 + (i % 2 ? .12 : 0) * z + Math.sin(t * 1.6 + i * 2) * .04, .1, z, { al: q, ry: Math.sin(t * .8 + i) * .22, ti: kn ? null : ['#ff4a28', .93] }); } });
  }); pick(DB.reg, 1);
}

/* ---- ガチャ ---- */
const ALT_P = 1 / 100; // 色違いの出る割合
/* ガチャの中身：その地域（'all' は全地域）の、まだ出ていない生き物から、どれも同じ確率で1体。ぜんぶそろったあとは、地域の全員から同じ確率。
   星で重みをつけたり、出やすさを途中で変えたりしない（星の高い生き物が最後に固まってしまうため） */
function draw1(r) {
  const H = HID.find(h => hidOpen(h) && !DB.found[h.id]); if (H) return H; // 属性がそろっていれば、かくし生き物が先に出る
  const A = pool(r), N = A.filter(l => !DB.found[l.id]), P = N.length ? N : [...A, ...HID.filter(h => DB.found[h.id])];
  return P[Math.floor(Math.random() * P.length)];
}
const AM = { 2: ['#e07d08', '#ffd25a'], 3: ['#c4183c', '#ff9c84'], 4: ['#1244c4', '#7fd4ff'], 5: ['#d99a00', '#fff3a0'], 6: ['#c89ae8', '#ffffff'] };
/* ガチャの時間割（秒）。PRE=割れる前の「ため」、BEAT=その間の鼓動、RV=割れてから正体が出るまで、ST0・STP=星がともる間 */
const RBW = ['#ff6b9a', '#ffe26b', '#6bffc0', '#6bb8ff', '#d07bff'], PRE = { 4: .55, 5: 1.5, 6: 2.7 }, BEAT = { 5: [.1, .6, 1], 6: [.2, .75, 1.2, 1.55, 1.85, 2.1] }, RV = { 2: .45, 3: .62, 4: 1, 5: 1.45, 6: 1.9 }, ST0 = .22, STP = { 2: .11, 3: .12, 4: .16, 5: .21, 6: .24 };
const say = (a, b) => { $('msg').hidden = !a; $('msg').children[0].textContent = a || ''; $('msg').children[1].textContent = b || ''; $('msg').children[1].hidden = !b; };
let WORLD = 0; // 全地域から引いているあいだ 1
function pull(r, force) {
  if (force) CUR = BY[force]; else { CUR = draw1(r); if (Math.random() < ALT_P) CUR = BY[CUR.id + '@']; DB.n++; save(); track('metamor_pull', { reg: r, id: CUR.id }); }
  WORLD = r === 'all' ? 1 : 0; if (WORLD) r = CUR.reg === '*' ? REG[Math.floor(Math.random() * REG.length)].id : CUR.reg; /* 背景は、出てきた生き物の地域 */
  FROM = r; const L0 = CUR, A2 = L0.star > 2 ? 'amber2-' + L0.star : 'amber2', BURST = 'burst' + L0.star;
  let ready = false; const ld = () => { Promise.all(['amber1', A2, 'amber3', BURST, 'bg-' + r].map(n => texLoad(n).catch(() => 0)).concat(creLoad(L0).catch(() => 0))).then(() => ready = true); };
  ZY = 0; snd('whoosh'); texTrim(); ld(); artLoad(L0.id).catch(() => 0);
  loadLife(L0.id).then(f => { if (CUR && CUR.id === f.id) CUR = f; const cd = $('cd'); if (!cd.hidden && CUR.id === f.id) cd.querySelector('.tx').textContent = f.real; }).catch(() => 0);
  const L = CUR;
  hideAll(); show('ga'); $('msg').className = ''; say(''); $('gs').className = 's' + L.star; $('gs').firstElementChild.textContent = $('gs').lastElementChild.textContent = ''; let n = 0, tt = -9, tp = null, tb = null, t0 = null; const hint = L.star > 3 && Math.random() < .5, brk = () => { tb = M.t; say(''); if (!M.q) { snd('smash'); if (L.star > 3) snd('boom'); } }; const k0 = AM[2], k1 = AM[L.star], bg = 'bg-' + r;
  mode('gacha', t => {
    clean(); arQ.visible = false; const wt = !ready; if (t0 == null) { if (wt) { if (t > .6) say('こはくを掘りだしています'); if (t > 6 && !M.ng) { M.ng = 1; ld(); } return; } t0 = t; say(''); }
    const a = t - t0, [vw, vh] = view(6), z = Math.min(vw * .92, vh * .56), S = L.star, F = calm ? .35 : 1, rb = S === 6 ? 1 : 0, c1 = i => S === 6 ? RBW[i % 5] : i % 3 ? k1[0] : k1[1]; if (tb == null) {
      /* 落ちてくる → 2回たたくと色が変わる → 3回目。星4から上は、割れる前に「ため」が入る */
      const p = tp == null ? -1 : t - tp, P_ = PRE[S], pk = p < 0 ? 0 : K(p, 0, P_), sh = Math.exp(-(t - tt) * 9), f = K(a, .05, .42), y = lerp(5, .25, ei(f)) + (f >= 1 ? Math.abs(Math.sin(K(a, .42, .8) * 3.14)) * .28 * (1 - pk) : 0) + Math.sin(t * 1.6) * .04;
      if (f >= 1 && !M.dr) { M.dr = 1; snd('drop'); snd('slam'); buzz(30); say('こはくをたたいて割る', 'あと3回'); }
      const c2 = n >= 2, hot = c2 && S > 2, g = hot ? [k1[0], k1[1]] : null, ld_ = a - .42, tr = pk * pk * .07 * F; /* ためのあいだの鼓動 */ let bt = 0; if (p >= 0) for (const b of BEAT[S] || []) if (p >= b) { bt = Math.exp(-(p - b) * 7); if (!(M.b >= b)) { M.b = b; snd('heart'); buzz(25); } }
      const hush = S === 6 && p > 2.3 ? K(p, 2.3, 2.45) : 0, X = (Math.sin(t * 70) * (sh * .09 + tr)) * (1 - hush), Y = y + Math.cos(t * 83) * tr * (1 - hush), zz = z * (1 + sh * .09 + bt * .1 + pk * .08 - hush * .16);
      const land = ld_ > 0 ? Math.exp(-ld_ * 8) : 0; setCam(0, 0, 6 - sh * .35 - pk * (S === 6 ? 1.1 : .6) + hush * .5, 0, 0, 0, (sh * .035 + land * .02 + pk * .012) * Math.sin(t * 60) * F);
      back(bg, { li: lerp(.45, .08, pk), bl: 2.5 }); const gl = hot ? [0, 0, 0, .3, .55, .85, 1][S] : n * .1; rays(0, Y, (gl * (.75 + sh * .8) + pk * (S - 3) * .55 + bt * .5) * (1 - hush), { co: hot ? k1[1] : k0[1], rb: hot ? rb : 0, sp: 1 + pk * 3, pl: S === 5 ? K(p, .5, P_) * .9 : 0, pw: .05 + pk * .05 });
      FX.dot.add(X, Y, -.2, zz * 1.1, c2 ? k1[0] : k0[0], (.55 + sh * .4 + bt * .3) * (1 - hush)); if (!c2) { spr('amber1', X, Y, 0, zz, { rz: Math.sin(t * 50) * sh * .06, li: 1.1 + n * .15 + sh * .5 }); sprCre(L, X, Y + .02, .02, z * .34, { ti: ['#120603', .96], ry: Math.sin(t * .7) * .3, al: .95 }); } else spr(A2, X, Y, 0, zz * 1.02, { rz: Math.sin(t * 50) * (sh * .07 + tr), li: (1.25 + sh * .6 + pk * .9 + bt * .7 - hush * 1.2) * (S === 6 ? .62 : 1) });
      /* 着地とひとたたきごとの、衝撃の輪と火花 */
      if (ld_ > 0 && ld_ < .6) { const r = ld_ / .6; ring(0, y - z * .3, .1, .4 + eo(r) * vw * .8, .16 * (1 - r), k0[1], 1 - r, 'z'); for (let i = 0; i < 26 * F; i++) { const an = rnd(i) * Math.PI, d = eo(r) * (1 + rnd(i + 3) * 2); FX.dot.add(Math.cos(an) * d, y - z * .34 + Math.sin(an) * d * .45, .3, .1 + rnd(i + 5) * .2, k0[1], .7 * (1 - r), 0); } }
      const e = t - tt; if (e < .6) { const r = e / .6, cc = hot ? k1[1] : k0[1]; ring(0, Y, .2, z * .3 + eo(r) * (1.6 + n * 1.2), (.1 + n * .05) * (1 - r), cc, 1 - r, 'z'); for (let i = 0; i < (20 + n * 16) * F; i++) { const d = sph(i + n * 9), s = eo(r) * (1.6 + rnd(i) * (1.4 + n)); FX.dot.add(d[0] * s, Y + d[1] * s, .5, .05 + rnd(i + 2) * .1, hot ? c1(i) : k0[1], 1 - r, 1); }
        for (let i = 0; i < 9 + n * 4; i++) { const d = sph(i + n * 5); spr('amber3', d[0] * (1 + e * 7), Y + d[1] * (1 + e * 6) - e * e * 8, .4 + e * 3, (.3 + n * .05) * (1 - r), { uv: SHARD[(i * 5 + n) % 12], rz: e * 9 + i, gr: g }); } if (e < .12) flash((.12 + n * .1) * (1 - e / .12), cc); post.zoom = .07 * n * Math.exp(-e * 12); }
      /* 予告：星4から上は、1回目のひびから色のついた光がもれることがある（うその予告は出さない） */
      if (hint && n === 1) for (let i = 0; i < 16; i++) { const an = i * 2.4, s = (t * .7 + rnd(i)) % 1; FX.dot.add(Math.cos(an) * s * z * .7, Y + Math.sin(an) * s * z * .7, .4, .06 + rnd(i) * .08, c1(i), (1 - s) * .95, 1); }
      if (hot && S === 4) for (let i = 0; i < (p >= 0 ? 5 : 2) * F; i++) { const sd = Math.floor(t * 13) * 7 + i * 31, an = rnd(sd) * TAU, l = z * (p >= 0 ? .9 : .62); if (rnd(sd + 3) < .45 + pk) bolt(V(Math.cos(an) * z * .3, Y + Math.sin(an) * z * .3, .4), V(Math.cos(an) * l, Y + Math.sin(an) * l, .4), .03 + pk * .03, i % 2 ? '#ffffff' : k1[1], sd, .5, .9, 8); }
      if (hot && S > 4) for (let i = 0; i < 26; i++) { const s = (t * (.25 + rnd(i) * .3) + rnd(i + 7)) % 1; FX.dot.add((rnd(i + 2) - .5) * vw, (s - .5) * vh, .4, .05 + rnd(i) * .09, c1(i), Math.sin(s * 3.14) * .9 * (1 - hush), 1); }
      if (p >= 0) { /* ため：光が吸いこまれ、まわりが暗くなる */
        if (S > 4) for (let i = 0; i < 80 * F; i++) { const s = (p * (.9 + rnd(i) * .7) + rnd(i + 4)) % 1, an = rnd(i + 1) * TAU + s * 1.6, r = (1 - s * s) * vh * .6; FX.dot.add(Math.cos(an) * r, Y + Math.sin(an) * r, .3, .05 + rnd(i + 6) * .11, c1(i), s * pk * 1.2 * (1 - hush), 1); }
        if (S === 6) { for (let j = 0; j < 3; j++) { const r = 1 - (p * .8 + j / 3) % 1; ring(0, Y, .1, z * .45 + r * vh * .55, .07 * r, RBW[(j * 2 + Math.floor(p * 2)) % 5], (1 - r) * .8 * pk * (1 - hush), 'z'); } if (p > .45 && !M.s1) { M.s1 = 1; $('msg').className = 'lo'; say('とんでもない力が、目を覚ます'); } if (hush && !M.s2) { M.s2 = 1; say(''); } post.sat = 1 - hush; post.dark = hush * .55; }
        post.lines = pk * .6 * (1 - hush); post.lc = S === 6 ? '#ffffff' : k1[1]; if (p > P_ - .1) flash(K(p, P_ - .1, P_)); if (p >= P_) brk(); }
      ember(t, hot ? k1[1] : k0[1], 14);
    } else {
      /* 割れる → 影と星の数 → 正体 */
      const q = t - tb, rv = RV[S] + (L.alt && S < 4 ? .3 : 0), e = q - rv, on = e >= 0, P = $('cd').hidden ? [0, 0, vw, vh] : free($('cd').firstElementChild); M.p = M.p ? M.p.map((v, i) => lerp(v, P[i], .14)) : P;
      const [x, y, w, h] = M.p, pop_ = on ? 1 + Math.exp(-e * 5) * Math.cos(e * 15) * .24 : .82 + eo(K(q, 0, rv)) * .1, s = Math.min(w * .98, h * .98) * (q < .16 ? q / .16 : 1) * pop_, sk = (Math.exp(-q * 5) + (on ? Math.exp(-e * 6) * (S > 3 ? 1 : .4) : 0)) * F; setCam(Math.sin(t * 71) * sk * .07, Math.cos(t * 63) * sk * .07, 6 - (on ? Math.exp(-e * 6) * .5 : K(q, 0, rv) * .35), 0, 0, 0, Math.sin(t * 57) * sk * .02);
      const dim = S > 3 && !on ? .18 : .55, keep = S > 4 ? .5 : S > 3 ? .3 : 0; back(bg, { li: dim, bl: 2 }); if (has(BURST)) back(BURST, { li: on ? 1.15 : .75, k: 1.35 + q * .12 + (on ? Math.exp(-e * 5) * .3 : 0), rz: S > 4 ? t * .03 : 0, al: Math.max(keep, 1 - K(on ? e : 0, .45, 1.7)) * ($('cd').hidden ? 1 : .8) });
      rays(x, y, on ? [0, 0, .2, .32, .5, .62, .68][S] * (1 + Math.exp(-e * 3.5) * 1.6) : .35 + S * .09, { co: k1[1], rb, pl: S > 4 && on ? Math.exp(-e * 2.6) * 1.3 : 0, pw: .12 + (on ? Math.exp(-e * 5) * .5 : 0), sp: 1.4 }); FX.dot.add(x, y, -.1, s * .95, on ? L.co : k1[1], .6);
      sprCre(L, x, y + Math.sin(t * 1.5) * .05, .1, s, { ry: Math.sin(t * .8) * .2, li: on ? 1.15 + Math.exp(-e * 5) * .8 : 1, ti: on ? ['#ffffff', 1 - K(e, .02, .28)] : ['#040306', .97] });
      if (q < 1.5) for (let i = 0; i < 34 + (S > 3 ? 14 : 0); i++) { const d = sph(i); spr('amber3', d[0] * (.8 + q * 9), d[1] * (.8 + q * 7) - q * q * 4, Math.abs(d[2]) * q * 6, .3 + rnd(i) * .6, { uv: SHARD[i % 12], rz: q * 5 + i, ry: q * 4 + i, gr: S > 2 ? k1 : null }); }
      for (const [v, m] of [[q, 1], [e, S > 3 ? 1.5 : 1]]) for (let j = 0; j < (S > 4 ? 3 : 2); j++) { const r = (v - j * .13) / .95; if (r > 0 && r < 1) ring(x, y, 0, .4 + eo(r) * 6 * m, .24 * (1 - r), c1(j * 2 + 1), 1 - r, 'z'); }
      if (on && e < 1.6) for (let i = 0; i < [0, 0, 24, 40, 64, 90, 120][S] * F; i++) { const d = sph(i), s = eo(e / 1.6) * (2.5 + rnd(i) * 4); FX.dot.add(x + d[0] * s, y + d[1] * s - e * e * .9, .6, .06 + rnd(i + 2) * .14, c1(i), 1 - e / 1.6, i % 3 ? 1 : 0); }
      if (on && S === 4 && e < .8) for (let i = 0; i < 6 * F; i++) { const sd = Math.floor(e * 14) * 7 + i * 31, an = i / 6 * TAU + rnd(sd); bolt(V(x, y, .2), V(x + Math.cos(an) * vh * .6, y + Math.sin(an) * vh * .6, .2), .06, i % 2 ? '#ffffff' : k1[1], sd, .6, 1 - e / .8, 10); }
      if (on && S > 4) for (let i = 0; i < (S === 6 ? 70 : 50) * F; i++) { const v = (rnd(i) + e * (.16 + rnd(i + 4) * .2)) % 1; FX.dot.add((rnd(i + 2) - .5) * vw + Math.sin(t * 1.5 + i) * .12, (.5 - v) * vh * 1.1, .7, .05 + rnd(i + 7) * .11, c1(i), Math.sin(v * 3.14) * (.55 + .45 * Math.sin(t * 9 + i * 2)), i % 4 ? 1 : 4); }
      /* 星が1つずつともる */
      while (M.sn < S && q > ST0 + M.sn * STP[S]) { const i = M.sn++, el = document.createElement('i'); el.textContent = '★'; $('gs').firstElementChild.append(el); if (!M.q) { snd('ping' + (i + (S > 4 ? 2 : 0))); if (i > 2) { snd('slam'); buzz(20); } } }
      if (on && !M.rv) { M.rv = 1; $('gs').classList.add('on'); $('gs').lastElementChild.textContent = RANK[S]; if (!M.q) { snd(S > 4 ? 'show' + S : 'star' + S); if (S === 4) snd('thunder'); buzz(S > 4 ? [60, 40, 160] : S > 3 ? [40, 30, 80] : 30); } }
      if (L.alt && e > .5 && !M.al) { M.al = 1; if (!M.q) { snd('star5'); buzz([40, 40, 90]); } word('色違い！', 50, 76, 17, -5, 1.3); }
      if (q < .35) flash(1 - K(q, .05, .35)); else if (on && e < .4) flash((S > 4 ? .95 : S > 3 ? .7 : .35) * (1 - e / .4), S === 5 ? '#fff3c0' : '#ffffff'); if (S === 6 && q > .1 && q < .32 && !calm) { post.manga = 1; post.inv = 1; post.fl[3] = 0; }
      post.lines = Math.max(1 - K(q, 0, 1), on ? (S > 4 ? 1 : .6) * (1 - K(e, .1, 1.1)) : S > 3 ? .35 : 0); post.lc = S > 2 ? k1[1] : '#ffffff'; post.zoom = Math.exp(-q * 7) * .18 + (on ? Math.exp(-e * 7) * (S > 3 ? .2 : .08) : 0); if (post.zoom < .01) post.zoom = 0; ember(t, L.co, 20);
      if (e > ([0, 0, 1, 1.05, 1.4, 1.9, 2.5][S] + (L.alt ? .7 : 0)) && !M.cd) { M.cd = 1; $('cd').hidden = false; $('ga').hidden = true; $('skip').hidden = true; $('mute').hidden = false; const s = $('cd'), R = REG.find(r => r.id === FROM); s.querySelector('.st').innerHTML = `${L.alt ? '<span class="alt">色違い</span>　' : ''}<b>${'★'.repeat(L.star)}</b> ${RANK[L.star]}<br>${L.hid ? 'もう、この世界にいない生き物' : L.reg === '*' ? '世界中のどこにでもいる' : R.n}`; s.querySelector('h2').textContent = L.n; s.querySelector('.tx').textContent = (FULL[L.id] || {}).real || ''; $('ge').focus({ preventScroll: true }); }
    }
  }, { sn: 0, sk() { if (tb == null) brk(); M.q = 1; M.al = 1; tb = M.t - 9; $('fx').textContent = ''; }, tap() { if (tb != null || tp != null || !M.dr || M.t - tt < .16) return; n++; tt = M.t; buzz(n * 15); if (n < 3) { snd('crack'); if (n === 1 && hint) snd('twinkle'); if (n === 2 && L.star > 2) { snd('color'); if (L.star > 3) snd(L.star === 4 ? 'zap' : 'star5'); say(L.hid ? 'とても古いこはくだ……' : L.star === 6 ? '見たことのない色……' : L.star === 5 ? 'こはくが、黄金に変わった' : 'こはくの色が変わった', 'あと1回'); } else say('こはくをたたいて割る', `あと${3 - n}回`); } else { say(''); if (!PRE[L.star]) return brk(); tp = M.t; snd('crack'); snd(L.star === 4 ? 'charge' : 'rise' + L.star); if (L.star > 4) { $('mute').hidden = true; $('skip').hidden = false; } } } });
}

/* ---- 覚醒（絵が来ていなければ少し待つ） ---- */
function hold() {
  const L = CUR;
  if (!FULL[L.id]) { hideAll(); show('ga', { skip: 1 }); $('msg').className = 'lo'; say('力を呼びおこしています'); mode('wait', () => clean()); const m = M; loadLife(L.id).then(f => { if (M === m) { CUR = f; hold(); } }, () => { if (M === m) { say('データを読みこめませんでした', '画面を押すと、やり直します'); M.tap = hold; } }); return; }
  CUR = FULL[L.id]; if (artOk(L.id)) return artHold(); hideAll(); show('ga', { skip: 1 }); $('msg').className = 'lo'; say('力を呼びおこしています'); mode('wait', () => clean()); const m = M;
  artLoad(L.id).then(() => { if (M === m) hold(); }, () => { if (M !== m) return; say('絵を読みこめませんでした', '画面を押すと、やり直します'); M.tap = hold; });
}

/* ---- 結果 ---- */
let RES = null;
function result(o = {}) {
  if (!FULL[CUR.id]) { const id = CUR.id; loadLife(id).then(f => { if (CUR.id === id) { CUR = f; result(o); } }).catch(() => 0); return; }
  CUR = FULL[CUR.id]; const L = CUR, B = baseId(L.id), isNew = !o.zk && !DB.found[B], had = o.zk ? null : TTL.filter(hasT); if (!o.zk) { for (const i of new Set([B, L.id])) DB.found[i] = (DB.found[i] || 0) + 1; save(); track('metamor_awaken', { id: L.id, all: nFound() }); } FROM = FROM || (L.reg === '*' ? 'af' : L.reg); mode('still', () => { M.no3 = 1; }); RES = { L, blob: null, cv: null, text: shareText(L) }; const X = RES;
  show('re', { none: innerWidth < 900 }); $('re').scrollTop = 0; const de = document.documentElement.style; de.setProperty('--co', L.co); const im = $('hi'), kc = $('kc'), hb = $('hb'); im.hidden = true; kc.className = 's' + L.star; hb.hidden = calm; hb.classList.remove('flip'); $('rl').hidden = false; $('rl').textContent = 'カードを作っています';
  $('rb').textContent = `${L.n}の力`; $('ra').innerHTML = [L.alt && '<span class="alt">色違い</span>', L.hid ? 'かくし生き物' : L.reg === '*' ? '世界中' : REG.find(x => x.id === L.reg).n, ATN[BY[L.id].at], `${'★'.repeat(L.star)} ${RANK[L.star]}`].filter(Boolean).map(s => `<span style="display:inline-block;margin-right:1em">${s}</span>`).join(''); $('rp').textContent = L.pow; $('rh').textContent = `本物の${L.n}`; $('rr').textContent = L.real; const n = nFound(); const got = had ? TTL.filter(t => hasT(t) && !had.includes(t)) : []; $('nt').innerHTML = got.map(t => `<button class="btn tg${t.gold ? ' au' : ''}" type="button" data-t="${t.id}"><small>称号を手に入れた</small>${t.n}</button>`).join(''); $('nw').innerHTML = o.zk ? '' : [L.alt && '色違いを手に入れた！', isNew && (L.hid ? `かくし生き物を見つけた！（${HID.filter(h => DB.found[h.id]).length} / ${HID.length}）` : '図鑑に新しいカードが加わった。'), hidWait() && '属性がひとつ、ぜんぶそろった。つぎのこはくに、なにかがいる……', `図鑑　${n} / ${ALL}`, n < ALL && !WORLD && pool(FROM).every(l => DB.found[l.id]) && 'この地域は、ぜんぶそろった。ほかの地域へ行こう。', n === ALL && 'すべての力に目覚めた！', got13() && '最初の13種がそろった。図鑑にごほうびの絵があるよ。'].filter(Boolean).map(s => `<span>${s}</span>`).join(''); $('ag').textContent = WORLD ? '全地域からもう一度引く' : '同じ地域でもう一度引く';
  setTimeout(async () => { try { const c = await artCard(L); if (RES !== X) return; X.cv = c; c.toBlob(b => { X.blob = b; if (RES !== X) return; const u = URL.createObjectURL(b); im.onload = () => { $('rl').hidden = true; im.hidden = false; if (!calm) hb.classList.add('flip'); setTimeout(() => hb.hidden = true, 700); kc.classList.add('ok'); setTimeout(() => URL.revokeObjectURL(u), 1000); }; im.alt = `${L.n}の力に目覚めた姿のカード。「${L.say}」`; im.src = u; if (!o.zk) snd('star' + L.star); }, 'image/png'); } catch (e) { X.fail = 1; $('rl').textContent = 'カードを作れませんでした'; } }, 60);
}
/* カードを、指やマウスのほうへ傾けて光らせる */
{ const kc = $('kc'), st = (x, y) => { kc.style.setProperty('--x', x.toFixed(3)); kc.style.setProperty('--y', y.toFixed(3)); }; if (!calm) { kc.addEventListener('pointermove', e => { const r = kc.getBoundingClientRect(); st(cl((e.clientX - r.left) / r.width) * 2 - 1, cl((e.clientY - r.top) / r.height) * 2 - 1); }); for (const n of ['pointerleave', 'pointercancel', 'pointerup']) kc.addEventListener(n, () => st(0, 0)); } }

/* ---- シェア（他のゲームと同じ：スマホは共有シート、PCは画像を保存・コピーして投稿画面） ---- */
const shareText = L => `${L.hid ? 'もう、この世界にいない生き物。\n' : ''}${L.alt ? '色違いの' : ''}${L.n}の力で、人間をやめた。\n\n「${L.say}」\n\n#メタモルフォーゼコレクション #REDFREEGAMES\n${SITE}`;
const toast = s => { const o = $('toast'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'toast'; d.setAttribute('role', 'status'); d.textContent = s; document.body.append(d); setTimeout(() => d.remove(), 4500); };
const sheet = (url, X) => { $('si').src = X.cv.toDataURL('image/png'); $('sq').textContent = TEST ? 'シェアされる画像と文' : '画像をつけてXに投稿する'; $('sp').textContent = TEST ? X.text : matchMedia('(pointer:coarse)').matches ? '① 上の画像を長押しして保存\n② Xを開いて、画像を添付' : '① 上の画像を右クリックで保存\n② Xを開いて、画像を添付'; $('sl').hidden = TEST; if (!TEST) $('sl').href = url; $('sh').hidden = false; };
const shareX = async X => { if (!X.blob) return toast(X.fail ? '画像を作れませんでした' : '画像を準備中です。もう一度押してください'); const text = X.text, url = 'https://x.com/intent/post?text=' + encodeURIComponent(text); if (TEST) return sheet(url, X); track('metamor_share', { id: X.L ? X.L.id : X.t.id });
  if (matchMedia('(pointer:coarse)').matches) { const f = new File([X.blob], 'metamorphose-collection.png', { type: 'image/png' }); let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [f] }); } catch (e) {} if (!can) return sheet(url, X); try { await navigator.share({ files: [f], text }); } catch (e) { if (!e || e.name !== 'AbortError') sheet(url, X); } return; }
  let cp = null, w = null; try { if (navigator.clipboard && window.ClipboardItem) cp = navigator.clipboard.write([new ClipboardItem({ 'image/png': X.blob })]).then(() => 1, () => 0); } catch (e) {} try { w = window.open(url, '_blank'); if (w) w.opener = null; } catch (e) {} if (!w) return sheet(url, X); const a = document.createElement('a'), u = URL.createObjectURL(X.blob); a.href = u; a.download = 'metamorphose-collection.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); const c = await Promise.race([cp, new Promise(r => setTimeout(r, 1500))]); toast(c ? '画像を保存してコピーしました。投稿画面で貼り付け（Ctrl+V）てください' : '画像を保存しました。投稿画面で添付してください'); };
$('sx').onclick = () => shareX(RES); $('vx').onclick = () => shareX(TV);
$('sc').onclick = () => { $('sh').hidden = true; }; $('sh').onclick = e => { if (e.target === $('sh')) $('sh').hidden = true; };

$('re').addEventListener('scroll', () => { if (!$('re').hidden) $('mute').hidden = innerWidth < 900 || $('re').scrollTop > 24; }, { passive: true });

/* ---- 図鑑 ---- 珍しい順（星6 → 2）。同じ星の中は地域の順。しぼりこみは、所持・地域・属性をかけ合わせる */
const ZF = { o: '', r: '', a: '' }; let ZY = 0, ZIO = null;
const inReg = (l, r) => !r || l.reg === r || l.reg === '*', inAtt = (l, a) => !a || l.at === a, cnt = P => `${P.filter(l => DB.found[l.id]).length} / ${P.length}`;
function zukan() {
  hideAll(); mode('still', () => { M.no3 = 1; }); show('zk', { home: 1 }); $('zt').textContent = `称号　${TTL.filter(hasT).length} / ${TTL.length}`; $('zn').textContent = `${nFound()} / ${ALL}`; zlist(); $('zk').scrollTop = ZY; ZY = 0;
}
function zlist() {
  const rg = l => REG.findIndex(r => r.id === l.reg);
  /* 選ぶ前から、どこがどれだけそろっているかわかるように、数をそえる */
  const sel = (e, all, O, v, f) => { e.innerHTML = `<option value="">${all}</option>` + O.map(x => `<option value="${x.id}">${x.n}${x.id === v ? '' : `（${cnt(INDEX.filter(l => f(l, x.id)))}）`}</option>`).join(''); e.value = v; e.classList.toggle('on', !!v); };
  sel($('zr'), 'すべての地域', REG, ZF.r, (l, id) => inReg(l, id) && inAtt(l, ZF.a)); sel($('za'), 'すべての属性', ATT, ZF.a, (l, id) => inAtt(l, id) && inReg(l, ZF.r));
  for (const b of $('zf').querySelectorAll('[data-o]')) b.setAttribute('aria-pressed', b.dataset.o === ZF.o);
  const P = INDEX.filter(l => inReg(l, ZF.r) && inAtt(l, ZF.a)), XL = P.map(l => BY[l.id + '@']), 
    /* 色違いは、持っていれば、ふつうのカードのとなりに1枚として出す。「色違い」でしぼると、まだの分も「？」で出る */
    V = ZF.o === 'x' ? XL : P.flatMap(l => [...(!ZF.o || (ZF.o === 'y') === !!DB.found[l.id] ? [l] : []), ...(ZF.o !== 'n' && DB.found[l.id + '@'] ? [BY[l.id + '@']] : [])]), F = ZF.o || ZF.r || ZF.a;
  $('zc').innerHTML = F ? ZF.o === 'x' ? `色違い　<b>${cnt(XL)}</b>　約100回に1回、どの生き物にもあらわれます。` : `<b>${V.filter(l => !l.alt).length}種</b>を表示中${ZF.r || ZF.a ? `　所持 ${cnt(P)}` : ''}` : ''; $('zc').hidden = !F;
  const cell = l => { const k = DB.found[l.id]; return `<button type="button" data-l="${l.id}" class="${k ? 'y' : 'n'} r${l.star}" style="--c:${l.co}" ${k || TEST ? '' : 'disabled'}>${k ? `<img alt="${l.alt ? '色違いの' : ''}${l.n}のカード" data-src="art/${baseId(l.id)}-t.webp">${l.alt ? '<span class="al">色違い</span>' : ''}` : `<img class="bk" alt="" data-src="art/back.webp"><em>？</em><b>${TEST ? l.n : ATN[l.at]}</b><small>${TEST ? 'テスト用に見られます' : l.reg === '*' ? 'どこかの地域' : REG.find(r => r.id === l.reg).n}</small>`}</button>`; };
  const reward = !F && got13() ? `<figure class="rw"><img alt="最初の13種がそろったごほうびの絵。全員集合" data-src="art/all.webp"><figcaption>最初の13種、そろった。おめでとう。</figcaption></figure>` : '';
  /* かくし生き物：いちばん上に。まだの分は影だけを見せ、あと何種でそろうかを書く。地域では絞れない */
  const HSN = { bug: '昆虫', arm: '甲殻', mol: '深海', fish: '魚', beast: '哺乳類', bird: '鳥', rep: '爬虫類', pla: '植物', etc: '特殊' }; // 小さい枠用の短い名前
  const hc = l => { const k = DB.found[l.id], G = INDEX.filter(x => x.at === l.at); return k || l.alt ? cell(l).replace('<button ', '<button data-h ') : `<button type="button" data-h data-l="${l.id}" class="n r6 hs" style="--c:${l.co}" ${TEST ? '' : 'disabled'}><img class="bk" alt="" data-src="art/back.webp"><img class="sd" alt="" data-src="art/${l.id}-s.webp"><b>${HSN[l.at]}</b><small>${hidOpen(l) ? 'つぎに出る' : cnt(G)}</small></button>`; };
  const HV = ZF.r ? [] : HID.filter(h => inAtt(h, ZF.a)).flatMap(h => [...(ZF.o !== 'x' && (!ZF.o || (ZF.o === 'y') === !!DB.found[h.id]) ? [h] : []), ...(ZF.o !== 'n' && DB.found[h.id + '@'] ? [BY[h.id + '@']] : [])]);
  const hidden = HV.length ? `<div class="hd"><h3>かくし生き物<span style="display:inline-block">（${cnt(HID)}）</span></h3><p>もうこの世界にいない生き物。属性をひとつ全部そろえると、つぎのこはくから出る。</p><div class="g">${HV.map(hc).join('')}</div></div>` : '';
  $('zg').innerHTML = reward + hidden + [6, 5, 4, 3, 2].map(s => { const l = V.filter(l => l.star === s).sort((a, b) => rg(a) - rg(b)); return l.length ? `<div><h3><span class="r${s}" style="${s === 6 ? '' : 'color:#ffd56b'}">${'★'.repeat(s)}</span> ${RANK[s]}<span style="display:inline-block">（${cnt((ZF.o === 'x' ? XL : P).filter(l => l.star === s))}）</span></h3><div class="g">${l.map(cell).join('')}</div></div>` : ''; }).join('') + (V.length ? '' : `<p class="no">${!P.length ? 'この組み合わせの生き物はいません。' : ZF.o === 'y' ? 'まだ持っていません。こはくを割って見つけよう。' : 'ここは、ぜんぶそろっています！'}</p>`);
  /* 画像は、見えるところに来た分だけ読む（300種でも最初に全部読まない） */
  if (ZIO) ZIO.disconnect(); const io = ZIO = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const im = e.target, x = im.closest('[data-l$="@"]'); if (x) im.onload = () => { im.onload = null; im.src = recolor(im, x.dataset.l).toDataURL('image/jpeg', .88); }; im.src = im.dataset.src; io.unobserve(im); } }, { root: $('zk'), rootMargin: '240px' });
  for (const im of $('zg').querySelectorAll('img[data-src]')) io.observe(im);
}
const zset = (k, v) => { wake(); snd('ui'); ZF[k] = v; zlist(); $('zk').scrollTop = 0; };
$('zf').onclick = e => { const b = e.target.closest('[data-o]'); if (b) zset('o', b.dataset.o); }; $('zr').onchange = e => zset('r', e.target.value); $('za').onchange = e => zset('a', e.target.value);
$('zg').onclick = e => { const b = e.target.closest('button'); if (!b) return; wake(); snd('ui'); ZY = $('zk').scrollTop; CUR = BY[b.dataset.l]; WORLD = 0; FROM = CUR.reg === '*' ? DB.reg : CUR.reg; if (DB.found[CUR.id]) result({ zk: 1 }); else hold(); };

/* ---- 称号 ---- 持っている生き物の数から、そのつど決まる（保存はしない） */
const nT = t => t.P.filter(l => DB.found[l.id]).length, hasT = t => nT(t) >= t.need;
function titles() {
  hideAll(); mode('still', () => { M.no3 = 1; }); show('tt', { home: 1 }); $('tt').scrollTop = 0; $('tn').textContent = `${TTL.filter(hasT).length} / ${TTL.length}`;
  $('tl').innerHTML = ['特別', '属性', '地域'].map(g => `<div><h3>${g}</h3><div class="g">${TTL.filter(t => t.g === g).map(t => { const n = Math.min(nT(t), t.need), ok = n >= t.need; return `<button type="button" data-t="${t.id}" class="${ok ? 'y' : 'n'}${t.gold ? ' au' : ''}" ${ok || TEST ? '' : 'disabled'}><b>${ok || TEST ? t.n : '？？？'}</b><small>${t.c}</small><i style="--p:${n / t.need}"></i><em>${n} / ${t.need}</em></button>`; }).join('')}</div></div>`).join('');
}
/* 称号の画像：持っている中で珍しいカード3枚と、称号の名前 */
async function titleCard(t) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), F = (t.P.filter(l => DB.found[l.id]).length ? t.P.filter(l => DB.found[l.id]) : t.P).slice().sort((a, b) => b.star - a.star), img = l => new Promise(f => { const m = new Image(); m.onload = () => f(l.alt ? recolor(m, l.id) : m); m.onerror = () => f(null); m.src = `art/${l.id ? baseId(l.id) + '-t' : l}.webp`; });
  const reg = t.id.startsWith('r-') && t.id.slice(2, -1), H = F.slice(0, 3), [T3, W, back] = await Promise.all([Promise.all(H.map(img)), reg ? [] : Promise.all(Array.from({ length: 20 }, (_, i) => img(F[(i + (F.length > 6 ? 3 : 0)) % F.length]))), reg ? img('bg-' + reg) : null, Promise.race([document.fonts.load(`900 90px ${AFN}`, t.n + 'メタモルフォーゼコレクション'), new Promise(f => setTimeout(f, 3000))]).catch(() => 0)]);
  g.fillStyle = '#0c0a0b'; g.fillRect(0, 0, CW, CH);
  if (back) { const k = Math.max(CW / back.naturalWidth, CH / back.naturalHeight), w = back.naturalWidth * k, h = back.naturalHeight * k; g.drawImage(back, (CW - w) / 2, (CH - h) / 2, w, h); }
  W.forEach((m, i) => { if (m) g.drawImage(m, i % 4 * 270, Math.floor(i / 4) * 337 - 60, 270, 337); });
  const q = g.createLinearGradient(0, 0, 0, CH); q.addColorStop(0, back ? 'rgba(8,6,8,.35)' : 'rgba(8,6,8,.72)'); q.addColorStop(.55, 'rgba(8,6,8,.76)'); q.addColorStop(.7, 'rgba(8,6,8,.97)'); q.addColorStop(1, '#080608'); g.fillStyle = q; g.fillRect(0, 0, CW, CH);
  const col = t.gold ? ['#b57d10', '#fff3b8', '#d99a20', '#fffbe0', '#a06a08'] : ['#8b96a3', '#ffffff', '#8f9ba8', '#f4f8fc', '#77828f'], fo = (x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); col.forEach((v, i) => f.addColorStop(i / 4, v)); return f; };
  const pos = H.length === 3 ? [[CW / 2 + 285, 455, .15, 410], [CW / 2 - 285, 455, -.15, 410], [CW / 2, 425, 0, 500]] : H.length === 2 ? [[CW / 2 + 215, 440, .08, 430], [CW / 2 - 215, 440, -.08, 430]] : [[CW / 2, 425, 0, 520]];
  pos.forEach(([x, y, r, w], i) => { const m = T3[H.length - 1 - i], h = w * 1.25; if (!m) return; g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 46; g.fillStyle = '#000'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowBlur = 0; g.imageSmoothingQuality = 'high'; g.drawImage(m, -w / 2, -h / 2, w, h); g.restore(); });
  g.textAlign = 'center'; const Tx = (s, y, f, v) => { g.font = f; g.lineJoin = 'round'; g.strokeStyle = '#070608'; g.lineWidth = 12; g.strokeText(s, CW / 2, y); g.fillStyle = v; g.fillText(s, CW / 2, y); }, Z = n => `900 ${n}px "Zen Kaku Gothic New",sans-serif`;
  const z = Math.min(150, 900 / [...t.n].length); Tx('称号', 870, Z(40), '#fff'); Tx(t.n, 905 + z * .95, `900 ${z}px ${AFN}`, fo(120, 860, 960, 1090)); Tx(`${t.c}　達成`, 1140, Z(42), '#fff');
  Tx('メタモルフォーゼコレクション', 1222, `900 36px ${AFN}`, '#fff'); Tx('red-freegames.github.io/metamorphose-collection', 1264, Z(22), '#cfc8bd');
  g.strokeStyle = fo(0, 0, CW, CH); g.lineWidth = 8; g.strokeRect(22, 22, CW - 44, CH - 44); g.lineWidth = 2; g.strokeRect(36, 36, CW - 72, CH - 72);
  return c;
}
let TV = null; function titleView(id) {
  const t = TTL.find(t => t.id === id), X = TV = { t, blob: null, cv: null, text: `称号「${t.n}」を手に入れた。\n${t.c}、達成。\n\n#メタモルフォーゼコレクション #REDFREEGAMES\n${SITE}` };
  hideAll(); mode('still', () => { M.no3 = 1; }); show('tv', { home: 1 }); $('tv').scrollTop = 0; $('vi').removeAttribute('src'); $('vi').alt = ''; snd(t.gold ? 'star6' : 'star4');
  titleCard(t).then(c => { if (TV !== X) return; X.cv = c; c.toBlob(b => { X.blob = b; if (TV !== X) return; const u = URL.createObjectURL(b); $('vi').onload = () => setTimeout(() => URL.revokeObjectURL(u), 1000); $('vi').alt = `称号「${t.n}」。${t.c}、達成`; $('vi').src = u; }, 'image/png'); }).catch(() => { X.fail = 1; });
}
for (const i of ['tl', 'nt']) $(i).onclick = e => { const b = e.target.closest('[data-t]'); if (b) { wake(); titleView(b.dataset.t); } };

/* ---- ボタン ---- */
const on = (i, f) => { $(i).onclick = () => { wake(); snd('ui'); f(); }; };
on('go', map); on('tz', () => { ZY = 0; zukan(); }); on('home', title); on('pu', () => pull(RG.id)); on('pw', () => pull('all')); on('ge', hold); on('ag', () => pull(WORLD ? 'all' : FROM)); on('rm', map); on('rv', hold); on('rz', zukan); on('rt', title); on('zt', titles); on('tk', zukan); on('vl', titles); on('vr', map);
$('rg').onclick = e => { const b = e.target.closest('button'); if (b) { wake(); pick(b.dataset.r); } };
$('skip').onclick = () => { if (!M) return; if (M.k === 'gacha') return M.sk(); $('cu').hidden = true; if (M.k === 'hold' || M.k === 'wait' || M.k === 'body' || M.k === 'fight') result(); };
const mu = () => { $('mute').textContent = DB.mute ? '音 オフ' : '音 オン'; $('mute').setAttribute('aria-pressed', !DB.mute); }; mu(); $('mute').onclick = () => { DB.mute = !DB.mute; save(); mu(); if (DB.mute) { AC && AC.suspend(); } else { wake(); setTimeout(() => snd('ui'), 60); } };
$('ga').addEventListener('pointerdown', e => { wake(); if (!M) return; if (M.tap) M.tap(); M.down = 1; }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (M) M.down = 0; }); $('ga').addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.key === 'Escape') $('sh').hidden = true; if ((e.key === ' ' || e.key === 'Enter') && !$('ga').hidden && M && !(document.activeElement && document.activeElement.id === 'skip')) { e.preventDefault(); wake(); if (!e.repeat && M.tap) M.tap(); M.down = 1; } }); addEventListener('keyup', e => { if (M && (e.key === ' ' || e.key === 'Enter')) M.down = 0; });
document.addEventListener('visibilitychange', () => { if (M) M.down = 0; if (AC && !DB.mute) document.hidden ? AC.suspend() : AC.resume(); }); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); }, 120); });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); $('ld').hidden = false; $('lt').textContent = '画面の表示が止まりました。ページを読みこみなおしてください'; });

/* ---- くり返し ---- 重い端末では、絵の細かさを自動で下げる */
let last = 0, slow = 0; function frame(now) { requestAnimationFrame(frame); const raw = Math.max(0, now - last) / 1000, dt = Math.min(.05, raw); last = now; if (!M || document.hidden) return; if (raw < .3) { slow = slow * .96 + raw * .04; if (slow > .034 && Q > .5 && M.t > 1.2) { Q *= .8; slow = .016; size(); } } M.t += dt; const m = M; m.upd(M.t, dt); if (M && !M.no3 && m === M) draw(); }
if (!R3) $('lt').textContent = 'この端末のブラウザでは、3Dの画面を表示できませんでした。ほかのブラウザでお試しください'; else { size(); Promise.race([texLoad(wide() ? 'title' : 'title-v'), new Promise(f => setTimeout(f, 6000))]).catch(() => 0).then(() => { title(); draw(); $('ld').hidden = true; last = performance.now(); requestAnimationFrame(frame); }); }
if (location.hash === '#test') window.TT = { get M() { return M; }, set M(v) { M = v; }, pull, hold, artWake, artFight, result, title, map, zukan, titles, titleView, artCard, DB, set CUR(v) { CUR = v; }, get CUR() { return CUR; }, set FROM(v) { FROM = v; }, get RES() { return RES; }, shareText, draw1, INDEX, FULL, loadLife, ATK_K };
