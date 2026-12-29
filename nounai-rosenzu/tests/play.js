// 画面の通し確認：node nounai-rosenzu/tests/play.js [スクショの保存先]
const{chromium}=require('playwright'),path=require('path'),out=process.argv[2];
const SZ={phone:[390,844,1],short:[375,560,1],small:[320,568,1],land:[740,360,1],pc:[1280,720,0]};
(async()=>{const b=await chromium.launch();let ng=0;const bad=m=>{ng++;console.log('NG',m)};
await Promise.all(Object.entries(SZ).map(async([n,[w,h,t]])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:!!t,isMobile:!!t,deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>bad(n+' '+e.message));
 await p.route(u=>/googlesyndication|firebasedatabase/.test(u.host),r=>r.abort());await p.goto('file://'+path.join(__dirname,'../index.html')+'#test');await p.waitForTimeout(500);
 const shot=async k=>{if(out)await p.screenshot({path:out+'/'+n+'-'+k+'.png'})},over=async k=>{const o=await p.evaluate(()=>{const r=[];for(const e of document.querySelectorAll('#hud *,#pan *,#finp *,#title .pg *'))if(e.offsetWidth&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1||(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+1)))r.push(e.tagName+':'+e.textContent.slice(0,20));const no=document.getElementById('no'),t=document.createRange();t.selectNodeContents(no);if(no.offsetWidth&&no.textContent&&t.getBoundingClientRect().right>document.getElementById('clk').getBoundingClientRect().left)r.push('時計と重なる');return r});if(o.length)bad(n+' '+k+' はみ出し '+o.slice(0,4))};
 const tap=s=>t?p.tap(s):p.click(s);
 await shot('title');await over('title');await tap('#bD');await shot('ready');
 for(let i=0;i<5;i++){await tap('#go');await p.waitForTimeout(1500);await shot('dep'+i);{const o=await p.evaluate(()=>[...document.querySelectorAll('#dep p')].some(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth));if(o)bad(n+' 演出のはみ出し')}await p.waitForFunction(()=>TT.mode==='play');if((await p.evaluate(()=>TT.now()-TT.S.t0))>400)bad(n+' 計測の開始がおそい');
  if(i===4)await p.evaluate(()=>{});
  // 最速の行き方を、画面のボタンだけでたどる
  const route=await p.evaluate(()=>TT.E.path(TT.E.from(TT.S.q[0]),TT.S.q[1]));await p.waitForTimeout(i?80:500);await shot('q'+i+'a');await over('q'+i+'a');
  if(i===2){const l=route[0];await tap('[data-l="'+l.line+'"]');await tap('.st button');await tap('.sgn button:not(.gv)');if(await p.evaluate(()=>TT.S.legs.length||TT.S.cur!==TT.S.q[0]))bad('1つもどる')}
  if(i===3){await tap('.gv');await tap('#dY')}else for(const[j,l]of route.entries()){if(await p.evaluate(()=>TT.E.NL)===l.line)await tap('[data-w="'+l.to+'"]');else{await tap('[data-l="'+l.line+'"]');if(j<2){await p.waitForTimeout(60);await shot('q'+i+'b'+j)}await over('q'+i+'b'+j);await tap('[data-k="'+l.to+'"]')}}
  if(i===1){await p.waitForTimeout(2300);await shot('race')}
  await tap('#skip');await p.waitForTimeout(400);await shot('res'+i);await over('res'+i);const o=await p.evaluate(()=>TT.R.log[TT.R.log.length-1]);if(i!==3&&(o.my!==o.bs||o.mv||o.df!==o.th||o.th>9))bad(n+' 最速とちがう '+JSON.stringify(o));if(i===3&&o.df!==2400)bad('降参');await tap('#nx')}
 await p.waitForTimeout(100);await shot('fin');await over('fin');if(await p.evaluate(()=>{const a=(window.adsbygoogle||[]).length,i=document.getElementById('rfg-ad-ins2');return a!==2||i.getBoundingClientRect().top<document.getElementById('finp').getBoundingClientRect().bottom}))bad(n+' 広告の枠');await tap('#tp');if(!/結果を見る/.test(await p.textContent('#bD')))bad(n+' 1日1回にならない');
 // 途中で開き直しても、同じ区間の時計がつづく
 await tap('#bF');await p.evaluate(()=>{const d=Math.floor((Date.now()+324e5)/864e5);TT.sv.day[d]={log:[],t0:Date.now()-20000};localStorage.setItem('nounai-rosenzu-2',JSON.stringify(TT.sv))});await p.reload();await p.waitForTimeout(300);await tap('#bD');const th=await p.textContent('#clk');if(!/^2\d\.\d秒/.test(th))bad(n+' つづきの時計 '+th);await p.evaluate(()=>{TT.S.t0-=36e5});await p.waitForTimeout(300);if((await p.evaluate(()=>TT.mode+TT.R.log.length+document.getElementById('clk').textContent))!=='play0300.0秒')bad(n+' 1時間後に勝手に終わる');
 await c.close();console.log('ok',n)}));await b.close();console.log(ng?'失敗 '+ng:'すべてOK');process.exit(ng?1:0)})();
