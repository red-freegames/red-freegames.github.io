'use strict';
/* 流れ：題名 → 地域 → こはくのガチャ → 長押しで覚醒 → 戦い → 結果 */
const $ = i => document.getElementById(i), SITE = 'https://red-freegames.github.io/metamorphormers/', TEST = !!window.TESTPLAY, ALL = INDEX.length;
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
const pool = r => INDEX.filter(l => l.reg === r || l.reg === '*'); let RG = null, RGshow = [];
function pick(id, q) {
  RG = REG.find(r => r.id === id) || REG[0]; DB.reg = RG.id; save();
  for (const b of $('rg').children) { b.classList.toggle('on', b.dataset.r === RG.id); b.setAttribute('aria-pressed', b.dataset.r === RG.id); }
  const n = INDEX.filter(l => l.reg === RG.id), f = n.filter(l => DB.found[l.id]);
  $('rn').textContent = f.length === n.length ? (INDEX.some(l => l.reg === '*' && !DB.found[l.id]) ? 'この地域の生き物は見つけた。でも、ごくまれに……？' : 'この地域の生き物は、ぜんぶ見つけた。') : `見つけた生き物　${f.length} / ${n.length}`;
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
const WT = { 2: 46, 3: 32, 4: 17, 5: 5, 6: 1.5 };
/* 先に珍しさ（星）を決め、その中から生き物を選ぶ。種類が増えても星の出かたは変わらない。
   未発見は同じ星の中で出やすく、星6は引くほど（dry）出やすくなる */
function draw1(r) {
  const P = pool(r), stars = [...new Set(P.map(l => l.star))];
  const sw = stars.map(s => { const G = P.filter(l => l.star === s), u = G.filter(l => !DB.found[l.id]).length; return (s === 6 ? WT[6] + Math.min(DB.dry, 30) * .1 : WT[s]) * (1 + 1.86 * u / G.length); });
  let x = Math.random() * sw.reduce((a, b) => a + b, 0), star = stars[stars.length - 1];
  for (let i = 0; i < stars.length; i++) if ((x -= sw[i]) < 0) { star = stars[i]; break; }
  const G = P.filter(l => l.star === star), left = G.some(l => !DB.found[l.id]);
  const w = G.map(l => left && DB.found[l.id] ? .35 : 1);
  x = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < G.length; i++) if ((x -= w[i]) < 0) return G[i];
  return G[0];
}
const AM = { 2: ['#e07d08', '#ffd25a'], 3: ['#c4183c', '#ff9c84'], 4: ['#1244c4', '#7fd4ff'], 5: ['#d99a00', '#fff3a0'], 6: ['#c89ae8', '#ffffff'] };
const say = (a, b) => { $('msg').hidden = !a; $('msg').children[0].textContent = a || ''; $('msg').children[1].textContent = b || ''; $('msg').children[1].hidden = !b; };
function pull(r, force) {
  if (force) CUR = BY[force]; else { CUR = draw1(r); if (Math.random() < ALT_P) CUR = BY[CUR.id + '@']; DB.n++; DB.dry = CUR.star === 6 ? 0 : DB.dry + 1; save(); track('metamor_pull', { reg: r, id: CUR.id }); }
  FROM = r; const L0 = CUR, A2 = L0.star > 2 ? 'amber2-' + L0.star : 'amber2', BURST = 'burst' + L0.star;
  let ready = false; const ld = () => { Promise.all(['amber1', A2, 'amber3', BURST, 'bg-' + r].map(n => texLoad(n).catch(() => 0)).concat(creLoad(L0).catch(() => 0))).then(() => ready = true); };
  ZY = 0; snd('whoosh'); texTrim(); ld(); artLoad(L0.id).catch(() => 0);
  loadLife(L0.id).then(f => { if (CUR && CUR.id === f.id) CUR = f; const cd = $('cd'); if (!cd.hidden && CUR.id === f.id) cd.querySelector('.tx').textContent = f.real; }).catch(() => 0);
  const L = CUR;
  hideAll(); show('ga'); $('msg').className = ''; say(''); let n = 0, tt = -9, tb = null, t0 = null; const k0 = AM[2], k1 = AM[L.star], bg = 'bg-' + r;
  mode('gacha', t => {
    clean(); arQ.visible = false; const wt = !ready; if (t0 == null) { if (wt) { if (t > .6) say('こはくを掘りだしています'); if (t > 6 && !M.ng) { M.ng = 1; ld(); } return; } t0 = t; say(''); }
    const a = t - t0, sh = Math.exp(-(t - tt) * 9), [vw, vh] = view(6), z = Math.min(vw * .92, vh * .56); if (tb == null) {
      const f = K(a, .05, .5), y = lerp(5, .25, ei(f)) + (f >= 1 ? Math.abs(Math.sin(K(a, .5, .9) * 3.14)) * .25 : 0) + Math.sin(t * 1.6) * .04; if (f >= 1 && !M.dr) { M.dr = 1; snd('drop'); buzz(20); say('こはくをたたいて割る', 'あと3回'); } setCam(0, 0, 6 - sh * .25, 0, 0, 0, sh * Math.sin(t * 60) * .03); back(bg, { li: .45, bl: 2.5 });
      const c2 = n >= 2, g = c2 && L.star > 2 ? [k1[0], k1[1]] : null, X = Math.sin(t * 70) * sh * .09; FX.dot.add(X, y, -.2, z * 1.1, c2 ? k1[0] : k0[0], .55 + sh * .4); if (!c2) { spr('amber1', X, y, 0, z * (1 + sh * .06), { rz: Math.sin(t * 50) * sh * .05, li: 1.1 + n * .15 + sh * .4 }); sprCre(L, X, y + .02, .02, z * .34, { ti: ['#120603', .96], ry: Math.sin(t * .7) * .3, al: .95 }); } else spr(A2, X, y, 0, z * (1.02 + sh * .08), { rz: Math.sin(t * 50) * sh * .06, li: 1.3 + sh * .5 });
      if (t - tt < .5) for (let i = 0; i < 9; i++) { const d = sph(i + n * 5), q = t - tt; spr('amber3', d[0] * (1 + q * 6), y + d[1] * (1 + q * 5) - q * q * 8, .4 + q * 3, .32 * (1 - q), { uv: SHARD[(i * 5 + n) % 12], rz: q * 9 + i, gr: g }); } ember(t, k0[1], 14);
    } else {
      const q = t - tb, P = $('cd').hidden ? [0, 0, vw, vh] : free($('cd').firstElementChild); M.p = M.p ? M.p.map((v, i) => lerp(v, P[i], .14)) : P; const [x, y, w, h] = M.p, s = Math.min(w * .98, h * .98) * (.9 + Math.sin(cl(q * 2.4) * 3.14) * .25); setCam(0, 0, 6, 0, 0, 0); back(bg, { li: .55, bl: 2 }); if (has(BURST)) back(BURST, { li: 1.05, k: 1.15 + q * .25, al: 1 - K(q, .45, 1.7) }); FX.dot.add(x, y, -.1, s * .95, L.co, .6); sprCre(L, x, y + Math.sin(t * 1.5) * .05, .1, s, { ry: Math.sin(t * .8) * .2, li: 1.15, ti: ['#ffffff', 1 - K(q, .05, .3)] });
      if (L.alt && q > .55 && !M.al) { M.al = 1; snd('star6'); buzz([40, 40, 90]); word('色違い！', 50, 20, 17, -5, 1.3); }
      if (q < .3) flash(1 - K(q, 0, .3)); if (q < 1.5) for (let i = 0; i < 34; i++) { const d = sph(i); spr('amber3', d[0] * (.8 + q * 9), d[1] * (.8 + q * 7) - q * q * 4, Math.abs(d[2]) * q * 6, .3 + rnd(i) * .6, { uv: SHARD[i % 12], rz: q * 5 + i, ry: q * 4 + i, gr: L.star > 2 ? k1 : null }); } if (q < 1) { post.lines = 1 - q; ring(x, y, 0, .5 + eo(q) * 5, .2 * (1 - q), k1[1], 1 - q, 'z'); } ember(t, L.co, 20);
      if (q > 1.7 && !M.cd) { M.cd = 1; $('cd').hidden = false; $('ga').hidden = true; const s = $('cd'), R = REG.find(r => r.id === FROM); s.querySelector('.st').innerHTML = `${L.alt ? '<span class="alt">色違い</span>　' : ''}<b>${'★'.repeat(L.star)}</b> ${RANK[L.star]}<br>${L.reg === '*' ? '世界中のどこにでもいる' : R.n}`; s.querySelector('h2').textContent = L.n; s.querySelector('.tx').textContent = (FULL[L.id] || {}).real || ''; $('ge').focus({ preventScroll: true }); }
    }
  }, { tap() { if (tb != null || !M.dr || M.t - tt < .16) return; n++; tt = M.t; buzz(n * 15); if (n < 3) { snd('crack'); if (n === 2 && L.star > 2) { snd('color'); say(L.star === 6 ? '見たことのない色……' : L.star === 5 ? 'こはくが、黄金に変わった' : 'こはくの色が変わった', 'あと1回'); } else say('こはくをたたいて割る', `あと${3 - n}回`); } else { tb = M.t; say(''); snd('smash'); setTimeout(() => snd('star' + L.star), 250); } } });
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
  $('rb').textContent = `${L.n}の力`; $('ra').innerHTML = [L.alt && '<span class="alt">色違い</span>', L.reg === '*' ? '世界中' : REG.find(x => x.id === L.reg).n, ATN[BY[L.id].at], `${'★'.repeat(L.star)} ${RANK[L.star]}`].filter(Boolean).map(s => `<span style="display:inline-block;margin-right:1em">${s}</span>`).join(''); $('rp').textContent = L.pow; $('rh').textContent = `本物の${L.n}`; $('rr').textContent = L.real; const n = nFound(); const got = had ? TTL.filter(t => hasT(t) && !had.includes(t)) : []; $('nt').innerHTML = got.map(t => `<button class="btn tg${t.gold ? ' au' : ''}" type="button" data-t="${t.id}"><small>称号を手に入れた</small>${t.n}</button>`).join(''); $('nw').innerHTML = o.zk ? '' : [L.alt && '色違いを手に入れた！', isNew && '図鑑に新しいカードが加わった。', `図鑑　${n} / ${ALL}`, n === ALL && 'すべての力に目覚めた！', got13() && '最初の13種がそろった。図鑑にごほうびの絵があるよ。'].filter(Boolean).map(s => `<span>${s}</span>`).join(''); $('ag').textContent = '同じ地域でもう一度引く';
  setTimeout(async () => { try { const c = await artCard(L); if (RES !== X) return; X.cv = c; c.toBlob(b => { X.blob = b; if (RES !== X) return; const u = URL.createObjectURL(b); im.onload = () => { $('rl').hidden = true; im.hidden = false; if (!calm) hb.classList.add('flip'); setTimeout(() => hb.hidden = true, 700); kc.classList.add('ok'); setTimeout(() => URL.revokeObjectURL(u), 1000); }; im.alt = `${L.n}の力に目覚めた姿のカード。「${L.say}」`; im.src = u; if (!o.zk) snd('star' + L.star); }, 'image/png'); } catch (e) { X.fail = 1; $('rl').textContent = 'カードを作れませんでした'; } }, 60);
}
/* カードを、指やマウスのほうへ傾けて光らせる */
{ const kc = $('kc'), st = (x, y) => { kc.style.setProperty('--x', x.toFixed(3)); kc.style.setProperty('--y', y.toFixed(3)); }; if (!calm) { kc.addEventListener('pointermove', e => { const r = kc.getBoundingClientRect(); st(cl((e.clientX - r.left) / r.width) * 2 - 1, cl((e.clientY - r.top) / r.height) * 2 - 1); }); for (const n of ['pointerleave', 'pointercancel', 'pointerup']) kc.addEventListener(n, () => st(0, 0)); } }

