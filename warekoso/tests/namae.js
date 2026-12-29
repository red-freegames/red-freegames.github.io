// 名前の欄：触るとキーボードが出て画面が縮む。そのときに欄が作り直されたり、見えない所へ動いたりしないこと。 node tests/namae.js
const open = require('./open.js'), ok = (n, v) => { console.log(v ? 'OK ' : 'NG ', n); if (!v) process.exitCode = 1; };
(async () => {
  for (const [w, h, kb] of process.argv[2] ? [process.argv[2].split(',').map(Number)] : [[390, 780, 320], [360, 640, 280], [390, 560, 250]]) {
    const { b, p, errs } = await open({ w, h, touch: 1 }), ev = s => p.evaluate(s), n = `${w}x${h} `; await ev(`T.SV.snd=false;document.querySelector('#boot').style.display='none';T.G.c=T.SV.c=T.fix(T.PRESETS[1].c);T.toEdit();[...document.querySelectorAll('.tab')].find(b=>b.textContent==='名乗り').click()`);
    for (const lab of ['名前', '二つ名']) {
      const q = `#ops input[aria-label="${lab}"]`; await p.locator(q).scrollIntoViewIfNeeded(); await ev(`window.I0=document.querySelector('${q}')`); await p.tap(q); await p.waitForTimeout(150);
      await p.setViewportSize({ width: w, height: h - kb }); await p.waitForTimeout(1200); /* キーボードが出た */
      if (process.argv[3] && lab === '名前') await p.screenshot({ path: process.argv[3] });
      const s = await ev(`(()=>{const i=document.querySelector('${q}'),r=i&&i.getBoundingClientRect(),e=r&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{same:i===I0,focus:document.activeElement===I0,top:r&&Math.round(r.top),bot:r&&Math.round(r.bottom),H:innerHeight,vis:e===i}})()`);
      ok(n + lab + ' 欄は同じまま、入力を続けられる ' + JSON.stringify(s), s.same && s.focus); ok(n + lab + ' キーボードの上に見えている', s.vis && s.top >= 0 && s.bot <= s.H);
      await p.keyboard.press('Control+A'); await p.keyboard.type(lab === '名前' ? '山田 太郎' : '風の人'); await p.keyboard.press('Enter'); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(900);
      ok(n + lab + ' 決めた名が入り、元の画面に戻る', await ev(`T.G.c.${lab === '名前' ? "name==='山田 太郎'" : "ep==='風の人'"}&&T.view.H===innerHeight&&document.querySelector('#go').getBoundingClientRect().bottom<=innerHeight+1&&document.querySelector('#go').offsetHeight>0`));
    }
    /* 名前から二つ名へ続けて触っても、途中で閉じない */
    await p.tap('#ops input[aria-label="名前"]'); await p.setViewportSize({ width: w, height: h - kb }); await p.waitForTimeout(700); await p.keyboard.type('あ'); await p.tap('#ops input[aria-label="二つ名"]'); await p.waitForTimeout(900); ok(n + '続けて二つ名を打てる', await ev('document.activeElement.getAttribute("aria-label")==="二つ名"')); /* iPhone：土台の高さは変わらず、見えている高さだけが変わる */
    await p.keyboard.press('Enter'); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(800); await p.tap('#ops input[aria-label="名前"]'); await ev(`window.I0=document.activeElement;window.Y0=I0.getBoundingClientRect().top;Object.defineProperty(window,'innerHeight',{value:${h - kb},configurable:true});for(let i=0;i<4;i++)dispatchEvent(new Event('resize'))`); await p.waitForTimeout(700); ok(n + 'iPhone式でも欄は動かず、入力が続く', await ev('document.activeElement===I0&&I0.isConnected&&Math.abs(I0.getBoundingClientRect().top-Y0)<1&&!document.body.classList.contains("kb")')); await ev('delete window.innerHeight');
    ok(n + 'エラーなし ' + errs.join('/'), !errs.length); await b.close();
  }
})();
