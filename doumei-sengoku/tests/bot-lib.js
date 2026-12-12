/* ===== プレイヤーモデル（b0.js の後ろに連結して使う） =====
   good    : 武力方針＋好機を全部掴む＋合戦で傾向を読む（仕様の「良いプレイ」）
   idle    : 国力方針＋好機を全部見送る（仕様の「放置プレイ」）
   sloppy  : 要請を全部断る・好機を見送る・事件は適当（仕様の「雑なプレイ」）
   aidonly : 外交方針（自軍は育てない）で戦の好機に全部乗る（「援軍頼み」）
   medium  : 6割の確率で正解を選ぶ普通の人／casual : 3〜4割の人
   mixed   : 国力で始めて最初の変革の時に武力へ */
const D = globalThis.__DS__;
function fxScore(G, fx){
  if (!fx) return 0;
  let s = (fx.trust || 0) * 1.2 + (fx.gold || 0) * 0.03 + (fx.food || 0) * 0.02 + (fx.soldiers || 0) * 0.03 + (fx.drill || 0) * 1.5 + (fx.equip || 0) * 10;
  return s + (fx.weaken || 0) * 60 + (fx.assassinate ? 40 : 0) + (fx.armyMul ? 15 : 0) - (fx.betray || 0) * 0.4 - (fx.leave ? 999 : 0);
}
/* 読み：家の傾向＋こちらのクセへの対策＋前の陣の結果まで織り込んで、期待値が最大の作戦 */
function bestTactic(G, e, b){
  const w = D.stanceWeights(G, b, e);
  let best = 'hold', bv = -9; const tot = D.TACTIC_KEYS.reduce((s, k) => s + w[k], 0);
  for (const t of D.TACTIC_KEYS){ let v = D.tacticBonus(G, t); for (const k of D.TACTIC_KEYS) v += D.MATCHUP[t][k] * w[k] / tot; if (v > bv){ bv = v; best = t; } }
  return best;
}
/* 二正面の割り振り：勝てそうな戦線の数が多い案 */
function frontScore(v){ return v > 1 ? 1 : v > 0.4 ? 0.75 : v > -0.5 ? 0.45 : v > -1.5 ? 0.2 : 0.05; }
/* 軍令（判断ポイントが無いときに1つ） */
function botOrder(G, s, rnd){
  if (!D.canOrder(G) || s === 'idle' || s === 'sloppy') return;
  const base = BASE_OF[s] || s;
  const hs = D.hostiles(G);
  let best = null, bv = -9;
  for (const e of hs){ const v = D.attackPreview(G, e); if (v > bv){ bv = v; best = e; } }
  const can = (k, e) => !D.orderBlock(G, k, e);
  if (s === 'aidonly'){ if (best && can('attack', best) && (D.hasGap(G, best) || G.turn % 2 === 0)) D.order(G, 'attack', best.id); return; }
  const skill = base === 'good' || s === 'mixed' ? 1 : base === 'medium' ? 0.6 : 0.35;
  if (rnd() > skill){
    /* 考えずに動く：たまに適当な家へ出陣 */
    if (hs.length && rnd() < 0.35){ const e = hs[Math.floor(rnd() * hs.length)]; if (can('attack', e)) D.order(G, 'attack', e.id); }
    return;
  }
  const incomingNext = G.invasions.some(v => v.at === G.turn + 1);
  const thr = incomingNext ? 1.6 : 0.6;
  if (best && bv >= thr && G.food >= 100 && can('attack', best)){ D.order(G, 'attack', best.id); return; }
  if (G.policy !== 'mil'){
    const t = D.threats(G).filter(e => can('envoy', e) && D.canVassal(G, e) && D.vassalChance(G, e, true) >= 0.5).sort((a, b) => a.power - b.power)[0];
    if (t){ D.order(G, 'envoy', t.id); return; }
  }
  if (G.gold >= 260 && can('recruit')) { D.order(G, 'recruit'); return; }
  if (G.gold >= 180 && G.drill < 60 && can('drill')) D.order(G, 'drill');
}
const POLICY_OF = { good: 'mil', idle: 'eco', sloppy: 'mil', aidonly: 'dip', medium: 'mil', casual: 'mil', mixed: 'eco', dipmed: 'dip', ecomed: 'eco' };
const BASE_OF = { dipmed: 'medium', ecomed: 'medium' };
function decide(G, s, rnd){
  s = BASE_OF[s] || s;
  const d = G.pending[0];
  if (d.kind === 'battle'){
    if (d.outcome){ D.closeBattle(G); return; }
    const e = G.enemies.find(x => x.id === d.enemyId);
    if (s === 'good' || s === 'mixed') D.battleRound(G, bestTactic(G, e, d));
    else if (s === 'medium' || s === 'casual'){ const p = s === 'medium' ? 0.6 : 0.3; D.battleRound(G, rnd() < p ? bestTactic(G, e, d) : (rnd() < 0.3 ? null : D.TACTIC_KEYS[Math.floor(rnd() * 4)])); }
    else D.battleRound(G, null);
    return;
  }
  const okc = d.choices.map((c, i) => ({ c, i })).filter(x => !D.choiceBlock(G, x.c));
  const idx = pred => { const f = okc.find(x => pred(x.c)); return f ? f.i : null; };
  const skip = () => idx(c => c.label === '見送る');
  const best = () => { let p = null, bv = -1e9; for (const x of okc){ let v = fxScore(G, x.c.fx); if (x.c.special === 'marry') v += 50; if (x.c.special === 'rebel' || x.c.special === 'masamune') v -= 500; if (v > bv){ bv = v; p = x.i; } } return p; };
  const good = s === 'good' || s === 'mixed';
  const sk = s === 'medium' ? 0.6 : s === 'casual' ? 0.35 : 1;
  let pick = null;
  if (d.kind === 'reform') pick = (s === 'mixed' && G.policy === 'eco') ? d.choices.findIndex(c => c.policy === 'mil') : 0;
  else if (d.kind === 'warning'){
    const meet = idx(c => c.label === '迎え撃つ');
    const e = G.enemies.find(x => x.id === d.enemyId);
    if (good || (sk < 1 && rnd() < sk)) pick = (G.food >= 120 && D.attackPreview(G, e) >= 0.8 ? idx(c => c.special === 'preempt') : null) ?? idx(c => c.special === 'nonagg') ?? (G.food >= 200 ? idx(c => c.special === 'fort') : null) ?? meet;
    else pick = meet;
  }
  else if (d.kind === 'coalition'){
    const meet = idx(c => c.label === '迎え撃つ');
    pick = (good || (sk < 1 && rnd() < sk)) ? (idx(c => c.special === 'breakup') ?? idx(c => c.special === 'nonagg') ?? meet) : meet;
  }
  else if (d.kind === 'twofront'){
    const sc = okc.map(x => ({ i: x.i, v: frontScore(x.c.preview[0]) + frontScore(x.c.preview[1]) })).sort((a, b) => b.v - a.v);
    pick = (good || (sk < 1 && rnd() < sk)) ? sc[0].i : okc[Math.floor(rnd() * okc.length)].i;
  }
  else if (d.kind === 'opp_dip' && d.own) pick = idx(c => c.special === 'vassal') ?? idx(c => c.special === 'alliance');
  else if (d.kind === 'opp_war') pick = (good || s === 'aidonly' || rnd() < (s === 'medium' ? 0.85 : s === 'casual' ? 0.7 : 0)) ? (idx(c => c.special === 'attack') ?? skip()) : skip();
  else if (d.kind === 'opp_dip') pick = (good || (sk < 1 && rnd() < sk)) ? (idx(c => c.special === 'vassal') ?? idx(c => c.special === 'alliance')) : skip();
  else if (d.choices.some(c => c.special === 'conquer')) pick = (good || s === 'aidonly' || (sk < 1 && rnd() < sk + 0.2)) ? (idx(c => c.special === 'conquer') ?? idx(c => c.label === '今は見逃す')) : idx(c => c.label === '今は見逃す');
  else if (d.request) pick = s === 'sloppy' || (sk < 1 && rnd() > 0.7) ? idx(c => c.special === 'reqng') : (idx(c => c.special === 'reqok') ?? idx(c => c.special === 'reqng'));
  else if (s === 'sloppy') pick = okc[Math.floor(rnd() * okc.length)].i;
  else if (sk < 1 && rnd() > sk) pick = (okc.find(x => !(x.c.fx && x.c.fx.leave)) || okc[0]).i;
  else pick = best();
  if (pick == null) pick = okc.length ? okc[okc.length - 1].i : 0;
  if (D.choose(G, pick) === null) throw new Error('choose failed: ' + d.kind + ' ' + d.title + ' #' + pick);
}
function playGame(stage, allyKey, s, seed){
  D.setRng(D.mulberry32(seed));
  const rnd = D.mulberry32(seed * 7 + 3);
  const G = D.newGame(stage, allyKey, POLICY_OF[s]);
  let guard = 0;
  while (!G.result){
    if (guard++ > 6000) throw new Error('stuck');
    if (G.pending.length) decide(G, s, rnd);
    else if (D.canOrder(G) && G.lastOrderTurn !== G.turn){ G.lastOrderTurn = G.turn; botOrder(G, s, rnd); }
    else D.advance(G);
  }
  return G;
}
function summarize(stage, allyKey, s, n, seed0){
  const r = { unify: 0, fall: 0, timeout: 0, turns: [], routes: {}, rebel: 0 };
  for (let i = 0; i < n; i++){
    const G = playGame(stage, allyKey, s, (seed0 || 1000) + i);
    r[G.result.type]++;
    if (G.result.type === 'unify'){ r.turns.push(G.turn); r.routes[G.result.route] = (r.routes[G.result.route] || 0) + 1; }
    if (G.allyLeft === 'rebel') r.rebel++;
  }
  r.turns.sort((a, b) => a - b);
  r.q = p => r.turns.length ? r.turns[Math.min(r.turns.length - 1, Math.floor(r.turns.length * p))] : null;
  return r;
}
