/* 共通の土台：画面の切りかえ、丸つけ、ヒント、保存 */
const $ = i => document.getElementById(i), KEY = window.TESTPLAY ? 'yoku-test' : 'yoku-dekimashita';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, c, p, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; if (t === 'button') e.type = 'button'; if (p) p.append(e); return e; };
const track = (n, p) => { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} };
const fresh = () => ({ n: 0, name: 'わたし', t: 0, miss: 0, hint: 0, hold: 0, rel: 0, odd: 0, mo: [] });
let S = fresh(), SNAP = {}, lockd = 0, Z = 3, HX = [], hn = 0, ticks = [], live = 0, later = [], play = 0;
const MO = 18; // 紙に残る「もうすこし」の上限
const wait = (ms, f) => later.push(setTimeout(f, ms));
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.n > 0 && s.n < 10 ? { ...fresh(), ...s, name: String(s.name).slice(0, 8), mo: Array.isArray(s.mo) ? s.mo.slice(-MO).map(a => [+a[0] || 0, +a[1] || 0, +a[2] || 0]) : [] } : null; } catch (e) { return null; } };
const save = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} };
let lt = performance.now(); const frame = t => { const d = Math.min(.1, (t - lt) / 1000); lt = t; if (play && !document.hidden) { S.t += d; for (const f of ticks) f(d); } requestAnimationFrame(frame); }; requestAnimationFrame(frame);
const loop = f => ticks.push(f);

const drag = (e, o) => { let id = null, x, y; e.addEventListener('pointerdown', v => { if (lockd || id !== null) return; Snd.on(); id = v.pointerId; x = v.clientX; y = v.clientY; try { e.setPointerCapture(id); } catch (_) {} o.start && o.start(v); v.preventDefault(); });
  e.addEventListener('pointermove', v => { if (v.pointerId === id) o.move(v.clientX - x, v.clientY - y); }); const u = v => { if (v.pointerId !== id) return; id = null; o.end(v.clientX - x, v.clientY - y); }; e.addEventListener('pointerup', u); e.addEventListener('pointercancel', u); };

