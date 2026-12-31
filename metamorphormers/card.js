'use strict';
/* キャラクターカード（1080×1350）。覚醒した全身のうしろに、もとの生き物を大きく立たせる */
const CW = 1080, CH = 1350, NO = id => LIFE.findIndex(l => l.id === id) + 1;
/* うしろの生き物 [x, y, 大きさ, 向きx, 向きy, 向きz] */
const BK = { bee: [0, 1.75, 1.5, 1.25, 0, 0], gomi: [0, 1.7, 1.5, 1.35, 0, 0], kuro: [0, 1.7, 1.5, 1.3, 0, 0], hera: [0, 1.5, 1.45, 1.2, 0, 0], mor: [0, 1.6, 1.25, 1.35, 0, 0], eel: [0, 1.7, 1.6, 1.1, .5, 0], bat: [0, 1.6, 1.4, 1.2, .3, 0], ari: [0, 1.7, 1.5, 1.2, 0, 0], kiri: [0, 1.6, 1.5, 1.3, 0, 0], shako: [0, 1.6, 1.5, 1.15, .2, 0], tako: [0, 1.8, 1.9, .1, 0, 0], kura: [0, 1.6, 1.7, .05, 0, 0], kuma: [0, 1.7, 1.6, 1.2, 0, 0] };
const FOIL = { 3: ['#8b5a2b', '#e7b77c', '#6f421b', '#f3d2a0', '#8b5a2b'], 4: ['#7c8794', '#f4f8fc', '#77828f', '#ffffff', '#8b96a3'], 5: ['#a8740e', '#fff0a8', '#b57d10', '#fffbe0', '#a06a08'], 6: ['#ff6b9a', '#ffe26b', '#6bffc0', '#6bb8ff', '#d07bff', '#ff6b9a'] };
/* 3Dの部分。w×h の画素で描いて、キャンバスを返す */
function cardShot(L, w, h) {
  size(w, h, 1); hideAll(); clean(); U.uT.value = 2; goto(null); const c = L.id === 'kuro' ? '#5d6a84' : L.id === 'eel' ? '#8fb53f' : L.co, P = flat(c); P.a = mixc(c, '#000000', .28); P.b = mixc(c, '#ffffff', .12); P.c = mixc(c, '#ffffff', .5); P.sc = '#ffffff'; P.sun = [-.55, .7, .75]; paint(P);
  const C = CP[L.id], b = show3(L.id), k = BK[L.id]; b.position.set(k[0] + .5, k[1] + .75, -7); b.scale.setScalar(k[2] * 1.35); b.rotation.set(k[3], k[4], k[5]); b.idle(.35); b.mats.forEach(m => m.uniforms.uTint.value.set(...mixc(c, '#000000', .62), .8));
  hero.load(L.id); hero.show(true); hero.wave(1); hero.pose(C.P, { z: -3, ry: C.ry, t: 1.2, y: C.y || 0 }); setCam(...(C.cam || [-.3, .82, -.98, .14, 1.1, -3, .07])); cam.fov = 53; cam.updateProjectionMatrix();
  for (let i = 0; i < 46; i++) { const a = rnd(i) * TAU, r = .5 + rnd(i + 3) * 1.6; FX.dot.add(Math.cos(a) * r, .9 + Math.sin(a) * r * 1.2, -3 + (rnd(i + 6) - .6) * 2, .03 + rnd(i + 9) * .05, i % 3 ? '#ffffff' : L.co, .9, 1); }
  post.lines = 0; draw(); const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(cv, 0, 0, w, h); b.mats.forEach(m => m.uniforms.uTint.value.w = 0); hideAll(); size(); return o;
}
const FD = '"Dela Gothic One",sans-serif', FZ = '"Zen Kaku Gothic New",sans-serif';
/* ok()：作り始める前に、まだ必要かをたしかめる */
async function card(L, ok) {
  if (ART[L.id] && !ART[L.id].ng) try { return await artCard(L, ok); } catch (e) { ART[L.id].ng = 1; }
  await bodies(L.id);
  try { await Promise.race([Promise.all([document.fonts.load('400 60px "Dela Gothic One"', 'メタモルフォーマーズ型「」0123456789/' + L.say + L.n + L.type), document.fonts.load('900 30px "Zen Kaku Gothic New"', '力速さ守りしぶとさ★型世界中red-freegames.github.io/metamorphormers' + L.sci + REG.map(r => r.n).join(''))]), new Promise(o => setTimeout(o, 2500))]); } catch (e) {}
  if (ok && !ok()) return null; const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), INK = '#17130f', M = 26, sh = cardShot(L, CW, CH); g.textBaseline = 'alphabetic';
  /* わく */ const fo = g.createLinearGradient(0, 0, CW, CH), F = FOIL[L.star]; for (let i = 0; i < 9; i++) fo.addColorStop(i / 8, F[i % (F.length - (L.star === 6 ? 0 : 1))]); g.fillStyle = fo; g.fillRect(0, 0, CW, CH);
  const cut = 54, out = m => { g.beginPath(); g.moveTo(m + cut, m); g.lineTo(CW - m, m); g.lineTo(CW - m, CH - m - cut); g.lineTo(CW - m - cut, CH - m); g.lineTo(m, CH - m); g.lineTo(m, m + cut); g.closePath(); }; g.fillStyle = INK; out(M - 8); g.fill(); g.save(); out(M); g.clip(); g.drawImage(sh, 0, 0);
  /* 下の帯 */ const Y = 1064, gr = g.createLinearGradient(0, Y - 250, 0, Y + 60); gr.addColorStop(0, 'rgba(23,19,15,0)'); gr.addColorStop(1, 'rgba(23,19,15,.92)'); g.fillStyle = gr; g.fillRect(0, Y - 250, CW, 320); g.fillStyle = INK; g.fillRect(0, Y + 60, CW, CH);
  const T = (s, x, y, z, f, col, { st, lw = .2, mw, al = 'left' } = {}) => { const w = f === FZ ? 900 : 400; g.textAlign = al; g.font = `${w} ${z}px ${f}`; if (mw) { const m = g.measureText(s).width; if (m > mw) g.font = `${w} ${z *= mw / m}px ${f}`; } if (st) { g.lineJoin = 'round'; g.lineWidth = z * lw; g.strokeStyle = st; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); const r = g.measureText(s).width; g.textAlign = 'left'; return r; };
  /* 名前（たて書き） */ const n = [...L.n], z = Math.min(118, 930 / n.length), nx = CW - M - 30 - z / 2; const lt = (f) => n.forEach((q, i) => { const sm_ = 'ァィゥェォャュョッ'.includes(q) ? z * .11 : 0; f(q, nx + sm_, M + 38 + z * (.88 + i) - sm_ * .9); }); g.font = `400 ${z}px ${FD}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = z * .26; lt((q, x, y) => g.strokeText(q, x, y)); g.fillStyle = '#fff'; lt((q, x, y) => g.fillText(q, x, y)); g.textAlign = 'left';
  /* 左上 */ const st = '★'.repeat(L.star); T(st, M + 66, M + 66, 46, FZ, '#fff', { st: INK, lw: .28 }); T(`${NO(L.id)}/${ALL}　${L.type}型`, M + 34, M + 120, 34, FD, '#fff', { st: INK, lw: .28 });
  /* 決め台詞 */ T(`「${L.say}」`, M + 14, Y + 46, 80, FD, '#fff', { mw: CW - M * 2 - 40 });
  /* 力の表 */ const sx = M + 34, sw = (CW - M * 2 - 68 - 60) / 4, bar = L.id === 'kuro' ? '#a9b4c6' : L.co; ['力', '速さ', '守り', 'しぶとさ'].forEach((s, i) => { const x = sx + i * (sw + 20); T(s, x, Y + 112, 30, FZ, '#fff'); for (let j = 0; j < 5; j++) { g.fillStyle = j < L.st[i] ? bar : '#4a433b'; const w = (sw - 16) / 5, u = x + j * (w + 4); g.beginPath(); g.moveTo(u + 6, Y + 126); g.lineTo(u + w, Y + 126); g.lineTo(u + w - 6, Y + 148); g.lineTo(u, Y + 148); g.fill(); } });
  /* 題名 */ g.fillStyle = L.co; g.fillRect(0, CH - M - 76, CW, 80); const k = lum(L.co) < .5 ? '#fff' : INK; T('メタモルフォーマーズ', M + 34, CH - M - 24, 44, FD, k); T('red-freegames.github.io/metamorphormers', CW - M - 74, CH - M - 27, 24, FZ, k, { al: 'right' });
  g.restore(); g.lineWidth = 4; g.strokeStyle = L.star > 4 ? '#fff' : 'rgba(255,255,255,.55)'; out(M + 12); g.stroke(); return c;
}
