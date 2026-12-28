// 動作テスト：node tests/play.js [スクショを置くフォルダ]
const{chromium}=require('playwright'),path=require('path'),fs=require('fs');
const OUT=process.argv[2],URL_='file://'+path.join(__dirname,'../index.html')+'#test';let bad=0;
const ok=(c,m)=>{if(!c){bad++;console.log('NG',m)}};
const SIZES=[['phone',390,844,1],['se',375,667,1],['mini',320,568,1],['land',844,390,1],['pc',1280,800,0],['tablet',820,1180,1],['short',390,520,1],['wide',1000,560,0]];
(async()=>{const b=await chromium.launch();
const run=async([nm,w,h,touch])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:!!touch,isMobile:!!touch});await c.route(/^https?:/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>ok(0,nm+' '+e.message));await p.goto(URL_);await p.waitForTimeout(200);
  const shot=async n=>OUT&&p.screenshot({path:`${OUT}/${nm}-${n}.png`});
  const wide=async t=>ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.pane,#title,.ov>div')].every(e=>e.scrollWidth<=e.clientWidth+1)),nm+' 横はみ出し '+t);
  await shot('title');await wide('title');
  ok(await p.evaluate(()=>{const f=document.querySelector('#title .fv').getBoundingClientRect(),a=document.getElementById('adT');return f.height<=innerHeight+1&&(!a||a.getBoundingClientRect().top>=innerHeight-1)}),nm+' タイトルが1画面に収まらない');
  // 広告枠（TOP）：1画面目より下。そこまで送ったら音ボタンは隠れる
  ok(await p.evaluate(async()=>{const t=document.getElementById('title');if(!document.querySelector('#adT ins'))return false;t.scrollTop=9999;await new Promise(r=>setTimeout(r,120));const v=getComputedStyle(document.getElementById('mute')).visibility;t.scrollTop=0;await new Promise(r=>setTimeout(r,120));return v==='hidden'&&getComputedStyle(document.getElementById('mute')).visibility==='visible'}),nm+' TOP広告');
  if(nm==='phone'){// データ
    const e=await p.evaluate(()=>{const o=[];for(const g of TT.GEN){const c=[0,0,0,0];for(const q of TT.QUIZ[g.k]){c[q[0]]++;if(q.length!==4||new Set(q[2]).size!==4)o.push(q[1])}if(c.join()!=='0,10,20,10')o.push(g.k+c)}const s=new Set(Object.values(TT.QUIZ).flat().map(q=>q[1]));if(s.size!==240)o.push('重複');if(TT.REAL.length!==24)o.push('景色'+TT.REAL.length);for(let i=0;i<=100;i++)if(TT.rankOf(i)<0)o.push('称号'+i);return o});ok(!e.length,'データ '+e);}
  // 全問題を表示して、下のパネルに収まるか（問題・正解・はずれの3つの状態）
  await p.click('#go');
  const over=await p.evaluate(()=>{const P=document.getElementById('play'),o=[];const chk=(s,q)=>{const d=P.scrollHeight-P.clientHeight;if(d>1)o.push([s,d,q[1].slice(0,18)]);for(const e of[P,...P.querySelectorAll('.ch,.ans,.fb,.q,.exp')])if(e.scrollWidth>e.clientWidth+1)o.push([s+'横',e.scrollWidth-e.clientWidth,q[1].slice(0,18)])};const G=TT.G;const lg=l=>l.reduce((a,v,i)=>v.length>l[a].length?i:a,0),LR=lg(TT.REAL.map(r=>r.m)),LD=lg(TT.DOPA);/* いちばん長いひと言で確かめる */
    for(const g of TT.GEN)TT.QUIZ[g.k].forEach((q,i)=>{for(const s of['ok','ng']){G.i=0;G.qs[0]={g:g.k,i,lv:q[0],q:q[1],a:q[2][0],o:[...q[2]],e:q[3]};TT.V.real=[];TT.V.pop=[];G.right=0;G.rs[0]=LR;G.ds[0]=LD;TT.ask();if(s==='ok'){chk('問',q);const a=document.getElementById('idk').getBoundingClientRect(),b=document.querySelector('.ch[data-i="3"]').getBoundingClientRect();if(a.bottom>innerHeight||a.top-b.bottom>12)o.push(['知らないの位置',a.bottom,q[1].slice(0,18)])}TT.answer(s==='ok'?0:[1,2,3].sort((a,b)=>q[2][b].length-q[2][a].length)[0]);chk(s,q)}});return o});
  ok(!over.length,`${nm} パネルに収まらない ${over.length}件 ${JSON.stringify(over.sort((a,b)=>b[1]-a[1]).slice(0,8))}`);
  // 3通り通しで遊ぶ
  for(const how of['idk','mix','all']){await p.evaluate(()=>{TT.DB.seen={};TT.show('title')});await p.click('#go');const seen=[];
    for(let i=0;i<24;i++){if(i===5)ok(await p.evaluate(()=>!document.getElementById('adT').offsetWidth&&!document.getElementById('adR').offsetWidth),nm+' 遊んでいる間に広告枠');if(i===3||i===14)await wide(how+i);if(how==='mix'&&i===9){await p.waitForTimeout(700);await shot('q')}
      const n=await p.evaluate(({how,i})=>{const q=TT.G.qs[TT.G.i];return how==='all'||how==='mix'&&(i%4===0||i>3&&i<8||i%5===1)?q.o.indexOf(q.a):how==='mix'&&i%3===0?(q.o.indexOf(q.a)+1)%4:-1},{how,i});
      if(n<0)await p.click('#idk');else await p.click(`.ch[data-i="${n}"]`);if(how==='mix'&&(i===9||i===6)){await p.waitForTimeout(900);await shot('a'+i)}if(how!=='mix'&&i===12){await p.waitForTimeout(1200);await shot(how+'13')}
      await p.click('#next')}
    await p.waitForTimeout(1400);const r=await p.evaluate(()=>({p:TT.SH.p,n:TT.SH.name,t:TT.shareText(),v:TT.SH.v,g:TT.G.right}));if(nm==='phone')console.log(how,JSON.stringify(r));
    // 広告枠（リザルト）：いちばん下、ボタンから64px。重ならず、読むのは1度だけ
    const ad=await p.evaluate(()=>{const R=document.getElementById('res'),a=document.getElementById('adR'),b=document.querySelector('.bar'),q=e=>e.getBoundingClientRect();const pinned=Math.abs(q(b).bottom-innerHeight)<2;let hit=false;for(let y=0;y<=R.scrollHeight;y+=40){R.scrollTop=y;if(q(a).top<q(b).bottom-1)hit=true}const gap=q(a.lastElementChild).top-q(b).bottom,see=q(a.lastElementChild).top<innerHeight;R.scrollTop=0;return{pinned,hit,gap,see,n:a.querySelectorAll('ins').length,q:(window.adsbygoogle||[]).length,last:R.lastElementChild===a}});
    ok(ad.pinned&&!ad.hit&&ad.gap>=64&&ad.see&&ad.n===1&&ad.q===2&&ad.last,nm+' リザルト広告 '+JSON.stringify(ad));
    if(how==='idk')ok(r.p===0&&r.n==='森の賢者','全部知らない');if(how==='all')ok(r.p===100&&r.n==='人型アルゴリズム','全問正解');
    await wide('result');await shot(how+'-res');if(nm==='phone'&&how==='mix'){await p.click('#radar g[data-g="1"]');await p.waitForTimeout(700);ok(await p.evaluate(()=>document.getElementById('dt1').open),'グラフのラベルから開く');await shot('mix-res2');await p.evaluate(()=>{document.getElementById('res').scrollTop=9999});await shot('mix-res3')}
    if(OUT&&nm==='phone')fs.writeFileSync(`${OUT}/card-${how}.png`,Buffer.from((await p.evaluate(()=>TT.card(TT.SH).toDataURL())).split(',')[1],'base64'))}
  // 一覧・保存・シェア・音
  await p.click('#l2');await shot('list');await wide('list');await p.keyboard.press('Escape');ok(!await p.$('#sheet'),'Escで閉じる');
  await p.evaluate(()=>{window.open=()=>null;Object.defineProperty(navigator,'canShare',{value:()=>false,configurable:true})});await p.click('#sh');await p.waitForSelector('#sheet img');await wide('sheet');ok((await p.getAttribute('#sheet a','href')).startsWith('https://x.com/intent/post?text='),'シェアのリンク');await shot('sheet');await p.click('#dc');
  ok(await p.getAttribute('#ri .two a','href')==='https://red-freegames.github.io/',nm+' 結果の「他のゲームを見る」');await p.click('#hm');ok(await p.isVisible('#go')&&await p.isVisible('#title .two a'),nm+' 結果からHOME');
  await p.click('#mute');await p.reload();ok(await p.textContent('#mute')==='音 OFF'&&await p.evaluate(()=>TT.DB.lo===0&&TT.DB.hi===100&&TT.DB.n===3),nm+' 保存');
  // 10回目まで、同じ問題が出ない。同じ回に、同じテーマが出ない
  if(nm==='phone')ok(await p.evaluate(()=>{for(let z=0;z<12;z++){TT.DB.seen={};const s=new Set();let n=0;for(let r=0;r<10;r++){TT.newRun();const th=TT.G.qs.flatMap(q=>TT.themes(TT.QUIZ[q.g][q.i]));if(new Set(th).size!==th.length)return false;for(let i=0;i<24;i++){TT.G.i=i;TT.ask();const q=TT.G.qs[i];s.add(q.g+q.i);n++}}const a=s.size;TT.newRun();if(!(a===240&&TT.G.qs.length===24&&new Set(TT.G.qs.map(q=>q.g+q.i)).size===24))return false}return true}),'10回で240問・テーマのかぶりなし');
  // キーボード
  if(nm==='pc'){await p.evaluate(()=>TT.show('title'));await p.focus('#go');await p.keyboard.press('Enter');await p.keyboard.press('5');ok(await p.evaluate(()=>TT.G.st==='fb'&&TT.G.idk===1),'5で知らない');await p.keyboard.press('Enter');ok(await p.evaluate(()=>TT.G.i===1&&TT.G.st==='ask'),'Enterで次へ');await p.click('#home');ok(await p.isVisible('#go'),'HOME')}
  await c.close()};
// 4つずつ並べて動かす
const Q=[...SIZES];await Promise.all([0,1,2,3].map(async()=>{while(Q.length)await run(Q.shift())}));
await b.close();console.log(bad?`NG ${bad}件`:'すべてOK');process.exit(bad?1:0)})();