/* ---- シェア（他のゲームと同じ：スマホは共有シート、PCは画像を保存・コピーして投稿画面） ---- */
const shareText = L => `${L.alt ? '色違いの' : ''}${L.n}の力で、人間をやめた。\n\n「${L.say}」\n\n#メタモルフォーマーズ #REDFREEGAMES\n${SITE}`;
const toast = s => { const o = $('toast'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'toast'; d.setAttribute('role', 'status'); d.textContent = s; document.body.append(d); setTimeout(() => d.remove(), 4500); };
const sheet = (url, X) => { $('si').src = X.cv.toDataURL('image/png'); $('sq').textContent = TEST ? 'シェアされる画像と文' : '画像をつけてXに投稿する'; $('sp').textContent = TEST ? X.text : matchMedia('(pointer:coarse)').matches ? '① 上の画像を長押しして保存\n② Xを開いて、画像を添付' : '① 上の画像を右クリックで保存\n② Xを開いて、画像を添付'; $('sl').hidden = TEST; if (!TEST) $('sl').href = url; $('sh').hidden = false; };
const shareX = async X => { if (!X.blob) return toast(X.fail ? '画像を作れませんでした' : '画像を準備中です。もう一度押してください'); const text = X.text, url = 'https://x.com/intent/post?text=' + encodeURIComponent(text); if (TEST) return sheet(url, X); track('metamor_share', { id: X.L ? X.L.id : X.t.id });
  if (matchMedia('(pointer:coarse)').matches) { const f = new File([X.blob], 'metamorphormers.png', { type: 'image/png' }); let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [f] }); } catch (e) {} if (!can) return sheet(url, X); try { await navigator.share({ files: [f], text }); } catch (e) { if (!e || e.name !== 'AbortError') sheet(url, X); } return; }
  let cp = null, w = null; try { if (navigator.clipboard && window.ClipboardItem) cp = navigator.clipboard.write([new ClipboardItem({ 'image/png': X.blob })]).then(() => 1, () => 0); } catch (e) {} try { w = window.open(url, '_blank'); if (w) w.opener = null; } catch (e) {} if (!w) return sheet(url, X); const a = document.createElement('a'), u = URL.createObjectURL(X.blob); a.href = u; a.download = 'metamorphormers.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); const c = await Promise.race([cp, new Promise(r => setTimeout(r, 1500))]); toast(c ? '画像を保存してコピーしました。投稿画面で貼り付け（Ctrl+V）てください' : '画像を保存しました。投稿画面で添付してください'); };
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
  const P = INDEX.filter(l => inReg(l, ZF.r) && inAtt(l, ZF.a)), XL = P.map(l => BY[l.id + '@']), V = ZF.o === 'x' ? XL.filter(l => DB.found[l.id]) : P.filter(l => !ZF.o || (ZF.o === 'y') === !!DB.found[l.id]), F = ZF.o || ZF.r || ZF.a;
  $('zc').innerHTML = F ? `<b>${V.length}種</b>を表示中${ZF.o === 'x' ? '' : ZF.r || ZF.a ? `　所持 ${cnt(P)}` : ''}` : ''; $('zc').hidden = !F;
  const cell = l => { const k = DB.found[l.id]; return `<button type="button" data-l="${l.id}" class="${k ? 'y' : 'n'} r${l.star}" style="--c:${l.co}" ${k || TEST ? '' : 'disabled'}>${k ? `<img alt="${l.alt ? '色違いの' : ''}${l.n}のカード" data-src="art/${baseId(l.id)}-t.webp">${!l.alt && DB.found[l.id + '@'] ? '<span class="al">色違い</span>' : ''}` : `<img class="bk" alt="" data-src="art/back.webp"><em>？</em><b>${TEST ? l.n : ATN[l.at]}</b><small>${TEST ? 'テスト用に見られます' : l.reg === '*' ? 'どこかの地域' : REG.find(r => r.id === l.reg).n}</small>`}</button>`; };
  const reward = !F && got13() ? `<figure class="rw"><img alt="最初の13種がそろったごほうびの絵。全員集合" data-src="art/all.webp"><figcaption>最初の13種、そろった。おめでとう。</figcaption></figure>` : '';
  $('zg').innerHTML = reward + [6, 5, 4, 3, 2].map(s => { const l = V.filter(l => l.star === s).sort((a, b) => rg(a) - rg(b)); return l.length ? `<div><h3><span class="r${s}" style="${s === 6 ? '' : 'color:#ffd56b'}">${'★'.repeat(s)}</span> ${RANK[s]}<span style="display:inline-block">（${ZF.o === 'x' ? l.length : cnt(P.filter(l => l.star === s))}）</span></h3><div class="g">${l.map(cell).join('')}</div></div>` : ''; }).join('') + (V.length ? '' : `<p class="no">${!P.length ? 'この組み合わせの生き物はいません。' : ZF.o === 'x' ? '色違いは、まだ持っていません。約100回に1回、どの生き物にもあらわれます。' : ZF.o === 'y' ? 'まだ持っていません。こはくを割って見つけよう。' : 'ここは、ぜんぶそろっています！'}</p>`);
  /* 画像は、見えるところに来た分だけ読む（300種でも最初に全部読まない） */
  if (ZIO) ZIO.disconnect(); const io = ZIO = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const im = e.target, x = im.closest('[data-l$="@"]'); if (x) im.onload = () => { im.onload = null; im.src = recolor(im, x.dataset.l).toDataURL('image/jpeg', .88); }; im.src = im.dataset.src; io.unobserve(im); } }, { root: $('zk'), rootMargin: '240px' });
  for (const im of $('zg').querySelectorAll('img[data-src]')) io.observe(im);
}
const zset = (k, v) => { wake(); snd('ui'); ZF[k] = v; zlist(); $('zk').scrollTop = 0; };
$('zf').onclick = e => { const b = e.target.closest('[data-o]'); if (b) zset('o', b.dataset.o); }; $('zr').onchange = e => zset('r', e.target.value); $('za').onchange = e => zset('a', e.target.value);
$('zg').onclick = e => { const b = e.target.closest('button'); if (!b) return; wake(); snd('ui'); ZY = $('zk').scrollTop; CUR = BY[b.dataset.l]; FROM = CUR.reg === '*' ? DB.reg : CUR.reg; if (DB.found[CUR.id]) result({ zk: 1 }); else hold(); };

