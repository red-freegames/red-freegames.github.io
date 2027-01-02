/* 最後の種あかし（物語）と、結果の画面 */
const STORY = () => [
  { t: `このドリルを作ったのは、\nあなたです。` },
  { t: '二十年前。3年2組。\n先生は、いちどだけ、あなたに\n「もうすこし」をつけました。' },
  { t: '丸を、もらいに行きました。' },
  { n: 0, k: 'ひとつだけ ちがう いえ', j: '一つだけ、違う家。', t: '先生は引っこしていました。\n一軒ずつ見て回って、\n見つけました。' },
  { n: 1, k: 'かぎは、はちの した', j: '鍵は、鉢の下。', t: '合鍵は、玄関の植木鉢の下に\nありました。' },
  { n: 2, k: 'ひを けしなさい', j: '灯を、消しなさい。', t: '部屋の明かりを消しました。\n先生は、なんども\nつけなおしました。' },
  { n: 3, k: 'せんを きりなさい', j: '線を、切りなさい。', t: '電話の線を切りました。\n助けは、来ません。\n先生をいすに座らせて、\n赤ペンを持たせました。' },
  { te: 1, t: '先生は、丸をつけながら、\nたすけてと書いていました。\nあなたは、気づいていました。' },
  { n: 4, k: 'おとを とめなさい', j: '音を、止めなさい。', t: `先生が、声をあげました。\nあなたは手でふさいで、\n${S.hold || 10}秒、はなしませんでした。`, beat: 1 },
  { n: 5, k: 'しを かくしなさい', j: '死を、隠しなさい。', t: 'だれにも、言っていません。' },
  { n: 6, k: 'まどを ふさぎなさい', j: '窓を、ふさぎなさい。', t: '昔のドリルを貼りました。\nだれも、のぞけません。' },
  { n: 7, k: 'せんせいは いるす', j: '先生は、居留守。', t: '先生は、います。\nずっと、いすに座っています。\n来た人も、先生でした。' },
  { room: 1, t: '⑤からあとの丸は、\nあなたが、先生の手を持って\nつけました。' },
];
let step = 0, sl = null, busy = 0;
const truth = () => { later.forEach(clearTimeout); later = []; ticks = []; Snd.low(.24); save(null); const T = $('tr'); T.className = 'sc'; show('tr'); sl = STORY(); step = -1; busy = 0; if (!Object.keys(SNAP).length) SNAP = {}; adv(); };
const adv = () => { if (busy) return; step++; const B = $('tb'); if (step >= sl.length) return last(); const s = sl[step]; busy = 1; B.innerHTML = ''; B.className = s.room ? 'rm' : s.n === undefined ? 'tx' : ''; Snd.p('turn');
  if (s.room) B.innerHTML = ART.room; if (s.n !== undefined) { const f = el('div', 'snap', B); if (SNAP[s.n]) { const c = SNAP[s.n].cloneNode(true); c.style.width = SNAP[s.n].dataset.w + 'px'; f.append(c); c.inert = true; } else f.classList.add('no'); const k = el('p', 'kj', B); el('span', 'k', k).textContent = `${NO[s.n]} ${s.k}`; el('span', 'j', k).textContent = s.j; if (SNAP[s.n]) fit(f); }
  if (s.te) { const d = el('div', 'tl', B); for (let i = 0; i < 4; i++) { const r = el('p', '', d); r.innerHTML = `<b>${RED[i][0][0]}</b>${RED[i][0].slice(1)}`; } } el('p', 'tt', B).textContent = s.t; if (s.beat) { wait(500, () => Snd.p('heart', .9)); wait(1500, () => Snd.p('heart', .6)); wait(3000, () => Snd.p('heart', .35)); }
  $('ta').hidden = true; wait(calm ? 300 : s.n === undefined ? 1100 : 2100, () => { busy = 0; $('ta').hidden = false; }); };
const fit = f => { const c = f.firstChild, w = parseFloat(c.dataset.w), h = parseFloat(c.dataset.h), k = Math.min(f.clientWidth / w, f.clientHeight / h); c.style.cssText += `;width:${w}px;height:${h}px;transform:translate(-50%,-50%) scale(${k})`; };
$('tr').onclick = e => { if (!e.target.closest('.nt')) { if (sl && step < sl.length) adv(); } };
/* 二十年前の「もうすこし」に、丸をつけなおす */
const last = () => { busy = 1; const B = $('tb'); $('ta').hidden = true; B.className = 'la'; B.innerHTML = '<p class="tt">さいごの 1まいです。</p><div class="old nt"><div class="oh"><span>さんすう</span><span class="on"></span></div><div class="os"><b class="mk">もうすこし</b></div></div><p class="tt sm" id="ls">まるを、つけて ください。</p>'; B.querySelector('.on').textContent = '3ねん2くみ ' + S.name; const o = B.querySelector('.os'); play = 1; Snd.p('flip');
  ringOn(o, ART.hand, () => { play = 0; o.querySelector('.mk').classList.add('no'); $('ls').textContent = ''; wait(900, () => { const m = el('b', 'yk', o, 'よくできました。'); Snd.p('stamp'); if (navigator.vibrate) navigator.vibrate([90]); wait(3200, () => { $('tr').classList.add('bk'); Snd.low(.0001); wait(2600, again); }); }); }); };
