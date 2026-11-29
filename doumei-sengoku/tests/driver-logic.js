/* ===== ロジック検証：仕様書§14の受け入れ基準＋各仕様 ===== */
{
  let fails = 0;
  const ck = (name, cond, extra) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (extra !== undefined ? ' => ' + extra : '')); if (!cond) fails++; };
  const N = +process.env.CHECK_N || 60;

  /* データ */
  ck('9 allies, 3 per stage', D.ALLY_KEYS.length === 9 && D.STAGES.every(s => s.allies.length === 3));
  ck('every ally has 3 two-choice stories, marry/unify/fall lines', D.ALLY_KEYS.every(k => { const A = D.ALLIES[k]; return A.story.length === 3 && A.story.every(s => s.choices.length === 2) && A.marry && A.unify && A.fall; }));
  ck('stage limits 48/72/96 (stage 1 extended from the spec 40 on 2026-11-29)', D.STAGES.map(s => s.maxTurn).join() === '48,72,96');
  ck('6 enemy daimyo, 15 provinces', D.ENEMY_DEFS.length === 6 && D.ENEMY_DEFS.reduce((s, e) => s + e.prov, 0) === 15);

  /* 初期値と戦力式 */
  {
    D.setRng(D.mulberry32(1));
    const G = D.newGame(0, 'nobunaga', 'mil');
    ck('initial values', G.food === 320 && G.gold === 220 && G.soldiers === 850 && G.equip === 1 && G.drill === 22 && G.trust === 50 && G.prov === 1);
    ck('own power formula', Math.abs(D.ownPower(G) - 850 * 1.22 * 1.15) < 1e-6);
    ck('aid formula (scale 0.85)', Math.abs(D.aidPower(G) - 2150 * 0.95 * 0.85) < 1e-6);
    G.soldiers = 100; ck('aid scale floor 0.25 when army is hollow', Math.abs(D.scaleFactor(G) - 0.25) < 1e-9);
    G.soldiers = 5000; ck('aid scale cap 1', D.scaleFactor(G) === 1);
    ck('enemy initial power = base x prov x stageMul', Math.abs(G.enemies[0].power - 520 * 3 * 0.95) < 1e-6);
  }
  /* 合戦：初期有利度・勝敗の閾値・オート */
  {
    D.setRng(D.mulberry32(2));
    const G = D.newGame(0, 'nobunaga', 'mil');
    const e = G.enemies[5]; e.power = D.totalPower(G);   /* 互角 */
    G.food = 500;
    G.pending.unshift({ kind: 'battle', mode: 'attack', enemyId: e.id, own: 0, aid: 0, total: 0, enemyPower: e.power, init: 0, adv: 0, rounds: [], outcome: null });
    D.battleRound(G, null);
    const b = G.pending[0];
    ck('auto resolves 3 rounds with hold and no bonus', b.rounds.length === 3 && b.rounds.every(r => r.tactic === 'hold' && r.bonus === 0) && !!b.outcome);
    ck('outcome thresholds', (b.adv > 0.4 ? 'win' : b.adv < -0.4 ? 'lose' : 'draw') === b.outcome, b.adv + ' ' + b.outcome);
    G.drill = 70; G.food = 100;
    ck('ambush +0.5 at drill>=60, siege -1 when food<150', D.tacticBonus(G, 'ambush') === 0.5 && D.tacticBonus(G, 'siege') === -1);
  }

  /* 従属：戦力差で成功率が変わる／拒否されたら討伐戦、勝てば滅亡させて全領地を得る */
  {
    D.setRng(D.mulberry32(9));
    const G = D.newGame(0, 'ieyasu', 'mil');
    const e = G.enemies[0], tot = D.totalPower(G);
    e.power = tot * 0.2; const hi = D.vassalChance(G, e);
    e.power = tot * 0.5; const md = D.vassalChance(G, e);
    e.power = tot * 0.74; const lo = D.vassalChance(G, e);
    ck('vassal chance falls as the target gets stronger (0.2x / 0.5x / 0.74x)', hi > md && md > lo, [hi, md, lo].map(v => Math.round(v * 100) + '%').join(' / '));
    D.setRng(() => 0.999);   /* 必ず拒否される */
    e.power = tot * 0.3; G.food = 500;
    G.pending = [{ kind: 'opp_dip', title: 't', targets: [e.id], choices: [{ label: 'v', special: 'vassal', target: e.id }] }];
    D.choose(G, 0);
    const d = G.pending[0];
    ck('refusal offers conquest', !!d && d.choices[0].special === 'conquer' && d.choices[1].label === '今は見逃す');
    const prov0 = G.prov, eprov = e.prov;
    D.choose(G, 0);
    const b = G.pending[0];
    ck('conquest opens a battle in conquer mode', b && b.kind === 'battle' && b.mode === 'conquer');
    b.adv = 10; b.rounds = [{}, {}];
    D.setRng(D.mulberry32(3));
    D.battleRound(G, 'hold');
    ck('winning the conquest destroys the house and annexes all its provinces', e.state === 'dead' && G.prov === prov0 + eprov, 'prov ' + prov0 + '->' + G.prov + ' (+' + eprov + ')');
  }

  /* §14 受け入れ基準 */
  const res = {};
  for (const s of ['good', 'idle', 'sloppy', 'aidonly']){
    res[s] = D.STAGES.map((st, si) => st.allies.map(k => ({ k, r: summarize(si, k, s, N) })));
  }
  res.good.forEach((row, si) => row.forEach(({ k, r }) => {
    ck('good play unifies within limit: s' + (si + 1) + ' ' + k, r.unify / N >= 0.95, Math.round(r.unify / N * 100) + '% median ' + r.q(0.5) + '季');
  }));
  ck('idle play never unifies (all stages)', res.idle.every(row => row.every(x => x.r.unify === 0)));
  ck('sloppy play never unifies on stage 3', res.sloppy[2].every(x => x.r.unify === 0));
  /* 武力以外の方針でも普通に遊べば統一できる（2026-11-29 の調整） */
  for (const s of ['dipmed', 'ecomed']){
    const rates = D.STAGES.map((st, si) => st.allies.map(k => summarize(si, k, s, N).unify / N));
    const avg = rates.flat().reduce((a, b) => a + b, 0) / 9;
    ck(s + ': non-military policy averages >= 70% unify for a 60%-correct player', avg >= 0.7, Math.round(avg * 100) + '%');
  }
  ck('aid-only play never unifies', res.aidonly.every(row => row.every(x => x.r.unify === 0)));

  /* 陶晴賢：条件を満たせば必ず謀反、対策で防げる */
  const runTo = (G, until, onDecision) => { let g = 0; while (!G.result && G.turn < until && g++ < 3000){ if (G.pending.length) onDecision(G, G.pending[0]); else D.advance(G); } };
  const pickBy = (G, d, pred) => { if (d.kind === 'battle'){ if (d.outcome) D.closeBattle(G); else D.battleRound(G, null); return; } let i = d.choices.findIndex(c => pred(c) && !c.disabled && D.canAfford(G, c.need)); if (i < 0) i = d.choices.findIndex(c => !c.disabled && D.canAfford(G, c.need)); if (d.kind === 'battle'){ if (d.outcome) D.closeBattle(G); else D.battleRound(G, null); return; } D.choose(G, i); };
  {
    let fired = 0;
    for (let i = 0; i < 20; i++){
      D.setRng(D.mulberry32(500 + i));
      const G = D.newGame(2, 'harukata', 'mil');
      G.trust = 20;
      runTo(G, 96, (G, d) => {
        if (d.title === '謀反') fired++;
        pickBy(G, d, c => c.special === 'reqng' || c.label === '静観する' || c.label === '断る' || c.label === '監視をつける' || c.special === 'rebel' || c.label === '見送る');
        G.trust = Math.min(G.trust, 20);
      });
    }
    ck('harukata rebels when distrusted (every run)', fired === 20, fired + '/20');
  }
  {
    let rebels = 0;
    for (let i = 0; i < 20; i++){
      D.setRng(D.mulberry32(600 + i));
      const G = D.newGame(2, 'harukata', 'mil');
      runTo(G, 96, (G, d) => pickBy(G, d, c => c.special === 'reqok' || c.special === 'marry' || c.special === 'persuade' || /歓待|信じる|金で報いる/.test(c.label) || c.special === 'attack' || c.special === 'vassal'));
      if (G.allyLeft === 'rebel') rebels++;
    }
    ck('harukata never rebels with trust/marriage/banquets', rebels === 0, rebels + '/20');
  }
  {
    D.setRng(D.mulberry32(77));
    const G = D.newGame(2, 'harukata', 'mil');
    G.married = true; G.betray = 100; G.trust = 10; G.turn = 20;
    G.pending = []; D.advance(G);
    const d = G.pending.find(x => x.title === '謀反');
    ck('married: rebellion is talked down (meter back to 25)', !!d && d.choices[0].special === 'persuade' && (G.pending = [d], D.choose(G, 0), G.betray === 25 && G.allyActive));
  }
  /* 伊達政宗：55%経過・信頼55未満・未婚で必ず独立、対策で防げる */
  {
    let fired = 0, retained = 0, marriedFire = 0;
    for (let i = 0; i < 20; i++){
      D.setRng(D.mulberry32(700 + i));
      const G = D.newGame(1, 'masamune', 'mil');
      let seen = false;
      runTo(G, 72, (G, d) => { if (d.title === '独眼竜の独立'){ seen = true; } pickBy(G, d, c => c.special === 'masamune' || c.label === '断る' || c.label === '見送る' || c.label === '使者を追い返す' || c.special === 'nonagg'); G.trust = Math.min(G.trust, 40); });
      if (seen || G.result && G.turn < 40) fired++;
      D.setRng(D.mulberry32(700 + i));
      const H = D.newGame(1, 'masamune', 'mil');
      let kept = true;
      runTo(H, 72, (H, d) => pickBy(H, d, c => /繋ぎ止める/.test(c.label) || c.label === '断る' || c.special === 'attack' || c.special === 'vassal'));
      if (H.allyLeft !== 'rebel') retained++;
      D.setRng(D.mulberry32(700 + i));
      const M = D.newGame(1, 'masamune', 'mil');
      runTo(M, 72, (M, d) => { if (d.title === '独眼竜の独立') marriedFire++; pickBy(M, d, c => c.special === 'marry' || c.special === 'attack' || c.special === 'vassal'); M.trust = Math.min(M.trust, 50); });
    }
    ck('masamune declares independence when distrusted (every run reaching 55%)', fired === 20, fired + '/20');
    ck('masamune can be retained with gold and rank', retained === 20, retained + '/20');
    ck('masamune never leaves once married', marriedFire === 0, marriedFire);
  }

  console.log(fails ? 'LOGIC: ' + fails + ' FAIL' : 'LOGIC: ALL PASS');
  if (fails) process.exitCode = 1;
}
