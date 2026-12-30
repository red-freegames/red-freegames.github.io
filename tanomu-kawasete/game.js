/* たのむから買わせて：ステージ1の試作。
   決まりごと：ブラウザの操作（戻る・更新）は正しく動く。壊れているのはサイトだけ。
   どの不具合にも、見抜けば必ず通れる解き方がある。 */
{
const $ = id => document.getElementById(id), page = $('page');
// 本物の文字化け：UTF-8の文字を Shift_JIS として読む。数字は化けずに残る
const moji = s => new TextDecoder('shift_jis').decode(new TextEncoder().encode(s)).replace(/\uFFFD/g, '?').replace(/[\u0000-\u001f\u0080-\u009f\uE000-\uF8FF]/g, '');
const WORD = 'トイレットペーパー';
const ITEMS = {
  cake: ['ロールケーキ', 1, '本', 1280, 58], kitchen: ['キッチンペーパー', 4, 'ロール', 398, 74],
  baum: ['バウムクーヘン', 12, '個', 398, 56], chikuwa: ['ちくわ', 12, '本', 398, 70],
  core: ['トイレットペーパーの芯', 12, '本', 398, 68], tp: [WORD, 12, 'ロール', 398, 76],
  tape: ['マスキングテープ', 12, '巻', 398, 66], bandage: ['包帯', 12, '巻', 398, 60],
  bear: ['木彫りの熊', 1, '頭', 39800, 0]
};
const LIST = ['cake', 'kitchen', 'baum', 'chikuwa', 'core', 'tp', 'tape', 'bandage'];
const ADDR = ['自宅のトイレ', '実家', '会社', '別れた恋人の家', '前に住んでいた部屋'];
const yen = n => (n < 0 ? '−' : '') + '¥' + Math.abs(n).toLocaleString('en-US');
const num = n => (n < 0 ? '−' : '') + Math.abs(n);
const DRAIN = 6, PITCH = 64; // 電池1%の秒数／届け先の画面で、タップがずれる高さ（1行ぶん）

let S, T = 0, on = false, busy = 0;
const fresh = () => ({ p: '', hist: [], bat: 50, sec: 0, miss: 0, charge: 0, cart: [], bearIn: false, addr: 4, item: 'tp', qty: 1, ad: false, adHit: false, garbled: false, dbl: false, told: {}, ev: 0, t: 0 });

/* ---- 音 ---- */
let ac, mute = false;
const beep = (f, d = .08, type = 'square', v = .05, at = 0, to = f) => { if (mute || !ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
const snd = { tap: () => beep(900, .04, 'sine', .08), bug: () => { beep(190, .06); beep(1400, .05, 'square', .03, .05, 300); beep(110, .08, 'sawtooth', .05, .09); }, ntf: () => { beep(1175, .12, 'sine', .1); beep(1568, .2, 'sine', .1, .11); }, no: () => beep(160, .2, 'sawtooth', .05, 0, 90), door: () => { beep(988, .5, 'sine', .14); beep(784, .8, 'sine', .14, .45); }, win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .22, 'triangle', .13, 1.2 + i * .12)) };

/* ---- 画面の部品 ---- */
const g = (s, always) => S.garbled || always ? moji(s) : s;
const head = () => `<div class="hd"><div class="r"><button class="lg" data-a="top">${ART.frog}ナンデモカエル</button><button class="ct" data-a="cart">カート ${S.cart.length}</button></div><div class="se"><div>${g(WORD)}</div><button data-a="search">検索</button></div></div>`;
const spec = i => ITEMS[i][1] + moji(ITEMS[i][2]);
const total = () => S.cart.reduce((a, l) => a + ITEMS[l.i][3] * l.q, 0);
const PG = {
  top: { url: '', html: () => head() + `<div class="hero"><p>なんでも、<br>すぐ買える。<small>24時間、最短30分でお届け</small></p>${ART.frog}</div><div class="pd"><h2>カテゴリーからさがす</h2><div class="cat">${['食品', '日用品', '本・雑誌', '家電', 'ペット用品', '民芸品'].map(c => `<button data-a="${c === '民芸品' ? 'item:bear' : 'e404'}">${c}</button>`).join('')}</div></div>` },
  stuck: { url: 'search?q=%E3%83%88%E3%82%A4%E3%83%AC', hints: [[4, '固まった？ 上の更新ボタン、押してみ']], html: () => `<div class="ctr"><div class="spn"></div><p>読み込み中…</p><p class="n">99%</p></div>` },
  list: { url: 'search?q=繝医う繝ｬ', hints: [[11, '字が化けてる？ 検索欄と同じ字の商品をさがせば？'], [26, '数字は化けてないよ。12ロールで398円のやつ'], [45, '広告が出たり消えたりするから、止まってる間に押して']], html: () => { S.garbled = true; return head() + `<div class="hdg">「${moji(WORD)}」 8${moji('件')}</div><div id="slot"></div><div class="ls">${LIST.map(i => `<button class="cd" data-a="item:${i}"><span class="im">${ART.item(i)}<i style="height:${ITEMS[i][4]}%"></i></span><span class="tx"><span class="nm">${moji(ITEMS[i][0])}</span><span class="sp">${spec(i)}</span><span class="pr">${yen(ITEMS[i][3])}</span></span></button>`).join('')}</div>`; } },
  item: { url: 'item?id=???', hints: [[9, '個数、勝手に増えてない？ −で1にもどした瞬間に入れて'], [24, '更新すると、個数が1にもどるみたい']], html: () => { const i = S.item; return head() + `<div class="ph">${ART.item(i)}</div><div class="pd"><h2 style="word-break:break-all">${moji(ITEMS[i][0])} ${spec(i)}</h2><span class="pr" style="font-size:28px">${yen(ITEMS[i][3])}</span><div class="qt">個数<button data-a="q:-1" aria-label="減らす">−</button><output id="q">${num(S.qty)}</output><button data-a="q:1" aria-label="増やす">＋</button></div><button class="big" data-a="add">カートに入れる</button><button class="sub" data-a="fav">お気に入りに追加</button><h2>レビュー</h2>${['★★★★★', '★☆☆☆☆'].map((s, k) => `<div class="rv"><b>${s}</b>${moji(k ? '届いた瞬間に売り切れました。' : 'とても満足しています。また買えたら買います。')}</div>`).join('')}</div>`; } },
  cart: { url: 'cart', hints: [[7, 'ちょっと待って、その熊なに？', () => S.cart.some(l => l.i === 'bear')]], html: () => head() + `<div class="pd"><h2>カート</h2>${S.cart.some(l => l.i === 'bear') ? '<div class="nt">おすすめ商品を、自動でカートに入れました。</div>' : ''}${S.cart.map((l, n) => `<div class="ln">${ART.item(l.i)}<div class="g"><span class="n1">${moji(ITEMS[l.i][0])}</span>${spec(l.i)}<b>${yen(ITEMS[l.i][3])} × ${num(l.q)}</b></div><button class="dl" data-a="del:${n}">削除</button></div>`).join('') || '<p>カートは空です。</p>'}<div class="tt">合計<b>${yen(total())}</b></div><button class="big" data-a="addr" ${S.cart.length ? '' : 'disabled'}>レジに進む</button><button class="sub" data-a="list">買い物を続ける</button></div>` },
  addr: { url: 'checkout/address', off: PITCH, hints: [[8, '押したところの、ひとつ下が反応してない？'], [20, '自宅を選びたいなら、自宅のひとつ上を押すんだよ']], html: () => `<div class="pd adr"><h2>お届け先を選んでください</h2>${ADDR.map((a, n) => `<button class="op ${S.addr === n ? 'on' : ''}" data-a="pick:${n}"><i></i>${a}</button>`).join('')}<button class="big" data-a="conf">この住所に届ける</button><button class="sub" data-a="top">買うのをやめてトップへ</button></div>` },
  conf: { url: 'checkout/confirm', hints: [[8, '個数も住所も勝手に変わってる。ぜんぶ直して、すぐ確定！'], [24, '買うのはトイレットペーパー1個だけ。熊は削除、届け先は自宅']], html: () => `<div class="pd"><h2>ご注文の確認</h2><div class="adb" id="ad1"><span>お届け先<b>${ADDR[S.addr]}</b></span><button data-a="nexta">変更</button></div>${S.cart.map((l, n) => `<div class="ln" id="l${n}">${ART.item(l.i)}<div class="g"><span class="n1">${moji(ITEMS[l.i][0])}</span>${yen(ITEMS[l.i][3])}<b>${num(l.q)}個</b></div><button class="mi" data-a="less:${n}" aria-label="1個減らす">−</button><button class="dl" data-a="rm:${n}">削除</button></div>`).join('')}</div><div class="stk"><div class="tt">お支払い<b>${yen(total())}</b></div><button class="big" data-a="order" ${S.t < 3.2 || !S.cart.length ? 'disabled' : ''}>${S.cart.length ? S.t < 3.2 ? '金額を計算しています…' : '注文を確定する' : '商品がありません'}</button></div>` },
  proc: { url: 'checkout/processing', html: () => `<div class="ctr"><div class="spn"></div><p><b>注文を処理しています</b></p><p class="n">99%</p><p class="nt">この画面のままお待ちください。<br>更新したり、戻ったりしないでください。</p><button class="lnk" data-a="hurry">進まない場合はこちら</button></div>` },
  e404: { url: '404', hints: [[5, '上の「戻る」でもどれるよ']], html: () => `<div class="ctr">${ART.frog}<p class="n">404</p><p><b>このページは、カエりませんでした。</b></p></div>` }
};

/* ---- 移動 ---- */
const draw = () => { const y = page.scrollTop; page.innerHTML = PG[S.p].html(); page.scrollTop = y; $('url').textContent = 'nandemo-kaeru.example/' + PG[S.p].url; };
const enter = p => { S.p = p; S.t = 0; S.ev = 0; S.ad = false; S.adNext = 3; $('dlg').hidden = true;
  if (p === 'item') { S.qty = 1; S.qNext = 1; }
  if (p === 'cart' && S.cart.length && !S.bearIn) { S.bearIn = true; if (!S.cart.some(l => l.i === 'bear')) S.cart.push({ i: 'bear', q: 1 }); }
  if (p === 'conf') S.evNext = .9;
  draw(); page.scrollTop = 0; if (p === 'list') snd.bug(); };
const go = (p, push = true) => { if (busy) return; if (push && S.p && S.p !== 'stuck') S.hist.push([S.p, S.item]);
  const my = S; busy = 1; const b = $('bar').firstChild; b.style.transition = 'none'; b.style.width = '0'; b.offsetWidth; b.style.transition = 'width .3s'; b.style.width = '100%';
  setTimeout(() => { busy = 0; b.style.transition = 'none'; b.style.width = '0'; if (my === S) enter(p); }, 320); };
const miss = () => { S.miss++; S.bat = Math.max(0, S.bat - 1); };
let tt, nt;
const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 1900); };
const note = s => { $('nx').textContent = s; $('ntf').classList.add('on'); snd.ntf(); clearTimeout(nt); nt = setTimeout(() => $('ntf').classList.remove('on'), 5200); };
const glitch = el => { if (!el) return; el.classList.remove('bug'); el.offsetWidth; el.classList.add('bug'); };

