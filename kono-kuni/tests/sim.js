// 計算の検査：node kono-kuni/tests/sim.js  いろいろな配り方と手の選び方で遊び、継続率、結末のかたより、こわれた数字、文章の長さを調べる
const M=require('../sim.js'),{CAT,JP,WD,BIG,SMALL}=M,K=M.CATK;let ng=0;const said={},bad=m=>{ng++;if(!said[m])console.log('NG',m);said[m]=1};const r=Math.random,need=i=>M.evOf(i).need;
const fill=(a,l,w)=>{for(let q=0;M.nCost(a)<l&&q<300;q++){const k=w[r()*w.length|0];if((a[k]||0)<10)a[k]=(a[k]||0)+2}return a};
const odds=(G,id,a)=>M.evOf(id).act.map((c,i)=>[M.chance(G,id,a,c),i,M.actFx(G,c)]);
// 手の選び方：高い見こみ、代償なし、見こみと代償を見くらべる、でたらめ
const cost=f=>(f.sup||0)*.008+(f.fund||0)*.02,PICK={high:o=>o.sort((p,q)=>q[0]-p[0])[0][1],free:o=>o.slice(0,2).sort((p,q)=>q[0]-p[0])[0][1],wise:o=>o.sort((p,q)=>q[0]+cost(q[2])-p[0]-cost(p[2]))[0][1],rnd:()=>r()*3|0};
// 予算の配り方
const BUD={same:(G,l)=>{G.fx??=fill(Object.fromEntries(need(G.sign[0]).map(k=>[k,6])),l,K);const a={...G.fx};while(M.nCost(a)>l){const k=K.find(k=>a[k]>0);a[k]-=2}return a},most:(G,l)=>fill(fill({},Math.round(l*.35)*2,G.sign.flatMap(need)),l,K),only:w=>(G,l)=>fill({},l,w)};
// el＝総選挙に出る見こみの下限（1なら出ない）
function play(seed,mode,bud,pick,el=.85){const G=M.newGame(seed,mode);let last=null;const cab=()=>{const c=M.candidates(G);if(new Set(c).size!==3||c.some(k=>!M.MIN[k]))bad('組閣の候補 '+c);if(G.min&&!c.includes(G.min))bad('今の大臣が候補にいない');M.appoint(G,c[r()*3|0])};cab();for(;G.y<60;){M.beginYear(G);
  if(G.sign.length!==(G.y===1?1:2))bad('予告の数 '+G.y+'年目');if(last&&need(G.sign[0]).some(k=>need(last).includes(k)))bad('去年と同じ対策で足りる '+last+'→'+G.sign[0]);
  const l=M.nFund(G);if(l<10||l%2)bad('予算 '+l);const a=bud(G,l);if(M.nCost(a)>l)bad('使いすぎ');const ev=M.runYear(G,a);if(ev.length>3||ev.filter(x=>x.af).length>1||G.y===1&&ev.some(x=>x.af)||!ev.some(x=>x.big&&G.sign.includes(x.id)))bad('予告と違う出来事');let q=-1;
  for(const x of ev){const e=M.evOf(x.id);if(!x.af&&e.mo&&(x.m<e.mo[0]||x.m>e.mo[1]))bad('季節 '+x.id);if(x.m<q||x.m<0||x.m>9)bad('月 '+x.id);q=x.m;const o=x.af?M.follow(G,x,r()*2|0):x.big?M.respond(G,x,PICK[pick](odds(G,x.id,a))):M.strike(G,x);if(!o.t)bad('文なし '+x.id);if(G.fall)break}
  last=G.hit;M.closeYear(G);if(!!G.fall!==(G.miss>1))bad('2回目の失敗で退陣');if(M.voices(G).some(v=>!v.say))bad('声なし');if(G.fall||G.sup<M.FALL){G.out=1;break}if(G.y>=G.years)break;if(M.canElect(G)&&M.winRate(G)>=el){const e=M.elect(G);if(e.win!==e.seat>50||e.seat<25||e.seat>75)bad('議席 '+e.seat);if(!e.win)break;if(G.miss)bad('勝っても失敗が残る');if(M.canElect(G))bad('続けて解散できる');for(const[d,x]of[[1,M.SEAT],[4,M.SEAT],[5,0]]){const q={...G,y:G.y+d};if(M.nFund(q)-M.nFund({...q,seatTo:0})!==x)bad('予算の上乗せ '+d+'年後')}cab()}}
  for(const k in G)if(typeof G[k]==='number'&&!isFinite(G[k]))bad('数字 '+k);for(const k in G.s)if(!isFinite(G.s[k]))bad('数字 '+k);const e=M.ending(G),t=M.titleOf(G);if(!t.n||!t.pre||!JP[e.j]||!WD[e.w])bad('結果なし');if(e.j==='tech'&&G.real<101||e.j==='rich'&&G.real<106)bad('結末と経済の食い違い '+e.j);return[G,e,t]}
