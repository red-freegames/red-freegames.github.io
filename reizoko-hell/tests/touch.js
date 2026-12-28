// node reizoko-hell/tests/touch.js [出力先] … スマホ・タブレット・PC・Xアプリの大きさで、ねらった場所に文字が置けるか。指をはなす瞬間のずれも入れる
const { chromium } = require('playwright'), path = require('path'); const out = process.argv[2];
const DEV = [['スマホ小', 320, 568, 1], ['iPhone', 390, 664, 1], ['Xアプリ', 393, 560, 1, 59], ['Android', 412, 780, 1], ['スマホ横', 740, 360, 1], ['iPad縦', 768, 1024, 1], ['iPad横', 1180, 820, 1], ['PC', 1280, 720, 0]], WORDS = ['BUG', 'TIGER', 'MOUNTAIN', 'REVOLUTION'];
let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
(async () => { const b = await chromium.launch();
  await Promise.all(DEV.map(async ([nm, w, h, touch, top], di) => { try {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch }), p = await c.newPage(); p.on('pageerror', e => ok(0, nm + ' ' + e.message)); await p.route(/^http/, r => r.abort()); await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test');
    const s = await c.newCDPSession(p); if (top) await s.send('Emulation.setSafeAreaInsetsOverride', { insets: { top } }); await p.waitForTimeout(300);
    const touchEv = (type, pts) => s.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints: pts });
    const T = (type, x, y) => touch ? touchEv(type, type === 'End' ? [] : [{ x, y, id: 1 }]) : type === 'Start' ? p.mouse.move(x, y).then(() => p.mouse.down()) : type === 'Move' ? p.mouse.move(x, y) : p.mouse.up();
    const set = async word => { await p.evaluate(w => { TT.start(-1, 3); TT.force(w); window.__m = null; const g = TT.G; g.play = m => { window.__m = m; return { t: 'no', from: g.word, to: g.word, m }; }; }, word); await p.waitForTimeout(260); };
    const slot = ch => p.evaluate(ch => { const i = TT.hand.findIndex(h => h.c !== ch); return { x: TT.slotX(i), y: TT.slotY(), c: TT.hand[i].c, x2: TT.slotX((i + 1) % TT.hand.length) }; }, ch);
    const see = (kind, i) => p.evaluate(({ kind, i }) => { const l = TT.ls; return [kind === 'sw' ? l[i].x : (l[i - 1].x + l[i].x) / 2, TT.wy]; }, { kind, i }), got = () => p.waitForTimeout(20).then(() => p.evaluate(() => window.__m)), held = () => p.evaluate(() => TT.held);
    const lift = touch ? await p.evaluate(() => TT.LS * .75) : 0; let k = di * 7, n = 0;
    const carry = async (H, kind, i, jit) => { let x = H.x, y = H.y; await T('Start', x, y); for (let r = 0; r < 2; r++) { const [tx, ty] = await see(kind, i); for (let j = 1; j <= 3; j++) await T('Move', x + (tx - x) * j / 3, y + (ty + lift - y) * j / 3); x = tx; y = ty + lift; await p.waitForTimeout(110); } if (jit) { await T('Move', x + jit / 2, y + 1); await T('Move', x + jit, y + 3); } return [x, y]; };
    for (const word of WORDS) for (const [z, tap] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { k += 5; const N = word.length, kind = z ? 'in' : 'sw', i = z ? 1 + k % (N - 1) : k % N; await set(word); const H = await slot(word[i]);
      if (tap) { await T('Start', H.x, H.y); await T('End'); await p.waitForTimeout(180); const [x, y] = await see(kind, i); await T('Start', x, y); await T('End'); }
      else { const cw = await p.evaluate(n => TT.cellW(n), N); await carry(H, kind, i, (touch ? 1 : 0) * (k % 2 ? 1 : -1) * Math.min(10, .35 * cw)); await T('End'); }
      const m = await got(); n++; ok(m && m.k === kind && m.i === i && m.c === H.c, `${nm} ${tap ? 'タップ' : '運ぶ'} ${word} ${kind}${i}→${m ? m.k + m.i : 'なし'}`); }
    // おなじ文字の上：何も起きず、減点もない
    await set('TIGER'); await p.evaluate(() => { TT.hand[0].c = 'G'; }); let H = { x: await p.evaluate(() => TT.slotX(0)), y: await p.evaluate(() => TT.slotY()) }; await carry(H, 'sw', 2, 0); await T('End'); ok(!await got(), nm + ' おなじ文字');
    // 少し持ち上げてはなしただけなら、置かない
    await set('TIGER'); H = await slot('T'); await T('Start', H.x, H.y); await T('Move', H.x, H.y - 60); await T('Move', H.x, await p.evaluate(l => TT.tray - 12 + l, lift)); await T('End'); ok(!await got(), nm + ' はなしただけ');
    if (touch) {
      // 運んでいる間に、べつの指が手札にふれても、持っている文字は変わらない
      await set('TIGER'); H = await slot('E'); let [x, y] = await carry(H, 'sw', 3, 0); await touchEv('Start', [{ x, y, id: 1 }, { x: H.x2, y: H.y, id: 2 }]); await touchEv('Move', [{ x, y, id: 1 }, { x: H.x2 + 3, y: H.y, id: 2 }]); await touchEv('End', [{ x, y, id: 1 }]); await p.waitForTimeout(90); await T('End'); let m = await got(); ok(m && m.c === H.c && m.k === 'sw' && m.i === 3, nm + ' 2本指 ' + JSON.stringify(m));
      // 途中で操作を取られても、持ったまま。押して置ける
      await set('TIGER'); H = await slot('E'); await carry(H, 'sw', 3, 0); await touchEv('Cancel', []); await p.waitForTimeout(200); ok(await held() === H.c, nm + ' 横取り'); [x, y] = await see('sw', 3); await T('Start', x, y); await T('End'); m = await got(); ok(m && m.k === 'sw' && m.i === 3, nm + ' 横取りのあと');
      // ふるえた軽いタップでも選べる
      await set('TIGER'); H = await slot('E'); await T('Start', H.x, H.y); await T('Move', H.x + 9, H.y - 8); await T('End'); ok(await held() === H.c, nm + ' ふるえたタップ');
    }
    // 開いたあとで画面の大きさが変わっても、見える場所と当たりが合う
    await p.setViewportSize({ width: w, height: h - 40 }); await set('TIGER'); H = await slot('G'); await carry(H, 'sw', 2, 0); if (out) await p.screenshot({ path: `${out}/touch-${di}.png` }); await T('End'); const m = await got(); ok(m && m.k === 'sw' && m.i === 2, nm + ' 大きさの変化');
  } catch (e) { ok(0, nm + ' ' + e.message.split('\n')[0]); } }));
  await b.close(); console.log(ng ? 'NG ' + ng : 'OK'); process.exit(ng ? 1 : 0); })();
