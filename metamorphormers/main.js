'use strict';
/* 流れ：題名 → 地域 → こはくのガチャ → 長押しで覚醒 → 戦い → 結果 */
const $ = i => document.getElementById(i), SITE = 'https://red-freegames.github.io/metamorphormers/', TEST = !!window.TESTPLAY, ALL = LIFE.length;
const track = (n, p) => { try { window.gtag && gtag('event', n, p || {}); } catch (e) {} };
let M = null, CUR = null, FROM = ''; const SC = ['ti', 'ma', 'ga', 'cd', 'cu', 're', 'zk'];
const show = (id, o = {}) => { SC.forEach(s => { $(s).hidden = s !== id; }); $('home').hidden = !(o.home); $('mute').hidden = !!(o.skip || o.none); $('skip').hidden = !o.skip; $('fx').textContent = ''; };
const mode = (k, upd, o = {}) => { M = { k, t: 0, upd, i: 0, ...o }; clean(); };
const word = (s, x, y, z, r, l = .95) => { const e = document.createElement('span'); e.textContent = s; const w = Math.min(innerWidth, innerHeight * .8); e.style.cssText = `left:${x}%;top:${y}%;font-size:${Math.min(z * w / 100, innerWidth * .9 / s.length)}px;--r:${r}deg;--l:${l}s`; $('fx').append(e); setTimeout(() => e.remove(), l * 1000 + 60); };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const nFound = () => LIFE.filter(l => DB.found[l.id]).length;
const hideAll = () => { arQ.visible = false; };

/* ---- 題名 ---- 横長は題名の絵、縦長は人物の絵 */
const HERO = 'shako', wide = () => cam.aspect > 1; function title() {
  hideAll(); show('ti'); $('ti').scrollTop = 0; $('tz').textContent = `能力図鑑　${nFound()} / ${ALL}`; for (const n of ['amber1', 'amber2', 'amber3', 'bg-' + DB.reg]) texLoad(n).catch(() => 0);
  mode('title', t => {
    clean(); U.uT.value = t; arQ.visible = false; setCam(calm ? 0 : Math.sin(t * .3) * .12, 0, 6, 0, 0, 0); if (wide() && has('title')) back('title', { z: 0, k: 1.06, li: 1.1 }); else if (artOk(HERO)) { const p = Math.sin(t * .35) * .5 + .5; artView(HERO, .5, .54, 1.04 - p * .03, { h: .86, tl: sway(t, .022), rv: t < 1.1 ? .02 + ei(K(t, .15, 1.1)) * 1.5 : 2, gn: 1.15 }); } else { texLoad('title').catch(() => 0); artLoad(HERO).catch(() => 0); } if (t < .3) post.dark = 1 - K(t, 0, .3); ember(t, '#ff6a40');
  });
}
/* 火の粉 */
const ember = (t, c, n = 26) => { for (let i = 0; i < n; i++) { const [w, h] = view(6), v = (rnd(i) + t * (.03 + rnd(i + 4) * .05)) % 1; FX.dot.add((rnd(i + 2) - .5) * w + Math.sin(t + i) * .1, (v - .5) * h, .1, .03 + rnd(i + 7) * .05, c, Math.sin(v * Math.PI) * .8); } };

