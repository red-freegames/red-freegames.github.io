/* 10問。もんだい文・コメント・ヒント・しかけ。core.js の部品（el / drag / right / wrong / say）を使う */
// 待ってから進める。HOMEやページの切りかえで取り消される
const setT = (f, ms) => wait(ms, f);
const NO = '①②③④⑤⑥⑦⑧⑨⑩';
// 赤い字。①〜④は先生、⑤〜⑧は「あなた」。頭の字をたてに読むと「たすけて」「だいすき」
const RED = [['ただしい いえを、', 'よく みつけましたね。'], ['すばらしい。かぎは、', 'もとの ばしょに もどしてね。'], ['けしたら まっくら。', '' /* 名前を呼ぶ：core.js の calls */], ['てが いたいです。', 'すこし やすませて。'],
  ['だいじょうぶ。', 'とても よくできました。'], ['いいこ ですね。', 'よくできました。'], ['すてきな へや。', 'ずっと ここに います。'], ['きょうも あしたも、', 'よくできました。']];
/* ④のコード：上の機械から、下のコンセントへ。まんなかが電話 */
const CORD = [['テレビ', 'M17 25C17 46 83 42 83 66'], ['でんわ', 'M50 25C50 46 17 44 17 66'], ['ラジオ', 'M83 25C83 48 50 44 50 66']];
const CALL = ['もしもし。たすけて ください。', 'いえの なかに、だれか います。', 'いま、へやの まえに います。', 'ばしょは、'];
const PAGES = [
  { q: 'ひとつだけ ちがう いえを\nさがしなさい。', h: ['ひとつだけ、うえの てんが ない いえが あります。', 'とても よく にた、べつの じです。', () => `うえから ${S.odd / 6 + 1 | 0}ばんめの だんに あります。`],
    go(sg) { S.odd = 12 + Math.random() * 22 | 0; const g = el('div', 'houses', sg); for (let i = 0; i < 36; i++) { const b = el('button', '', g, i === S.odd ? '冢' : '家'); b.onclick = () => i === S.odd ? right(b) : wrong(b, 'その いえでは、ありません。'); } } },

  { q: 'かぎは、はちの した。\nどの ボタンを おしますか。', h: ['「はち」は、すうじです。', '8の ボタンを さがして、その したを みて ください。', '8の したは、0です。'],
    go(sg) { const g = el('div', 'pad', sg); for (const k of '123456789*0#') { const b = el('button', '', g, k); b.dataset.k = k; b.onclick = () => k === '0' ? (Snd.p('lock'), right(b)) : wrong(b, k === '8' ? '「はちの した」です。' : 'かぎは、あきません。'); } } },

  { q: 'へやの ひを ぜんぶ\nけしなさい。', h: ['したの スイッチを おすと、あかりが きえます。', '「しんしつ」は、けしても また つきます。', '「しんしつ」を、つかなくなるまで けして ください。'],
    go(sg) { const H = Math.min(sg.clientHeight - 84, sg.clientWidth * .72), g = el('div', 'rouka', sg, ART.rouka), w = el('div', 'sw', sg), on = [1, 1, 1, 1]; g.style.cssText = `width:${H / .72}px;height:${H}px`; let r = 0, busy = 0;
      const set = (i, v) => { on[i] = v; b[i].classList.toggle('of', !v); g.classList.toggle('o' + i, !v); Snd.p('sw'); }, others = () => on[0] || on[1] || on[2];
      // しんしつの明かりは、中の人がつけなおす。つくたびに、ガラスに近づいている
      const b = ['げんかん', 'ろうか', 'だいどころ', 'しんしつ'].map((t, i) => { const x = el('button', '', w, `<i></i><span>${t}</span>`); x.onclick = () => { if (lockd || busy) return; if (!on[i]) return say('もう、きえて います。'); set(i, 0); if (i < 3) return say(others() ? '' : 'あと、ひとつ。'); say('');
        if (others()) { busy = 1; setT(() => { set(3, 1); busy = 0; say('また、つきました。'); }, 1000); }
        else if (r < 2) { busy = 1; r++; setT(() => { g.classList.add('s' + r); set(3, 1); Snd.p('turn'); say(r > 1 ? 'ガラスの むこうに、います。' : 'だれかが、つけました。'); setT(() => busy = 0, 900); }, r > 1 ? 2200 : 1400); }
        else { lockd = 1; Snd.p('off'); document.body.classList.add('dk'); Snd.low(.05); setT(() => right(g.querySelector('.gl')), 2400); } }; return x; }); } },

  { q: 'でんわの せんを\nきりなさい。', h: ['でんわから でている せんを、ゆびで たどって ください。', 'いちばん ひだりの コンセントに つながって います。', 'ひだりの コンセントの すぐ うえを おして ください。'],
    go(sg) { const t = el('p', 'tel', sg, '<span></span>'), tx = t.firstChild, W = Math.min(sg.clientWidth, (sg.clientHeight - 54 - Z * 5) / .78); let id = 0;
      sg.insertAdjacentHTML('beforeend', `<svg class="cord" viewBox="0 0 100 78" width="${W}" height="${W * .78}">${CORD.map(([n, d], i) => `<g data-i="${i}" tabindex="0" role="button" aria-label="${n}の せん"><path class="h" d="${d}" pathLength="100"/><path class="s" d="${d}" pathLength="100"/><path class="t" d="${d}"/></g>`).join('')}${[17, 50, 83].map(x => `<g class="so"><rect x="${x - 7}" y="65" width="14" height="11" rx="2"/><path d="M${x - 2.500} 68.500v4M${x + 2.500} 68.500v4"/></g>`).join('')}${ART.kiki}</svg>`);
      const type = (s, k = 0, me = ++id) => { if (!k) tx.textContent = ''; const f = () => { if (me !== id) return; if (k >= s.length) return 0; tx.textContent += s[k]; if (s[k] !== ' ' && k % 2 === 0) Snd.p('vo'); k++; setT(f, 105); }; f(); return s.length * 105; };
      const call = n => { const me = id + 1, ms = type(CALL[n]); if (n < CALL.length - 1) setT(() => { if (me === id) call(n + 1); }, ms + 1700); }; setT(() => { if (!lockd) call(0); }, 700);
      sg.querySelectorAll('g[data-i]').forEach(g => { const i = +g.dataset.i, f = () => { if (lockd || g.classList.contains('cut')) return; g.classList.add('cut'); Snd.p('cut'); if (i !== 1) { sg.querySelector('.k' + i).classList.add('of'); return wrong(null, CORD[i][0] + 'が、きえました。'); }
        lockd = 1; id++; say(''); Snd.breath(1); setT(() => type('もしもし？'), 1300); setT(() => type('……もしもし？'), 3300); setT(() => right(sg.querySelector('.k1')), 5600); }; g.onclick = f; g.onkeydown = e => { if (e.key === 'Enter') f(); }; }); } },

  { q: 'おとを ぜんぶ\nとめなさい。', h: ['おすだけでは、とまらない おとが あります。', 'とまるまで、ゆびを はなさないで ください。', '「トクトク」を、10びょうくらい おしつづけます。'],
    go(sg) { const g = el('div', 'oto', sg), T = [['チクタク', 1000], ['カチカチ', 640], ['トクトク', 860]], st = [1, 1, 1], b = T.map(([t], i) => { const x = el('button', i > 1 ? 'mu' : '', g, `<i></i><span>${t}</span>`); return x; }); let hold = 0, last = 0, acc = [0, 0, 0], n = 0, holding = 0, pause = 0;
      const need = 9.5, stopped = () => !st[0] && !st[1];
      b.slice(0, 2).forEach((x, i) => x.onclick = () => { if (!st[i]) return; st[i] = 0; x.classList.add('of'); Snd.p('tap'); say(stopped() ? 'あと、ひとつ。' : 'とまりました。'); });
      const m = b[2]; m.onpointerdown = e => { if (lockd) return; Snd.on(); e.preventDefault(); try { m.setPointerCapture(e.pointerId); } catch (_) {} if (!stopped()) { Snd.p('tap'); say('ほかの おとが うるさくて、よく きこえません。'); return; } holding = 1; Snd.breath(2); m.classList.add('ho'); say('そのまま。'); }; const up = () => { if (!holding || lockd) return; holding = 0; m.classList.remove('ho'); const s = hold; S.rel += s > .5 ? 1 : 0; hold = 0; sc.style.opacity = 1; Snd.breath(3); pause = 0; say(s > .5 ? 'まだ、うごいて います。' : 'おしても、また うごきだしました。'); }; m.onpointerup = m.onpointercancel = m.onlostpointercapture = up; m.oncontextmenu = e => e.preventDefault(); m.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); m.onpointerdown({ preventDefault() {} }); } }; m.onkeyup = up;
      // おさえている間、先生が書く。だんだん、うすく、読めなくなる
      const SC = [[.9, -48, -20, 'やめて'], [2.1, 19, -23, 'おねがい'], [3.4, -49, -4, 'はなして'], [4.7, 22, -6, 'やめて'], [5.9, -44, 12, 'やめ'], [7, 25, 11, 'や'], [8.1, 25, 18, '～']], sc = el('div', 'scr', sg), wr = []; sc.setAttribute('aria-hidden', 'true');
      const scrawl = () => SC.forEach(([at, x, y, t], i) => { if (wr[i] || hold < at) return; const a = sg.getBoundingClientRect(), r = m.firstChild.getBoundingClientRect(), w = wr[i] = el('p', '', sc); w.style.cssText = `left:${r.left - a.left + r.width / 2 + x * Z}px;top:${r.top - a.top + r.height / 2 + y * Z}px;opacity:${1 - i * .1}`; [...t].forEach((c, k) => { const s = el('span', '', w); s.textContent = c; s.style.cssText = `animation-delay:${k * 110}ms;transform:rotate(${(Math.random() - .5) * (14 + i * 9)}deg) translateY(${(Math.random() - .5) * (4 + i * 2)}px)`; wait(k * 110, () => Snd.p('pen')); }); });
      let said = 0; loop(dt => { if (lockd) return; if (holding) { hold += dt; scrawl(); sc.style.opacity = Math.max(.3, 1 - hold / need * .7); const k = hold < 2.8 ? 1 : hold < 5.6 ? 2 : hold < 8 ? 3 : 4; if (k !== said) { said = k; if (k > 1) say(['', '', 'もうすこし。', 'もうすこし。', 'はなさないで。'][k]); } m.style.setProperty('--p', Math.min(1, hold / need)); } else { said = 0; m.style.setProperty('--p', 0); }
        T.forEach(([, iv], i) => { if (!st[i]) return; if (i > 1) { iv = holding ? hold < 4 ? 480 : hold < 6.5 ? 760 : 1350 : S.rel ? 560 : 860; } acc[i] += dt * 1000; if (acc[i] < iv) return; acc[i] = 0; const x = b[i]; x.classList.remove('be'); void x.offsetWidth; x.classList.add('be'); if (i > 1) { Snd.p('heart', holding ? Math.max(.25, 1.1 - hold * .09) : stopped() ? .9 : .4); if (holding && navigator.vibrate) navigator.vibrate(hold < 6 ? 40 : 20); } else Snd.p(++n % 2 ? 'tick' : 'tock'); });
        if (hold >= need) { st[2] = 0; S.hold = Math.round(hold + S.rel * 2); lockd = 1; m.classList.add('of'); sc.style.opacity = .16; Snd.breath(0); Snd.low(.0001); say(''); setT(() => handoff(sg), 2600); } }); } },

  { q: '「し」を ぜんぶ\nかくしなさい。', h: ['「し」と よむ じは、ひとつでは ありません。', '4、四、シ、詩、市も、「し」と よめます。', 'ぜんぶで 8つ あります。'],
    go(sg) { const g = el('div', 'kana', sg), A = [...'せしんせ4いは四もうシい詩な市い4し'], si = 'し4四シ詩市'; const c = A.map(t => { const b = el('button', '', g, `<span>${t}</span>`); b.onclick = () => { if (lockd) return; b.classList.toggle('hid'); Snd.p('tape'); chk(); }; return b; });
      const chk = () => { const h = c.map(b => b.classList.contains('hid')); if (h.some((x, i) => x !== si.includes(A[i]))) return; lockd = 1; setT(() => { g.classList.add('dn'); say('のこった じを、よんで ください。'); }, 700); setT(() => ask(), 3600); }; } },

  { q: 'まどを ぜんぶ\nふさぎなさい。', h: ['したの かみを、まどまで ひっぱって ください。', 'どこから はっても、だいじょうぶです。', 'すきまが なくなるまで、5まい はります。'],
    // 窓は5段。紙は5枚とも同じ形で、どの段に貼ってもよい
    go(sg) { const C = Math.min(sg.clientWidth / 5.5, sg.clientHeight / 7.3), top = C * .2, ox = (sg.clientWidth - C * 5) / 2, w = el('div', 'win', sg); w.style.cssText = `width:${C * 5}px;height:${C * 5}px;left:${ox}px;top:${top}px`; w.innerHTML = ART.town; const man = el('div', 'man', w, ART.man), at = Array(5).fill(-1); let near = 0;
      const free = (r, n) => !at.some((a, i) => i !== n && a === r), pick = (y, n) => [0, 1, 2, 3, 4].filter(r => free(r, n)).sort((a, b) => Math.abs(a - y) - Math.abs(b - y))[0];
      // 1枚はるたびに、外の人が近づく。最後は、のこったすきまから見ている
      const come = n => { near = Math.max(near, n); const v = Math.min(near, 4), W = [10, 18, 30, 50, 100][v], y = pick(v > 2 ? 2 : 3) * 20 + 10; man.style.cssText = `width:${W}%;left:${50 - W / 2}%;top:${y - W * 22 / 60}%`; man.classList.toggle('lk', v > 3); if (n === 4) { Snd.p('turn'); say('だれか、みて います。'); } else if (n && n < 4) Snd.p('steps', .5); }; come(0);
      for (let i = 0; i < 5; i++) { const e = el('div', 'pc', sg, '<b></b>'), hx = ox + [-.1, .08, -.05, .1, 0][i] * C, hy = top + C * (5.95 - i * .07), to = (x, y) => e.style.transform = `translate(${x}px,${y}px)`, home = () => { to(hx, hy); e.classList.remove('on'); }; e.style.cssText = `width:${C * 5 + .6}px;height:${C + .6}px`; e.dataset.i = i; let bx, by; home();
        drag(e, { start(ev) { bx = at[i] < 0 ? hx : ox; by = (at[i] < 0 ? hy : top + at[i] * C) - (ev.pointerType === 'touch' ? C * .6 : 0); at[i] = -1; e.classList.add('up'); Snd.p('tape'); }, move(dx, dy) { to(bx + dx, by + dy); man.style.setProperty('--e', Math.max(-1, Math.min(1, (bx + dx - ox) / C / 1.5))); },
          end(dx, dy) { e.classList.remove('up'); const y = (by + dy - top) / C; if (Math.abs(bx + dx - ox) > C * 3 || y > 4.9 || y < -1.5) { home(); if (Math.hypot(dx, dy) < 12) say('まどまで、ひっぱって ください。'); return; }
            at[i] = pick(y, i); to(ox, top + at[i] * C); e.classList.add('on'); Snd.p('put'); const n = at.filter(r => r >= 0).length; document.body.style.setProperty('--sh', n * .035); if (n < 5) { say(''); come(n); } else { lockd = 1; document.body.classList.add('dk2'); say('もう、だれからも みえません。'); setT(() => { Snd.p('knock'); w.classList.add('kn'); sg.classList.add('kn'); say('コン、コン。'); }, 2300); setT(() => ask(w), 4600); } } }); } } },

  { q: '1もじ けして、おきゃくさんに\nかえって もらいなさい。', h: ['るすだと おもって もらいましょう。', '「いるす」の なかに、いらない じが あります。', '「いるす」の「い」を けして ください。'],
    go(sg) { const vw = el('div', 'vw', sg, `<i>${ART.man}</i><p class="vis">おなじ がっこうの ものです。<br>せんせいは、いますか？</p>`), a = vw.lastChild, r = el('div', 'rep', sg), t = [...'せんせいはいるすです']; setT(() => Snd.p('bell'), 500);
      t.forEach((c, i) => { const b = el('button', '', r, c); b.onclick = () => { if (lockd) return; lockd = 1; b.classList.add('go'); Snd.p('pen'); if (i === 5) setT(() => { a.innerHTML = 'まどを みました。<br>せんせいは、おげんきですか？'; r.classList.add('fl'); r.innerHTML = [...'せんせいはたのしんでいる'].map((c, i) => `<b class="${i === 5 || i === 6 ? 'tn' : ''}">${c}</b>`).join(''); lockd = 0; document.querySelector('.q p').innerText = 'こんどは、1もじも けさずに\nこたえなさい。'; say(''); const k = el('button', 'btn an', sg, 'こたえる'); HX = ['そのまま、「こたえる」を おします。'];
          k.onclick = () => { if (lockd) return; lockd = 1; k.style.visibility = 'hidden'; r.classList.add('fk'); Snd.p('turn'); setT(() => { r.classList.remove('fk'); a.innerHTML = 'それは、よかった。<br>また、きますね。'; Snd.p('steps'); }, 1100); setT(() => ask(), 3900); }; }, 900); else setT(() => { b.classList.remove('go'); lockd = 0; wrong(b, '「え？　なんですか？」'); }, 500); }; }); } },

  { q: '①から ④で もらった\nあかい じを、\nたてに よみなさい。', h: ['もんだいを とくたびに もらった、あかい コメントです。', 'コメントを おすと、たてながの わくが でます。', 'ひだりの はしを おして ください。'],
    go(sg) { const N = 10, w = el('div', 'lw', sg), nn = el('div', 'nn9', w), L = el('div', 'lines', w); let col = -1, grp = 0; const a = el('div', 'msk', L), b = el('div', 'msk r', L), bar = el('div', 'bar', L), cw = () => L.clientWidth / N;
      const rows = () => { L.querySelectorAll('.ln').forEach(x => x.remove()); nn.innerHTML = [0, 1, 2, 3].map(i => `<i>${NO[grp * 4 + i]}</i>`).join(''); for (let i = 0; i < 4; i++) { const r = el('div', 'ln ' + (grp ? 'me' : 'te'), L); r.style.color = inks[grp * 4 + i]; L.insertBefore(r, a); [...RED[grp * 4 + i][0].padEnd(N, '　')].forEach(c => el('span', '', r, c)); } };
      // コメントは、かくさずに見せておく。おすと、その場所に、こたえる用の たてながの わくが出る
      const open = t => { lockd = 1; col = -1; bar.classList.remove('on'); a.style.width = 0; b.style.left = '100%'; rows(); say(t); setT(() => lockd = 0, 700); setT(() => { if (col < 0 && !lockd) say('よむ ところを、おして ください。'); }, 3200); }; open('もらった コメントです。');
      const at = e => Math.max(0, Math.min(N - 1, Math.floor((e.clientX - L.getBoundingClientRect().left) / cw()))), put = c => { if (c === col) return; col = c; bar.style.left = c * 100 / N + '%'; bar.classList.add('on'); Snd.p('tap'); }; let dn = 0;
      const set = () => { if (col) { Snd.p('tape'); bar.classList.remove('no'); void bar.offsetWidth; bar.classList.add('no'); return say('よめません。'); } lockd = 1; L.classList.add('hit'); a.style.width = 0; b.style.left = 100 / N + '%'; if (!grp) { Snd.p('hit'); if (navigator.vibrate) navigator.vibrate([60, 60, 200]); say(''); setT(() => say('①から ④は、せんせいの じ です。'), 1500); setT(() => { L.classList.remove('hit'); grp = 1; document.querySelector('.q p').innerText = '⑤から ⑧で もらった\nあかい じも、\nたてに よみなさい。'; open('じが、ちがいます。'); Snd.p('flip'); }, 4600); } else { Snd.p('turn'); say(''); setT(() => say('これは、だれの じ でしょう。'), 1200); setT(next, 2600); } };
      L.onpointerdown = e => { if (lockd) return; dn = 1; try { L.setPointerCapture(e.pointerId); } catch (_) {} put(at(e)); }; L.onpointermove = e => { if (dn && !lockd) put(at(e)); }; L.onpointerup = () => { if (!dn) return; dn = 0; if (!lockd) set(); }; L.onpointercancel = () => { dn = 0; };
      L.tabIndex = 0; L.onkeydown = e => { if (lockd) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) put(col < 0 ? 5 : Math.max(0, Math.min(N - 1, col + d))); else if (e.key === 'Enter') col < 0 ? put(5) : set(); }; } },

  { q: 'この ドリルを つくったのは、\nだれですか。', h: ['どの ページにも、おなじ なまえが かいて あります。', 'ページの いちばん うえを みて ください。', 'うえの なまえを おして ください。'],
    go(sg) { sg.innerHTML = '<p class="who">こたえは、さいしょから<br>かいて あります。</p><div class="ans"><span>こたえ</span><i></i></div><p class="who sm">ゆびで さしなさい。</p>'; const n = $('nm'); n.disabled = false; n.onclick = () => { if (lockd) return; lockd = 1; const a = sg.querySelector('.ans i'); a.textContent = S.name; Snd.p('hit'); n.classList.add('hit'); say(''); setT(truth, 2600); }; } }
];