/* ── 赤ペン ── */
const say = t => { const c = $('cm'); c.className = ''; c.style.fontSize = ''; c.textContent = t; };
// ③で、先生が相手の名前に気づく
const calls = () => S.name === 'わたし' ? 'どなた ですか。' : /(さん|くん|ちゃん|さま|様|君)$/.test(S.name) ? `${S.name}、ですよね。` : `${S.name}さん、ですよね。`;
const write = (n, done) => { const c = $('cm'), me = n > 3; c.className = me ? 'red me' : 'red te'; c.textContent = ''; let k = 0; c.style.fontSize = ''; (n === 2 ? [RED[2][0], calls()] : RED[n]).forEach((l, j) => { if (j) c.append(document.createElement('br')); for (const ch of l) { const s = el('span', '', c); s.textContent = ch; const sh = n === 3 ? 9 : n === 2 ? 4 : me ? 3 : 0; s.style.cssText = `animation-delay:${k * 55}ms;transform:rotate(${(Math.random() - .5) * sh * 2}deg) translateY(${(Math.random() - .5) * sh * .5}px)`; if (k % 2 === 0 && ch !== ' ') wait(k * 55, () => Snd.p('pen')); k++; } }); for (let z = 23; c.scrollWidth > c.clientWidth && z > 13; z--) c.style.fontSize = z + 'px'; wait(k * 55 + 350, done); };
const svgOn = sg => { sg.querySelectorAll('.ring').forEach(x => x.remove()); sg.insertAdjacentHTML('beforeend', `<svg class="ring" width="${sg.clientWidth}" height="${sg.clientHeight}"><path/></svg>`); return sg.lastElementChild.firstChild; };
const circle = (x, y, rx, ry) => { let d = ''; const j = Math.random() * 6; for (let i = 0; i <= 44; i++) { const a = -1.9 + i / 44 * 7, k = 1 + .035 * Math.sin(a * 2 + j) + i * .0016; d += `${i ? 'L' : 'M'}${(x + rx * k * Math.cos(a)).toFixed(1)} ${(y + ry * k * Math.sin(a)).toFixed(1)}`; } return d; };
const keep = () => { const c = $('sg').cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('.mou,.an').forEach(x => x.remove()); c.style.setProperty('--red', inks[S.n]); c.dataset.w = $('sg').clientWidth; c.dataset.h = $('sg').clientHeight; SNAP[S.n] = c; };
const right = t => { lockd = 1; const sg = $('sg'), a = sg.getBoundingClientRect(), b = t.getBoundingClientRect(), p = svgOn(sg); p.setAttribute('d', circle(b.left - a.left + b.width / 2, b.top - a.top + b.height / 2, Math.max(b.width * .72, 30), Math.max(b.height * .66, 30))); p.setAttribute('pathLength', 1); p.classList.add('dr'); Snd.p('maru'); keep(); wait(650, () => write(S.n, next)); };
const wrong = (t, m) => { S.miss++; Snd.p('no'); say(m); if (t) { t.classList.remove('ng'); void t.offsetWidth; t.classList.add('ng'); } const a = [4 + Math.random() * 62, 13 + Math.random() * 66, Math.random() * 44 - 22]; S.mo = [...S.mo, a].slice(-MO); save(S); const k = mou(a); setTimeout(() => k.classList.add('kept'), 900); };
// 判子は消えずに、つぎの紙にも残る
const mou = ([x, y, r], c = '') => { const k = el('b', 'mou ' + c, $('pa'), 'もうすこし'); k.style.cssText = `left:${x}%;top:${y}%;--r:${r}deg`; return k; };
const next = () => { const b = $('nx'); b.hidden = false; b.focus({ preventScroll: true }); };
/* 丸を自分でつける。⑤からあと */
const ask = t => { say('まるを つけて ください。'); ring(t); };
const handoff = () => { say('せんせいの てが、とまりました。'); wait(2600, () => { say('てを かして ください。'); ring(); }); };
// box の中で、赤ペンをつかんで一周させる
const ringOn = (sg, pic, done, to = sg) => { const w = sg.clientWidth, h = sg.clientHeight, sr = sg.getBoundingClientRect(), tr = to.getBoundingClientRect(), cx = tr.left - sr.left + tr.width / 2, cy = tr.top - sr.top + tr.height / 2, R = Math.max(50, Math.min(Math.min(w, h) * .34, cy - 6, h - cy - 6, cx - 6)), p = svgOn(sg), g = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); for (const [k, v] of [['cx', cx], ['cy', cy], ['r', R], ['class', 'gd']]) g.setAttribute(k, v); p.before(g);
  const pad = el('div', 'rpad', sg), pen = el('div', 'pen' + (pic === ART.hand ? ' hd' : ''), pad, pic); let px = cx, py = cy - R, tx = px, ty = py, a0 = null, sum = 0, d = '', id = null, on = 1; pad.tabIndex = 0; pad.setAttribute('role', 'button'); pad.setAttribute('aria-label', 'まるを つける');
  const pt = v => { const r = sg.getBoundingClientRect(); tx = v.clientX - r.left; ty = v.clientY - r.top; }; const fin = () => { on = 0; pad.classList.add('ed'); g.remove(); Snd.p('maru'); ticks = ticks.filter(f => f !== tk); wait(500, () => { pad.remove(); done(); }); };
  // 手は、だんだん重くなる
  const heavy = pic === ART.hand ? 5 : [0, 0, 0, 0, 14, 11, 9, 7][S.n] || 9; let sc = 0;
  const tk = dt => { if (!on) return; const k = 1 - Math.exp(-dt * heavy); px += (tx - px) * k; py += (ty - py) * k; pen.style.transform = `translate(${px}px,${py}px)`; if (id === null) return; const a = Math.atan2(py - cy, px - cx), r = Math.hypot(px - cx, py - cy); if (r < R * .3) { a0 = null; return; } if (a0 !== null) { let q = a - a0; if (q > Math.PI) q -= 6.2832; if (q < -Math.PI) q += 6.2832; sum += q; sc += Math.abs(q); if (sc > .5) { sc = 0; Snd.p('pen'); } } a0 = a; d += `${d ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`; p.setAttribute('d', d); if (Math.abs(sum) > 6.35) fin(); }; ticks.push(tk);
  pad.onpointerdown = v => { if (!on || id !== null) return; Snd.on(); id = v.pointerId; try { pad.setPointerCapture(id); } catch (_) {} pt(v); if (!d) { px = tx; py = ty; } a0 = null; }; pad.onpointermove = v => { if (v.pointerId === id) pt(v); }; pad.onpointerup = pad.onpointercancel = v => { if (v.pointerId === id) { id = null; tx = px; ty = py; if (on) say('ぐるっと、ひとまわり。'); } };
  pad.onkeydown = v => { if (v.key === 'Enter' && on) { p.setAttribute('d', circle(cx, cy, R, R)); fin(); } }; };
const ring = t => ringOn($('sg'), ART.pen, () => { keep(); write(S.n, next); }, t);

