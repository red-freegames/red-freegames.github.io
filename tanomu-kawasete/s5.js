/* ステージ5「バグの正体」：ナンデモカエルに本物の虫。これまでの不具合が、まざって出てくる */
{
const I = { spray: ['殺虫剤', 777], lamp: ['殺虫灯', 777], shou: ['消臭剤', 498], bath: ['入浴剤', 777], cage: ['虫かご', 620], lens: ['虫めがね', 777], kabuto: ['カブトムシ', 1200], bou: ['防虫剤', 777], bear: ['木彫りの熊', 39800] };
const LIST = ['bou', 'lamp', 'kabuto', 'bath', 'lens', 'shou', 'cage', 'spray'], PIN = '3796', ADDR = ['自宅', '実家', '会社', '虫の巣'];
const LET = ['殺', '虫', '剤', '検', '索'], total = () => S.cart.reduce((a, l) => a + I[l.i][1] * l.q, 0);
/* 画面を歩く虫。c は運んでいる文字（なければ空の虫） */
const mk = c => ({ c, x: 30 + Math.random() * (page.clientWidth - 80), y: 130 + Math.random() * Math.max(80, page.clientHeight - 230), a: Math.random() * 6.28 });
const layer = tap => `<div class="bl">${S.bugs.map((b, n) => `<button class="mu" ${tap ? `data-a="sq:${n}"` : 'tabindex="-1"'} aria-label="${b.c ? b.c + 'を運ぶ虫' : '虫'}" style="${tap ? '' : 'pointer-events:none;'}${b.c ? 'z-index:1;' : ''}transform:translate(${b.x}px,${b.y}px)"><span style="transform:rotate(${b.a}rad)">${ART.mushi}</span>${b.c ? `<b>${b.c}</b>` : ''}</button>`).join('')}</div>`;
const walk = (dt, v) => { const W = page.clientWidth - 68, H = page.clientHeight - 62, el = page.querySelectorAll('.mu'); S.bugs.forEach((b, n) => { b.a += (Math.random() - .5) * 5 * dt; b.x += Math.cos(b.a) * v * dt; b.y += Math.sin(b.a) * v * dt; if (b.x < 14 || b.x > W) { b.a = Math.PI - b.a; b.x = Math.min(W, Math.max(14, b.x)); } if (b.y < 4 || b.y > H) { b.a = -b.a; b.y = Math.min(H, Math.max(4, b.y)); } if (el[n]) { el[n].style.transform = `translate(${b.x}px,${b.y}px)`; el[n].firstChild.style.transform = `rotate(${b.a}rad)`; } }); };
const got = c => !S.bugs.some(b => b.c === c), box = (a) => a.map(c => got(c) ? c : '<i class="hole"></i>').join('');
const EV = [
  () => { const l = S.cart.find(l => l.i !== 'bear') || S.cart[0]; if (l) { l.q++; return 'l' + S.cart.indexOf(l); } },
  () => { S.addr = S.addr === 3 ? 2 : 3; return 'ad1'; },
  () => { const l = S.cart.find(l => l.i === 'bear'); l ? l.q++ : S.cart.push({ i: 'bear', q: 1 }); return 'l' + (S.cart.length - 1); }
];
const PG = {
  top: { url: '', enter: () => { S.bugs = S.found ? [] : [...LET, '', '', ''].map(mk); }, tick: dt => walk(dt, 62), hints: [[8, 'うわ、虫が字を運んでる！ たたいて取りかえして'], [22, 'なにも運んでない虫は、たたくと増えるよ']],
    html: () => layer(true) + frogHead(box(LET.slice(0, 3)), S.cart.length, box(LET.slice(3))) + `<div class="hero"><p>なんでも、<br>すぐ買える。<small>虫も、すぐ増える</small></p>${ART.frog}</div><div class="pd"><h2>お知らせ</h2><p>ただいま、サイトの中に虫がいます。お買い物には影響ありません。</p></div>` },
  list: { url: 'search?q=谿ｺ陌ｫ蜑､', enter: () => { S.bugs = Array(5).fill('').map(mk); S.next = 1.5; S.pr = {}; }, map: (x, y) => { const b = page.getBoundingClientRect(); return [b.left + b.right - x, y]; },
    hints: [[9, '押すと、左右はんたいの場所が反応してる！'], [22, '写真も値段もうそだね。検索欄と同じ字をさがして'], [40, '3つの字が、ぜんぶ同じじゃないとだめだよ']],
    html: () => layer(false) + frogHead(moji('殺虫剤'), S.cart.length) + `<div class="hdg">「${moji('殺虫剤')}」 8${moji('件')}</div><div class="ls">${LIST.map((i, n) => `<button class="cd" data-a="item:${i}"><span class="im">${ART.item(LIST[(n + 3) % 8])}<i style="height:42%"></i></span><span class="tx"><span class="nm">${moji(I[i][0])}</span><span class="pr" data-p="${i}">${yen(S.pr[i] || I[i][1])}</span></span></button>`).join('')}</div>`,
    tick: dt => { walk(dt, 45); if (S.t >= S.next) { S.next = S.t + 1.1; const e = shuffle(page.querySelectorAll('[data-p]')).slice(0, 3); e.forEach(x => { x.textContent = yen(S.pr[x.dataset.p] = [777, 77, 7770, 398, 1280, 777][Math.floor(Math.random() * 6)]); glitch(x); }); } } },
  item: { url: 'item?id=虫', enter: () => { S.bugs = Array(3).fill('').map(mk); S.qty = 9; S.next = 1.8; }, hints: [[9, '−は3つ減る。その間にも、1個ずつ増えてる'], [20, '4個か7個になった瞬間から、−をつづけて押せば1個になるよ']],
    html: () => { const i = S.item; return layer(false) + frogHead(moji('殺虫剤'), S.cart.length) + `<div class="ph">${ART.item(i)}</div><div class="pd"><h2 style="word-break:break-all">${moji(I[i][0])}</h2><span class="pr" style="font-size:28px">${yen(I[i][1])}</span><div class="qt">個数<button data-a="q:0" aria-label="減らす">−</button><output id="q">${num(S.qty)}</output><button data-a="q:1" aria-label="増やす">＋</button></div><button class="big" data-a="add">カートに入れて、レジに進む</button></div>`; },
    tick: dt => { walk(dt, 45); if (S.t >= S.next) { S.next = S.t + 1.8; S.qty++; $('q').textContent = num(S.qty); glitch($('q')); beep(400, .05, 'square', .025); } } },
  pin: { url: 'checkout/pin', enter: () => { S.pin = ''; }, hints: [[9, '1文字目は1つ、2文字目は2つ、ちがう数字が出てない？'], [24, 'ずれるぶんだけ、小さい数字を押すんだよ。0の前は9']],
    html: () => `<div class="pd"><h2>暗証番号を入れてください</h2><div class="pin">${[0, 1, 2, 3].map(n => `<b>${S.pin[n] ?? ''}</b>`).join('')}</div><div class="kb k3">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="key:${n}">${n}</button>`).join('')}<button class="s" data-a="bs">消す</button><button data-a="key:0">0</button><button class="s g" data-a="pok" ${S.pin.length < 4 ? 'disabled' : ''}>決定</button></div></div>` },
  conf: { url: 'checkout/confirm', enter: () => { S.ev = 0; S.next = 1.2; S.bugs = []; S.bx = 60; S.by = 0; S.va = .7; }, hints: [[8, '注文ボタンが、虫に運ばれてる！ 追いかけて！'], [20, '殺虫剤1本、熊なし、届け先は自宅。ぜんぶ直してから追いかけて']],
    html: () => `<div class="pd"><h2>ご注文の確認</h2><div class="adb" id="ad1"><span>お届け先<b>${ADDR[S.addr]}</b></span><button data-a="nexta">変更</button></div>${S.cart.map((l, n) => `<div class="ln" id="l${n}">${ART.item(l.i)}<div class="g"><span class="n1">${moji(I[l.i][0])}</span>${yen(I[l.i][1])}<b>${num(l.q)}個</b></div><button class="mi" data-a="less:${n}" aria-label="1個減らす">−</button><button class="dl" data-a="rm:${n}">削除</button></div>`).join('')}<div class="tt">お支払い<b>${yen(total())}</b></div></div><div class="pen"><button class="car" data-a="order" ${S.cart.length ? '' : 'disabled'} style="transform:translate(${S.bx}px,${S.by}px)">注文を確定する${[0, 1, 2].map(() => ART.mushi).join('')}</button></div>`,
    tick: dt => { const p = page.querySelector('.pen'), b = p.firstChild, W = p.clientWidth - b.offsetWidth, H = p.clientHeight - b.offsetHeight - 22; S.bx += Math.cos(S.va) * 78 * dt; S.by += Math.sin(S.va) * 78 * dt; if (S.bx < 0 || S.bx > W) S.va = Math.PI - S.va; if (S.by < 0 || S.by > H) S.va = -S.va; S.bx = Math.min(W, Math.max(0, S.bx)); S.by = Math.min(H, Math.max(0, S.by)); b.style.transform = `translate(${S.bx}px,${S.by}px)`;
      if (S.t >= S.next) { const id = EV[S.ev++ % 3](); S.next = S.t + (S.ev < 3 ? 1.1 : 2.5); draw(); glitch($(id)); snd.bug(); } } },
  proc: { url: 'checkout/processing', back: again, reload: again, enter: () => { S.bugs = Array(6).fill('').map(mk); }, html: () => layer(false) + procHtml('99%', 'この画面のままお待ちください。<br>更新したり、戻ったりしないでください。', '<button class="lnk" data-a="hurry">進まない場合はこちら</button>'),
    tick: dt => { walk(dt, 60); const t = S.t, n = t < 1.5 ? 99 : t < 8.5 ? Math.max(0, Math.round(99 - (t - 1.5) / 6.6 * 99)) : t < 10 ? -1 : 100; $('pc').textContent = num(n) + '%'; if (t >= 4 && !S.told.trap) { S.told.trap = 1; note('減ってる！ 減ってるって！ もう更新しちゃえ！'); } if (t >= 11) finish(); } },
  e404
};
const ACT = {
  top: () => go('top'), cart: () => toast('カートは、虫が運んでいます'),
  search: () => { if (S.p === 'top' && !S.found) { snd.no(); return toast('字が足りないので、検索できません'); } go('list'); },
  sq: n => { const b = S.bugs[n]; snd.sq(); if (b.c) { S.bugs.splice(n, 1); if (!S.bugs.some(b => b.c)) { S.found = true; S.bugs = []; snd.ok(); toast('字が、ぜんぶそろった'); } } else { miss(); if (S.bugs.length < 16) S.bugs.push({ ...b, a: b.a + 2.5 }); toast('虫が、増えました'); } draw(); },
  item: i => { if (i !== 'spray') miss(); go('item', true, i); }, q: d => { S.qty = +d ? Math.min(9999, S.qty * 2) : S.qty - 3; $('q').textContent = num(S.qty); },
  add: () => { S.cart = [{ i: S.item, q: S.qty }]; go('pin'); },
  key: n => { if (S.pin.length > 3) return; S.pin += (+n + S.pin.length + 1) % 10; draw(); }, bs: () => { S.pin = S.pin.slice(0, -1); draw(); },
  pok: () => { if (S.pin === PIN) { snd.ok(); go('conf', false); } else { miss(); snd.no(); S.pin = ''; draw(); toast('暗証番号が、ちがいます'); } },
  nexta: () => { S.addr = (S.addr + 1) % 4; draw(); }, less: n => { S.cart[n].q--; draw(); }, rm: n => { S.cart.splice(n, 1); draw(); }, order: () => go('proc'), hurry
};
const verdict = () => { const m = S.cart.find(l => l.i === 'spray'), oth = S.cart.filter(l => l.i !== 'spray' && l.q > 0), q = m ? m.q : 0;
  if (S.addr) return ['addr', 0, ADDR[S.addr] + 'に届いた', ['', '母は、台所の黒いやつに使った。', '会社の虫は、いなくなった。', '虫たちが、協力して返品した。'][S.addr]];
  if (S.cart.some(l => l.q <= 0)) return ['zero', 0, '虫が、届いた', '個数が0より小さかったため。虫のほうから、来た。'];
  if (q > 0) { if (oth.length) return ['extra', 1, '熊も、ついてきた', '虫はいなくなった。サイトの中には、熊がいる。'];
    if (q === 1) return ['ok', 1, '虫が、いなくなった', '逃げた虫は、カエルが食べた。このサイトは、もう普通に買い物ができる。'];
    if (q === 2) return ['dbl', 1, '2本、届いた', '1本目で虫が、2本目でカエルが、いなくなった。'];
    return ['many', 1, `${q}本、届いた`, 'サイトごと、消えかけた。']; }
  const o = oth.find(l => l.i !== 'bear') || oth[0]; if (!o) return ['zero', 0, '虫が、届いた', '注文が空だったため。虫のほうから、来た。'];
  return [o.i, 0, I[o.i][0] + 'が届いた', { lamp: '明るいので、虫がもっと集まってきた。', shou: '虫のにおいだけが、消えた。', bath: '虫が、気持ちよさそうにつかっている。', cage: '3匹、飼うことになった。', lens: '虫が、よく見えるようになった。', kabuto: '虫が、1匹増えた。強い。', bou: '服は守れた。サイトは、守れない。', bear: '熊は、虫を食べない。' }[o.i]]; };
ST[5] = { name: 'バグの正体', lead: 'あの通販サイトの中を、虫が歩いている。<br>バグの正体は、これだった。', host: 'nandemo-kaeru.example', memo: '殺虫剤 ¥777 を1本だけ、自宅に届ける<br>暗証番号は 3796', win: 'サイトが、直った', lose: 'サイトは、まだ虫だらけ',
  bat: 45, drain: 5, clk: 2 * 60 + 13, first: 'top', hello: 'ねえ、画面に虫いない？ 中に', init: s => Object.assign(s, { cart: [], item: 'spray', qty: 9, addr: 0, bugs: [], pr: {}, pin: '' }), PG, ACT,
  ENDS: { ok: 'サイトが直った', dbl: 'カエルもいない', many: '消えかけ', extra: '熊が残った', zero: '虫が来た', addr: 'よその虫へ', lamp: '殺虫灯', shou: '消臭剤', bath: '入浴剤', cage: '虫かご', lens: '虫めがね', kabuto: 'カブトムシ', bou: '防虫剤', bear: '木彫りの熊' },
  judge: () => { const [k, ok, h, d] = verdict(), p = S.cart.flatMap(l => Array(Math.min(24, Math.max(0, l.q))).fill(ART.item(l.i))); if (k === 'ok') p.push(ART.full); if (k === 'zero') p.push(...Array(9).fill(ART.mushi)); return { k, ok, h, d, scene: ART.door(ADDR[S.addr], ok ? '#ffe14d' : '#8fae7c', '#6b7a4a'), pile: p }; } };
}
document.querySelector('#ti .pic').innerHTML = ART.title;
