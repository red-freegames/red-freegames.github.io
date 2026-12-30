/* RED FREE GAMES 共通：遊び終わった画面に「次に遊ぶなら」を出す。
   - プレイ中は何も出さない。画面に出るのは、遊び始めたあとに新しく現れた
     「Xでシェア」「他のゲームを見る」のボタンの下だけ（＝結果画面）。
   - おすすめの一覧はトップページのゲームカードから作る。トップに載っていないゲームは出ない。
   - 遊んだ記録はこのブラウザの localStorage（rfg-played）にだけ保存する。
   - ゲームの見た目を崩さないよう、Shadow DOM の中に描く。入れられない場所なら何もしない。 */
(() => {
  if (window.__rfgNext) return; window.__rfgNext = 1;
  const KEY = 'rfg-played', HOME = 'https://red-freegames.github.io/';
  const id = location.pathname.split('/').filter(Boolean)[0] || '';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const mark = g => { const p = load(); p[g] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} };

  let games = null, asking = null;
  const getGames = () => asking || (asking = (async () => {
    try { const c = sessionStorage.getItem('rfg-games2'); if (c) return games = JSON.parse(c); } catch (e) {}
    const r = await fetch('/', { credentials: 'omit' }); const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
    games = [...doc.querySelectorAll('article.card[id^="g-"]')].map(c => {
      const a = c.querySelector('.card-link'), img = c.querySelector('img');
      return { id: c.id.slice(2), g: (c.dataset.g || '').split(' '), gc: (c.getAttribute('style') || '').match(/--gc:\s*(#[0-9a-f]{3,8})/i)?.[1] || '#3b5bdb',
        href: new URL(a.getAttribute('href'), HOME).href, img: img ? new URL(img.getAttribute('src'), HOME).href : '',
        title: c.querySelector('h3')?.textContent.trim() || '', sub: c.querySelector('.card-sub')?.textContent.trim() || '', genre: c.querySelector('.card-genre')?.textContent.trim() || '', isNew: !!c.querySelector('.badge') };
    }).filter(g => g.title && g.href);
    try { sessionStorage.setItem('rfg-games2', JSON.stringify(games)); } catch (e) {}
    return games;
  })().catch(() => (asking = null, null)));

  const pick = () => {
    const p = load(), cur = games.find(g => g.id === id), mine = cur ? cur.g : [];
    const others = games.filter(g => g.id !== id), fresh = others.filter(g => !p[g.id]);
    const pool = fresh.length >= 3 ? fresh : others;
    const shuffle = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const same = shuffle(pool.filter(g => g.g.some(x => mine.includes(x))));
    const out = same.slice(0, 2).map(g => [g, '同じジャンル']);
    const rest = pool.filter(g => !out.some(o => o[0] === g));
    const nw = rest.find(g => g.isNew); if (nw) out.push([nw, '新作']);
    for (const g of shuffle(rest)) { if (out.length >= 3) break; if (!out.some(o => o[0] === g)) out.push([g, p[g.id] ? 'おすすめ' : 'まだ遊んでいない']); }
    return { list: out.slice(0, 3), pool };
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CSS = `:host{all:initial;display:block;box-sizing:border-box;width:100%;max-width:520px;margin:18px auto 6px;font-family:"Noto Sans JP","Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif;color:#1c2230;text-align:left;line-height:1.5;-webkit-text-size-adjust:100%}
*{box-sizing:border-box;margin:0;padding:0}
.b{background:#fff;border-radius:16px;padding:14px 14px 12px;box-shadow:0 1px 2px rgba(28,34,48,.06),0 12px 30px -14px rgba(28,34,48,.35);animation:in .55s cubic-bezier(.22,.7,.2,1) both}
@keyframes in{from{opacity:0;transform:translateY(10px)}}
h3{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:15px;font-weight:700;letter-spacing:.04em;margin-bottom:10px}
h3 small{font-size:10px;font-weight:500;letter-spacing:.14em;color:#d7263d}
.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
a{color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent}
.c{display:block;min-width:0}
.c i{display:block;aspect-ratio:1200/630;border-radius:8px;overflow:hidden;background:#e9edf3}
.c img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.22,.7,.2,1)}
.c:hover img{transform:scale(1.06)}
.c em{display:block;font-style:normal;font-size:10px;font-weight:700;letter-spacing:.04em;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;font-weight:700;line-height:1.4}
.c small{display:none;font-size:11px;line-height:1.5;color:#737b8c;margin-top:2px;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
@media (min-width:600px){.c small{display:-webkit-box}}
.r{display:flex;gap:8px;margin-top:12px}
.r a{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:0 10px;border-radius:99px;font-size:13px;font-weight:700;letter-spacing:.04em;border:1px solid #cfd5e0;background:#fff;white-space:nowrap}
.r .p{background:#1c2230;border-color:#1c2230;color:#fff}
.r svg{width:15px;height:15px;color:#ff8a98;flex:none}
a:focus-visible{outline:2px solid #3b5bdb;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.b{animation:none}.c img{transition:none}}`;
  const DICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/></svg>';

  const build = () => {
    const { list, pool } = pick(); if (!list.length) return null;
    const host = document.createElement('rfg-next');
    host.setAttribute('style', 'all:initial!important;display:block!important;width:100%!important;max-width:520px!important;margin:18px auto 6px!important;position:relative!important;z-index:1!important');
    const sh = host.attachShadow({ mode: 'open' });
    const rnd = pool[Math.floor(Math.random() * pool.length)];
    sh.innerHTML = `<style>${CSS}</style><div class="b"><h3>次に遊ぶなら<small>NEXT GAME</small></h3><div class="g">${list.map(([g, why]) =>
      `<a class="c" href="${esc(g.href)}" data-id="${esc(g.id)}" data-why="${esc(why)}"><i><img src="${esc(g.img)}" alt="" loading="lazy"></i><em style="color:${esc(g.gc)}">${esc(why)}</em><b>${esc(g.title)}</b><small>${esc(g.sub || '')}</small></a>`).join('')}</div>
      <div class="r"><a class="p" href="${esc(rnd.href)}" data-id="${esc(rnd.id)}" data-why="omakase">${DICE}おまかせで次へ</a><a href="${HOME}#games" data-why="list">すべてのゲーム</a></div></div>`;
    for (const t of ['click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown']) host.addEventListener(t, e => e.stopPropagation());
    sh.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a) return;
      if (a.dataset.id) mark(a.dataset.id);
      try { window.gtag && gtag('event', 'next_game', { from: id, to: a.dataset.id || 'list', why: a.dataset.why }); } catch (x) {}
    });
    return host;
  };

  const RX = /(シェア|ポスト|投稿する)/, NG = /(投稿画面|受け取る|出題|フォロー|この問題|間違えた問題|準備中)/, OTHER = /(他|ほか)のゲーム/;
  const seen = new WeakSet(), done = new WeakSet();
  let firstTouch = 0;
  const vis = el => { if (!el.isConnected) return false; if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const cands = () => [...document.querySelectorAll('button,a')].filter(el => {
    if (el.closest('rfg-next')) return false;
    const t = (el.textContent || '').trim(); if (!t || t.length > 40) return false;
    if (el.tagName === 'A' && OTHER.test(t) && /^https:\/\/red-freegames\.github\.io\/?(#.*)?$/.test(el.href)) return true;
    return RX.test(t) && /(X|𝕏|ｘ)/i.test(t) && !NG.test(t);
  });
  const clipped = el => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return true;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p);
      if (/(hidden|clip)/.test(s.overflowY) || /(hidden|clip)/.test(s.overflow)) { const q = p.getBoundingClientRect(); if (r.bottom > q.bottom + 2 || r.top < q.top - 2) return true; } }
    return false; };
  const anchorOf = el => { const p = el.parentElement; if (!p || p === document.body) return el; const n = p.querySelectorAll('button,a').length;
    return (n <= 4 && p.children.length <= 5 && getComputedStyle(p).display !== 'block') || /(bar|two|act|btns|share|links|row)/i.test(p.className) ? p : el; };

  const tick = async () => {
    const list = cands();
    if (!firstTouch) { list.forEach(el => { if (vis(el)) seen.add(el); }); return; }
    if (document.querySelector('rfg-next') && [...document.querySelectorAll('rfg-next')].some(vis)) return;
    if (Date.now() - firstTouch < 8000) { list.forEach(el => { if (vis(el)) seen.add(el); }); return; }
    const el = list.filter(e => !seen.has(e) && !done.has(e) && vis(e)).sort((a, b) => OTHER.test(a.textContent) - OTHER.test(b.textContent))[0];
    if (!el) return;
    done.add(el);
    if (!games && !(await getGames())) return;
    const host = build(); if (!host) return;
    let at = anchorOf(el);
    /* 結果画面のボタン（もう一度・タイトルへなど）の下まで進める。広告の枠より下には行かない */
    for (let n = at.nextElementSibling; n; n = n.nextElementSibling) {
      if (n.matches('script,style,ins,.ad,[class*="ad-"],[id*="ad"]') || n.querySelector('ins.adsbygoogle')) break;
      if (!vis(n)) continue;
      if (n.matches('button,a') || (n.querySelector('button,a') && n.querySelectorAll('button,a').length <= 6)) at = n; else break;
    }
    at.after(host);
    requestAnimationFrame(() => {
      if (clipped(host)) { host.remove(); return; }
      /* 結果画面の「他のゲームを見る」は、中の「すべてのゲーム」と役目がかぶるので隠す。タイトル画面のものは残す */
      const box = host.parentElement;
      [...box.querySelectorAll('a')].filter(a => !seen.has(a) && vis(a) && OTHER.test(a.textContent) && /^https:\/\/red-freegames\.github\.io\/?(#.*)?$/.test(a.href)).forEach(a => {
        const w = a.parentElement, solo = w && w !== box && w.querySelectorAll('a,button').length === 1 && w.textContent.trim() === a.textContent.trim();
        (solo ? w : a).style.setProperty('display', 'none', 'important');
      });
    });
  };
  const start = () => { if (!firstTouch) { firstTouch = Date.now(); if (id) mark(id); setTimeout(getGames, 4000); } };
  for (const t of ['pointerdown', 'keydown', 'touchstart']) addEventListener(t, start, { capture: true, passive: true });
  setInterval(() => { if (!document.hidden) tick(); }, 700);
})();
