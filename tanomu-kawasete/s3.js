/* ステージ3「折れたバット」：海外通販。自動翻訳がおかしい／小数点が動く／熊の認証／国の名前もおかしい */
{
const I = { bat: ['野球コウモリ', 4980, '木でできた。小さな球を叩くと、家へ走る。', '野球のバット'], fbat: ['果物バット', 4980, '夜に活発。果物を愛する。逆さで眠る。', 'オオコウモリ'], racket: ['庭球の騒音', 6980, '網が張ってある。黄色い球を返す。', 'テニスラケット'], club: ['ゴルフ同好会', 9800, '長い鉄。小さな白い球を、穴に入れる。', 'ゴルフクラブ'],
  pin: ['ボウリングの留め針', 2980, '10人で立つ。倒されると喜ばれる。', 'ボウリングのピン'], glove: ['箱詰め手袋', 5980, '赤い。両手にはめて、人を殴る。', 'ボクシンググローブ'], trunk: ['水泳の幹', 1980, '腰まではく。濡れてもよい。', '海パン'], mitt: ['捕まえる人の鍋つかみ', 7980, '茶色い革。速い球を受けとめる。', 'キャッチャーミット'] };
const LIST = ['club', 'fbat', 'mitt', 'trunk', 'racket', 'pin', 'bat', 'glove'];
const NAT = [['七面鳥', 'トルコ'], ['唐辛子', 'チリ'], ['空腹', 'ハンガリー'], ['油', 'ギリシャ'], ['磁器', '中国'], ['漆器', '日本']], JP = 5;
const SEQ = [1, 2, 3, 1, 0, 2, 3, 2, 1, -3], price = n => yen(+n.toFixed(2)); // 小数点の動きかた
const now = () => I[S.item][1] * 10 ** SEQ[S.k % 10];
const head = () => `<div class="hd"><button class="lg" data-a="list"><i class="star">★</i>私たちのスポーツ</button><div class="sb">自由な船旅、${S.p === 'list' ? 'すべての秩序に' : '今日だけ'}！</div></div>`;
const broken = i => `<span class="bi"><svg viewBox="0 0 40 34"><path d="M3 3h34v28H3z" fill="#fff" stroke="#8b93a1" stroke-width="2.500"/><path d="M3 24l10-9 7 6 6-9 11 12v7H3z" fill="#9ed0a0"/><path d="M22 0l-5 13 6 5-5 16" fill="none" stroke="#fff" stroke-width="5"/></svg>${I[i][0]}の絵</span>`;
const POOL = ['core', 'baum', 'chikuwa', 'cake', 'mitt', 'pin'];
const deal = () => { S.tile = shuffle(['bear', 'bear', 'bear', ...shuffle(POOL)]); S.cov = S.tile.map(() => 34 + Math.random() * 20); S.sel = []; S.next = S.t + 4.4; };
const total = () => S.price * (1 + S.tip / 100);
const PG = {
  list: { url: '運動/すべて', hints: [[12, 'これ全部、英語を変な日本語に直してない？ もとの英語を考えてみて'], [28, 'バットは英語で bat。bat には、もうひとつ意味があるよね'], [44, '「果物バット」は fruit bat。それ、本物のコウモリだよ']],
    html: () => head() + `<div class="hdg">すべての運動の品物</div><div class="ls">${LIST.map(i => `<button class="cd" data-a="item:${i}">${broken(i)}<span class="tx"><span class="nm">${I[i][0]}</span><span class="pr">${yen(I[i][1])}</span></span></button>`).join('')}</div>` },
  item: { url: '品物', enter: () => { S.k = 0; S.next = .8; }, hints: [[9, '値段の小数点、動いてない？ 安くなった瞬間に押して'], [24, '「カートに入れる」は英語で Add to cart。cart は荷車']],
    html: () => { const i = S.item; return head() + `<div class="ph big1">${broken(i)}</div><div class="pd"><h2>${I[i][0]}</h2><p>${I[i][2]}</p><span class="pr" id="pr" style="font-size:38px">${price(now())}</span><p class="sm">為替の気分により、値段が動きます。</p><button class="big" data-a="wish">願いの表に足す</button><button class="sub" data-a="add">荷車に足す</button><h2>見なおし（4,021）</h2><div class="rv"><b>★★★★★</b>私の夫は、これで非常に走りました。</div><div class="rv"><b>★☆☆☆☆</b>箱が到着。中に箱。その中に、箱。</div></div>`; },
    tick: () => { if (S.t >= S.next) { S.next = S.t + .8; S.k++; $('pr').textContent = price(now()); glitch($('pr')); beep(now() <= 5000 ? 1200 : 260, .05, 'square', .03); } } },
  cart: { url: '荷車', hints: [[8, '高かったら、戻ってやりなおせば？ 予算は5,000円'], [18, '「レジに進む」は check out。ホテルだと？']], html: () => head() + `<div class="pd"><h2>あなたの荷車</h2>${S.price ? `<div class="ln"><div class="g">${I[S.item][0]}<b>${price(S.price)} × 1</b></div></div>` : '<p>荷車は空です。</p>'}<button class="big" data-a="list">買い物を続行する</button><button class="sub" data-a="out" ${S.price ? '' : 'disabled'}>退室する</button><button class="sub" data-a="empty">荷車を空にする</button></div>` },
  cap: { url: '人間の確認', enter: () => { S.cap = false; deal(); }, hints: [[14, '熊は3頭。並びが変わる前に、いっきに選んで']],
    html: () => S.cap ? `<div class="cq">すべての<b>熊</b>を選んでください</div><div class="cg">${S.tile.map((t, n) => `<button data-a="tile:${n}" class="${S.sel.includes(n) ? 'on' : ''}" aria-label="画像${n + 1}">${ART.item(t)}<i style="height:${S.cov[n]}%"></i></button>`).join('')}</div><div class="pd"><button class="big" data-a="ver">確認する</button></div>` : `<div class="ctr"><p>退室の前に、確認をお願いします。</p><button class="rb" data-a="human"><i></i>私は熊ではありません<svg viewBox="0 0 200 200">${ART.item('bear').replace(/<\/?svg[^>]*>/g, '')}</svg></button></div>`,
    tick: () => { if (S.cap && S.t >= S.next) { deal(); draw(); glitch(page.querySelector('.cg')); snd.bug(); } } },
  nat: { url: '船積みの演説', enter: () => { S.ord = shuffle([0, 1, 2, 3, 4, 5]); S.next = 2.8; }, hints: [[9, '国の名前まで直訳されてる。七面鳥は Turkey だから、トルコ'], [22, '小文字の japan は、英語で「漆器」のこと']],
    html: () => `<div class="pd"><h2>船積みの演説</h2><p>あなたの国を選びます。</p>${S.ord.map(n => `<button class="op ${S.nat === n ? 'on' : ''}" data-a="nat:${n}"><i></i>${NAT[n][0]}</button>`).join('')}<button class="big" data-a="conf" ${S.nat < 0 ? 'disabled' : ''} style="margin-top:14px">この演説へ船で送る</button></div>`,
    tick: () => { if (S.t >= S.next) { S.next = S.t + 2.8; S.ord = shuffle(S.ord); draw(); glitch(page.querySelector('.pd')); } } },
  conf: { url: '秩序の概要', enter: () => { S.tip = 20; S.next = 1.4; S.nx2 = 4; }, hints: [[9, '「先端」って tip。チップが勝手に増えてる。0にして！'], [20, '「注文を確定する」は Place order。それを直訳すると？']],
    html: () => `<div class="pd"><h2>秩序の概要</h2><div class="ln"><div class="g">${I[S.item][0]}<b>${price(S.price)}</b></div></div><div class="adb tg" id="na"><span>国<b>${NAT[S.nat][0]}</b></span><button data-a="nnat">変える</button></div><div class="adb tg" id="ti2"><span>先端<b>${S.tip}%</b></span><button data-a="tip">減らす</button></div><div class="tt">合計<b>${price(total())}</b></div><button class="big" data-a="cancel">秩序を取り消す</button><button class="sub" data-a="order" ${S.price ? '' : 'disabled'}>場所の順番</button><button class="sub" data-a="later">後のために救う</button></div>`,
    tick: () => { let g; if (S.t >= S.next) { S.next = S.t + 1.4; S.tip += 5; g = 'ti2'; } if (S.t >= S.nx2) { S.nx2 = S.t + 4.4; S.nat = S.nat === 4 ? 3 : 4; g = 'na'; snd.bug(); } if (g) { draw(); glitch($(g)); } } },
  proc: { url: 'ありがとう', back: () => toast('秩序は、もう海の上です'), reload: () => toast('秩序は、もう海の上です'), html: () => `<div class="ctr"><p class="n">感謝</p><p><b>あなたの秩序は、受けいれられました。</b></p></div>`, tick: () => { if (S.t >= 2.8) finish(); } }
};
const ACT = {
  list: () => go('list'), item: i => { if (i !== 'bat') miss(); go('item', true, i); },
  wish: () => { miss(); snd.no(); toast('あなたの願いは、聞きとどけられました'); },
  add: () => { S.price = now(); toast('荷車に足しました'); go('cart'); }, out: () => go('cap'), empty: () => { S.price = 0; draw(); },
  human: () => { S.cap = true; deal(); draw(); }, tile: n => { n = +n; S.sel = S.sel.includes(n) ? S.sel.filter(x => x !== n) : [...S.sel, n]; page.querySelectorAll('.cg button')[n].classList.toggle('on'); },
  ver: () => { if (S.sel.length === 3 && S.sel.every(n => S.tile[n] === 'bear')) { snd.ok(); toast('あなたは、熊ではありません'); go('nat', false); } else { miss(); snd.no(); toast('あなたは、熊かもしれません'); deal(); draw(); } },
  nat: n => { S.nat = +n; draw(); }, conf: () => go('conf'), nnat: () => { S.nat = (S.nat + 1) % 6; draw(); }, tip: () => { S.tip = Math.max(0, S.tip - 10); draw(); },
  cancel: () => { miss(); S.price = 0; toast('秩序は、取り消されました'); go('list'); }, later: () => { miss(); snd.no(); toast('後のために、救いました'); }, order: () => go('proc')
};
const verdict = () => { const i = S.item, t = total(), n = I[i][3];
  if (S.nat !== JP) return ['abroad', 0, NAT[S.nat][1] + 'に届いた', { fbat: '現地の果物を、のびのびと食べている。', bat: '現地の人が、うれしそうに素振りをしている。' }[i] || '現地の人が、大切に使っている。'];
  if (i !== 'bat') return [i, 0, n + 'が届いた', { fbat: '試合には出られない。弟は、もう名前をつけた。', racket: '全打席、ファウルだった。', club: 'どの球も、すくい上げた。', pin: 'バットに見えなくもない。審判には、見えた。', glove: '試合が、別の試合になった。', trunk: '弟は、海パンで打席に立った。', mitt: '守りは、万全になった。' }[i]];
  if (t > 5000) return ['over', 0, `${price(t)}、かかった`, 'バットは届いた。弟のおやつは、しばらく出ない。'];
  if (t < 100) return ['cheap', 1, `${price(t)}で買えた`, '小数点が左にあるうちに買った。向こうの店は、たぶん泣いている。'];
  return ['ok', 1, 'バットが届いた', '弟が素振りをしている。もう、家の中ではやらない約束。']; };
ST[3] = { name: '折れたバット', lead: '弟のバットを折ってしまった。試合は来週。<br>売っているのは、日本語がおかしい海外のサイトだけ。', host: 'us-sports.example', memo: '野球のバット 1本を、¥5,000以内で<br>日本に届ける', win: '弟が、ゆるしてくれた', lose: '弟は、まだ怒っている',
  bat: 45, drain: 5.5, clk: 21 * 60 + 12, first: 'list', hello: 'バット、来週の試合までに返してね', init: s => Object.assign(s, { item: 'bat', price: 0, nat: -1, k: 0, sel: [], tile: [], cov: [] }), PG, ACT,
  ENDS: { ok: 'バット', cheap: '格安バット', over: '予算オーバー', abroad: '外国へ', fbat: 'オオコウモリ', racket: 'テニスラケット', club: 'ゴルフクラブ', pin: 'ボウリングのピン', glove: 'ボクシンググローブ', trunk: '海パン', mitt: 'キャッチャーミット' },
  judge: () => { const [k, ok, h, d] = verdict(); return { k, ok, h, d, scene: ART.door(S.nat === JP ? '自宅' : NAT[S.nat][1], '#8fc7e8', '#5b6f4a'), pile: [ART.item(S.item)] }; } };
}
