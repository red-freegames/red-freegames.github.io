/* ステージ2「母の誕生日」：花屋。写真と名前が合わない／増えかたがおかしい／となりの字が出る／となりも変わる */
{
const F = { rose: ['赤いバラ', 480], carn: ['カーネーション', 350], kiku: ['お供えの菊', 300], sun: ['ひまわり', 420], cactus: ['サボテン', 980], mush: ['毒キノコ', 660] };
const LIST = ['kiku', 'sun', 'mush', 'cactus', 'rose', 'carn'];
// 押した字の、となり（次）の字が出る。最後の字は最初にもどる
const KEYS = [...'あいうえさしすせつてとなりるれん'];
const TG = [['お届け先', '母のいる実家', '自分の家'], ['包みかた', 'きれいな箱', '新聞紙'], ['のし', 'お誕生日', 'ご霊前'], ['回数', '1回だけ', '毎月ずっと']];
const name = i => F[LIST[(LIST.indexOf(i) + S.off) % 6]][0]; // 名前だけが、棚をぐるぐる回る
const flip = (a, n) => a.map((v, i) => Math.abs(i - n) <= 1 ? !v : v);
const solve = () => { for (let m = 0; m < 16; m++) { let a = S.tg; const s = []; for (let i = 0; i < 4; i++) if (m >> i & 1) { a = flip(a, i); s.push(i + 1); } if (!a.some(x => x)) return s; } };
const head = () => `<div class="hd"><button class="lg" data-a="top">${ART.item('rose')}花とどけ はなまる</button></div>`;
const spin = () => { if (S.t >= S.nNext) { S.nNext = S.t + 2.3; S.off = S.off % 5 + 1; page.querySelectorAll('[data-nm]').forEach(e => { e.textContent = name(e.dataset.nm); glitch(e); }); } };
const PG = {
  top: { url: '', enter: () => { S.nNext = 2; }, tick: spin, hints: [[9, '写真と名前、合ってなくない？ 値段はどっちに合ってる？'], [22, 'バラは480円。値段は、写真のほうと合ってるみたい']],
    html: () => head() + `<div class="hdg">お急ぎの花束</div><div class="ls">${LIST.map(i => `<button class="cd" data-a="item:${i}"><span class="im fl">${ART.item(i)}</span><span class="tx"><span class="nm o" data-nm="${i}">${name(i)}</span><span class="pr">${yen(F[i][1])}</span></span></button>`).join('')}</div>` },
  item: { url: 'flower', enter: () => { S.qty = 1; S.nNext = 2; }, tick: spin, hints: [[8, '＋を押すと2倍、−を押すと3本減ってない？'], [22, '＋、＋、＋で8本。そこから−で？'], [36, '更新すると、1本にもどるよ']],
    html: () => { const i = S.item; return head() + `<div class="ph">${ART.item(i)}</div><div class="pd"><h2 data-nm="${i}">${name(i)}</h2><span class="pr" style="font-size:28px">${yen(F[i][1])}<small> 1本</small></span><div class="qt">本数<button data-a="minus" aria-label="減らす">−</button><output id="q">${num(S.qty)}</output><button data-a="plus" aria-label="増やす">＋</button></div><button class="big" data-a="card">この花束にカードをつける</button><button class="sub" data-a="top">花をえらびなおす</button></div>`; } },
  card: { url: 'card', enter: () => { S.card = ''; }, hints: [[8, '押した字の、となりの字が出てない？'], [22, '「あ」を出すには「ん」。最後の字を押すと、最初の字が出る']],
    html: () => `<div class="pd"><h2>カードに書くことば</h2><div class="card"><small>母へ</small><b id="cd">${S.card || '&nbsp;'}</b></div><div class="kb">${KEYS.map((k, n) => `<button data-a="key:${n}">${k}</button>`).join('')}</div><div class="two"><button class="sub" data-a="bs">1字消す</button><button class="big" data-a="conf">書きおわる</button></div></div>` },
  conf: { url: 'confirm', enter: () => { S.tg = [false, false, false, true]; }, hints: [[9, 'ひとつ押すと、となりも変わるね'], [26, () => `いまなら、上から${solve().join('番目、')}番目を1回ずつ`, () => S.tg.some(x => x)]],
    html: () => `<div class="pd"><h2>ご注文の確認</h2><div class="ln">${ART.item(S.item)}<div class="g">${name(S.item)}<b>${num(S.qty)}本</b>カード「${S.card || '白紙'}」</div></div>${TG.map((t, n) => `<div class="adb tg" id="g${n}"><span>${t[0]}<b>${t[S.tg[n] ? 2 : 1]}</b></span><button data-a="tg:${n}">変更</button></div>`).join('')}</div><div class="stk"><div class="tt">お支払い<b>${yen(F[S.item][1] * S.qty)}${S.tg[3] ? '<small> / 毎月</small>' : ''}</b></div><button class="big" data-a="ask">注文する</button></div>` },
  proc: { url: 'processing', back: () => toast('もう、花束を作りはじめています'), reload: () => toast('もう、花束を作りはじめています'), html: () => `<div class="ctr">${ART.item(S.item)}<p><b>花束を作っています</b></p></div>`, tick: () => { if (S.t >= 2.6) finish(); } }
};
const ACT = {
  top: () => go('top'), item: i => { if (i !== 'rose') miss(); go('item', true, i); },
  plus: () => { S.qty = Math.min(9999, S.qty * 2); $('q').textContent = num(S.qty); glitch($('q')); }, minus: () => { S.qty = Math.max(-9999, S.qty - 3); $('q').textContent = num(S.qty); glitch($('q')); },
  card: () => go('card'), conf: () => go('conf'),
  key: n => { if (S.card.length >= 8) return toast('カードに、もう書けません'); S.card += KEYS[(+n + 1) % 16]; $('cd').textContent = S.card; },
  bs: () => { S.card = S.card.slice(0, -1); $('cd').innerHTML = S.card || '&nbsp;'; },
  tg: n => { n = +n; S.tg = flip(S.tg, n); draw(); [n - 1, n + 1].forEach(i => glitch($('g' + i))); snd.bug(); },
  ask: () => ask('注文しないのを、やめますか？', 'はい', 'いいえ', 'yes', 'no'), yes: () => { $('dlg').hidden = true; go('proc'); },
  no: () => { $('dlg').hidden = true; miss(); snd.no(); S.tg = [false, false, false, true]; draw(); toast('注文をやめて、入力をもとにもどしました'); }
};
const verdict = () => { const q = S.qty, i = S.item, [ad, , no, mo] = S.tg, n = F[i][0];
  if (q < 0) return ['minus', 0, `${n}を${-q}本、引き取られた`, '母の家の花びんが、空になった。'];
  if (!q) return ['zero', 0, '花のない花束が届いた', 'リボンと包みは、きれいだった。'];
  if (ad) return ['home', 0, '自分の家に届いた', 'カードの宛名は母。読んでいるのは、自分。'];
  if (i !== 'rose') return [i, 0, n + 'が届いた', { kiku: '母から電話が来た。「まだ、生きてるけど？」', carn: '母から電話が来た。「母の日は、5月だよ」', sun: '背が高くて、玄関に入らない。', cactus: '受けとった母の指に、刺さった。', mush: '母が鍋に入れる直前に、電話で止めた。' }[i]];
  if (no) return ['rei', 0, '「ご霊前」で届いた', '母から電話が来た。「わたし、いつ死んだの？」'];
  if (mo) return ['month', 0, 'バラが、毎月届く', '来月も、再来月も。解約ページは、見つからない。'];
  if (q > 99) return ['many', 0, `バラが${q.toLocaleString()}本、届いた`, '母の家の玄関が、開かない。'];
  if (S.card !== 'あいしてる') return S.card ? ['card', 1, `カードに「${S.card}」`, `母から電話が来た。「${S.card}って、どういう意味？」`] : ['blank', 1, '白紙のカードが届いた', '母は、あぶり出しだと思って火に近づけている。'];
  if (q !== 5) return ['num', 1, `バラが${q}本、届いた`, '母は喜んでいる。5本の花びんだけが、残った。'];
  return ['ok', 1, 'バラが5本、届いた', '「あいしてる」を見た母が、電話の向こうで照れている。']; };
ST[2] = { name: '母の誕生日', lead: '母の誕生日が、あと20分で終わる。<br>まだ開いている花屋のサイトも、壊れている。', host: 'hanamaru.example', memo: '赤いバラ ¥480 を5本、母の実家へ<br>カードには「あいしてる」と書く', win: '母の誕生日に、間にあった', lose: '母の誕生日は、終わった',
  bat: 45, drain: 6, clk: 23 * 60 + 40, first: 'top', hello: 'お母さんの誕生日、今日だよ。忘れてた？', init: s => Object.assign(s, { item: 'rose', qty: 1, off: 1, card: '', tg: [false, false, false, true] }), PG, ACT,
  ENDS: { ok: 'バラ5本', card: 'なぞのことば', blank: '白紙のカード', num: '本数ちがい', many: '玄関が開かない', minus: '引き取り', zero: '花なし', home: '自分の家へ', rei: 'ご霊前', month: '毎月バラ', kiku: 'お供えの菊', carn: 'カーネーション', sun: 'ひまわり', cactus: 'サボテン', mush: '毒キノコ' },
  judge: () => { const [k, ok, h, d] = verdict(); return { k, ok, h, d, box: k === 'zero', scene: ART.door(S.tg[0] ? '自分の家' : '実家', '#f3b9c1', '#7a5a44'), pile: Array(Math.min(30, Math.max(0, S.qty))).fill(ART.item(S.item)) }; } };
}
