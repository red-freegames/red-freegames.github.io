/* ステージ4「部屋が3度」：激安サイト。ポップアップ／見えない文字／打ち消しだらけのオプション／上下さかさ／じゃまなチャット */
{
const I = { gold: ['こたつ', 98000], futon: ['こたつの布団だけ', 9800], dog: ['犬用のこたつ', 9800], doll: ['人形用のこたつ', 9800], kotatsu: ['こたつ', 9800], legs: ['こたつの足だけ', 9800], book: ['こたつの写真集', 9800], cheap: ['こたつ', 980] };
const LIST = ['gold', 'futon', 'dog', 'doll', 'legs', 'kotatsu', 'cheap', 'book'];
// [文, 暗い画面でだけ見えるか, この印のときに付いてしまう, 料金, 名前]
const OPT = [['100年の延長保証に、入る', 0, true, 50000, '100年保証'], ['熊を、いっしょに買う', 1, true, 39800, '木彫りの熊'], ['みかん1年ぶんを付けない', 0, false, 36500, 'みかん1年ぶん'], ['お急ぎ便を使わない、をやめる', 1, true, 30000, 'お急ぎ便'], ['毎月届く定期便を、やめる', 0, false, 9800, '定期便'], ['組み立て係を呼ばない、をやめない', 1, false, 20000, '組み立て係']];
const PAY = ['一回払い', '36回払い', '100回払い', '出世払い'];
const isOn = n => S.opt[n] === OPT[n][2], onN = () => OPT.map((_, n) => n).filter(isOn), extra = () => onN().reduce((a, n) => a + OPT[n][3], 0);
const head = () => `<div class="hd"><button class="lg" data-a="list">激安大王</button><div class="sb">安い。だから、安い。</div></div>`;
const pops = [
  () => `<div class="pop p0"><button class="px" data-a="ok" aria-label="閉じる">×</button><b>9割引クーポン<br>当選！</b><button class="big" data-a="bad">受けとる</button></div>`,
  () => `<div class="pop p1"><button class="px l" data-a="bad" aria-label="広告の絵">×</button><b>あなたの部屋、<br>寒くないですか？</b><button class="big" data-a="bad">閉じる方法を見る</button><button class="ty" data-a="ok">閉じる</button></div>`,
  () => `<div class="pop p2"><b>このお知らせを、<br>閉じないのをやめますか？</b><div class="two"><button class="sub" data-a="bad">いいえ</button><button class="sub" data-a="ok">はい</button></div></div>`,
  () => `<div class="pop p3"><b>大事なお知らせ：<br>お知らせはありません</b><button class="big" id="cd" data-a="ok" disabled>あと4秒で閉じられます</button></div>`,
  () => `<div class="pop p4"><b>逃げる<br>「閉じる」ボタン</b><button class="run" data-a="run" style="left:${[56, 6, 58, 30][S.run]}%;top:${[72, 12, 8, 78][S.run]}%">閉じる</button></div>`
];
const PG = {
  top: { url: '', enter: () => { S.run = 0; S.cdOn = false; }, hints: [[14, '閉じるボタン、小さい字のやつが本物かも', () => S.pop === 1], [30, '「閉じる」が押せる時間、すごく短いね', () => S.pop === 3]],
    html: () => head() + `<div class="hero"><p>部屋が寒い<br>あなたに。<small>こたつ、全品ほぼ同じ写真！</small></p>${ART.item('kotatsu')}</div><div class="pd"><button class="big" data-a="list">こたつ売り場へ</button></div>${S.pop < 5 ? `<div class="ovl">${pops[S.pop]()}</div>` : ''}`,
    tick: () => { if (S.pop !== 3) return; const u = S.t % 5.2, o = u > 3.8, b = $('cd'); if (!b) return; b.disabled = !o; b.textContent = o ? 'いま閉じる' : `あと${Math.ceil(3.8 - u)}秒で閉じられます`; if (o !== S.cdOn) { S.cdOn = o; if (o) beep(1300, .06, 'sine', .08); } } },
  list: { url: 'kotatsu', hints: [[7, '商品名、白い字で書いてない？ 上の「画面 明るい」を押してみ'], [20, '暗いと名前、明るいと値段が見えるね。両方見て、場所を覚えて'], [40, 'ただの「こたつ」が3つある。9,800円のやつだよ']],
    html: () => head() + `<div class="hdg">こたつ 8件</div><div class="ls">${LIST.map(i => `<button class="cd" data-a="item:${i}"><span class="im">${ART.item('kotatsu')}</span><span class="tx"><span class="nm o wt">${I[i][0]}</span><span class="pr bk">${yen(I[i][1])}</span></span></button>`).join('')}</div>` },
  item: { url: 'kotatsu/item', html: () => head() + `<div class="ph">${ART.item('kotatsu')}</div><div class="pd"><h2 class="wt">${I[S.item][0]}</h2><span class="pr bk" style="font-size:30px">${yen(I[S.item][1])}</span><p>※写真はイメージです。</p><button class="big" data-a="opt">これを買う</button><button class="sub" data-a="list">ほかのこたつを見る</button></div>` },
  opt: { url: 'option', enter: () => { S.next = 6; }, hints: [[10, '「いま付いている数」が0になればいいんでしょ？ 押して確かめたら？'], [22, 'ここも、暗い画面でしか見えないのがあるよ']],
    html: () => head() + `<div class="pd"><h2>オプションの確認</h2><div class="cnt">いま付いているオプション<b>${onN().length}件</b><span>追加 ${yen(extra())}</span></div>${OPT.map((o, n) => `<button class="ck ${S.opt[n] ? 'on' : ''} ${o[1] ? 'wt' : 'bk'}" data-a="opt1:${n}" id="o${n}"><i></i>${o[0]}</button>`).join('')}<button class="big" data-a="pay" style="margin-top:14px">次へ進む</button></div>`,
    tick: () => { if (S.t >= S.next) { S.next = S.t + 6; const off = OPT.map((_, n) => n).filter(n => !isOn(n)); if (off.length > 1) { const n = shuffle(off)[0]; S.opt[n] = !S.opt[n]; draw(); glitch($('o' + n)); snd.bug(); } } } },
  pay: { url: 'ʎɐd', hints: [[8, '画面が逆さなのに、押す場所は逆さになってないね'], [20, '選びたいものを、上下左右はんたいの場所で押して']],
    map: (x, y) => { const r = page.querySelector('.flip').getBoundingClientRect(); return [r.left + r.right - x, r.top + r.bottom - y]; },
    html: () => `<div class="flip pd"><h2>お支払いの方法</h2>${PAY.map((p, n) => `<button class="op ${S.pay === n ? 'on' : ''}" data-a="pay1:${n}"><i></i>${p}</button>`).join('')}<button class="big" data-a="conf">この方法で払う</button></div>` },
  conf: { url: 'confirm', enter: () => { S.chat = true; S.next = 2.5; S.ev = 0; }, hints: [[8, 'チャットは「−」で小さくなるよ。すぐ戻ってくるけど'], [20, '先に支払いとオプションを直して、最後にチャットをたたんで、注文！']],
    html: () => `<div class="pd"><h2>ご注文の確認</h2><div class="ln">${ART.item('kotatsu')}<div class="g"><span>${I[S.item][0]}</span><b>${yen(I[S.item][1])}</b></div></div><div class="adb tg" id="pa"><span>支払い<b>${PAY[S.pay]}</b></span><button data-a="npay">変更</button></div><div class="adb tg" id="op"><span>オプション<b>${onN().length ? OPT[onN()[0]][4] + (onN().length > 1 ? `ほか${onN().length - 1}件` : '') : 'なし'}</b></span><button data-a="offo">はずす</button></div></div><div class="stk"><div class="tt">お支払い<b>${yen(I[S.item][1] + extra())}</b></div><button class="big" data-a="order">注文を確定する</button>${S.chat ? `<div class="chat"><div><b>大王</b><button data-a="mini" aria-label="小さくする">−</button></div><button data-a="talk">なにか、おこまりですか？</button></div>` : ''}</div>`,
    tick: () => { let g; if (!S.chat && S.t >= S.cNext) { S.chat = true; g = 'x'; snd.ntf(); } if (S.t >= S.next) { S.next = S.t + 3.4; if (S.ev++ % 2) { S.opt[1] = true; g = 'op'; } else { S.pay = 3; g = 'pa'; } snd.bug(); } if (g) { draw(); glitch($(g)); } } },
  proc: { url: 'processing', html: () => procHtml(S.rf ? '100%' : '99%', S.rf ? '注文を送っています。<br>もう更新しないでください。' : '10秒ほどかかります。止まってしまったときは、<br>1回だけ更新してください。'), back: () => PG.proc.reload(),
    reload: () => { if (!S.rf) { S.rf = 1; S.t = 0; draw(); snd.ok(); return; } if (!S.dbl) { S.dbl = true; miss(); snd.bug(); toast('同じ注文を、もう一度受けつけました'); } },
    hints: [[3, '今度はだまされないよ。ぜったい更新しないで！', () => !S.rf], [17, '…ごめん。1回だけ更新して、って書いてあるね', () => !S.rf]], tick: () => { if (S.rf && S.t >= 4) finish(); } }
};
const ACT = {
  list: () => { if (S.p === 'top' && S.pop < 5) return; go('list'); }, item: i => { if (i !== 'kotatsu') miss(); go('item', true, i); }, opt: () => go('opt'), pay: () => go('pay'), conf: () => go('conf'),
  ok: () => { S.pop++; S.t = 0; draw(); snd.ok(); }, bad: () => { miss(); S.pop = Math.max(0, S.pop - 1); S.t = 0; draw(); glitch(page.querySelector('.pop')); snd.bug(); toast('お知らせが、ひとつ増えました'); },
  run: () => { if (++S.run > 3) { S.pop++; snd.ok(); } draw(); },
  opt1: n => { S.opt[n] = !S.opt[n]; draw(); }, pay1: n => { S.pay = +n; draw(); }, npay: () => { S.pay = (S.pay + 1) % 4; draw(); }, offo: () => { const n = onN()[0]; if (n !== undefined) S.opt[n] = !S.opt[n]; draw(); },
  mini: () => { S.chat = false; S.cNext = S.t + 2.2; draw(); }, talk: () => { snd.no(); toast('大王「すみません、よくわかりません」'); }, order: () => go('proc')
};
const verdict = () => { const i = S.item, o = onN();
  if (i !== 'kotatsu') return [i, 0, { gold: '純金のこたつが届いた', futon: 'こたつの布団だけ、届いた', dog: '犬用のこたつが届いた', doll: '人形用のこたつが届いた', legs: 'こたつの足だけ、届いた', book: 'こたつの写真集が届いた', cheap: '紙のこたつが届いた' }[i], { gold: '98,000円。すわると、すごく冷たい。', futon: 'あたためるものは、自分しかいない。', dog: '近所の犬が、住みはじめた。', doll: '指が1本だけ、あたたかい。', legs: '4本ある。支えるものは、ない。', book: '全128ページ。見ているだけでは、寒い。', cheap: '980円。説明書に「火気厳禁」とある。' }[i]];
  if (S.pay) return ['loan', 0, PAY[S.pay] + 'で買った', S.pay === 3 ? 'こたつに入っていると、出世が遠のく。' : 'こたつより、支払いのほうが長もちする。'];
  if (o.length) return ['opts', 0, `${OPT[o[0]][4]}も、ついてきた`, `こたつは9,800円。オプションは${yen(extra())}だった。`];
  return S.dbl ? ['dbl', 1, 'こたつが2台、届いた', '1回だけ、と書いてあったのに2回更新した。上半身も、あたたかい。'] : ['ok', 1, 'こたつが届いた', '足を入れた。もう、ここから出ることはない。']; };
ST[4] = { name: '部屋が3度', lead: '暖房が止まった。部屋は3度。<br>寒い場所では、電池も早くなくなる。', host: 'gekiyasu-daio.example', memo: 'こたつ ¥9,800 を1台<br>オプションは全部なし、一回払いで', win: 'あたたかい', lose: 'まだ寒い', dark: true,
  bat: 48, drain: 4.6, clk: 22 * 60 + 5, first: 'top', hello: 'さむい。こたつ買って。余計なものは付けないで', init: s => Object.assign(s, { item: 'kotatsu', pop: 0, run: 0, opt: OPT.map(o => o[2]), pay: 2, rf: 0, chat: true }), PG, ACT,
  isOn,
  ENDS: { ok: 'こたつ', dbl: 'こたつ2台', opts: 'オプションつき', loan: '長い支払い', gold: '純金のこたつ', cheap: '紙のこたつ', futon: '布団だけ', dog: '犬用', doll: '人形用', legs: '足だけ', book: '写真集' },
  judge: () => { const [k, ok, h, d] = verdict(), p = Array(S.dbl ? 2 : 1).fill(ART.item(S.item)); if (isOn(1)) p.push(ART.item('bear')); if (isOn(2)) p.push(ART.item('mikan')); return { k, ok, h, d, scene: ART.door('3度の部屋', '#a9b9d6', '#6b5a52'), pile: p }; } };
}