/* つぎの先生 */
const again = () => { const B = $('tb'); B.className = 'ag'; B.innerHTML = `<div class="paper nt"><p class="aw">うごかなく なったので、<br>つぎの せんせいを さがします。</p><div class="q"><i>①</i><p>ひとつだけ ちがう いえを<br>さがしなさい。</p></div><div class="houses">${'<button tabindex="-1">家</button>'.repeat(30)}</div></div><div class="av nt"><i>${ART.man}</i><p>あの ひとも、<br>せんせい でした。</p></div>`; $('tr').classList.remove('bk'); Snd.p('flip'); wait(3000, () => { const b = B.querySelectorAll('.houses button')[16]; b.textContent = '冢'; b.classList.add('fd'); Snd.p('hit'); if (navigator.vibrate) navigator.vibrate(200); wait(2000, () => { B.querySelector('.av').classList.add('on'); Snd.p('bell'); }); wait(5400, () => { $('tr').classList.add('bk'); wait(1300, result); }); }); };

const TANE = [['家と、冢', '①のちがう「いえ」は「冢」。「つか」と読む。お墓のこと。'], ['暗い画面', '③で消した明かりは、最後まで、だれもつけていない。④の先生の字がふるえているのも、そのため。'], ['名前を呼ぶ', '③で、先生は相手がだれか分かった。だから④で「たすけて」と書き終えた。'], ['しんしつの明かり', '③で、なんどもつけなおしていたのは先生。つくたびに、ドアに近づいている。'], ['電話の声', '④で助けを呼んでいるのは先生。「へやの まえ」にいる「だれか」は、あなた。'], ['トクトク', '⑤で止めた3つのうち、時計は2つだけ。'], ['おさえている間の字', '⑤で紙に出る字は、先生が書いたもの。はなすと、また濃くなる。'], ['音がしない', '④で線を切ると、先生の息が聞こえる。⑤のあとは、部屋の音がなくなる。'], ['赤い字', '①〜④の頭の字は「たすけて」。⑤〜⑧は「だいすき」。⑤からは字が変わり、ドリルのいちばん上の名前と同じ字になっている。'], ['重くなるペン', '丸をつけるたびに、ペンの動きがおそくなる。先生の手が、かたくなっていくから。'], ['茶色い赤', '⑥から、赤い字の色が少しずつ茶色くなる。インクは⑤でなくなった。そのあとは、別の赤で書いている。'], ['はえ', '⑥から飛んでいる。'], ['窓の外の人', '⑦で紙をはるたびに近づいてくる。紙をはり終えると、窓をたたく。⑧でたずねてきたのも、結末の「つぎの せんせい」も、この人。'], ['せんせいはたのしんでいる', '⑧で「こたえる」を押すと、一瞬だけ「たの」が消える。'], ['もうすこし', 'まちがえるたびに紙に残る「もうすこし」は、二十年前に先生がつけたのと同じ言葉。']];
const tm = t => `${Math.floor(t / 60)}分${String(Math.floor(t % 60)).padStart(2, '0')}秒`;
const result = () => { document.body.className = ''; document.body.style.setProperty('--red', '#d0202b'); document.body.style.setProperty('--sh', 0); Snd.low(0); $('tr').className = 'sc'; show('re'); $('re').scrollTop = 0;
  $('rs').innerHTML = [['かかった時間', tm(S.t)], ['もうすこし', S.miss + '回'], ['ヒント', S.hint + '回']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); $('rn').textContent = '3ねん2くみ ' + S.name; $('td').innerHTML = TANE.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(''); $('td').hidden = true; $('tn').hidden = false; done(S.name); $('yn').value = ''; track('yoku_end', { miss: S.miss, hint: S.hint, sec: Math.round(S.t) }); prepShare(); };
$('tn').onclick = () => { $('td').hidden = false; $('tn').hidden = true; $('td').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); };
$('ag').onclick = title;