/* ---- ボタンの働き ---- */
const ACT = {
  top: () => { if (S.p === 'addr') miss(); go('top'); }, e404: () => { miss(); go('e404'); },
  search: () => go(S.garbled ? 'list' : 'stuck'), list: () => go(S.garbled ? 'list' : 'stuck'), cart: () => go('cart'), addr: () => go('addr'), conf: () => go('conf'),
  item: i => { if (busy) return; if (i !== 'tp') miss(); S.hist.push([S.p, S.item]); S.item = i; go('item', false); },
  q: d => { S.qty += +d; $('q').textContent = num(S.qty); },
  add: () => { if (busy) return; const l = S.cart.find(l => l.i === S.item); l ? l.q += S.qty : S.cart.push({ i: S.item, q: S.qty }); toast(`${num(S.qty)}個、カートに入れました`); go('cart'); },
  fav: () => { snd.no(); toast('お気に入りから、削除しました'); },
  adx: () => { S.ad = false; S.adNext = S.t + 4; slot(); },
  del: n => { const l = S.cart[n]; $('dlg').innerHTML = `<div role="alertdialog" aria-label="確認"><p>この商品の削除をキャンセルしますか？</p><div class="b"><button data-a="delno:${n}">はい</button><button data-a="delyes:${n}">キャンセル</button></div></div>`; $('dlg').hidden = false; if (!S.told.dlg) { S.told.dlg = 1; const my = S; setTimeout(() => my === S && !$('dlg').hidden && note('「削除をキャンセル」を、キャンセルするんだよ'), 7000); } },
  delno: n => { $('dlg').hidden = true; miss(); S.cart[n].q++; draw(); snd.bug(); glitch(page.querySelectorAll('.ln')[n]); toast('削除をキャンセルして、1個増やしました'); },
  delyes: n => { $('dlg').hidden = true; S.cart.splice(n, 1); draw(); toast('削除しました'); },
  pick: n => { S.addr = +n; draw(); },
  nexta: () => { S.addr = (S.addr + 1) % ADDR.length; draw(); },
  less: n => { S.cart[n].q--; draw(); }, rm: n => { S.cart.splice(n, 1); draw(); },
  order: () => go('proc'),
  hurry: () => { if (S.hurry) return; S.hurry = 1; miss(); const l = S.cart.find(l => l.i === 'bear'); l ? l.q++ : S.cart.push({ i: 'bear', q: 1 }); snd.bug(); toast('お急ぎの方に、木彫りの熊を追加しました'); }
};
const act = el => { const [a, v] = el.dataset.a.split(':'); snd.tap(); ACT[a](v); };
const rip = (x, y) => { const r = $('phone').getBoundingClientRect(), p = $('phone'), i = document.createElement('i'); i.className = 'rip'; i.style.left = x - r.left - p.clientLeft + 'px'; i.style.top = y - r.top - p.clientTop + 'px'; p.append(i); setTimeout(() => i.remove(), 600); };
const under = (x, y) => { const b = page.getBoundingClientRect(); if (y > b.bottom || y < b.top) return null; const e = document.elementFromPoint(x, y)?.closest('[data-a]'); return e && page.contains(e) && !e.disabled ? e : null; };