/* ---- 地域 ---- */
$('rg').innerHTML = REG.map(r => `<button type="button" data-r="${r.id}">${r.n}<small>${r.d}</small></button>`).join('');
const pool = r => LIFE.filter(l => l.reg === r || l.reg === '*'); let RG = null;
function pick(id, q) { RG = REG.find(r => r.id === id) || REG[0]; DB.reg = RG.id; save(); for (const b of $('rg').children) { b.classList.toggle('on', b.dataset.r === RG.id); b.setAttribute('aria-pressed', b.dataset.r === RG.id); } const n = LIFE.filter(l => l.reg === RG.id), f = n.filter(l => DB.found[l.id]); $('rn').textContent = f.length === n.length ? (DB.found.kuma ? 'この地域の生き物は、ぜんぶ見つけた。' : 'この地域の3種は見つけた。でも、ごくまれに……？') : `見つけた生き物　${f.length} / ${n.length}`; for (const x of ['bg-' + RG.id, ...n.map(l => l.id + '-c')]) texLoad(x).catch(() => 0); if (!q) snd('pick'); if (M && M.k === 'map') M.t1 = M.t; }
/* 板にかくれないところの真ん中 [x, y] と、使える [幅, 高さ] */
const free = el => { const [w, h] = view(6), r = el.getBoundingClientRect(), sd = r.width < innerWidth * .9 && r.height > innerHeight * .6; return sd ? [-w * r.width / innerWidth / 2, 0, w * (1 - r.width / innerWidth), h] : [0, h * (1 - r.top / innerHeight) / 2, w, h * r.top / innerHeight]; };
function map() {
  hideAll(); show('ma', { home: 1 }); let on = null, old = null, t0 = 0; mode('map', t => {
    clean(); arQ.visible = false; setCam(0, 0, 6, 0, 0, 0); const [x, y, w, h] = free($('ma').firstElementChild), n = 'bg-' + RG.id; if (n !== on && has(n)) { old = on; on = n; t0 = t; } const k = K(t, t0, t0 + .35); if (old && k < 1) back(old, { x, y }); if (on) back(on, { x, y, k: 1.3 - eo(k) * .08, al: k, li: 1.25 });
    const e = t - (M.t1 || 0), z = Math.min(w * .36, h * .5); LIFE.filter(l => l.reg === RG.id).forEach((l, i) => { const q = eo(K(e, .1 + i * .08, .45 + i * .08)), kn = DB.found[l.id]; if (q > 0) { FX.dot.add(x + (i - 1) * z * .86, y - h * .06, -.1, z * .75, kn ? l.co : '#000000', .5 * q); spr(l.id + '-c', x + (i - 1) * z * .86, y - h * .06 - (1 - q) * .5 + (i % 2 ? .12 : 0) * z + Math.sin(t * 1.6 + i * 2) * .04, .1, z, { al: q, ry: Math.sin(t * .8 + i) * .22, ti: kn ? null : ['#ff4a28', .93] }); } });
  }); pick(DB.reg, 1);
}

