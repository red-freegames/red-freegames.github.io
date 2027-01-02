// 動作テスト：node emo-damage/tests/play.js [スクショを置くフォルダ]
const{chromium}=require('playwright'),path=require('path'),fs=require('fs');
const OUT=process.argv[2],URL_='file://'+path.join(__dirname,'../index.html')+'#test';let bad=0;if(OUT)fs.mkdirSync(OUT,{recursive:true});
const ok=(c,m)=>{if(!c){bad++;console.log('NG',m)}};
// kb は、キーボードが出ているときの見えている高さ
const SIZES=[['phone',390,844,1,430],['se',375,667,1,330],['mini',320,568,1,270],['land',844,390,1],['pc',1280,800,0],['tablet',820,1180,1,760],['wide',1000,560,0]];
const ans=()=>TT.state.items[TT.state.idx].answer;
(async()=>{const b=await chromium.launch();
const open=async(w,h,touch,calm)=>{const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:calm?'reduce':'no-preference',hasTouch:!!touch,isMobile:!!touch});await c.route(/^https?:/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>ok(0,w+'x'+h+' '+e.message));await p.clock.install();await p.goto(URL_);await p.clock.runFor(200);return p};
const wide=(p,t)=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.pane,#title,.ov>div')].every(e=>e.scrollWidth<=e.clientWidth+1)).then(v=>ok(v,t+' 横はみ出し'));
const go=async(p,act,ms=900)=>{await act();await p.clock.runFor(ms)};
// データと判定・出題・ダメージ
const logic=async()=>{const p=await open(390,844,1,1);const e=await p.evaluate(()=>{const o=[],I=TT.ITEMS;if(I.length!==198)o.push('問題数'+I.length);
  for(const i of I){for(const f of[i.answer,i.reading,i.hint,...(i.aliases||[])].filter(Boolean))if(!TT.isCorrect(i,f))o.push('不受理 '+f);if(!TT.CATM[i.cat])o.push('絵がない '+i.cat);if(!/^[^○]/.test(TT.hintOf(i)))o.push('ヒント '+i.answer)}
  const find=s=>I.find(i=>i.answer.includes(s));for(const[a,l]of[['白戸',['しらとけ','白戸家','シラトケ']],['五郎丸',['ごろうまる','ゴローマル']],['野ブタ',['のぶた','ノブタ','野ブタ']],['花より男子',['花男','はなだん']],['GTO',['ＧＴＯ','gto','じーてぃーおー']]]){const i=find(a);if(!i)o.push('ない '+a);else for(const x of l)if(!TT.isCorrect(i,x))o.push('不受理 '+a+' '+x)}
  const M=['流行語','CM','ドラマ','歌','携帯・ネット','バラエティ'];for(let n=0;n<3000;n++){const q=TT.pickItems(),c={},t={};if(q.length!==10||new Set(q).size!==10)o.push('10問でない');q.forEach(i=>{c[i.cat]=(c[i.cat]||0)+1;[].concat(i.theme||[]).forEach(x=>t[x]=(t[x]||0)+1)});if(M.some(m=>!c[m]))o.push('本命なし');if(Object.entries(c).some(([k,v])=>v>(M.includes(k)?2:1)))o.push('カテゴリ過多');if(Object.values(t).some(v=>v>1))o.push('theme重複')}
  const D=(...a)=>TT.calcDamage(...a).total;if([D(1,2,0,0),D(1,5,0,0),D(1,9,0,0),D(1,14,0,0),D(1,19,0,0),D(1,19,1,0),D(1,19,0,9),D(0,20,0,0,1),D(0,20,0,0,0)].join()!=='130,123,113,103,95,75,105,25,35')o.push('ダメージ');
  for(const[v,t]of[[1120,'平成を彷徨う亡霊'],[1119,'放課後から帰れない亡霊'],[999,'平成の夕焼けに焼かれた人'],[849,'思い出の引き出し全開の人'],[679,'平成をときどき思い出す人'],[499,'平成の引き出しが固い人'],[349,'令和に順応した生存者']])if(TT.RANK.find(r=>v>=r[0])[2]!==t)o.push('称号'+v);
  const x=document.body.innerText;for(const s of['平成1桁生まれ、集合','全部、答えてもらいます','亡霊として最後まで','死因候補'])if(x.includes(s))o.push('消した文言 '+s);return[...new Set(o)]});ok(!e.length,'ロジック '+e.slice(0,9))};