/* ---- 称号 ---- 持っている生き物の数から、そのつど決まる（保存はしない） */
const nT = t => t.P.filter(l => DB.found[l.id]).length, hasT = t => nT(t) >= t.need;
function titles() {
  hideAll(); mode('still', () => { M.no3 = 1; }); show('tt', { home: 1 }); $('tt').scrollTop = 0; $('tn').textContent = `${TTL.filter(hasT).length} / ${TTL.length}`;
  $('tl').innerHTML = ['特別', '属性', '地域'].map(g => `<div><h3>${g}</h3><div class="g">${TTL.filter(t => t.g === g).map(t => { const n = Math.min(nT(t), t.need), ok = n >= t.need; return `<button type="button" data-t="${t.id}" class="${ok ? 'y' : 'n'}${t.gold ? ' au' : ''}" ${ok || TEST ? '' : 'disabled'}><b>${ok || TEST ? t.n : '？？？'}</b><small>${t.c}</small><i style="--p:${n / t.need}"></i><em>${n} / ${t.need}</em></button>`; }).join('')}</div></div>`).join('');
}
/* 称号の画像：持っている中で珍しいカード3枚と、称号の名前 */
async function titleCard(t) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), F = (t.P.filter(l => DB.found[l.id]).length ? t.P.filter(l => DB.found[l.id]) : t.P).slice().sort((a, b) => b.star - a.star), img = l => new Promise(f => { const m = new Image(); m.onload = () => f(l.alt ? recolor(m, l.id) : m); m.onerror = () => f(null); m.src = `art/${l.id ? baseId(l.id) + '-t' : l}.webp`; });
  const reg = t.id.startsWith('r-') && t.id.slice(2, -1), H = F.slice(0, 3), [T3, W, back] = await Promise.all([Promise.all(H.map(img)), reg ? [] : Promise.all(Array.from({ length: 20 }, (_, i) => img(F[(i + (F.length > 6 ? 3 : 0)) % F.length]))), reg ? img('bg-' + reg) : null, Promise.race([document.fonts.load(`900 90px ${AFN}`, t.n + 'メタモルフォーマーズ'), new Promise(f => setTimeout(f, 3000))]).catch(() => 0)]);
  g.fillStyle = '#0c0a0b'; g.fillRect(0, 0, CW, CH);
  if (back) { const k = Math.max(CW / back.naturalWidth, CH / back.naturalHeight), w = back.naturalWidth * k, h = back.naturalHeight * k; g.drawImage(back, (CW - w) / 2, (CH - h) / 2, w, h); }
  W.forEach((m, i) => { if (m) g.drawImage(m, i % 4 * 270, Math.floor(i / 4) * 337 - 60, 270, 337); });
  const q = g.createLinearGradient(0, 0, 0, CH); q.addColorStop(0, back ? 'rgba(8,6,8,.35)' : 'rgba(8,6,8,.72)'); q.addColorStop(.55, 'rgba(8,6,8,.76)'); q.addColorStop(.7, 'rgba(8,6,8,.97)'); q.addColorStop(1, '#080608'); g.fillStyle = q; g.fillRect(0, 0, CW, CH);
  const col = t.gold ? ['#b57d10', '#fff3b8', '#d99a20', '#fffbe0', '#a06a08'] : ['#8b96a3', '#ffffff', '#8f9ba8', '#f4f8fc', '#77828f'], fo = (x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); col.forEach((v, i) => f.addColorStop(i / 4, v)); return f; };
  const pos = H.length === 3 ? [[CW / 2 + 285, 455, .15, 410], [CW / 2 - 285, 455, -.15, 410], [CW / 2, 425, 0, 500]] : H.length === 2 ? [[CW / 2 + 215, 440, .08, 430], [CW / 2 - 215, 440, -.08, 430]] : [[CW / 2, 425, 0, 520]];
  pos.forEach(([x, y, r, w], i) => { const m = T3[H.length - 1 - i], h = w * 1.25; if (!m) return; g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 46; g.fillStyle = '#000'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowBlur = 0; g.imageSmoothingQuality = 'high'; g.drawImage(m, -w / 2, -h / 2, w, h); g.restore(); });
  g.textAlign = 'center'; const Tx = (s, y, f, v) => { g.font = f; g.lineJoin = 'round'; g.strokeStyle = '#070608'; g.lineWidth = 12; g.strokeText(s, CW / 2, y); g.fillStyle = v; g.fillText(s, CW / 2, y); }, Z = n => `900 ${n}px "Zen Kaku Gothic New",sans-serif`;
  const z = Math.min(150, 900 / [...t.n].length); Tx('称号', 870, Z(40), '#fff'); Tx(t.n, 905 + z * .95, `900 ${z}px ${AFN}`, fo(120, 860, 960, 1090)); Tx(`${t.c}　達成`, 1140, Z(42), '#fff');
  Tx('メタモルフォーマーズ', 1222, `900 36px ${AFN}`, '#fff'); Tx('red-freegames.github.io/metamorphormers', 1264, Z(22), '#cfc8bd');
  g.strokeStyle = fo(0, 0, CW, CH); g.lineWidth = 8; g.strokeRect(22, 22, CW - 44, CH - 44); g.lineWidth = 2; g.strokeRect(36, 36, CW - 72, CH - 72);
  return c;
}
let TV = null; function titleView(id) {
  const t = TTL.find(t => t.id === id), X = TV = { t, blob: null, cv: null, text: `称号「${t.n}」を手に入れた。\n${t.c}、達成。\n\n#メタモルフォーマーズ #REDFREEGAMES\n${SITE}` };
  hideAll(); mode('still', () => { M.no3 = 1; }); show('tv', { home: 1 }); $('tv').scrollTop = 0; $('vi').removeAttribute('src'); $('vi').alt = ''; snd(t.gold ? 'star6' : 'star4');
  titleCard(t).then(c => { if (TV !== X) return; X.cv = c; c.toBlob(b => { X.blob = b; if (TV !== X) return; const u = URL.createObjectURL(b); $('vi').onload = () => setTimeout(() => URL.revokeObjectURL(u), 1000); $('vi').alt = `称号「${t.n}」。${t.c}、達成`; $('vi').src = u; }, 'image/png'); }).catch(() => { X.fail = 1; });
}
for (const i of ['tl', 'nt']) $(i).onclick = e => { const b = e.target.closest('[data-t]'); if (b) { wake(); titleView(b.dataset.t); } };