/* ---- ガチャ ---- */
const WT = { 3: 46, 4: 33, 5: 20, 6: 2.5 };
function draw1(r) { const P = pool(r), left = P.some(l => l.reg !== '*' && !DB.found[l.id]), w = P.map(l => (l.star === 6 ? WT[6] + Math.min(DB.dry, 25) * .5 : WT[l.star]) * (left && DB.found[l.id] ? .35 : 1)); let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < P.length; i++) if ((x -= w[i]) < 0) return P[i]; return P[0]; }
const AM = { 3: ['#e07d08', '#ffd25a'], 4: ['#c4183c', '#ff9c84'], 5: ['#1244c4', '#7fd4ff'], 6: ['#c89ae8', '#ffffff'] };
const say = (a, b) => { $('msg').hidden = !a; $('msg').children[0].textContent = a || ''; $('msg').children[1].textContent = b || ''; $('msg').children[1].hidden = !b; };
function pull(r, force) {
  if (force) CUR = BY[force]; else { CUR = draw1(r); DB.n++; DB.dry = CUR.star === 6 ? 0 : DB.dry + 1; save(); track('metamor_pull', { reg: r, id: CUR.id }); } FROM = r; const L = CUR, c = L.id + '-c', NEED = ['amber1', 'amber2', 'amber3', c], ld = () => NEED.concat('bg-' + r).forEach(n => texLoad(n).catch(() => 0)); snd('whoosh'); ld(); artLoad(L.id).catch(() => 0);
  hideAll(); show('ga'); $('msg').className = ''; say(''); let n = 0, tt = -9, tb = null, t0 = null; const k0 = AM[3], k1 = AM[L.star], bg = 'bg-' + r;
  mode('gacha', t => {
    clean(); arQ.visible = false; const wt = NEED.some(n => !has(n)); if (t0 == null) { if (wt) { if (t > .6) say('こはくを掘りだしています'); if (t > 6 && !M.ng) { M.ng = 1; ld(); } return; } t0 = t; say(''); }
    const a = t - t0, sh = Math.exp(-(t - tt) * 9), [vw, vh] = view(6), z = Math.min(vw * .92, vh * .56); if (tb == null) {
      const f = K(a, .05, .5), y = lerp(5, .25, ei(f)) + (f >= 1 ? Math.abs(Math.sin(K(a, .5, .9) * 3.14)) * .25 : 0) + Math.sin(t * 1.6) * .04; if (f >= 1 && !M.dr) { M.dr = 1; snd('drop'); buzz(20); say('こはくをたたいて割る', 'あと3回'); } setCam(0, 0, 6 - sh * .25, 0, 0, 0, sh * Math.sin(t * 60) * .03); back(bg, { li: .45, bl: 2.5 });
      const c2 = n >= 2, g = c2 && L.star > 3 ? [k1[0], k1[1]] : null, X = Math.sin(t * 70) * sh * .09; FX.dot.add(X, y, -.2, z * 1.1, c2 ? k1[0] : k0[0], .55 + sh * .4); if (!c2) { spr('amber1', X, y, 0, z * (1 + sh * .06), { rz: Math.sin(t * 50) * sh * .05, li: 1.1 + n * .15 + sh * .4 }); spr(c, X, y + .02, .02, z * .34, { ti: ['#120603', .96], ry: Math.sin(t * .7) * .3, al: .95 }); } else spr('amber2', X, y, 0, z * (1.02 + sh * .08), { rz: Math.sin(t * 50) * sh * .06, li: 1.3 + sh * .5, gr: g });
      if (t - tt < .5) for (let i = 0; i < 9; i++) { const d = sph(i + n * 5), q = t - tt; spr('amber3', d[0] * (1 + q * 6), y + d[1] * (1 + q * 5) - q * q * 8, .4 + q * 3, .32 * (1 - q), { uv: SHARD[(i * 5 + n) % 12], rz: q * 9 + i, gr: g }); } ember(t, k0[1], 14);
    } else {
      const q = t - tb, P = $('cd').hidden ? [0, 0, vw, vh] : free($('cd').firstElementChild); M.p = M.p ? M.p.map((v, i) => lerp(v, P[i], .14)) : P; const [x, y, w, h] = M.p, s = Math.min(w * .98, h * .98) * (.9 + Math.sin(cl(q * 2.4) * 3.14) * .25); setCam(0, 0, 6, 0, 0, 0); back(bg, { li: .55, bl: 2 }); FX.dot.add(x, y, -.1, s * .95, L.co, .6); spr(c, x, y + Math.sin(t * 1.5) * .05, .1, s, { ry: Math.sin(t * .8) * .2, li: 1.15, ti: ['#ffffff', 1 - K(q, .05, .3)] });
      if (q < .3) flash(1 - K(q, 0, .3)); if (q < 1.5) for (let i = 0; i < 34; i++) { const d = sph(i); spr('amber3', d[0] * (.8 + q * 9), d[1] * (.8 + q * 7) - q * q * 4, Math.abs(d[2]) * q * 6, .3 + rnd(i) * .6, { uv: SHARD[i % 12], rz: q * 5 + i, ry: q * 4 + i, gr: L.star > 3 ? k1 : null }); } if (q < 1) { post.lines = 1 - q; ring(x, y, 0, .5 + eo(q) * 5, .2 * (1 - q), k1[1], 1 - q, 'z'); } ember(t, L.co, 20);
      if (q > .75 && !M.cd) { M.cd = 1; $('cd').hidden = false; $('ga').hidden = true; const s = $('cd'), R = REG.find(r => r.id === FROM); s.querySelector('.st').innerHTML = `<b>${'★'.repeat(L.star)}</b>　${L.reg === '*' ? '世界中のどこにでもいる' : R.n}`; s.querySelector('h2').textContent = L.n; s.querySelector('.tx').textContent = L.real; $('ge').focus({ preventScroll: true }); }
    }
  }, { tap() { if (tb != null || !M.dr || M.t - tt < .16) return; n++; tt = M.t; buzz(n * 15); if (n < 3) { snd('crack'); if (n === 2 && L.star > 3) { snd('color'); say(L.star === 6 ? '見たことのない色……' : 'こはくの色が変わった', 'あと1回'); } else say('こはくをたたいて割る', `あと${3 - n}回`); } else { tb = M.t; say(''); snd('smash'); setTimeout(() => snd('star' + L.star), 250); } } });
}

