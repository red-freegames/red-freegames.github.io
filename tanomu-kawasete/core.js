/* たのむから買わせて：全ステージ共通の土台（スマホ・ブラウザ・電池・通知・結果）。
   決まりごと：ブラウザとスマホの操作は正しく動く。壊れているのはサイトだけ。
   どの不具合にも、見抜けば必ず通れる解き方がある。
   ステージは s1.js〜s5.js が ST[番号] に登録する。 */
const page = $('page'), ST = {};
// 本物の文字化け：UTF-8の文字を Shift_JIS として読む。数字は化けずに残る
const moji = s => new TextDecoder('shift_jis').decode(new TextEncoder().encode(s)).replace(/\uFFFD/g, '?').replace(/[\u0000-\u001f\u0080-\u009f\uE000-\uF8FF]/g, '');
const yen = n => (n < 0 ? '−' : '') + '¥' + Math.abs(n).toLocaleString('en-US');
const num = n => (n < 0 ? '−' : '') + Math.abs(n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let S, C, T = 0, on = false, busy = 0, held = 0, pick = 1;

/* ---- 音 ---- */
let ac, mute = false;
const beep = (f, d = .08, type = 'square', v = .05, at = 0, to = f) => { if (mute || !ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
const snd = { tap: () => beep(900, .04, 'sine', .08), bug: () => { beep(190, .06); beep(1400, .05, 'square', .03, .05, 300); beep(110, .08, 'sawtooth', .05, .09); }, ntf: () => { beep(1175, .12, 'sine', .1); beep(1568, .2, 'sine', .1, .11); }, no: () => beep(160, .2, 'sawtooth', .05, 0, 90), ok: () => { beep(880, .08, 'sine', .1); beep(1320, .14, 'sine', .1, .08); }, sq: () => beep(420, .09, 'triangle', .14, 0, 90), door: () => { beep(988, .5, 'sine', .14); beep(784, .8, 'sine', .14, .45); }, win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .22, 'triangle', .13, 1.2 + i * .12)) };

/* ---- 移動 ---- */
const P = () => C.PG[S.p];
const draw = () => { const y = page.scrollTop; page.innerHTML = P().html(); page.scrollTop = y; $('url').textContent = C.host + '/' + P().url; };
const enter = p => { S.p = p; S.t = 0; $('dlg').hidden = true; P().enter?.(); draw(); page.scrollTop = 0; P().shown?.(); };
// item を渡すと、開いている商品を切りかえて移る（戻ると元の商品にもどる）
const go = (p, push = true, item) => { if (busy) return; if (push && S.p && !P().nohist) S.hist.push([S.p, S.item]); if (item !== undefined) S.item = item;
  const my = S; busy = 1; const b = $('bar').firstChild; b.style.transition = 'none'; b.style.width = '0'; b.offsetWidth; b.style.transition = 'width .3s'; b.style.width = '100%';
  setTimeout(() => { busy = 0; b.style.transition = 'none'; b.style.width = '0'; if (my === S) enter(p); }, 320); };
const miss = () => { S.miss++; S.bat = Math.max(0, S.bat - 1); };
let tt, nt;
const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 1900); };
const note = s => { $('nx').textContent = s; $('ntf').classList.add('on'); snd.ntf(); clearTimeout(nt); nt = setTimeout(() => $('ntf').classList.remove('on'), 5200); };
const glitch = el => { if (!el) return; el.classList.remove('bug'); el.offsetWidth; el.classList.add('bug'); };
const ask = (q, yes, no, ya, na) => { $('dlg').innerHTML = `<div role="alertdialog" aria-label="確認"><p>${q}</p><div class="b"><button data-a="${ya}">${yes}</button><button data-a="${na}">${no}</button></div></div>`; $('dlg').hidden = false; };

/* ---- 押したとき ---- */
const act = el => { const [a, v] = el.dataset.a.split(':'); snd.tap(); C.ACT[a](v, el); };
const rip = (x, y) => { const r = $('phone').getBoundingClientRect(), p = $('phone'), i = document.createElement('i'); i.className = 'rip'; i.style.left = x - r.left - p.clientLeft + 'px'; i.style.top = y - r.top - p.clientTop + 'px'; p.append(i); setTimeout(() => i.remove(), 600); };
const under = (x, y) => { const b = page.getBoundingClientRect(); if (y > b.bottom || y < b.top) return null; const e = document.elementFromPoint(x, y)?.closest('[data-a]'); return e && page.contains(e) && !e.disabled ? e : null; };
page.addEventListener('click', e => {
  if (!on || busy) return;
  if (!e.detail) { const k = e.target.closest('[data-a]'); if (k) act(k); return; } // キーボード操作
  let x = e.clientX, y = e.clientY; const m = P().map;
  if (m) { [x, y] = m(x, y); rip(x, y); } // 押した所と、反応する所がずれる画面
  const el = under(x, y); if (P().tap?.(x, y, el)) return;
  if (el) act(el);
});
// 押している間は、画面を描きかえない（指を離した瞬間に相手が消えないように）
addEventListener('pointerdown', () => { held = performance.now(); }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { held = 0; }, true);
$('dlg').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && on) act(b); });
$('back').onclick = () => { if (!on || busy) return; snd.tap(); if (P().back) return P().back(); const h = S.hist.pop(); if (!h) return toast('これ以上、戻れません'); go(h[0], false, h[1]); };
$('rel').onclick = () => { if (!on || busy) return; snd.tap(); if (P().reload) return P().reload(); go(S.p, false); };
$('dark').onclick = () => { if (!on || busy) return; snd.tap(); S.dark = !S.dark; dark(); };
const dark = () => { page.classList.toggle('dk', !!S.dark); $('dark').textContent = S.dark ? '画面 暗い' : '画面 明るい'; };