const play=async([nm,w,h,touch,kb])=>{const p=await open(w,h,touch,nm!=='phone'),shot=async n=>OUT&&p.screenshot({path:`${OUT}/${nm}-${n}.png`});
  await shot('title');await wide(p,nm+' title');ok(await p.evaluate(()=>{const f=document.querySelector('#title .fv').getBoundingClientRect(),a=document.getElementById('adT').getBoundingClientRect(),t=document.querySelector('h1').getBoundingClientRect(),c=document.querySelector('.card').getBoundingClientRect();return f.height<=innerHeight+1&&a.top>=innerHeight-1&&(c.left>0||t.bottom<=c.top)}),nm+' タイトルが1画面に収まらない');
  ok(await p.evaluate(()=>{const a=document.getElementById('fx'),r=a.getBoundingClientRect();return a.href==='https://x.com/red_freegames'&&r.height>=40&&r.bottom<=innerHeight+1}),nm+' 新作をXで受け取る');
  await p.click('#list');ok(await p.evaluate(()=>document.querySelectorAll('.tl .no').length===7),nm+' はじめは称号を伏せる');await wide(p,nm+' 称号');await shot('list');await p.click('#dc');
  await go(p,()=>p.click('#go'),300);ok(await p.evaluate(()=>document.activeElement.id==='answerInput'),nm+' フォーカス');await shot('q');
  // 全問題で、問題・ヒント・まちがい表示がパネルに収まるか（キーボードあり・なし）
  for(const H of kb?[h,kb]:[h]){await p.setViewportSize({width:w,height:H});await p.clock.runFor(120);const o=await p.evaluate(H=>{const o=[],P=document.getElementById('play');const keep=document.querySelector('.clue').textContent;for(const i of TT.ITEMS){const c=document.querySelector('.clue');c.textContent=i.clue;c.className='clue'+(i.clue.length>36?' long':'');document.getElementById('hintLine').innerHTML=`${i.year}年ごろ・${i.cat}<b>「${TT.hintOf(i)}」</b>`;TT.fit();const d=P.scrollHeight-P.clientHeight;if(d>(H<300?16:1))/* 幅320の端末でヒントも出したときだけ、少しのスクロールは許す */o.push(d+i.clue.slice(0,12));if(P.scrollWidth>P.clientWidth)o.push('横'+i.clue)}document.querySelector('.clue').textContent=keep;document.getElementById('hintLine').innerHTML='';TT.fit();return o},H);ok(!o.length,`${nm} ${H} 問題が収まらない ${o.length}件 ${o.slice(0,4)}`)}
  if(kb){await p.click('#hintBtn');await p.fill('#answerInput','ちがうよ');await p.click('.submit-btn');await p.clock.runFor(300);await shot('kb');ok(await p.evaluate(()=>document.activeElement.id==='answerInput'),nm+' 誤答後のフォーカス')}
  await p.setViewportSize({width:w,height:h});await p.clock.runFor(100);
  for(let i=0;i<10;i++){if(i===2){await p.clock.runFor(20200)}else if(i===4)await p.click('#giveupBtn');else{await p.fill('#answerInput',await p.evaluate(ans));await p.press('#answerInput','Enter')}
    await p.clock.runFor(i===8?2600:900);ok(await p.evaluate(()=>{const n=document.getElementById('nextBtn');if(!n)return false;const r=n.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.height>=44}),nm+' 次へが見えない '+i);await wide(p,nm+' fb'+i);if([0,4,8].includes(i))await shot('a'+i);
    if(i===2)ok(/答えを見てしまった/.test(await p.innerText('.verdict')),nm+' 時間切れ');if(i===4)ok(/命拾い/.test(await p.innerText('.verdict')),nm+' 思い出せない');if(i===9)ok(/結果を見る/.test(await p.innerText('#nextBtn'))&&/亡霊|致死/.test(await p.innerText('.verdict')),nm+' 最終問');await p.click('#nextBtn');await p.clock.runFor(60)}
  await p.clock.runFor(1500);await p.waitForTimeout(700);await shot('res');await wide(p,nm+' res');const r=await p.evaluate(()=>({t:TT.shareText(),s:TT.state.totalDamage,d:TT.state.deadAt,x:document.getElementById('ri').innerText,ad:document.getElementById('adR').hidden}));ok(r.d&&r.s>=1000&&/致命傷は『/.test(r.t)&&/致　命　傷/.test(r.x),nm+' 致死の結果');ok(r.ad,nm+' 結果の広告は未設定');
  await p.evaluate(()=>{const e=document.getElementById('res');e.scrollTop=e.scrollHeight});await p.clock.runFor(200);await shot('res2');
  if(nm==='phone'){await p.click('#copyBtn');await p.clock.runFor(200);ok(/コピーしました/.test(await p.innerText('#copiedMsg')),'コピー');await p.click('#sh');await p.clock.runFor(200);ok(await p.locator('#sheet img').count(),'シェア画像');await p.click('#dc');console.log(r.t)}
  await p.click('#again');await p.clock.runFor(200);ok(await p.evaluate(()=>TT.state.hp===1000&&TT.V.dead===0&&!TT.V.mem.length),nm+' 再挑戦');
  await p.click('#home');await p.clock.runFor(25000);ok(await p.evaluate(()=>!document.getElementById('title').hidden),nm+' HOME');
  // ぜんぶ思い出せない
  await p.click('#go');for(let i=0;i<10;i++){await p.click('#giveupBtn');await p.clock.runFor(500);await p.click('#nextBtn');await p.clock.runFor(50)}await p.clock.runFor(900);ok(await p.evaluate(()=>TT.state.totalDamage===250&&/令和に順応した生存者/.test(document.getElementById('ri').innerText)),nm+' 全部思い出せない');await p.click('#l2');ok(await p.evaluate(()=>document.querySelectorAll('.tl li:not(.no)').length===2),nm+' 取った称号が2つ');await shot('list2');await p.click('#dc');ok(await p.locator('#fx2').count()===1,nm+' 結果のXボタン');await shot('alive')};
await Promise.all([logic(),...SIZES.map(play)]);
await b.close();console.log(bad?bad+'件のNG':'すべてOK');process.exit(bad?1:0)})();