/* ---- 覚醒（絵が来ていなければ少し待つ） ---- */
function hold() {
  const L = CUR; if (artOk(L.id)) return artHold(); hideAll(); show('ga', { skip: 1 }); $('msg').className = 'lo'; say('力を呼びおこしています'); mode('wait', () => clean()); const m = M;
  artLoad(L.id).then(() => { if (M === m) hold(); }, () => { if (M !== m) return; say('絵を読みこめませんでした', '画面を押すと、やり直します'); M.tap = hold; });
}

/* ---- 結果 ---- */
let RES = null;
function result(o = {}) {
  const L = CUR, isNew = !o.zk && !DB.found[L.id]; if (!o.zk) { DB.found[L.id] = (DB.found[L.id] || 0) + 1; save(); track('metamor_awaken', { id: L.id, all: nFound() }); } FROM = FROM || (L.reg === '*' ? 'af' : L.reg); mode('still', () => { M.no3 = 1; }); RES = { L, blob: null, cv: null }; const X = RES;
  show('re', { none: innerWidth < 900 }); $('re').scrollTop = 0; const de = document.documentElement.style; de.setProperty('--co', L.co); $('h2').hidden = true; const im = $('hi'), kc = $('kc'); im.hidden = true; kc.className = 's' + L.star; $('rl').hidden = false; $('rl').textContent = 'カードを作っています';
  $('rb').textContent = `${L.n}の力`; $('ra').textContent = `${L.reg === '*' ? '世界中' : REG.find(x => x.id === L.reg).n}　${'★'.repeat(L.star)}`; $('rp').textContent = L.pow; $('rh').textContent = `本物の${L.n}`; $('rr').textContent = L.real; const n = nFound(); $('nw').innerHTML = o.zk ? '' : [isNew && '図鑑に新しいカードが加わった。', `能力図鑑　${n} / ${ALL}`, n === ALL && 'すべての力に目覚めた！'].filter(Boolean).map(s => `<span>${s}</span>`).join(''); $('ag').textContent = '同じ地域でもう一度引く';
  setTimeout(async () => { try { const c = await artCard(L); if (RES !== X) return; X.cv = c; c.toBlob(b => { X.blob = b; if (RES !== X) return; const u = URL.createObjectURL(b); im.onload = () => { $('rl').hidden = true; im.hidden = false; if (c.cut) { const h = $('h2'); h.getContext('2d').clearRect(0, 0, h.width, h.height); h.getContext('2d').drawImage(c.cut, 0, 0); h.hidden = calm; } kc.classList.add('ok'); setTimeout(() => URL.revokeObjectURL(u), 1000); }; im.alt = `${L.n}の力に目覚めた姿のカード。「${L.say}」`; im.src = u; if (!o.zk) snd('star' + L.star); }, 'image/png'); } catch (e) { X.fail = 1; $('rl').textContent = 'カードを作れませんでした'; } }, 60);
}
/* カードを、指やマウスのほうへ傾けて光らせる */
{ const kc = $('kc'), st = (x, y) => { kc.style.setProperty('--x', x.toFixed(3)); kc.style.setProperty('--y', y.toFixed(3)); }; if (!calm) { kc.addEventListener('pointermove', e => { const r = kc.getBoundingClientRect(); st(cl((e.clientX - r.left) / r.width) * 2 - 1, cl((e.clientY - r.top) / r.height) * 2 - 1); }); for (const n of ['pointerleave', 'pointercancel', 'pointerup']) kc.addEventListener(n, () => st(0, 0)); } }