module.exports={play,BUD,PICK};
if(require.main===module){const mid=(a,p=.5)=>a.sort((x,y)=>x-y)[a.length*p|0],pc=x=>(x*100).toFixed(0)+'%';
  // 危機の手：見こみは予算で上がり、頼る分野のお金がより効く。代償つきの手は見こみが高いか、支持率が上がる
  for(const e of BIG.filter(e=>e.need)){const G=M.newGame(1);G.y=2;const f=(a,i)=>M.chance(G,e.id,a,e.act[i]),[p,q]=e.need;if(e.act.length!==3)bad('手の数 '+e.id);if(f({[p]:4},0)<=f({[p]:4},1)||f({[q]:4},1)<=f({[q]:4},0))bad('頼る分野が効かない '+e.id);const c=e.act[2],b=M.chance(G,e.id,{[p]:4,[q]:4});if(!(c[2]>0?Object.entries(c[3]).some(([k,v])=>k==='debt'?v>0:v<0):c[3].sup>0))bad('代償がない '+e.id);if((f({[p]:4,[q]:4},2)>b)!==(c[2]>0))bad('見こみの向き '+e.id);G.y=5;if(M.actFx(G,c).fund)bad('最後の年に来年の予算 '+e.id);for(const a of e.act){if(a[0].length>15)bad('長い手 '+a[0]);if(a[4].length>32||a[5].length>32)bad('長い文 '+a[4]);if(!a[4].endsWith('。')||!a[5].endsWith('。'))bad('文の終わり '+a[0])}}
  // 継続率：配分を変えないと、3年目に半分ほどが退陣する。対策すると5年の完走が4割前後。手の選び方で差が出る
  const N=2000,rate=(b,p,el)=>{let d=0,y2=[0,0];const S=[];for(let i=0;i<N;i++){const[G]=play(i*17+3,'n',b,p,el);if(G.y>2){y2[1]++;if(G.y>3||!G.out)y2[0]++}if(!G.out){d++;S.push(G.sup)}}return{d:d/N,y2:y2[0]/y2[1],s:mid(S)}};
  const A=rate(BUD.same,'high'),B=rate(BUD.most,'wise'),C=rate(BUD.most,'free'),D=rate(BUD.most,'rnd'),E=rate(BUD.only(K),'rnd');console.log('[5年] 変えない',pc(A.d),'（3年目を越える',pc(A.y2)+'）　対策＋考えた手',pc(B.d),'支持',B.s.toFixed(0),'　代償なし',pc(C.d),'支持',C.s.toFixed(0),'　手はでたらめ',pc(D.d),'　全部でたらめ',pc(E.d));
  if(B.d<.33||B.d>.48)bad('対策したときの完走率 '+pc(B.d));if(A.y2<.4||A.y2>.62||A.d>.12)bad('変えないときの継続率');if(D.d>B.d-.08||C.d>B.d-.05)bad('手の選び方で差が出ない');if(C.s<=B.s)bad('代償が支持率に出ない');
  // 総選挙：見こみは支持率で決まり、そのとおりの確率で勝つ。毎回すぐ仕掛けるより、支持率が高いときを待つほうがよい
  let w=0,q=0;for(let i=0;i<4000;i++){const G=M.newGame(i*13+1);G.y=1;G.sup=30+i%50;q+=M.winRate(G);w+=M.elect(G).win}if(Math.abs(w-q)/4000>.025)bad('総選挙の確率 '+w+' '+q);const e1=rate(BUD.most,'free',.3),e2=rate(BUD.most,'free',.85),e3=rate(BUD.most,'free',1);console.log('[総選挙]（代償なしの手）すぐ解散',pc(e1.d),'　85%を待つ',pc(e2.d),'　出ない',pc(e3.d));if(Math.max(e1.d,e2.d,e3.d)-Math.min(e1.d,e2.d,e3.d)>.12)bad('総選挙が強すぎるか弱すぎる');
  // 残り3割をどの分野に回しても、終わりの支持率に大きな差がつかない（1つの分野だけが必勝にならない）
  {const m={};for(const k of M.CATK){const S=[];for(let i=0;i<900;i++){const[G]=play(i*17+3,'n',(G,l)=>{const a=fill({},Math.round(l*.35)*2,G.sign.flatMap(need));while(M.nCost(a)<l){const c=(a[k]||0)<10?k:M.CATK[r()*8|0];if((a[c]||0)<10)a[c]=(a[c]||0)+2}return a},'free',2);if(!G.out)S.push(G.sup)}S.sort((a,b)=>a-b);m[k]=S[S.length>>1]}const v=Object.values(m);console.log('[残りの行き先と支持率]',Object.entries(m).map(([k,x])=>k+Math.round(x)).join(' '));if(Math.max(...v)-Math.min(...v)>11)bad('1つの分野だけが強すぎる')}
  // 大臣：選んだ分野の危機に強くなる
  {const G=M.newGame(1);G.y=2;const a={def:4,dip:4},x=M.chance(G,'taiwan',a);M.appoint(G,'def');if(M.chance(G,'taiwan',a)<=x)bad('大臣が効かない')}
  const L=(b,p)=>{const y=[];for(let i=0;i<500;i++)y.push(play(i*17+3,'e',b,p)[0].y);return[mid(y),mid(y,.9),y[y.length-1]]},F=L(BUD.most,'wise'),H=L(BUD.only(K),'rnd');console.log('[エンドレス] まん中/9割/最長　対策',F.join('/'),'　でたらめ',H.join('/'));if(F[0]<=H[0]||F[2]>=40)bad('エンドレスの長さ');
  // 結末と称号のかたより（完走も退陣も含む）
  const jp={},wd={},tt={},rk={};let n=0;for(const[w,p]of[[null,'wise'],[null,'free'],...K.map(k=>[[k,k,k,...K],'high']),[['edu','med'],'high'],[['eco','tec'],'free'],[['dip'],'free'],[['res'],'high'],[['def'],'free']])for(let i=0;i<500;i++){const[G,e,t]=play(i*31+7,i%4?'n':'e',w?(G,l)=>fill(fill({},Math.round(l*.25)*2,G.sign.flatMap(need)),l,w):BUD.most,p);n++;jp[e.j]=(jp[e.j]||0)+1;wd[e.w]=(wd[e.w]||0)+1;tt[t.id]=(tt[t.id]||0)+1;if(G.mode==='n'&&!G.out)rk[t.pre]=(rk[t.pre]||0)+1}
  const f=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+(v/n*100).toFixed(1)).join(' ');console.log('日本',f(jp));console.log('世界',f(wd));console.log('称号',f(tt));console.log('完走した人の前置き',f(rk));
  for(const k in JP)if(!jp[k])bad('出ない結末 '+k);for(const k in WD)if(!wd[k])bad('出ない世界 '+k);if(Math.max(...Object.values(jp))/n>.45)bad('結末がかたよる');if(Object.values(tt).filter(v=>v/n>=.005).length<16)bad('ふつうに出る称号が少ない');
  console.log(ng?ng+'件NG':'すべてOK');process.exit(ng?1:0)}
