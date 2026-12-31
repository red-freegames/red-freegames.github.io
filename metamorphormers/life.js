'use strict';
/* 地域と、生き物の一覧（id・地域・星・名前＋表示用の色と生き物の範囲）。
   くわしい設定は100種ごとの data-001.js などに分け、必要になったときに読む。
   id は保存データの鍵なので、一度決めたら変えない。 */
const REG = [
  { id: 'jp', n: '日本の山と島', d: '森と火山と、南の島' },
  { id: 'am', n: 'アマゾンの密林', d: '世界最大の熱帯雨林' },
  { id: 'af', n: 'アフリカの砂漠', d: '焼けた砂と、霧の朝' },
  { id: 'se', n: 'サンゴ礁の海', d: 'インド洋と太平洋の浅い海' },
  { id: 'ds', n: '光のとどかない深海', d: '太陽の光が届かない、暗い海の底' },
  { id: 'po', n: '氷と雪の果て', d: '海氷と吹雪の、極地の海' },
  { id: 'au', n: 'オーストラリアの荒野', d: '赤い砂漠と、ユーカリの森' },
  { id: 'sa', n: '東南アジアの森', d: '蒸し暑い熱帯のジャングル' },
  { id: 'no', n: '北の森と湖', d: '針葉樹の森と、静かな湖' }
];
const INDEX = [
  {"id":"bee","reg":"jp","star":3,"n":"オオスズメバチ","co":"#f08a12","cr":[0,0,0.55,0.42]},
  {"id":"gomi","reg":"jp","star":4,"n":"ミイデラゴミムシ","co":"#f2b61c","cr":[0,0,0.6,0.45]},
  {"id":"kuro","reg":"jp","star":5,"n":"クロカタゾウムシ","co":"#8a93a6","cr":[0,0,0.52,0.48]},
  {"id":"hera","reg":"am","star":5,"n":"ヘラクレスオオカブト","co":"#d3a92a","cr":[0,0,0.62,0.45]},
  {"id":"mor","reg":"am","star":4,"n":"モルフォチョウ","co":"#2f7bff","cr":[0,0,0.65,0.5]},
  {"id":"eel","reg":"am","star":3,"n":"デンキウナギ","co":"#ffe14a","cr":[0,0,0.6,0.42]},
  {"id":"bat","reg":"af","star":4,"n":"サバクトビバッタ","co":"#f3cf2d","cr":[0,0,0.5,0.42]},
  {"id":"ari","reg":"af","star":5,"n":"サハラギンアリ","co":"#8fa9c9","cr":[0,0,0.6,0.45]},
  {"id":"kiri","reg":"af","star":3,"n":"キリアツメゴミムシダマシ","co":"#7fd0e8","cr":[0,0,0.45,0.45]},
  {"id":"shako","reg":"se","star":5,"n":"モンハナシャコ","co":"#ff5a36","cr":[0,0,0.6,0.45]},
  {"id":"tako","reg":"se","star":4,"n":"ヒョウモンダコ","co":"#2fa8ff","cr":[0,0,0.62,0.45]},
  {"id":"kura","reg":"se","star":3,"n":"ベニクラゲ","co":"#ff6f8e","cr":[0,0,0.45,0.4]},
  {"id":"kuma","reg":"*","star":6,"n":"クマムシ","co":"#d8b48a","cr":[0,0,0.62,0.45]},
  {"id":"daiou","reg":"ds","star":5,"n":"ダイオウイカ","co":"#c22e3e","cr":[0.42,0.0,1.0,0.78]},
  {"id":"polar","reg":"po","star":5,"n":"ホッキョクグマ","co":"#7fd0e8","cr":[0.05,0.0,0.96,0.85]},
  {"id":"platypus","reg":"au","star":4,"n":"カモノハシ","co":"#e8a33a","cr":[0.0,0.26,0.44,0.42]},
  {"id":"hanakama","reg":"sa","star":4,"n":"ハナカマキリ","co":"#ff6fb0","cr":[0.24,0.0,0.98,0.34]},
  {"id":"moose","reg":"no","star":4,"n":"ヘラジカ","co":"#e07a2a","cr":[0.0,0.0,0.6,0.52]}
];
const BY = Object.fromEntries(INDEX.map(l => [l.id, l]));
const STAR = { 3: '★★★', 4: '★★★★', 5: '★★★★★', 6: '？？？' };
/* くわしい設定（能力・台詞・目・攻撃など）。data-*.js が LIFE_DATA[番号] に入れる */
const LIFE_DATA = {}, FULL = {}, CHUNK = {};
const chunkOf = id => Math.floor(INDEX.findIndex(l => l.id === id) / 100) + 1;
function loadLife(id) {
  if (FULL[id]) return Promise.resolve(FULL[id]);
  const c = chunkOf(id);
  if (!CHUNK[c]) CHUNK[c] = new Promise((f, ng) => { const s = document.createElement('script'); s.src = 'data-' + String(c).padStart(3, '0') + '.js'; s.onload = () => { for (const r of LIFE_DATA[c] || []) FULL[r.id] = { ...BY[r.id], ...r }; f(); }; s.onerror = () => { delete CHUNK[c]; ng(Error('生き物のデータを読みこめません')); }; document.head.append(s); });
  return CHUNK[c].then(() => FULL[id]);
}