/* ---- 時間 ---- */
const tick = dt => {
  S.sec += dt; const b0 = Math.ceil(S.bat); S.bat -= dt / C.drain; hud(); if (b0 > 10 && Math.ceil(S.bat) === 10) note('電池、もうないんじゃない？');
  if (S.bat <= 0) { on = false; $('dlg').hidden = true; $('dead').hidden = false; snd.no(); return; }
  if (busy || (held && performance.now() - held < 500)) return; const t0 = S.t; S.t += dt;
  (P().hints || []).forEach(([s, txt, ok], n) => { const k = S.p + n; if (S.t >= s && !S.told[k] && (!ok || ok())) { S.told[k] = 1; note(typeof txt === 'function' ? txt() : txt); } });
  P().tick?.(dt, t0);
};
const hud = () => { const b = Math.max(0, Math.ceil(S.bat)); $('bp').textContent = b + '%'; $('bat').className = b <= 15 ? 'low' : ''; $('bat').querySelector('b').style.width = b + '%'; const m = C.clk + Math.floor(S.sec / 60); $('clk').textContent = Math.floor(m / 60) % 24 + ':' + String(m % 60).padStart(2, '0'); };
setInterval(() => { const n = performance.now(), dt = Math.min(.25, (n - T) / 1000); T = n; if (on && !document.hidden) tick(dt); }, 50);

/* ---- 記録（このブラウザの中だけ） ---- */
const KEY = 'tanomu-kawasete'; let rec = { ends: {}, clear: {} };
try { const r = JSON.parse(localStorage.getItem(KEY)); if (r) rec = r; else { const o = JSON.parse(localStorage.getItem(KEY + '-ends') || '[]'); if (o.length) { rec.ends[1] = o; if (['ok', 'dbl', 'extra', 'many'].some(k => o.includes(k))) rec.clear[1] = 1; } } } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {} };
const ALL = location.hash === '#all'; // テスト用：全ステージを開ける
const open = n => ALL || n === 1 || rec.clear[n - 1] || rec.clear[n];

/* ---- 結果 ---- */
const finish = () => { on = false; const r = C.judge(); track('kawasete_end', { stage: S.n, end: r.k, ok: r.ok ? 1 : 0 }); prepShare(r); const seen = rec.ends[S.n] = rec.ends[S.n] || [], E = C.ENDS; if (!seen.includes(r.k)) seen.push(r.k);
  if (r.ok) rec.clear[S.n] = Math.max(rec.clear[S.n] || 1, S.charge ? 1 : Math.ceil(S.bat)); save();
  const pile = r.pile.slice(0, 30), w = pile.length < 3 ? 128 : pile.length < 8 ? 92 : 58, s = Math.round(S.sec), nx = r.ok && ST[S.n + 1], all = r.ok && S.n === 5;
  $('re').innerHTML = `<div class="scn">${r.scene}<div class="pile" style="--w:${w}px">${pile.map((i, n) => i.replace('<svg', `<svg style="animation-delay:${.15 + n * .05}s"`)).join('') || (r.box ? '<div class="bx">空</div>' : '')}</div></div>
  <div class="t"><span class="vd ${r.ok ? 'ok' : ''}">${r.ok ? C.win : C.lose}</span><h2>${r.h}</h2><p>${r.d}</p><div class="sts"><div>かかった時間<b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></div><div>残り電池<b>${Math.max(1, Math.ceil(S.bat))}%</b></div><div>バグを踏んだ<b>${S.miss}回</b></div></div>${S.charge ? `<p>途中で${S.charge}回、充電した。</p>` : ''}${all ? '<p class="all">5つのステージを、ぜんぶ買いきった。</p>' : ''}
  ${nx ? `<button class="big" id="next">ステージ${S.n + 1}「${nx.name}」へ</button><button class="sub" id="more">もう一度買う</button>` : '<button class="big" id="more">もう一度買う</button>'}<button class="big xb" id="shx" style="margin-top:14px">画像つきでXにシェア</button><p id="shn"></p><div class="two"><button class="sub" id="sel">HOME</button><a class="sub" href="https://red-freegames.github.io/">他のゲームを見る</a></div>
  <h3>ステージ${S.n}で見つけた結末 ${seen.filter(x => E[x]).length} / ${Object.keys(E).length}</h3><div class="ends">${Object.keys(E).map(x => `<span class="${seen.includes(x) ? 'f' : ''}">${seen.includes(x) ? E[x] : '？？？'}</span>`).join('')}</div></div>`;
  $('re').hidden = false; $('re').scrollTop = 0; $('more').onclick = () => start(S.n); $('sel').onclick = title; $('shx').onclick = shareX; if (nx) $('next').onclick = () => { pick = S.n + 1; title(); };
  $('ntf').classList.remove('on'); $('toast').classList.remove('on'); snd.door(); if (r.ok) snd.win(); };

