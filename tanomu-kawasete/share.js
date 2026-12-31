/* 結果を画像つきでXにシェアする。結果が出たときに画像を作っておく（あとから作ると、共有メニューが開かない端末がある） */
const $ = id => document.getElementById(id);
const SITE = 'https://red-freegames.github.io/tanomu-kawasete/';
const track = (n, p) => { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} };
let SH = null;
const svgImg = (s, w, h) => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"`)); });
// Xの字数は280まで。日本語が2・URLが23で数える。入りきらないときは、前置き→説明の順に省く
const xlen = s => [...s.replace(/https:\S+/, 'x'.repeat(23))].reduce((a, c) => a + (c.charCodeAt(0) < 0x1100 ? 1 : 2), 0);
const postText = r => { const lead = '壊れた通販サイトで、買い物をした。\n', t = `ステージ${S.n}「${C.name}」\n${r.ok ? '○' : '×'} ${r.h}`, tag = '\n#たのむから買わせて #REDFREEGAMES\n' + SITE; return [lead + t + '\n' + r.d + tag, t + '\n' + r.d + tag, t + tag].find(x => xlen(x) <= 280); };
const wrap = (g, s, w) => { const o = ['']; for (const c of s) { const l = o.length - 1; if (g.measureText(o[l] + c).width > w && !/[、。」）！？ー]/.test(c)) o.push(c); else o[l] += c; } return o; };
const drawCard = async r => { const W = 1200, H = 630, k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'), D = '"Dela Gothic One","Noto Sans JP",sans-serif', B = '"Noto Sans JP","Hiragino Kaku Gothic ProN",sans-serif';
  g.fillStyle = '#ffe14d'; g.fillRect(0, 0, W, H);
  // 左：ドアの前に届いたもの
  g.save(); g.beginPath(); g.rect(0, 0, 560, H); g.clip(); const door = await svgImg(r.scene, 1018, 630); g.drawImage(door, 280 - 509, 0, 1018, 630);
  const ps = r.pile.slice(0, 24), z = ps.length < 2 ? 330 : ps.length < 4 ? 250 : ps.length < 9 ? 180 : 130, per = Math.max(1, Math.floor(540 / (z * .84))), im = await Promise.all(ps.map(s => svgImg(s, 400, 400)));
  for (let n = im.length - 1; n >= 0; n--) { const row = Math.floor(n / per), cnt = Math.min(per, im.length - row * per); g.drawImage(im[n], 280 - cnt * z * .42 + n % per * z * .84 - z * .08, H - 14 - z - row * z * .74, z, z); }
  if (r.box) { g.fillStyle = '#d2a064'; g.fillRect(170, 450, 220, 140); g.lineWidth = 8; g.strokeStyle = '#8c5029'; g.strokeRect(170, 450, 220, 140); g.fillStyle = '#1c2230'; g.font = '900 54px ' + B; g.textAlign = 'center'; g.fillText('空', 280, 540); }
  g.restore(); g.fillStyle = '#1c2230'; g.fillRect(560, 0, 10, H);
  // 右：結果
  const x = 612, w = 546; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1c2230'; g.font = '900 27px ' + B; g.fillText(`ステージ${S.n}「${C.name}」`, x, 72);
  const v = r.ok ? C.win : C.lose; g.font = '900 28px ' + B; const vw = g.measureText(v).width + 36; g.fillStyle = r.ok ? '#1a8a41' : '#1c2230'; g.beginPath(); g.roundRect(x, 96, vw, 52, 8); g.fill(); g.fillStyle = '#fff'; g.fillText(v, x + 18, 133);
  let y = 218; g.fillStyle = '#1c2230'; let fs = 50; for (; fs > 38; fs -= 2) { g.font = `400 ${fs}px ` + D; if (g.measureText(r.h).width <= w) break; } for (const l of wrap(g, r.h, w)) { g.fillText(l, x, y); y += fs * 1.28; }
  g.font = '700 27px ' + B; y += 2; for (const l of wrap(g, r.d, w)) { g.fillText(l, x, y); y += 41; }
  const s = Math.round(S.sec); [['時間', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`], ['残り電池', Math.max(1, Math.ceil(S.bat)) + '%'], ['踏んだバグ', S.miss + '回']].forEach(([a, b], n) => { g.font = '700 22px ' + B; g.fillText(a, x + n * 186, 452); g.font = '400 38px ' + D; g.fillText(b, x + n * 186, 498); });
  g.fillRect(570, 536, 630, 94); g.fillStyle = '#ffe14d'; g.font = '400 42px ' + D; g.fillText('たのむから買わせて', x, 598); return k; };
const prepShare = async r => { const h = SH = { text: postText(r), blob: null, cv: null, r, n: S.n };
  try { await Promise.race([Promise.all([document.fonts.load('400 50px "Dela Gothic One"', r.h + 'たのむから買わせて0123456789:%回'), document.fonts.load('900 28px "Noto Sans JP"', C.win + C.lose + C.name), document.fonts.load('700 27px "Noto Sans JP"', r.d)]), new Promise(o => setTimeout(o, 2500))]); h.cv = await drawCard(r); h.cv.toBlob(b => { h.blob = b; }, 'image/png'); } catch (e) { h.fail = 1; } };
const intent = () => 'https://x.com/intent/post?text=' + encodeURIComponent(SH.text);
const sheet = () => { $('hm').innerHTML = `<div role="dialog" aria-label="Xに投稿する"><p>画像をつけてXに投稿する</p><img alt="結果の画像"><p class="q">① 上の画像を長押しして保存<br>② Xを開いて、画像を添付</p><a class="big xb" target="_blank" rel="noopener">Xを開いて投稿</a><button class="sub" data-h="close">閉じる</button></div>`; $('hm').querySelector('img').src = SH.cv.toDataURL('image/png'); $('hm').querySelector('a').href = intent(); $('hm').hidden = false; };
const shareX = () => { if (!SH.blob && !SH.fail) return toast('画像を準備中です。もう一度押してください'); track('kawasete_share', { stage: SH.n, end: SH.r.k });
  if (SH.blob && matchMedia('(pointer:coarse)').matches) { const f = new File([SH.blob], 'tanomu-kawasete.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: SH.text }).catch(e => { if (e && e.name !== 'AbortError') sheet(); }); else sheet(); return; }
  let w = null, cp = false; try { w = window.open(intent(), '_blank'); if (w) w.opener = null; } catch (e) {}
  if (SH.blob) { try { navigator.clipboard.write([new ClipboardItem({ 'image/png': SH.blob })]).then(() => { cp = true; toast('画像をコピーして保存しました。投稿画面で貼り付けてください'); }).catch(() => {}); } catch (e) {}
    const a = document.createElement('a'); a.download = 'tanomu-kawasete.png'; a.href = URL.createObjectURL(SH.blob); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); setTimeout(() => { if (!cp) toast('画像を保存しました。投稿画面で添付してください'); }, 400); }
  if (!w) { const n = $('shn'); if (n) n.innerHTML = '投稿画面を自動で開けませんでした。<a target="_blank" rel="noopener">こちらから開けます</a>'; if (n) n.querySelector('a').href = intent(); } };