page.addEventListener('click', e => {
  if (!on || busy) return;
  if (!e.detail) { const k = e.target.closest('[data-a]'); if (k) act(k); return; } // キーボード操作
  const x = e.clientX, off = PG[S.p].off || 0, y = e.clientY + off;
  let el = under(x, y);
  // 最初の1回だけ、商品を押した瞬間に広告が割りこんで、別のものを押させる
  if (S.p === 'list' && !S.adHit && el?.classList.contains('cd')) { S.adHit = true; S.ad = true; slot(); snd.bug(); el = under(x, y); rip(x, y); if (!el) return; el.classList.add('hit'); const my = S; busy = 1; setTimeout(() => { busy = 0; if (my === S && on) { toast('広告が割りこんで、別のものを押した'); act(el); } }, 650); return; }
  if (off) rip(x, y);
  if (el) act(el);
});
$('dlg').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && on) act(b); });

// 検索結果の広告枠。高さは商品1段ぶん＝出るとちょうど1段ずれる
const slot = () => { const s = $('slot'); if (!s) return; const c = page.querySelector('.cd'), h = c.offsetHeight;
  s.innerHTML = S.ad ? `<div class="ad" style="height:${h}px"><button data-a="item:bear">${ART.item('bear')}<b>いま、<br>熊を買う</b></button><button class="x" data-a="adx" aria-label="広告を閉じる">×</button></div>` : ''; };

