// 計算の検査：node kono-kuni/tests/sim.js  いろいろな配り方と手の選び方で遊び、継続率、結末のかたより、こわれた数字、文章の長さを調べる
const M=require('../sim.js'),{CAT,JP,WD,BIG,SMALL}=M,K=M.CATK;let ng=0;const said={},bad=m=>{ng++;if(!said[m])console.log('NG',m);said[m]=1};const r=Math.random,need=i=>M.evOf(i).need;
const fill=(a,l,w)=>{for(let q=0;M.nCost(a)<l&&q<300;q++){const k=w[r()*w.length|0];if((a[k]||0)<10)a[k]=(a[k]||0)+2}return a};
const odds=(G,id,a)=>M.evOf(id).act.map((c,i)=>[M.chance(G,id,a,c),i,M.actFx(G,c)]);
// 手の選び方：高い見こみ、代償なし、見こみと代償を見くらべる、でたらめ
const cost=f=>(f.sup||0)*.008+(f.fund||0)*.02,PICK={high:o=>o.sort((p,q)=>q[0]-p[0])[0][1],free:o=>o.slice(0,2).sort((p,q)=>q[0]-p[0])[0][1],wise:o=>o.sort((p,q)=>q[0]+cost(q[2])-p[0]-cost(p[2]))[0][1],rnd:()=>r()*3|0};
// 予算の配り方
const BUD={same:(G,l)=>{G.fx??=fill(Object.fromEntries(need(G.sign[0]).map(k=>[k,6])),l,K);const a={...G.fx};while(M.nCost(a)>l){const k=K.find(k=>a[k]>0);a[k]-=2}return a},most:(G,l)=>fill(fill({},Math.round(l*.35)*2,G.sign.flatMap(need)),l,K),only:w=>(G,l)=>fill({},l,w)};
function play(seed,mode,bud,pick){const G=M.newGame(seed,mode);let last=null;for(;G.y<60;){M.beginYear(G);
  if(G.sign.length!==(G.y===1?1:2))bad('予告の数 '+G.y+'年目');if(last&&need(G.sign[0]).some(k=>need(last).includes(k)))bad('去年と同じ対策で足りる '+last+'→'+G.sign[0]);
  const l=M.nFund(G);if(l<10||l%2)bad('予算 '+l);const a=bud(G,l);if(M.nCost(a)>l)bad('使いすぎ');const ev=M.runYear(G,a);if(ev.length>2||!ev.some(x=>x.big&&G.sign.includes(x.id)))bad('予告と違う出来事');let q=-1;
  for(const x of ev){const e=M.evOf(x.id);if(e.mo&&(x.m<e.mo[0]||x.m>e.mo[1]))bad('季節 '+x.id);if(x.m<q||x.m<0||x.m>9)bad('月 '+x.id);q=x.m;const o=x.big?M.respond(G,x,PICK[pick](odds(G,x.id,a))):M.strike(G,x);if(!o.t)bad('文なし '+x.id);if(G.fall)break}
  last=G.hit;M.closeYear(G);if(G.fall||G.sup<M.FALL){G.out=1;break}if(G.y>=G.years)break}
  for(const k in G)if(typeof G[k]==='number'&&!isFinite(G[k]))bad('数字 '+k);for(const k in G.s)if(!isFinite(G.s[k]))bad('数字 '+k);const e=M.ending(G),t=M.titleOf(G);if(!t.n||!t.pre||!JP[e.j]||!WD[e.w])bad('結果なし');if(e.j==='tech'&&G.real<101||e.j==='rich'&&G.real<106)bad('結末と経済の食い違い '+e.j);return[G,e,t]}