/* ---- ボタン ---- */
const on = (i, f) => { $(i).onclick = () => { wake(); snd('ui'); f(); }; };
on('go', map); on('tz', () => { ZY = 0; zukan(); }); on('home', title); on('pu', () => pull(RG.id)); on('ge', hold); on('ag', () => pull(FROM)); on('rm', map); on('rv', hold); on('rz', zukan); on('rt', title); on('zt', titles); on('tk', zukan); on('vl', titles); on('vr', map);
$('rg').onclick = e => { const b = e.target.closest('button'); if (b) { wake(); pick(b.dataset.r); } };
$('skip').onclick = () => { if (!M) return; $('cu').hidden = true; if (M.k === 'hold' || M.k === 'wait' || M.k === 'body' || M.k === 'fight') result(); };
const mu = () => { $('mute').textContent = DB.mute ? '音 オフ' : '音 オン'; $('mute').setAttribute('aria-pressed', !DB.mute); }; mu(); $('mute').onclick = () => { DB.mute = !DB.mute; save(); mu(); if (DB.mute) { AC && AC.suspend(); } else { wake(); setTimeout(() => snd('ui'), 60); } };
$('ga').addEventListener('pointerdown', e => { wake(); if (!M) return; if (M.tap) M.tap(); M.down = 1; }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (M) M.down = 0; }); $('ga').addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.key === 'Escape') $('sh').hidden = true; if ((e.key === ' ' || e.key === 'Enter') && !$('ga').hidden && M && !(document.activeElement && document.activeElement.id === 'skip')) { e.preventDefault(); wake(); if (!e.repeat && M.tap) M.tap(); M.down = 1; } }); addEventListener('keyup', e => { if (M && (e.key === ' ' || e.key === 'Enter')) M.down = 0; });
document.addEventListener('visibilitychange', () => { if (M) M.down = 0; if (AC && !DB.mute) document.hidden ? AC.suspend() : AC.resume(); }); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); }, 120); });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); $('ld').hidden = false; $('lt').textContent = '画面の表示が止まりました。ページを読みこみなおしてください'; });