$('back').onclick = () => { if (!on || busy) return; snd.tap(); if (S.p === 'proc') return again(); const h = S.hist.pop(); if (!h) return toast('これ以上、戻れません'); S.item = h[1]; go(h[0], false); };
$('rel').onclick = () => { if (!on || busy) return; snd.tap(); if (S.p === 'proc') return again(); if (S.p === 'cart') S.bearIn = S.cart.some(l => l.i === 'bear'); go(S.p === 'stuck' ? 'list' : S.p, false); };
// 注文の処理中に更新したり戻ったりすると、もう1回ぶん注文される（1度だけ）
const again = () => { if (S.dbl) return; S.dbl = true; miss(); S.cart.forEach(l => l.q *= 2); snd.bug(); glitch(page.firstChild); toast('同じ注文を、もう一度受けつけました'); };

/* ---- 時間 ---- */
const EV = [
  () => { const l = S.cart.find(l => l.i !== 'bear') || S.cart[0]; if (l) { l.q++; return 'l' + S.cart.indexOf(l); } },
  () => { S.addr = S.addr === 4 ? 3 : 4; return 'ad1'; },
  () => { const l = S.cart.find(l => l.i === 'bear'); l ? l.q++ : S.cart.push({ i: 'bear', q: 1 }); return 'l' + (l ? S.cart.indexOf(l) : S.cart.length - 1); }
];
const tick = dt => {
  S.sec += dt; const b0 = Math.ceil(S.bat); S.bat -= dt / DRAIN; hud(); if (b0 > 10 && Math.ceil(S.bat) === 10) note('電池、もうないんじゃない？');
  if (S.bat <= 0) { on = false; $('dlg').hidden = true; $('dead').hidden = false; snd.no(); return; }
  if (busy) return; const t0 = S.t; S.t += dt;
  (PG[S.p].hints || []).forEach(([s, txt, ok], n) => { const k = S.p + n; if (S.t >= s && !S.told[k] && (!ok || ok())) { S.told[k] = 1; note(txt); } });
  if (S.p === 'item' && S.t >= S.qNext) { S.qNext = S.t + .95; S.qty++; $('q').textContent = num(S.qty); glitch($('q')); beep(300 + S.qty * 25, .05, 'square', .025); }
  if (S.p === 'list' && S.adHit && S.t >= S.adNext) { S.ad = !S.ad; S.adNext = S.t + (S.ad ? 2.6 : 3.4); slot(); }
  if (S.p === 'conf' && S.t >= S.evNext) { const id = EV[S.ev++ % 3](); S.evNext = S.t + (S.ev < 2 ? 1.3 : 2.7); draw(); glitch($(id)); snd.bug(); }
  else if (S.p === 'conf' && t0 < 3.2 && S.t >= 3.2) draw();
  if (S.p === 'proc') { if (S.t >= 3.5 && !S.told.trap) { S.told.trap = 1; note('また固まった？ 更新してみ？'); } if (S.t >= 9) finish(); }
};
const hud = () => { const b = Math.max(0, Math.ceil(S.bat)); $('bp').textContent = b + '%'; $('bat').className = b <= 15 ? 'low' : ''; $('bat').querySelector('b').style.width = b + '%'; const m = 47 + Math.floor(S.sec / 60); $('clk').textContent = (m >= 60 ? '0:' : '23:') + String(m % 60).padStart(2, '0'); };
setInterval(() => { const n = performance.now(), dt = Math.min(.25, (n - T) / 1000); T = n; if (on && !document.hidden) tick(dt); }, 50);