module.exports={play,BUD,PICK};
if(require.main===module){const mid=(a,p=.5)=>a.sort((x,y)=>x-y)[a.length*p|0],pc=x=>(x*100).toFixed(0)+'%';
  // 危機の手：見こみは予算で上がり、頼る分野のお金がより効く。代償つきの手は見こみが高いか、支持率が上がる
  for(const e of BIG.filter(e=>e.need)){const G=M.newGame(1);G.y=2;const f=(a,i)=>M.chance(G,e.id,a,e.act[i]),[p,q]=e.need;if(e.act.length!==3)bad('手の数 '+e.id);if(f({[p]:4},0)<=f({[p]:4},1)||f({[q]:4},1)<=f({[q]:4},0))bad('頼る分野が効かない '+e.id);const c=e.act[2],b=M.chance(G,e.id,{[p]:4,[q]:4});if(!(c[2]>0?Object.entries(c[3]).some(([k,v])=>k==='debt'?v>0:v<0):c[3].sup>0))bad('代償がない '+e.id);if((f({[p]:4,[q]:4},2)>b)!==(c[2]>0))bad('見こみの向き '+e.id);G.y=5;if(M.actFx(G,c).fund)bad('最後の年に来年の予算 '+e.id);for(const a of e.act){if(a[0].length>15)bad('長い手 '+a[0]);if(a[4].length>32||a[5].length>32)bad('長い文 '+a[4]);if(!a[4].endsWith('。')||!a[5].endsWith('。'))bad('文の終わり '+a[0])}}
  // 継続率：配分を変えないと1年ごとに半分ほどしか続かない。対策すると5年の完走が4割前後。手の選び方で差が出る
  const N=2000,rate=(b,p)=>{let d=0,y2=[0,0];const S=[];for(let i=0;i<N;i++){const[G]=play(i*17+3,'n',b,p);if(G.y>1){y2[1]++;if(G.y>2||!G.out)y2[0]++}if(!G.out){d++;S.push(G.sup)}}return{d:d/N,y2:y2[0]/y2[1],s:mid(S)}};
  const A=rate(BUD.same,'high'),B=rate(BUD.most,'wise'),C=rate(BUD.most,'free'),D=rate(BUD.most,'rnd'),E=rate(BUD.only(K),'rnd');console.log('[5年] 変えない',pc(A.d),'（2年目を越える',pc(A.y2)+'）　対策＋考えた手',pc(B.d),'支持',B.s.toFixed(0),'　代償なし',pc(C.d),'支持',C.s.toFixed(0),'　手はでたらめ',pc(D.d),'　全部でたらめ',pc(E.d));
  if(B.d<.33||B.d>.48)bad('対策したときの完走率 '+pc(B.d));if(A.y2<.4||A.y2>.62||A.d>.12)bad('変えないときの継続率');if(D.d>B.d-.08||C.d>B.d-.05)bad('手の選び方で差が出ない');if(C.s<=B.s)bad('代償が支持率に出ない');
  const L=(b,p)=>{const y=[];for(let i=0;i<500;i++)y.push(play(i*17+3,'e',b,p)[0].y);return[mid(y),mid(y,.9),y[y.length-1]]},F=L(BUD.most,'wise'),H=L(BUD.only(K),'rnd');console.log('[エンドレス] まん中/9割/最長　対策',F.join('/'),'　でたらめ',H.join('/'));if(F[0]<=H[0]||F[2]>=40)bad('エンドレスの長さ');
  // 結末と称号のかたより（完走も退陣も含む）
  const jp={},wd={},tt={},rk={};let n=0;for(const[w,p]of[[null,'wise'],[null,'free'],...K.map(k=>[[k,k,k,...K],'high']),[['edu','med'],'high'],[['eco','tec'],'free'],[['dip'],'free'],[['res'],'high'],[['def'],'free']])for(let i=0;i<500;i++){const[G,e,t]=play(i*31+7,i%4?'n':'e',w?(G,l)=>fill(fill({},Math.round(l*.25)*2,G.sign.flatMap(need)),l,w):BUD.most,p);n++;jp[e.j]=(jp[e.j]||0)+1;wd[e.w]=(wd[e.w]||0)+1;tt[t.id]=(tt[t.id]||0)+1;if(G.mode==='n'&&!G.out)rk[t.pre]=(rk[t.pre]||0)+1}
  const f=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+(v/n*100).toFixed(1)).join(' ');console.log('日本',f(jp));console.log('世界',f(wd));console.log('称号',f(tt));console.log('完走した人の前置き',f(rk));
  for(const k in JP)if(!jp[k])bad('出ない結末 '+k);for(const k in WD)if(!wd[k])bad('出ない世界 '+k);if(Math.max(...Object.values(jp))/n>.45)bad('結末がかたよる');if(Object.keys(tt).length<18)bad('称号が少ない');
  console.log(ng?ng+'件NG':'すべてOK');process.exit(ng?1:0)}