/* ---- くり返し ---- 重い端末では、絵の細かさを自動で下げる */
let last = 0, slow = 0; function frame(now) { requestAnimationFrame(frame); const raw = Math.max(0, now - last) / 1000, dt = Math.min(.05, raw); last = now; if (!M || document.hidden) return; if (raw < .3) { slow = slow * .96 + raw * .04; if (slow > .034 && Q > .5 && M.t > 1.2) { Q *= .8; slow = .016; size(); } } M.t += dt; const m = M; m.upd(M.t, dt); if (M && !M.no3 && m === M) draw(); }
if (!R3) $('lt').textContent = 'この端末のブラウザでは、3Dの画面を表示できませんでした。ほかのブラウザでお試しください'; else { size(); Promise.race([texLoad(wide() ? 'title' : 'title-v'), new Promise(f => setTimeout(f, 6000))]).catch(() => 0).then(() => { title(); draw(); $('ld').hidden = true; last = performance.now(); requestAnimationFrame(frame); }); }
if (location.hash === '#test') window.TT = { get M() { return M; }, set M(v) { M = v; }, pull, hold, artWake, artFight, result, title, map, zukan, titles, titleView, artCard, DB, set CUR(v) { CUR = v; }, get CUR() { return CUR; }, set FROM(v) { FROM = v; }, get RES() { return RES; }, shareText, draw1, INDEX, FULL, loadLife, ATK_K };
