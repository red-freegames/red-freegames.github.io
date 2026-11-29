// node tests/maker-smoke.js [出力先の接頭辞]
// ブラウザで「問題を作る → 作者チェック → シェアURL → そのURLで挑戦」を通し、エラーが出ないことを確かめる。
// 接頭辞を渡すと各画面のスクリーンショットも保存する
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2];
(async () => {
  const shot = async (p, name) => { if (out) await p.screenshot({ path: out + '-' + name + '.png' }); };
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.route(/googlesyndication|googletagmanager/, r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.waitForTimeout(600);
  const results = [];
  const check = (ok, msg) => { results.push(ok); console.log((ok ? '  ok   ' : '  FAIL ') + msg); };

  // 1) 白紙から：マウスで出入口・道路・塗り・線路
  await p.click('#goMaker'); await p.waitForTimeout(200);
  await shot(p, 'maker');
  await p.click('[data-sz="0"]'); await p.waitForTimeout(300);
  await shot(p, 'tut1');
  const tut = () => p.evaluate(() => __JH_UI__.ed.tut);
  check(await tut() === 0 && await p.evaluate(() => document.getElementById('edCoach').classList.contains('on')), 'チュートリアルが始まる');
  const cam = await p.evaluate(() => ({ ...__JH_UI__.cam }));
  const at = (x, y) => [cam.x + (x + 0.5) * 32 * cam.z, cam.y + (y + 0.5) * 32 * cam.z];
  const drag = async (a, z, steps = 10) => { await p.mouse.move(...at(...a)); await p.mouse.down(); await p.mouse.move(...at(...z), { steps }); await p.mouse.up(); await p.waitForTimeout(120); };
  await p.keyboard.press('8');                       // 出入口
  await drag([0, 8], [0, 12]); await drag([29, 6], [29, 11]);
  await p.waitForTimeout(400); const t1 = await tut();
  await p.keyboard.press('1');                       // 道路
  await drag([0, 10], [29, 10], 20); await drag([14, 10], [14, 19], 10);
  await p.waitForTimeout(400); const t2 = await tut(); await shot(p, 'tut3');
  await p.keyboard.press('4');                       // 川
  await drag([20, 0], [20, 19], 20);
  await p.keyboard.press('7');                       // 線路（横）
  await p.mouse.click(...at(5, 15)); await p.waitForTimeout(100);
  await p.keyboard.press('3');                       // 建物
  await drag([3, 3], [10, 3]);
  await p.click('#eFlowNew'); await p.waitForTimeout(100); await p.selectOption('[data-ffrom="0"]', '0'); await p.waitForTimeout(100); await p.selectOption('[data-fto="0"]', '1'); await p.waitForTimeout(100);
  await p.waitForTimeout(400); const t3 = await tut();
  check(t1 === 1 && t2 === 2 && t3 >= 3, `チュートリアルが自動で進む（${t1}→${t2}→${t3}）`);
  await p.fill('#eName', 'テストの街');
  await p.waitForTimeout(1500);
  await shot(p, 'editor');
  const st1 = await p.evaluate(() => { const U = __JH_UI__, q = U.edPuzzle(); return { fl: JSON.stringify(q.f), ports: q.p.length, flows: q.f.length, rails: q.r.length, road: [...q.l].filter(c => c !== '0').length, bridge: q.g[10 * 30 + 20] === '~' && q.l[10 * 30 + 20] !== '0', name: q.n }; });
  check(st1.fl === '[[0,1,30]]' && st1.ports === 2 && st1.flows === 1 && st1.rails === 1 && st1.road > 35 && st1.bridge && st1.name === 'テストの街', `エディタの操作（出入口${st1.ports}・流れ${st1.flows}・線路${st1.rails}・道${st1.road}マス・橋${st1.bridge}）`);
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await p.waitForTimeout(100);
  const und = await p.evaluate(() => __JH_UI__.edPuzzle().f.length);
  check(und === 0, '戻す（Ctrl+Z）で直前の操作が消える');

  // 2) ステージ1を下敷きに作り、作者チェックで解いてシェア
  await p.evaluate(() => { const U = __JH_UI__, J = __JH__; const q = J.stageToPuzzle(J.STAGES[0]); q.n = '駅前テスト'; q.a = 'テスト'; q.c = '解けるかな'; U.openEditor(q); });
  await p.waitForTimeout(400);
  await p.click('#eCheck'); await p.waitForTimeout(3000);
  await shot(p, 'check-brief');
  check(await p.evaluate(() => __JH_UI__.ui.mode === 'check' && __JH_UI__.ui.phase === 'build'), '作者チェックで遊べる状態になる');
  await p.click('#goBuild');
  await p.evaluate(() => {
    const U = __JH_UI__, J = __JH__, tiles = []; for (let x = 15; x <= 29; x++) tiles.push(J.idx(x, 14));
    const r = J.commitPath(U.ui.net, tiles); U.ui.used += r.cost; U.startTest(); U.finishTest(true);
  });
  await p.waitForTimeout(300);
  await shot(p, 'check-result');
  const ok = await p.evaluate(() => { const d = __JH_UI__.drafts.get()[0]; return d && d.ok && d.ok.cb; });
  check(!!ok, `作者チェック合格で記録が残る（${ok}万円）`);
  await p.click('#rShare'); await p.waitForTimeout(800);
  await shot(p, 'share');
  const url = await p.evaluate(() => document.querySelector('.urlbox') && document.querySelector('.urlbox').textContent);
  check(!!url && /\?c=z[A-Za-z0-9_-]+$/.test(url) && url.length < 1200, `シェアURLができる（${url ? url.length : 0}文字）`);

  // 3) そのURLを別のページで開いて挑戦
  const q = await b.newPage({ viewport: { width: 1440, height: 860 } });
  q.on('pageerror', e => errs.push(e.message));
  await q.route(/googlesyndication|googletagmanager/, r => r.abort());
  await q.goto('file://' + path.resolve(__dirname, '../index.html') + url.slice(url.indexOf('?')));
  await q.waitForTimeout(3000);
  if (out) await q.screenshot({ path: out + '-chal-brief.png' });
  const ch = await q.evaluate(() => { const U = __JH_UI__; return { mode: U.ui.mode, name: U.ui.st && U.ui.st.name, cb: U.ui.st && U.ui.st.cb }; });
  check(ch.mode === 'chal' && ch.name === '駅前テスト' && ch.cb === ok, `URLから挑戦状が開く（${ch.name}・作者の記録${ch.cb}）`);
  await q.click('#goBuild');
  await q.evaluate(() => { const U = __JH_UI__; U.startTest(); U.finishTest(true); });
  await q.waitForTimeout(300);
  if (out) await q.screenshot({ path: out + '-chal-result.png' });
  check(await q.evaluate(() => !!document.querySelector('.verdict') && __JH__.STAGES.length === 10), '挑戦状の結果画面まで到達');
  // 壊れたURL
  await q.goto('file://' + path.resolve(__dirname, '../index.html') + '?c=zAAAAAAAAAAAAAAAA');
  await q.waitForTimeout(800);
  check(await q.evaluate(() => !!document.querySelector('.hint.err')), '壊れたURLはエラーを表示する');
  if (out) await q.screenshot({ path: out + '-chal-bad.png' });

  await b.close();
  const bad = errs.filter(e => !/ERR_FAILED/.test(e));
  check(!bad.length, bad.length ? 'エラー: ' + bad.join(' / ') : 'ページエラーなし');
  process.exit(results.every(Boolean) ? 0 : 1);
})();