/* ---- シェア（他のゲームと同じ：スマホは共有シート、PCは画像を保存・コピーして投稿画面） ---- */
const shareText = L => `${L.n}の力で、人間をやめた。\n\n「${L.say}」\n\n#メタモルフォーマーズ #REDFREEGAMES\n${SITE}`;
const toast = s => { const o = $('toast'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'toast'; d.setAttribute('role', 'status'); d.textContent = s; document.body.append(d); setTimeout(() => d.remove(), 4500); };
const sheet = url => { $('si').src = RES.cv.toDataURL('image/png'); $('sq').textContent = TEST ? 'シェアされる画像と文' : '画像をつけてXに投稿する'; $('sp').textContent = TEST ? shareText(RES.L) : matchMedia('(pointer:coarse)').matches ? '① 上の画像を長押しして保存\n② Xを開いて、画像を添付' : '① 上の画像を右クリックで保存\n② Xを開いて、画像を添付'; $('sl').hidden = TEST; if (!TEST) $('sl').href = url; $('sh').hidden = false; };
$('sx').onclick = async () => { const X = RES; if (!X.blob) return toast(X.fail ? '画像を作れませんでした' : '画像を準備中です。もう一度押してください'); const text = shareText(X.L), url = 'https://x.com/intent/post?text=' + encodeURIComponent(text); if (TEST) return sheet(url); track('metamor_share', { id: X.L.id });
  if (matchMedia('(pointer:coarse)').matches) { const f = new File([X.blob], 'metamorphormers.png', { type: 'image/png' }); let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [f] }); } catch (e) {} if (!can) return sheet(url); try { await navigator.share({ files: [f], text }); } catch (e) { if (!e || e.name !== 'AbortError') sheet(url); } return; }
  let cp = null, w = null; try { if (navigator.clipboard && window.ClipboardItem) cp = navigator.clipboard.write([new ClipboardItem({ 'image/png': X.blob })]).then(() => 1, () => 0); } catch (e) {} try { w = window.open(url, '_blank'); if (w) w.opener = null; } catch (e) {} if (!w) return sheet(url); const a = document.createElement('a'), u = URL.createObjectURL(X.blob); a.href = u; a.download = 'metamorphormers.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); const c = await Promise.race([cp, new Promise(r => setTimeout(r, 1500))]); toast(c ? '画像を保存してコピーしました。投稿画面で貼り付け（Ctrl+V）てください' : '画像を保存しました。投稿画面で添付してください'); };
$('sc').onclick = () => { $('sh').hidden = true; }; $('sh').onclick = e => { if (e.target === $('sh')) $('sh').hidden = true; };

$('re').addEventListener('scroll', () => { if (!$('re').hidden) $('mute').hidden = innerWidth < 900 || $('re').scrollTop > 24; }, { passive: true });

/* ---- 図鑑 ---- */
function zukan() {
  hideAll(); mode('still', () => { M.no3 = 1; }); const me = M; show('zk', { home: 1 }); $('zk').scrollTop = 0; $('zn').textContent = `${nFound()} / ${ALL}`; const cell = l => { const k = DB.found[l.id]; return `<button type="button" data-l="${l.id}" class="${k ? 'y' : ''}" style="--c:${l.co}" ${k || TEST ? '' : 'disabled'}>${k ? `<img alt="${l.n}のカード" src="art/${l.id}-t.webp">` : `<em>？</em><b>${TEST ? l.n : '未発見'}</b><small>${TEST ? 'テスト用に見られます' : STAR[l.star]}</small>`}</button>`; };
  $('zg').innerHTML = [...REG.map(r => [r.n, LIFE.filter(l => l.reg === r.id)]), ['どこかの地域で、ごくまれに', LIFE.filter(l => l.reg === '*')]].map(([n, l]) => `<div><h3>${n}</h3><div class="g">${l.map(cell).join('')}</div></div>`).join('');
}
$('zg').onclick = e => { const b = e.target.closest('button'); if (!b) return; wake(); snd('ui'); CUR = BY[b.dataset.l]; FROM = CUR.reg === '*' ? DB.reg : CUR.reg; if (DB.found[CUR.id]) result({ zk: 1 }); else hold(); };

