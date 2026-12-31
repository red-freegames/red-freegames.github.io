/* ステージ1「紙がない」：基本の不具合をひとつずつ */
{
const WORD = 'トイレットペーパー', PITCH = 64; // PITCH：届け先の画面でタップがずれる高さ（1行ぶん）
const ITEMS = {
  cake: ['ロールケーキ', 1, '本', 1280, 58], kitchen: ['キッチンペーパー', 4, 'ロール', 398, 74],
  baum: ['バウムクーヘン', 12, '個', 398, 56], chikuwa: ['ちくわ', 12, '本', 398, 70],
  core: ['トイレットペーパーの芯', 12, '本', 398, 68], tp: [WORD, 12, 'ロール', 398, 76],
  tape: ['マスキングテープ', 12, '巻', 398, 66], bandage: ['包帯', 12, '巻', 398, 60],
  bear: ['木彫りの熊', 1, '頭', 39800, 0]
};
const LIST = ['cake', 'kitchen', 'baum', 'chikuwa', 'core', 'tp', 'tape', 'bandage'];
const ADDR = ['自宅のトイレ', '実家', '会社', '別れた恋人の家', '前に住んでいた部屋'];
const head = () => frogHead(S.garbled ? moji(WORD) : WORD, S.cart.length);
const spec = i => ITEMS[i][1] + moji(ITEMS[i][2]);
const total = () => S.cart.reduce((a, l) => a + ITEMS[l.i][3] * l.q, 0);
const search = () => go(S.garbled ? 'list' : 'stuck');
// 検索結果の広告枠。高さは商品1段ぶん＝出るとちょうど1段ずれる
const slot = () => { const s = $('slot'); if (!s) return; const h = page.querySelector('.cd').offsetHeight;
  s.innerHTML = S.ad ? `<div class="ad" style="height:${h}px"><button data-a="item:bear">${ART.item('bear')}<b>いま、<br>熊を買う</b></button><button class="x" data-a="adx" aria-label="広告を閉じる">×</button></div>` : ''; };
const EV = [
  () => { const l = S.cart.find(l => l.i !== 'bear') || S.cart[0]; if (l) { l.q++; return 'l' + S.cart.indexOf(l); } },
  () => { S.addr = S.addr === 4 ? 3 : 4; return 'ad1'; },
  () => { const l = S.cart.find(l => l.i === 'bear'); l ? l.q++ : S.cart.push({ i: 'bear', q: 1 }); return 'l' + (l ? S.cart.indexOf(l) : S.cart.length - 1); }
];
const PG = {
  top: { url: '', html: () => head() + `<div class="hero"><p>なんでも、<br>すぐ買える。<small>24時間、最短30分でお届け</small></p>${ART.frog}</div><div class="pd"><h2>カテゴリーからさがす</h2><div class="cat">${['食品', '日用品', '本・雑誌', '家電', 'ペット用品', '民芸品'].map(c => `<button data-a="${c === '民芸品' ? 'item:bear' : 'e404'}">${c}</button>`).join('')}</div></div>` },
  stuck: { url: 'search?q=%E3%83%88%E3%82%A4%E3%83%AC', nohist: true, reload: () => go('list', false), hints: [[4, '固まった？ 上の更新ボタン、押してみ']], html: () => `<div class="ctr"><div class="spn"></div><p>読み込み中…</p><p class="n">99%</p></div>` },
  list: { url: 'search?q=繝医う繝ｬ', hints: [[11, '字が化けてる？ 検索欄と同じ字の商品をさがせば？'], [26, '数字は化けてないよ。12ロールで398円のやつ'], [45, '広告が出たり消えたりするから、止まってる間に押して']],
    enter: () => { S.garbled = true; S.ad = false; S.adNext = 3; }, shown: () => snd.bug(),
    html: () => head() + `<div class="hdg">「${moji(WORD)}」 8${moji('件')}</div><div id="slot"></div><div class="ls">${LIST.map(i => `<button class="cd" data-a="item:${i}"><span class="im">${ART.item(i)}<i style="height:${ITEMS[i][4]}%"></i></span><span class="tx"><span class="nm">${moji(ITEMS[i][0])}</span><span class="sp">${spec(i)}</span><span class="pr">${yen(ITEMS[i][3])}</span></span></button>`).join('')}</div>`,
    // 最初の1回だけ、商品を押した瞬間に広告が割りこんで、別のものを押させる
    tap: (x, y, el) => { if (S.adHit || !el?.classList.contains('cd')) return; S.adHit = S.ad = true; slot(); snd.bug(); el = under(x, y); rip(x, y); if (!el) return true; el.classList.add('hit'); const my = S; busy = 1; setTimeout(() => { busy = 0; if (my === S && on) { toast('広告が割りこんで、別のものを押した'); act(el); } }, 650); return true; },
    tick: () => { if (S.adHit && S.t >= S.adNext) { S.ad = !S.ad; S.adNext = S.t + (S.ad ? 2.6 : 3.4); slot(); } } },
  item: { url: 'item?id=???', hints: [[9, '個数、勝手に増えてない？ −で1にもどした瞬間に入れて'], [24, '更新すると、個数が1にもどるみたい']], enter: () => { S.qty = 1; S.qNext = 1; },
    html: () => { const i = S.item; return head() + `<div class="ph">${ART.item(i)}</div><div class="pd"><h2 style="word-break:break-all">${moji(ITEMS[i][0])} ${spec(i)}</h2><span class="pr" style="font-size:28px">${yen(ITEMS[i][3])}</span><div class="qt">個数<button data-a="q:-1" aria-label="減らす">−</button><output id="q">${num(S.qty)}</output><button data-a="q:1" aria-label="増やす">＋</button></div><button class="big" data-a="add">カートに入れる</button><button class="sub" data-a="fav">お気に入りに追加</button><h2>レビュー</h2>${['★★★★★', '★☆☆☆☆'].map((s, k) => `<div class="rv"><b>${s}</b>${moji(k ? '届いた瞬間に売り切れました。' : 'とても満足しています。また買えたら買います。')}</div>`).join('')}</div>`; },
    tick: () => { if (S.t >= S.qNext) { S.qNext = S.t + .95; S.qty++; $('q').textContent = num(S.qty); glitch($('q')); beep(300 + S.qty * 25, .05, 'square', .025); } } },
  cart: { url: 'cart', hints: [[7, 'ちょっと待って、その熊なに？', () => S.cart.some(l => l.i === 'bear')]],
    enter: () => { if (S.cart.length && !S.bearIn) { S.bearIn = true; if (!S.cart.some(l => l.i === 'bear')) S.cart.push({ i: 'bear', q: 1 }); } },
    reload: () => { S.bearIn = S.cart.some(l => l.i === 'bear'); go('cart', false); },
    html: () => head() + `<div class="pd"><h2>カート</h2>${S.cart.some(l => l.i === 'bear') ? '<div class="nt">おすすめ商品を、自動でカートに入れました。</div>' : ''}${S.cart.map((l, n) => `<div class="ln">${ART.item(l.i)}<div class="g"><span class="n1">${moji(ITEMS[l.i][0])}</span>${spec(l.i)}<b>${yen(ITEMS[l.i][3])} × ${num(l.q)}</b></div><button class="dl" data-a="del:${n}">削除</button></div>`).join('') || '<p>カートは空です。</p>'}<div class="tt">合計<b>${yen(total())}</b></div><button class="big" data-a="addr" ${S.cart.length ? '' : 'disabled'}>レジに進む</button><button class="sub" data-a="list">買い物を続ける</button></div>` },
  addr: { url: 'checkout/address', map: (x, y) => [x, y + PITCH], hints: [[8, '押したところの、ひとつ下が反応してない？'], [20, '自宅を選びたいなら、自宅のひとつ上を押すんだよ']], html: () => `<div class="pd adr"><h2>お届け先を選んでください</h2>${ADDR.map((a, n) => `<button class="op ${S.addr === n ? 'on' : ''}" data-a="pick:${n}"><i></i>${a}</button>`).join('')}<button class="big" data-a="conf">この住所に届ける</button><button class="sub" data-a="quit">買うのをやめてトップへ</button></div>` },
  conf: { url: 'checkout/confirm', enter: () => { S.ev = 0; S.evNext = .9; }, hints: [[8, '個数も住所も勝手に変わってる。ぜんぶ直して、すぐ確定！'], [24, '買うのはトイレットペーパー1個だけ。熊は削除、届け先は自宅']],
    html: () => `<div class="pd"><h2>ご注文の確認</h2><div class="adb" id="ad1"><span>お届け先<b>${ADDR[S.addr]}</b></span><button data-a="nexta">変更</button></div>${S.cart.map((l, n) => `<div class="ln" id="l${n}">${ART.item(l.i)}<div class="g"><span class="n1">${moji(ITEMS[l.i][0])}</span>${yen(ITEMS[l.i][3])}<b>${num(l.q)}個</b></div><button class="mi" data-a="less:${n}" aria-label="1個減らす">−</button><button class="dl" data-a="rm:${n}">削除</button></div>`).join('')}</div><div class="stk"><div class="tt">お支払い<b>${yen(total())}</b></div><button class="big" data-a="order" ${S.t < 3.2 || !S.cart.length ? 'disabled' : ''}>${S.cart.length ? S.t < 3.2 ? '金額を計算しています…' : '注文を確定する' : '商品がありません'}</button></div>`,
    tick: (dt, t0) => { if (S.t >= S.evNext) { const id = EV[S.ev++ % 3](); S.evNext = S.t + (S.ev < 2 ? 1.3 : 2.7); draw(); glitch($(id)); snd.bug(); } else if (t0 < 3.2 && S.t >= 3.2) draw(); } },
  proc: { url: 'checkout/processing', back: again, reload: again, html: () => procHtml('99%', 'この画面のままお待ちください。<br>更新したり、戻ったりしないでください。', '<button class="lnk" data-a="hurry">進まない場合はこちら</button>'),
    tick: () => { if (S.t >= 3.5 && !S.told.trap) { S.told.trap = 1; note('また固まった？ 更新してみ？'); } if (S.t >= 9) finish(); } },
  e404
};
const ACT = {
  top: () => go('top'), quit: () => { miss(); go('top'); }, e404: () => { miss(); go('e404'); }, search, list: search, cart: () => go('cart'), addr: () => go('addr'), conf: () => go('conf'),
  item: i => { if (i !== 'tp') miss(); go('item', true, i); },
  q: d => { S.qty += +d; $('q').textContent = num(S.qty); },
  add: () => { const l = S.cart.find(l => l.i === S.item); l ? l.q += S.qty : S.cart.push({ i: S.item, q: S.qty }); toast(`${num(S.qty)}個、カートに入れました`); go('cart'); },
  fav: () => { snd.no(); toast('お気に入りから、削除しました'); },
  adx: () => { S.ad = false; S.adNext = S.t + 4; slot(); },
  del: n => { ask('この商品の削除をキャンセルしますか？', 'はい', 'キャンセル', 'delno:' + n, 'delyes:' + n); if (!S.told.dlg) { S.told.dlg = 1; const my = S; setTimeout(() => my === S && !$('dlg').hidden && note('「削除をキャンセル」を、キャンセルするんだよ'), 7000); } },
  delno: n => { $('dlg').hidden = true; miss(); S.cart[n].q++; draw(); snd.bug(); glitch(page.querySelectorAll('.ln')[n]); toast('削除をキャンセルして、1個増やしました'); },
  delyes: n => { $('dlg').hidden = true; S.cart.splice(n, 1); draw(); toast('削除しました'); },
  pick: n => { S.addr = +n; draw(); }, nexta: () => { S.addr = (S.addr + 1) % ADDR.length; draw(); },
  less: n => { S.cart[n].q--; draw(); }, rm: n => { S.cart.splice(n, 1); draw(); }, order: () => go('proc'), hurry
};
const verdict = () => { const tp = S.cart.find(l => l.i === 'tp'), oth = S.cart.filter(l => l.i !== 'tp' && l.q > 0), q = tp ? tp.q : 0, a = S.addr;
  if (a) return ['a' + a, 0, ADDR[a] + 'に届いた', ['', '母から電話が来た。「なんか届いたけど、これ何？」', '月曜の朝、机の上に置いてあるらしい。', '「なにこれ」とだけ、連絡が来た。', 'いまの住人が、ありがたく受けとった。'][a]];
  if (S.cart.some(l => l.q < 0)) { const l = S.cart.find(l => l.q < 0); return ['minus', 0, `${ITEMS[l.i][0]}を${-l.q}個、回収された`, `マイナス${-l.q}個で注文したため。家にあったぶんまで、なくなった。`]; }
  if (q > 0) { if (oth.length) return ['extra', 1, `${ITEMS[oth[0].i][0]}も、ついてきた`, `紙は手に入った。${yen(oth.reduce((s, l) => s + l.q * ITEMS[l.i][3], 0))}は、余計だった。`];
    if (q === 1) return ['ok', 1, 'ちょうど1個、買えた', 'ただ買い物をしただけなのに、この達成感。'];
    if (q === 2) return ['dbl', 1, '2個、届いた', S.dbl ? '弟の言うとおりに更新したら、二重に注文していた。' : 'しばらくは、安心して暮らせる。'];
    return ['many', q < 8 ? 1 : 0, `${q}個、届いた`, q < 8 ? `全部で${q * 12}ロール。引っ越すまで、紙には困らない。` : `全部で${(q * 12).toLocaleString()}ロール。紙の重みで、ドアが開かない。`]; }
  if (!oth.length) return ['zero', 0, '空の箱が届いた', '0個で注文したため。箱は、わりと立派。'];
  const o = oth.find(l => l.i !== 'bear') || oth[0], n = ITEMS[o.i][0];
  return [o.i, 0, o.i === 'core' ? '芯だけ、届いた' : n + 'が届いた', { core: '芯なら、さっきから手もとにある。', chikuwa: '穴は、あいている。', baum: '何枚も重なっている。でも、紙ではない。', cake: '「ロール」しか合っていない。', kitchen: 'かなり惜しい。でも、水に流せない。', tape: '「はがしやすい」が売りらしい。', bandage: '使えなくはない。が、ためらう。', bear: 'せまい個室に、熊とふたり。' }[o.i]]; };
ST[1] = { name: '紙がない', lead: 'トイレに紙がない。電池は50%。<br>たよれる通販サイトは、壊れている。', host: 'nandemo-kaeru.example', memo: 'トイレットペーパー 12ロール ¥398 を<br>1個だけ、自宅のトイレに届ける', win: 'トイレから出られた', lose: 'まだトイレにいる',
  bat: 50, drain: 6, clk: 23 * 60 + 47, first: 'top', hello: 'まだトイレ？ 紙ないなら、そこで買えば？', init: s => Object.assign(s, { cart: [], addr: 4, item: 'tp', qty: 1 }), PG, ACT,
  ENDS: { ok: 'ちょうど1個', dbl: '二重注文', many: '紙の山', extra: 'おまけつき', minus: '回収', zero: '空の箱', core: '芯だけ', chikuwa: 'ちくわ', baum: 'バウムクーヘン', cake: 'ロールケーキ', kitchen: 'キッチンペーパー', tape: 'マスキングテープ', bandage: '包帯', bear: '木彫りの熊', a1: '実家へ', a2: '会社へ', a3: '別れた恋人へ', a4: '前の部屋へ' },
  judge: () => { const [k, ok, h, d] = verdict(); return { k, ok, h, d, box: k === 'zero', scene: ART.door(['トイレ', '実家', '会社', '元恋人の家', '前の部屋'][S.addr]), pile: S.cart.flatMap(l => Array(Math.min(24, Math.max(0, l.q))).fill(ART.item(l.i))) }; } };
}