/* ---- 結果 ---- */
const ENDS = { ok: 'ちょうど1個', dbl: '二重注文', many: '紙の山', extra: 'おまけつき', minus: '回収', zero: '空の箱', core: '芯だけ', chikuwa: 'ちくわ', baum: 'バウムクーヘン', cake: 'ロールケーキ', kitchen: 'キッチンペーパー', tape: 'マスキングテープ', bandage: '包帯', bear: '木彫りの熊', a1: '実家へ', a2: '会社へ', a3: '別れた恋人へ', a4: '前の部屋へ' };
const judge = () => { const tp = S.cart.find(l => l.i === 'tp'), oth = S.cart.filter(l => l.i !== 'tp' && l.q > 0), q = tp ? tp.q : 0, a = S.addr;
  if (a) return ['a' + a, 0, ADDR[a] + 'に届いた', ['', '母から電話が来た。「なんか届いたけど、これ何？」', '月曜の朝、机の上に置いてあるらしい。', '「なにこれ」とだけ、連絡が来た。', 'いまの住人が、ありがたく受けとった。'][a]];
  if (S.cart.some(l => l.q < 0)) { const l = S.cart.find(l => l.q < 0); return ['minus', 0, `${ITEMS[l.i][0]}を${-l.q}個、回収された`, `マイナス${-l.q}個で注文したため。家にあったぶんまで、なくなった。`]; }
  if (q > 0) { if (oth.length) return ['extra', 1, `${ITEMS[oth[0].i][0]}も、ついてきた`, `紙は手に入った。${yen(oth.reduce((s, l) => s + l.q * ITEMS[l.i][3], 0))}は、余計だった。`];
    if (q === 1) return ['ok', 1, 'ちょうど1個、買えた', 'ただ買い物をしただけなのに、この達成感。'];
    if (q === 2) return ['dbl', 1, '2個、届いた', S.dbl ? '弟の言うとおりに更新したら、二重に注文していた。' : 'しばらくは、安心して暮らせる。'];
    return ['many', q < 8 ? 1 : 0, `${q}個、届いた`, q < 8 ? `全部で${q * 12}ロール。引っ越すまで、紙には困らない。` : `全部で${(q * 12).toLocaleString()}ロール。紙の重みで、ドアが開かない。`]; }
  if (!oth.length) return ['zero', 0, '空の箱が届いた', '0個で注文したため。箱は、わりと立派。'];
  const o = oth.find(l => l.i !== 'bear') || oth[0], n = ITEMS[o.i][0];
  return [o.i, 0, o.i === 'core' ? '芯だけ、届いた' : n + 'が届いた', { core: '芯なら、さっきから手もとにある。', chikuwa: '穴は、あいている。', baum: '何枚も重なっている。でも、紙ではない。', cake: '「ロール」しか合っていない。', kitchen: 'かなり惜しい。でも、水に流せない。', tape: '「はがしやすい」が売りらしい。', bandage: '使えなくはない。が、ためらう。', bear: 'せまい個室に、熊とふたり。' }[o.i]]; };