/* ---- 題名の画面 ---- */
const title = () => { on = false; $('re').hidden = $('dead').hidden = $('dlg').hidden = true; $('ntf').classList.remove('on'); $('toast').classList.remove('on'); $('ti').scrollTop = 0; $('ti').hidden = false; if (!open(pick)) pick = 1;
  const c = ST[pick], total = Object.values(ST).reduce((a, s) => a + Object.keys(s.ENDS).length, 0), got = Object.keys(ST).reduce((a, n) => a + (rec.ends[n] || []).filter(k => ST[n].ENDS[k]).length, 0);
  $('chips').innerHTML = Object.keys(ST).map(n => `<button data-n="${n}" class="${+n === pick ? 'on' : ''}" ${open(+n) ? '' : 'disabled'} aria-label="ステージ${n}${open(+n) ? '' : '（まだ開いていません）'}">${n}<small>${rec.clear[n] ? 'クリア' : open(+n) ? '未クリア' : '未開放'}</small></button>`).join('');
  $('lead').innerHTML = `<b>${c.name}</b>${c.lead}`; $('go').textContent = `ステージ${pick}をはじめる`; $('cnt').textContent = `見つけた結末 ${got} / ${total}　※本当の買い物はできません`; };
$('chips').onclick = e => { const b = e.target.closest('[data-n]'); if (b) { pick = +b.dataset.n; title(); } };

/* ---- HOME（題名の画面）にもどる。たずねている間は、電池も時間も止まる ---- */
$('home').onclick = () => { if (!on) return; on = false; held = 0; $('hm').innerHTML = '<div role="alertdialog" aria-label="確認"><p>HOMEにもどりますか？</p><p class="q">このステージは、最初からやりなおしになります。</p><button class="big" data-h="home">HOMEにもどる</button><button class="sub" data-h="stay">つづける</button></div>'; $('hm').hidden = false; };
$('hm').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; $('hm').hidden = true; if (b.dataset.h === 'home') title(); if (b.dataset.h === 'stay') { T = performance.now(); on = true; } };

const start = n => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
  C = ST[n]; pick = n; S = { n, p: '', hist: [], bat: C.bat, sec: 0, miss: 0, charge: 0, told: {}, t: 0, dark: false }; C.init(S);
  busy = 0; T = performance.now(); $('ti').hidden = $('re').hidden = $('dead').hidden = true; $('ntf').classList.remove('on'); $('toast').classList.remove('on');
  $('phone').dataset.st = n; $('memo').innerHTML = '<small>買うもの</small>' + C.memo; $('dark').hidden = !C.dark; dark(); enter(C.first); hud(); on = true; track('kawasete_start', { stage: n });
  const my = S; setTimeout(() => my === S && S.p === C.first && on && note(C.hello), 1500); };
$('go').onclick = () => start(pick); $('rst').onclick = () => start(S.n);
$('chg').onclick = () => { S.bat = 20; S.charge++; $('dead').hidden = true; T = performance.now(); on = true; };
$('mute').onclick = () => { mute = !mute; $('mute').textContent = mute ? '音 なし' : '音 あり'; };

/* ---- 何度か使う部品 ---- */
const frogHead = (word, cart, btn = '検索') => `<div class="hd"><div class="r"><button class="lg" data-a="top">${ART.frog}ナンデモカエル</button><button class="ct" data-a="cart">カート ${cart}</button></div><div class="se"><div>${word}</div><button data-a="search">${btn}</button></div></div>`;
const e404 = { url: '404', hints: [[5, '上の「戻る」でもどれるよ']], html: () => `<div class="ctr">${ART.frog}<p class="n">404</p><p><b>このページは、カエりませんでした。</b></p></div>` };
// 注文の処理中。更新したり戻ったりすると、同じ注文がもう一度入る（1度だけ）
const again = () => { if (S.dbl) return; S.dbl = true; miss(); S.cart.forEach(l => l.q *= 2); snd.bug(); glitch(page.firstChild); toast('同じ注文を、もう一度受けつけました'); };
const hurry = () => { if (S.hurry) return; S.hurry = 1; miss(); const l = S.cart.find(l => l.i === 'bear'); l ? l.q++ : S.cart.push({ i: 'bear', q: 1 }); snd.bug(); toast('お急ぎの方に、木彫りの熊を追加しました'); };
const procHtml = (n, txt, link = '') => `<div class="ctr"><div class="spn"></div><p><b>注文を処理しています</b></p><p class="n" id="pc">${n}</p><p class="nt">${txt}</p>${link}</div>`;
