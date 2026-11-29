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
function bestTactic(G, e){
  let best = 'hold', bv = -9; const tot = D.TACTIC_KEYS.reduce((s, k) => s + e.w[k], 0);
  for (const t of D.TACTIC_KEYS){ let v = D.tacticBonus(G, t); for (const k of D.TACTIC_KEYS) v += D.MATCHUP[t][k] * e.w[k] / tot; if (v > bv){ bv = v; best = t; } }
  return best;
}
const POLICY_OF = { good: 'mil', idle: 'eco', sloppy: 'mil', aidonly: 'dip', medium: 'mil', casual: 'mil', mixed: 'eco', dipmed: 'dip', ecomed: 'eco' };
const BASE_OF = { dipmed: 'medium', ecomed: 'medium' };
function decide(G, s, rnd){
  s = BASE_OF[s] || s;
  const d = G.pending[0];
  if (d.kind === 'battle'){
    if (d.outcome){ D.closeBattle(G); return; }
    const e = G.enemies.find(x => x.id === d.enemyId);
    if (s === 'good' || s === 'mixed') D.battleRound(G, bestTactic(G, e));
    else if (s === 'medium' || s === 'casual'){ const p = s === 'medium' ? 0.6 : 0.3; D.battleRound(G, rnd() < p ? bestTactic(G, e) : (rnd() < 0.3 ? null : D.TACTIC_KEYS[Math.floor(rnd() * 4)])); }
    else D.battleRound(G, null);
    return;
  }
  const okc = d.choices.map((c, i) => ({ c, i })).filter(x => !x.c.disabled && D.canAfford(G, x.c.need));
  const idx = pred => { const f = okc.find(x => pred(x.c)); return f ? f.i : null; };
  const skip = () => idx(c => c.label === '見送る');
  const best = () => { let p = null, bv = -1e9; for (const x of okc){ let v = fxScore(G, x.c.fx); if (x.c.special === 'marry') v += 50; if (x.c.special === 'rebel' || x.c.special === 'masamune') v -= 500; if (v > bv){ bv = v; p = x.i; } } return p; };
  const good = s === 'good' || s === 'mixed';
  const sk = s === 'medium' ? 0.6 : s === 'casual' ? 0.35 : 1;
  let pick = null;
  if (d.kind === 'reform') pick = (s === 'mixed' && G.policy === 'eco') ? d.choices.findIndex(c => c.policy === 'mil') : 0;
  else if (d.kind === 'warning') pick = (good || rnd() < sk && sk < 1) ? (idx(c => c.special === 'nonagg') ?? 1) : 1;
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
    if (G.pending.length) decide(G, s, rnd); else D.advance(G);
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