/* ── ページ ── */
const inks = ['#d0202b', '#d0202b', '#d0202b', '#d0202b', '#d0202b', '#b01d24', '#93211f', '#76261d', '#76261d', '#76261d'];
const page = n => { later.forEach(clearTimeout); later = []; ticks = []; S.n = n; lockd = 0; hn = 0; play = 1; save(S); const B = document.body; B.classList.toggle('dk', n > 2); B.classList.toggle('dk2', n > 6); B.style.setProperty('--sh', n > 6 ? .175 : 0); B.style.setProperty('--red', inks[n]); Snd.dial(0); Snd.low([0, 0, 0, .05, .06, 0, 0, 0, 0, 0][n]); Snd.breath(n === 4 ? 1 : 0); // ⑤のあとは、部屋の音がしない
  const pa = $('pa'); if (live && !calm) { const o = pa.cloneNode(true); o.removeAttribute('id'); o.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); o.className = 'paper out'; o.style.cssText = `left:${pa.offsetLeft}px;top:${pa.offsetTop}px;width:${pa.offsetWidth}px;height:${pa.offsetHeight}px`; pa.after(o); setTimeout(() => o.remove(), 620); Snd.p('flip'); } live = 1;
  const P = PAGES[n], old = $('sg'), sg = el('div', 'sg p' + (n + 1)); sg.id = 'sg'; old.replaceWith(sg); $('no').textContent = NO[n]; document.querySelector('.q p').innerText = P.q; $('nb').textContent = S.name; $('nm').disabled = true; $('nm').classList.remove('hit'); $('nx').hidden = true; $('nx').textContent = n === 9 ? '' : 'つぎの もんだいへ'; say(''); HX = P.h; pa.querySelectorAll('.mou').forEach(x => x.remove()); S.mo.forEach(a => mou(a, 'kept'));
  Z = Math.min(sg.clientWidth, sg.clientHeight) / 100; sg.style.setProperty('--z', Z + 'px'); P.go(sg); if (n > 4) fly(); track('yoku_page', { page: n + 1 }); };
const fly = () => { const f = el('div', 'fly', $('pa'), ART.fly); f.setAttribute('aria-hidden', 'true'); let x = Math.random() * .7 + .1, y = .3 + Math.random() * .4, a = 0, nx = 2; const W = $('pa').clientWidth, H = $('pa').clientHeight, go = () => { const X = .06 + Math.random() * .82, Y = .16 + Math.random() * .6; a = Math.atan2((Y - y) * H, (X - x) * W) * 57.3 + 90; x = X; y = Y; f.style.transform = `translate(${x * W}px,${y * H}px) rotate(${a}deg)`; Snd.p('fly'); nx = 5 + Math.random() * 7; }; document.querySelectorAll('#pa .fly').forEach(o => o !== f && o.remove()); go(); $('pa').onpointerdown = e => { const r = $('pa').getBoundingClientRect(); if (f.isConnected && Math.hypot(e.clientX - r.left - x * W, e.clientY - r.top - y * H) < 34) go(); }; loop(d => { if ((nx -= d) < 0) go(); }); };
const hint = () => { if (!play || !$('nx').hidden || $('cm').classList.contains('red')) return; const h = HX[Math.min(hn, HX.length - 1)]; if (hn < HX.length) { hn++; S.hint++; } Snd.p('tap'); say('ヒント：' + (typeof h === 'function' ? h() : h)); };

/* ── 題名の画面。いちど終わらせた人には、名前が書いてある ── */
const done = v => { try { if (v) localStorage.setItem(KEY + '-done', v); return (localStorage.getItem(KEY + '-done') || '').slice(0, 8); } catch (e) { return ''; } };
const show = id => { for (const s of ['ti', 'gm', 'tr', 're']) $(s).hidden = s !== id; };
const title = () => { later.forEach(clearTimeout); later = []; ticks = []; play = 0; live = 0; document.body.className = ''; document.body.style.setProperty('--red', '#d0202b'); document.body.style.setProperty('--sh', 0); Snd.dial(0); Snd.low(0); Snd.breath(0); $('ti').scrollTop = 0; show('ti'); const dn = done(); $('ld').textContent = dn ? 'つぎの せんせいが まって います。' : 'やさしい謎を、10問。'; $('ld').classList.toggle('me', !!dn); if (dn && !$('yn').value && dn !== 'わたし') $('yn').value = dn; const s = load(); $('ct').hidden = !s; if (s) $('ct').textContent = `つづきから（${NO[s.n]}）`; };
const start = s => { Snd.on(); SNAP = {}; if (s) S = s; else { S = fresh(); S.name = [...$('yn').value.replace(/\s/g, '')].slice(0, 8).join('') || 'わたし'; track('yoku_start'); } show('gm'); page(S.n); };
$('go').onclick = () => start(); $('ct').onclick = () => start(load()); $('yn').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) $('yn').blur(); };
$('nx').onclick = () => page(S.n + 1); $('hint').onclick = hint; document.querySelectorAll('.home').forEach(b => b.onclick = title);
const mt = () => $('mute').textContent = Snd.mute ? '音なし' : '音あり'; mt(); $('mute').onclick = () => { Snd.on(); Snd.flip(); mt(); };
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if ($('gm').hidden || document.activeElement === $('yn')) return; const s = $('sg'); if (Math.abs(Math.min(s.clientWidth, s.clientHeight) / 100 - Z) > .15 && !lockd) { live = 0; page(S.n); } }, 250); });