/* ---- ボタン ---- */
const on = (i, f) => { $(i).onclick = () => { wake(); snd('ui'); f(); }; };
on('go', map); on('tz', zukan); on('home', title); on('pu', () => pull(RG.id)); on('ge', hold); on('ag', () => pull(FROM)); on('rm', map); on('rv', hold); on('rz', zukan); on('rt', title);
$('rg').onclick = e => { const b = e.target.closest('button'); if (b) { wake(); pick(b.dataset.r); } };
$('skip').onclick = () => { if (!M) return; $('cu').hidden = true; if (M.k === 'hold' || M.k === 'wait' || M.k === 'body' || M.k === 'fight') result(); };
const mu = () => { $('mute').textContent = DB.mute ? '音 オフ' : '音 オン'; $('mute').setAttribute('aria-pressed', !DB.mute); }; mu(); $('mute').onclick = () => { DB.mute = !DB.mute; save(); mu(); if (DB.mute) { AC && AC.suspend(); } else { wake(); setTimeout(() => snd('ui'), 60); } };
$('ga').addEventListener('pointerdown', e => { wake(); if (!M) return; if (M.tap) M.tap(); M.down = 1; }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (M) M.down = 0; }); $('ga').addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.key === 'Escape') $('sh').hidden = true; if ((e.key === ' ' || e.key === 'Enter') && !$('ga').hidden && M && !(document.activeElement && document.activeElement.id === 'skip')) { e.preventDefault(); wake(); if (!e.repeat && M.tap) M.tap(); M.down = 1; } }); addEventListener('keyup', e => { if (M && (e.key === ' ' || e.key === 'Enter')) M.down = 0; });
document.addEventListener('visibilitychange', () => { if (M) M.down = 0; if (AC && !DB.mute) document.hidden ? AC.suspend() : AC.resume(); }); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); }, 120); });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); $('ld').hidden = false; $('lt').textContent = '画面の表示が止まりました。ページを読みこみなおしてください'; });

/* ---- くり返し ---- 重い端末では、絵の細かさを自動で下げる */
let last = 0, slow = 0; function frame(now) { requestAnimationFrame(frame); const raw = Math.max(0, now - last) / 1000, dt = Math.min(.05, raw); last = now; if (!M || document.hidden) return; if (raw < .3) { slow = slow * .96 + raw * .04; if (slow > .034 && Q > .5 && M.t > 1.2) { Q *= .8; slow = .016; size(); } } M.t += dt; const m = M; m.upd(M.t, dt); if (M && !M.no3 && m === M) draw(); }
if (!R3) $('lt').textContent = 'この端末のブラウザでは、3Dの画面を表示できませんでした。ほかのブラウザでお試しください'; else { size(); Promise.race([wide() ? texLoad('title') : artLoad(HERO), new Promise(f => setTimeout(f, 6000))]).catch(() => 0).then(() => { title(); draw(); $('ld').hidden = true; last = performance.now(); requestAnimationFrame(frame); }); }
if (location.hash === '#test') window.TT = { get M() { return M; }, set M(v) { M = v; }, pull, hold, artWake, artFight, result, title, map, zukan, artCard, DB, set CUR(v) { CUR = v; }, get CUR() { return CUR; }, set FROM(v) { FROM = v; }, get RES() { return RES; }, shareText, draw1 };
