/* 英語版 ../en/index.html と韓国語版 ../ko/index.html を、日本語版 ../index.html から作る。
   日本語版を直したら必ず実行する： NODE_PATH=<acorn と acorn-walk のある node_modules> node build.js
   ui.json＝画面と演出の文字 {日本語:[英,韓]}（{0} は差しこみ、{^0} は先頭を大文字、{_0} は小文字、{0:을} は韓国語の助詞を自動で選ぶ）
   abilities.json＝能力 {言語:{id:[名,セリフ,説明,奥義,奥義の説明,発動,代償,描き方]}} ／ html.txt＝HTML の文字「日本語|英|韓」
   訳のない日本語が残ると、一覧を出して終了コード1になる */
const ac = require('acorn'), wk = require('acorn-walk'), fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f);
const SRC = fs.readFileSync(at('../index.html'), 'utf8').replace('<script src="/rfg/next.js" defer></script>\n', ''), UI = JSON.parse(fs.readFileSync(at('ui.json'))), ABL = JSON.parse(fs.readFileSync(at('abilities.json')));
if (process.argv.includes('--ja')) {   // 日本語の能力の控え（ja.json）を作りなおして終わる
  (async () => { const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage(); await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await p.goto('file://' + at('../index.html'), { waitUntil: 'domcontentloaded' });
    const o = await p.evaluate(() => { const o = {}; for (const a of Object.values(__kg.AB)) { const e = o[a.id] = {}; for (const k of 'core kana kind say desc waza wazaT when cost'.split(' ')) if (a[k]) e[k] = a[k]; if (/^[lnhx]-/.test(a.id) || ['shingan', 'shinen', 'banshou'].includes(a.id) || !a.color && !a.dim && !a.me) e.hint = a.hint; } return o; }); fs.writeFileSync(at('ja.json'), JSON.stringify(o)); console.log('ja.json', Object.keys(o).length); await b.close(); process.exit(0); })();
  return;
}
const AJ = JSON.parse(fs.readFileSync(at('ja.json')));   // 日本語の能力。node build.js --ja で作りなおす（playwright がいる）
const HT = fs.readFileSync(at('html.txt'), 'utf8').trim().split('\n').map(l => l.split('|')).map(p => p.length > 3 ? [p.slice(0, p.length / 3).join('|'), p.slice(p.length / 3, p.length * 2 / 3).join('|'), p.slice(p.length * 2 / 3).join('|')] : p);
const JA = /[ぁ-ヿ一-龠々]/, KANA = /[ぁ-ゖァ-ヺ]/, COL = 'black gray white red orange yellow green cyan blue purple pink brown'.split(' ');
const T = {
  JP: { en: 'black|gray|white|red|orange|gold|green|light blue|blue|purple|pink|brown', ko: '검은색|회색|흰색|빨간색|주황색|금색|초록색|하늘색|파란색|보라색|분홍색|갈색' },
  CR: { en: 'Jet-Black|Ashen|Silver|Crimson|Dawn|Golden|Jade|Azure|Ultramarine|Violet|Blossom|Amber', ko: '칠흑|잿빛|백은|진홍|여명|황금|비취|창천|군청|자원|도화|호박' },
  KIND: '破壊|Destruction|파괴 属性|Element|속성 生命|Life|생명 模倣|Mimicry|모방 創造|Creation|창조 支配|Control|지배 日常|Everyday|일상 幻惑|Illusion|환혹 時間|Time|시간 呪い|Curse|저주 空間|Space|공간 治癒|Healing|치유 召喚|Summoning|소환 暴走|Rampage|폭주 看視|Watching|간파 威圧|Pressure|위압 魅了|Charm|매혹 裁き|Judgment|심판 極意|Mastery|극의 虚無|Void|허무 時空|Spacetime|시공 未来|Future|미래 封印|Sealing|봉인 防御|Defense|방어 主従|Servitude|주종 破滅|Ruin|파멸 夜勤|NightShift|야근 蹴技|Soccer|축구 旅路|Journey|여정 鬼|Demon|도깨비 剣技|Swordplay|검술 芸術|Art|예술 悪魔|Devil|악마 英雄|Hero|영웅 海賊|Pirate|해적 体術|Martial|체술 武具|Weapon|무구 科学|Science|과학 気功|Spirit|기공 孤独|Solitude|고독 光線|Beam|광선 全能|Omnipotence|전능 願望|Wish|소원 変化|Transformation|변화 契約|Contract|계약 獣性|Beast|야성 自然|Nature|자연 王威|Royalty|왕위 覚醒|Awakening|각성'.split(' ').map(x => x.split('|')),
  MESEE: { en: 'another eye|star|heart|crescent moon|diamond|cross|circle|lightning bolt|drop|pointed shape|dot|vertical line|horizontal line|slanted line|stitches|spiral|pattern|long horizontal line', ko: '또 하나의 눈|별|하트|초승달|마름모|십자|동그라미|번개|물방울|뾰족한 모양|점|세로선|가로선|비스듬한 선|꿰맨 자국|소용돌이|무늬|긴 가로선' },
  MIN: { en: '"Shippori Mincho","Iowan Old Style","Palatino Linotype",Georgia,serif', ko: '"Noto Serif KR","AppleMyungjo","Nanum Myeongjo","Batang",serif' },
  SANS: { en: '-apple-system,"Segoe UI","Helvetica Neue",Roboto,Arial,sans-serif', ko: '-apple-system,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif' },
};
/* ローマ字（ヘボン式。長音はそのまま母音を書く） */
const RO = {}; 'あいうえお|a i u e o|かきくけこ|ka ki ku ke ko|さしすせそ|sa shi su se so|たちつてと|ta chi tsu te to|なにぬねの|na ni nu ne no|はひふへほ|ha hi fu he ho|まみむめも|ma mi mu me mo|やゆよ|ya yu yo|らりるれろ|ra ri ru re ro|わをん|wa o n|がぎぐげご|ga gi gu ge go|ざじずぜぞ|za ji zu ze zo|だぢづでど|da ji zu de do|ばびぶべぼ|ba bi bu be bo|ぱぴぷぺぽ|pa pi pu pe po|ぁぃぅぇぉ|a i u e o|ゃゅょ|ya yu yo|ゔ|vu'.split('|').forEach((s, i, a) => { if (i % 2 === 0) [...s].forEach((k, j) => { RO[k] = a[i + 1].split(' ')[j]; }); });
const roma = s => { s = s.replace(/[ァ-ヴ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)); let o = '', dbl = 0; for (let i = 0; i < s.length; i++) { const k = s[i], n = s[i + 1]; if (k === 'っ') { dbl = 1; continue; } if (k === 'ー') { o += (o.match(/[aiueo]$/) || [''])[0]; continue; } let r = RO[k] || (/[、，。・　]/.test(k) ? ' ' : k); if (n && 'ゃゅょ'.includes(n) && /i$/.test(r)) { r = r.replace(/i$/, '') + (/(sh|ch|j)i$/.test(r) ? RO[n].slice(1) : RO[n]); i++; } else if (n && 'ぁぃぅぇぉ'.includes(n) && r.length > 1) { r = r.replace(/[aiueo]$/, '') + RO[n]; i++; } if (dbl) { r = (r[0] === 'c' ? 't' : r[0]) + r; dbl = 0; } o += r; } return o.replace(/^./, c => c.toUpperCase()); };
/* 部品：どちらの言語でも script の先頭に置く */
const LIB = lang => `
/* ---- ${lang}（i18n/build.js が作ったファイル。直接なおさないこと） ---- */
const em = s => { let n = 0; for (const c of String(s)) n += c.charCodeAt(0) > 0x2e7f ? 1 : c === ' ' ? .3 : /[A-Z0-9MW@%]/.test(c) ? .66 : /[iljtf.,'!:;|]/.test(c) ? .32 : .58; return Math.max(1, n); };
const cap1 = s => { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); };
const low1 = s => { s = String(s); return s.charAt(0).toLowerCase() + s.slice(1); };
const JO = (s, p) => { s = String(s); const c = s.replace(/[^가-힣0-9]+$/, '').slice(-1), n = c.charCodeAt(0) - 0xac00, f = /[0-9]/.test(c) ? '013678'.includes(c) : n >= 0 && n % 28 > 0, ro = f && (/[0-9]/.test(c) ? '178'.includes(c) : n % 28 === 8), q = p[0] === "'" ? "'" : ''; if (q) p = p.slice(1); const M = { 을: '를', 이: '가', 은: '는', 과: '와', 으로: '로', 이라면: '라면' }; return s + q + (f && !(p === '으로' && ro) ? p : M[p]); };
{ /* 画面からはみ出す文字は、縮めて、内側へ寄せる */
  const X = CanvasRenderingContext2D.prototype; for (const k of ['fillText', 'strokeText']) { const F = X[k]; X[k] = function (s, x, y, m) {
    s = String(s); if (em(s) < 2.5) return F.apply(this, arguments); const t = this.getTransform(), sx = Math.hypot(t.a, t.b), cs = t.a / (sx || 1), W0 = this.canvas.width, w = this.measureText(s).width * sx, X0 = t.a * x + t.c * y + t.e; if (!(cs > .8) || X0 < -W0 * .08 || X0 > W0 * 1.08) return F.apply(this, arguments);
    const r = Math.min(1, W0 * .95 / w), z = w * r, al = this.textAlign, L = X0 - (al === 'center' ? z / 2 : al === 'right' || al === 'end' ? z : 0), d = L < W0 * .02 ? W0 * .02 - L : L + z > W0 * .98 ? W0 * .98 - L - z : 0; if (r === 1 && Math.abs(d) < 1) return F.call(this, s, x, y);
    this.save(); this.translate(x + d / sx, y); this.scale(r, r); F.call(this, s, 0, 0); this.restore(); }; } }
`;
/* 日本語版の決まった場所を書きかえる（1か所ずつ。見つからなければ止まる） */
const patches = L => { const en = L === 'en', q = s => JSON.stringify(s); return [
  ["z = Math.min(4.6 * E.u, w * .84 / s.length)", "z = Math.min(4.6 * E.u, w * .9 / em(s))"],
  ["E.w * .88 / s.length)", "E.w * .9 / em(s))"],
  ["z = Math.min(5 * u, E.w * .46 / s.length), w = z * (s.length + 1.4)", "z = Math.min(5 * u, E.w * .46 / em(s)), w = z * (em(s) + 1.4)"],
  ["Math.min(5 * E.u, E.w * .8 / s.length)", "Math.min(5 * E.u, E.w * .86 / em(s))"],
  ["${Math.min(1, 7.2 / R.fin.name.length)}", "${Math.max(.55, Math.min(1, 7.2 / em(R.fin.name)))}"],
  ["${Math.min(1, 7.2 / f.name.length)}", "${Math.max(.55, Math.min(1, 7.2 / em(f.name)))}"],
  ["${CR[c][2]}\" aria-label=\"${MKN[r][0]}・${JP[c]}${q ? '　' + AB[k].core : '　まだ見ていない'}\">${q ? AB[k].core[0] : ''}", "${CR[c][2]}\" aria-label=\"${MKN[r][0]}・${JP[c]}${q ? '　' + AB[k].core : '　まだ見ていない'}\">${q ? AB[k].jk[0] : ''}"],
  ["aria-label=\"${ab}${q ? '　' + AB[k].core : '　まだ見ていない'}\">${q ? AB[k].core[0] : ''}", "aria-label=\"${ab}${q ? '　' + AB[k].core : '　まだ見ていない'}\">${q ? AB[k].jk[0] : ''}"],
  ["const nameOf = r => { const c = r.acc ? CR[r.acc] : ['真', 'しん']; return { name: c[0] + 'ノ' + AB[r.main].core, kana: c[1] + 'の' + AB[r.main].kana }; };", en ? "const nameOf = r => { const c = r.acc ? CR[r.acc] : ['True', 'Shin', 0, 0, 0, 0, '真'], a = AB[r.main]; return { name: c[0] + ' ' + a.core, kana: `${c[1]} no ${a.ro} · ${c[6]}ノ${a.jk}` }; };" : "const nameOf = r => { const c = r.acc ? CR[r.acc] : ['', '', 0, 0, 0, 0, '真'], a = AB[r.main]; return { name: (r.acc ? c[0] + '의 ' : '진 ') + a.core, kana: `${c[6]}ノ${a.jk}` }; };"],
  ["name: WR[a.rhy] + CR[r.color][4] + WT[t] + '・' + e[0] + WS[a.siz], text: `${e[1]}、${p[0]}。`", en ? "name: `${WR[a.rhy]}${CR[r.color][0]} ${WT[t]}: ${e[0]}${WS[a.siz]}`, text: `${e[1]}, ${p[0]}.`" : "name: `${WR[a.rhy]}${CR[r.color][0]} ${WT[t]} · ${e[0]}${WS[a.siz]}`, text: `${e[1]}, ${p[0]}.`"],
  ["const descLine = a => {", (en ? "const descLine = a => { { const s = a.desc.match(/.+?(?:[.!?…]+[\"”’')]*(?=\\s|$)|$)/g).map(x => x.trim()).filter(Boolean), i = s[1] && /^(An?|The|Eyes?|One|Two|Three)\\b/.test(s[0]) && /\\b(eyes?|pupils?|look|whites?|irises|gaze)\\b/i.test(s[0]) && !/^(It|They|That|This|He|She|Its|Their)\\b/.test(s[1]) ? 1 : 0; return s[i] + (s[i].length < 26 && s[i + 1] ? ' ' + s[i + 1] : ''); }" : "const descLine = a => { { const s = a.desc.match(/.+?(?:[.!?…]+[\"”’')]*(?=\\s|$)|$)/g).map(x => x.trim()).filter(Boolean), i = s[1] && /(눈동자|흰자|눈가|눈)[.]$/.test(s[0]) && !/^(그|이|저)/.test(s[1]) ? 1 : 0; return s[i] + (s[i].length < 15 && s[i + 1] ? ' ' + s[i + 1] : ''); }")],
  ["p = [...s.matchAll(/、/g)].map(x => x.index + 1)", "p = [...s.matchAll(/ /g)].map(x => x.index + 1)"], ["cut = s.length <= 23 ? 0", "cut = em(s) <= 23 ? 0"],
  ["['果', 'た', 'し', '状']", en ? "['D', 'U', 'E', 'L']" : "['결', '투', '장', '!']"],
  ["['star', '星', '星', ", `['star', '星', ${en ? "'Star'" : "'별'"}, `], ["['wing', '翼', '翼', ", `['wing', '翼', ${en ? "'Wings'" : "'날개'"}, `],
  ["txt(c, '破壊', ", `txt(c, ${en ? "'HAKAI'" : "'파괴'"}, `], [".join('・')", ".join(', ')", 0],
  ["skin: ['肌', ", `skin: [${en ? "'Skin'" : "'피부'"}, `], ["dot: ['一点', ", `dot: [${en ? "'One dot'" : "'한 점'"}, `],
  ["q * 12 > i ? k", "q * 26 > i ? k"],
  ["R.x ? kindOf() : '目'}", `R.x ? kindOf() : ${en ? "'an eye'" : "'눈'"}}`], ["many ? SLOT()[e.slot] : '眼'}", `many ? SLOT()[e.slot] : ${en ? "'your eye'" : "'눈'"}}`],
  ...(en ? [["put(`${n.kana}　", "put(`${w ? n.kana.split(' · ')[1] : n.kana}　"]] : []),
  ["put('red-freegames.github.io/kaigan'", `put('red-freegames.github.io/kaigan/${L}'`],
]; };
let bad = 0;
for (const [li, L] of [[0, 'en'], [1, 'ko']]) {
  let h = SRC; const once = (a, b, n = 1) => { const c = h.split(a).length - 1; if (n && c !== n || !c) { bad++; console.log(L, '見つからない/多い', c, a.slice(0, 90)); return; } h = h.split(a).join(b); };
  // 表
  const tb = T.JP[L].split('|'), cr = T.CR[L].split('|');
  h = h.replace(/^const JP = \{.*\};$/m, () => 'const JP = ' + JSON.stringify(Object.fromEntries(COL.map((c, i) => [c, tb[i]]))) + ';');
  h = h.replace(/^(const CR = \{.*\});$/m, (m, x) => `${x.replace(/(\w+): \['(.+?)', '(.+?)', (.*?)\]/g, (_, c, a, b, r) => `${c}: ['${cr[COL.indexOf(c)]}', '${roma(b)}', ${r}, '${a}']`)};`);
  h = h.replace(/const MESEE = \{.*?\},/, m => { const v = T.MESEE[L].split('|'); let i = 0; return m.replace(/: '.*?'/g, () => `: '${v[i++]}'`); });
  for (const [a, b, n] of patches(L)) once(a, b, n === undefined ? 1 : n);
  h = h.split('"Shippori Mincho","Yu Mincho","Hiragino Mincho ProN",serif').join(T.MIN[L]).replace(/--sans:[^;}]*/, () => '--sans:' + T.SANS[L]).replace(/const gothic = '.*?'/, () => `const gothic = '${T.SANS[L]}'`);
  if (L === 'ko') { h = h.replace('family=Shippori+Mincho:wght@600;800', 'family=Noto+Serif+KR:wght@600;800').split('px "Shippori Mincho"`').join('px "Noto Serif KR"`'); }
  // script の中：文字列を訳に
  const i0 = h.indexOf("<script>\n'use strict'") + 9, i1 = h.lastIndexOf('</script>'); let src = h.slice(i0, i1), miss = new Map(); const tree = ac.parse(src, { ecmaVersion: 2023 });
  const cook = q => q.value.cooked, esc = s => s.replace(/[`\\]|\$\{/g, '\\$&').replace(/\n/g, '\\n');
  const rows = src.split('\n'), pos = []; { let p = 0; for (const r of rows) { pos.push(p); p += r.length + 1; } } const lineOf = p => { let a = 0, b = pos.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (pos[m] <= p) a = m; else b = m - 1; } return a + 1; };
  const get = s => { const d = UI[s.replace(/\n/g, '\\n')] || UI[s]; return d && d[li].replace(/\\n/g, '\n'); };
  const gen = (a, b) => { // [a,b) の範囲を、訳を入れて書き出す
    let o = '', p = a; for (const n of N) { if (n.start < p || n.end > b) continue; const r = one(n); if (r == null) continue; o += src.slice(p, n.start) + r; p = n.end; } return o + src.slice(p, b); };
  const one = n => {
    if (n.type === 'Literal') { const t = get(n.value); return t == null ? null : JSON.stringify(t); }
    let k = ''; n.quasis.forEach((q, i) => { k += cook(q); if (i < n.expressions.length) k += `{${i}}`; }); const t = get(k); if (t == null) return null;
    return '`' + t.split(/(\{[\^_]?\d(?::[^}]+)?\})/).map((s, i) => { if (i % 2 === 0) return esc(s); const [, c, d, j] = s.match(/\{([\^_]?)(\d)(?::([^}]+))?\}/), e = n.expressions[+d], x = gen(e.start, e.end); return '${' + (c === '_' ? `low1(${x})` : c ? `cap1(${x})` : j ? `JO(${x}, ${JSON.stringify(j)})` : x) + '}'; }).join('') + '`'; };
  const N = []; wk.full(tree, n => { if (n.type === 'Literal' && typeof n.value === 'string' && /[^\x00-\x7f]/.test(n.value) || n.type === 'TemplateLiteral' && n.quasis.some(q => /[^\x00-\x7f]/.test(cook(q)))) N.push(n); }); N.sort((a, b) => a.start - b.start || b.end - a.end);
  for (const n of N) { const s = n.type === 'Literal' ? n.value : n.quasis.map(cook).join('{}'); if (JA.test(s) && [...s].length > 1 && one(n) == null) miss.set(s, lineOf(n.start)); }
  let out = gen(0, src.length);
  // 能力
  const DATA = ABL[L], KT = Object.fromEntries(T.KIND.map(k => [k[0], k[1 + li]]));
  out = out.replace("'use strict';\n", () => "'use strict';\n" + LIB(L)) + `
/* ---- 能力の訳 ---- */
{ const K = ${JSON.stringify(KT)}, X = ${JSON.stringify(DATA)}, RO = __RO__;
  for (const id in AB) { const a = AB[id], x = X[id]; if (!x) continue; a.jk = a.core; a.kj = a.kind; a.kind = K[a.kind] || a.kind; ${L === 'en' ? "a.ro = RO[id]; a.kana = RO[id] + ' · ' + a.jk;" : 'a.kana = a.jk;'} [a.core, a.say, a.desc] = x; ['waza', 'wazaT', 'when', 'cost'].forEach((k, i) => { if (a[k] && x[3 + i]) a[k] = x[3 + i]; }); if (x[7]) { a.hint = x[7]; if (a.how) a.how = x[7]; } }
  SECRETS.forEach(s => { s[7] = AB['h-' + s[0]].hint; }); titleUI(); }
`;
  out = out.replace('__RO__', () => L === 'en' ? JSON.stringify(Object.fromEntries(Object.keys(AJ).map(i => [i, roma(AJ[i].kana)]))) : '0');
  h = h.slice(0, i0) + out + h.slice(i1);
  // HTML
  let a = h.slice(0, h.indexOf("<script>\n'use strict'")), z = h.slice(h.indexOf("<script>\n'use strict'")); const st = a.match(/<style>[\s\S]*?<\/style>/)[0]; a = a.replace(st, '\u0001').replace(/<!--[\s\S]*?-->/g, '').replace(/<script data-lang[\s\S]*?<\/script>\n/, '');
  for (const p of HT) { if (!a.includes(p[0])) { bad++; console.log(L, 'html.txt が見つからない', p[0].slice(0, 60)); } a = a.split(p[0]).join(p[1 + li]); }
  a = a.replace('<link rel="canonical" href="https://red-freegames.github.io/kaigan/">', `<link rel="canonical" href="https://red-freegames.github.io/kaigan/${L}/">`).replace('property="og:url" content="https://red-freegames.github.io/kaigan/"', `property="og:url" content="https://red-freegames.github.io/kaigan/${L}/"`).split('kaigan/og.jpg?v=2').join(`kaigan/${L}/og.jpg?v=1`)
    .replace(/<span class="lang">.*?<\/span>/, `<span class="lang">${[['ja', '../', '日本語'], ['en', L === 'en' ? './' : '../en/', 'English'], ['ko', L === 'ko' ? './' : '../ko/', '한국어']].map(x => `<a href="${x[1]}" data-l="${x[0]}" lang="${x[0]}"${x[0] === L ? ' aria-current="true"' : ''}>${x[2]}</a>`).join('')}</span>`);
  const rest = a.replace('日本語', '').match(/[^\n<>"]*[ぁ-ヿ一-龠][^\n<>"]*/g) || []; for (const r of new Set(rest)) if (!/開眼/.test(r) || KANA.test(r)) { bad++; console.log(L, 'HTMLに残った日本語', r.trim().slice(0, 80)); }
  a = a.replace('\u0001', () => st.replace('</style>', fs.readFileSync(at(L + '.css'), 'utf8') + '</style>'));
  h = a + z; fs.mkdirSync(at('../' + L), { recursive: true }); fs.writeFileSync(at(`../${L}/index.html`), h); console.log(L, h.length);
  // 訳のない文字列（能力の表は上で差しかえるので数えない）
  const DATAJ = new Set(Object.values(AJ).flatMap(a => Object.values(a))), known = fs.existsSync(at('keep.json')) ? new Set(JSON.parse(fs.readFileSync(at('keep.json')))) : new Set(); const left = [...miss].filter(([s]) => (s.match(/\|/g) || []).length < 2 && !known.has(s) && !['', '眼', 'がん'].some(e => DATAJ.has(s + e))); if (left.length) { bad++; console.log(L, '訳のない文字列', left.map(x => x[1] + ' ' + x[0])); }
}
process.exitCode = bad ? 1 : 0;