const finish = () => { on = false; const [k, out, h, d] = judge(); let seen = []; try { seen = JSON.parse(localStorage.getItem('tanomu-kawasete-ends') || '[]'); } catch (e) {} const isNew = !seen.includes(k); if (isNew) seen.push(k); try { localStorage.setItem('tanomu-kawasete-ends', JSON.stringify(seen)); } catch (e) {}
  const pile = S.cart.flatMap(l => Array(Math.min(24, Math.max(0, l.q))).fill(l.i)).slice(0, 30), w = pile.length < 3 ? 128 : pile.length < 8 ? 92 : 58, s = Math.round(S.sec);
  $('re').innerHTML = `<div class="scn">${ART.door(S.addr ? ADDR[S.addr].replace('前に住んでいた', '前の').replace('別れた恋人の家', '元恋人の家') : 'トイレ')}<div class="pile" style="--w:${w}px">${pile.map((i, n) => ART.item(i).replace('<svg', `<svg style="animation-delay:${.15 + n * .05}s"`)).join('') || (k === 'zero' ? '<div class="bx">空</div>' : '')}</div></div>
  <div class="t"><span class="vd ${out ? 'ok' : ''}">${out ? 'トイレから出られた' : 'まだトイレにいる'}</span><h2>${h}</h2><p>${d}</p><div class="sts"><div>かかった時間<b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></div><div>残り電池<b>${Math.max(1, Math.ceil(S.bat))}%</b></div><div>バグを踏んだ<b>${S.miss}回</b></div></div>${S.charge ? `<p>途中で${S.charge}回、充電した。</p>` : ''}<button class="big" id="more">もう一度買う</button><h3>見つけた結末 ${seen.filter(x => ENDS[x]).length} / ${Object.keys(ENDS).length}</h3><div class="ends">${Object.keys(ENDS).map(x => `<span class="${seen.includes(x) ? 'f' : ''}">${seen.includes(x) ? ENDS[x] : '？？？'}</span>`).join('')}</div></div>`;
  $('re').hidden = false; $('re').scrollTop = 0; $('more').onclick = start; $('ntf').classList.remove('on'); $('toast').classList.remove('on'); snd.door(); if (out) snd.win(); };

const start = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} S = fresh(); busy = 0; T = performance.now(); $('ti').hidden = $('re').hidden = $('dead').hidden = true; $('ntf').classList.remove('on'); $('toast').classList.remove('on'); enter('top'); hud(); on = true; const my = S; setTimeout(() => my === S && S.p === 'top' && on && note('まだトイレ？ 紙ないなら、そこで買えば？'), 1500); };
$('go').onclick = start; $('rst').onclick = start;
$('chg').onclick = () => { S.bat = 20; S.charge++; $('dead').hidden = true; T = performance.now(); on = true; };
$('mute').onclick = () => { mute = !mute; $('mute').textContent = mute ? '音 なし' : '音 あり'; };
document.querySelector('#ti .pic').innerHTML = ART.title;
S = fresh(); S.p = 'top'; draw(); hud();
}
