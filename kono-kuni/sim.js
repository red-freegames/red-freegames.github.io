'use strict';
/* ==== 国の計算 ==== 画面とは切りはなしてある。1年＝ beginYear → 争点 → 予算 → runYear（出来事）→ closeYear
 はじまりの実際の数字（2026年末ごろ）：名目GDP 698.9兆円、出生数 67.1万人（2025年）、国債の残高 1,145兆円（2026年度末の見込み）、10年金利 2.8%、物価 +2.6%、エネルギー自給率 16.4%、食料自給率 37%
 動き方は、このゲームのための単純な式。予測ではない */
if(typeof require!=='undefined'&&typeof window==='undefined')Object.assign(globalThis,require('./data.js'));
const cl=(x,a=0,b=100)=>x<a?a:x>b?b:x,YEARS={n:5,h:5,e:999},FALL=20,Y0=2027;
/* ノーマルは毎年の変化がすぐ分かるように、動きを大きくする */
const AMP={g:1.4,wage:1.05,birth:1.5,debt:1,sup:1.1},AMPE={g:.8,wage:1,birth:.6,debt:1,sup:1.7}; // AMPE＝エンドレスの4年目から。何十年も続くので、ふくらみすぎないように
const TAX=[[-1,'8%に下げる',-6],[0,'10%のまま',0],[1,'12%に上げる',6]],BOND=[0,5,10,15];
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function newGame(seed,mode='h'){const G={seed,mode,years:YEARS[mode],k:0,y:0,s:{...S0},sup:50,gdp:698.9,real:100,birth:67.1,debt:1145,rate:2.8,infl:2.6,T:48,wor:0,tal:0,liv:0,wage:0,tax:0,extra:0,bondSum:0,wg:3,R:{},pend:[],done:{},used:{},lv:{},spent:{},hist:[],log:[],flag:{},plan:{lv:{},tax:0,bond:0,cut:0}};
  for(const k in HOT)G.R[k]=HOT[k][3];G.debtR=G.debt/G.gdp*100;G.hist.push(snap(G));return G}
const roll=G=>{const f=rng(G.seed*7919+G.k++*104729);return f()};
const snap=G=>({y:Y0+G.y-1,s:{...G.s},sup:G.sup,gdp:G.gdp,real:G.real,birth:G.birth,debtR:G.debtR,rate:G.rate,infl:G.infl,wage:G.wage,T:G.T,wg:G.wg,liv:G.livI||100});
/* 効果をまとめて足す。m＝倍率 */
function apply(G,fx,m=1){for(const k in fx){const v=fx[k]*m;if(k in G.s){G.s[k]=cl(G.s[k]+(v>0&&k!=='ene'&&k!=='foo'?v*Math.min(1.1,(104-G.s[k])/60):v),k==='ene'||k==='foo'?5:3)}else if(k.startsWith('R_'))G.R[k.slice(2)]=cl(G.R[k.slice(2)]+v,3,97);else if(k==='sup')G.sup=cl(G.sup+v,4,92);else if(k==='T')G.shT=(G.shT||0)+v;else if(k==='fund')G.extra+=v;else if(k==='g')G.shG=(G.shG||0)+v;else if(k==='infl')G.shI=(G.shI||0)+v;else if(k==='wg')G.shW=(G.shW||0)+v;else if(k==='debt')G.debt+=v;else if(k==='rate')G.rate=Math.max(.5,G.rate+v);else if(k==='war'||k==='quake'||k==='fuji')G.flag[k]=Math.max(G.flag[k]||0,m);else G[k]=(G[k]||0)+v}}

/* 使えるお金：20兆円を基準に、成長による税収、金利、争点の結果で変わる */
function baseFund(G){return Math.max(9,Math.round((20+(G.real/Math.pow(1.007,G.y>0?G.y-1:0)-100)*.9-(G.rate-2.8)*2.2-G.bondSum*.03+G.extra)*2)/2)}
const cost=lv=>TOP.reduce((a,t)=>a+t.c*(lv[t.id]||0),0);
/* ノーマル：分野ごとの金額（兆円）だけを決める。中身は分野の政策に平均して回す。NC＝国の力が1段上がるのにかかるお金 */
const NC={def:4.4,dip:4.4,edu:6,med:5,eco:5,tec:7.5,saf:5.5,res:7},STEP=2,NMAX=10;
const mixOf=(k,a)=>{const l=TOP.filter(t=>t.k===k),c=l.reduce((s,t)=>s+t.c,0);return l.map(t=>({t,m:Math.pow(a/NC[k],.85),x:a/c}))};
const nFund=G=>Math.min(26,Math.max(10,Math.round(baseFund(G)/STEP)*STEP)),nCost=a=>Object.values(a).reduce((s,x)=>s+x,0);
const total=(G,p)=>G.mode!=='h'?nFund(G):Math.max(6,baseFund(G)+TAX[p.tax+1][2]+BOND[p.bond]+(p.cut?3:0));

/* エンドレス（mode 'e'）：支持率が FALL を下回った年の終わりに退陣。年がたつほど、備えが古びる速さ・出来事の強さ・飽きられ方が増す */
/* 1年ごとに増す厳しさ：飽きられ方、備えの古び、出来事の強さ、力のおとろえ */
const DIFF=[.9,2.2,.08,.1];
const old=G=>G.mode==='e'?Math.max(0,G.y-3):0;
/* ==== 今年の危機（ノーマルとエンドレス）==== 年の初めに予告する。1年目は1つ、2年目からは2つのうちどちらかが起きる。
 need の2分野に、今年いくら配ったかで「しのげる見こみ」が決まる。しのげなければ退陣。去年の危機とは分野が重ならないものを選ぶので、去年の配分のままでは防げない */
const CR={base:.17,yen:.07,pow:.005,cap:10,sup:[-14,0,4],n:[0,0,.01,.02,.03],e:.03};
const powOf=(G,k)=>k==='res'?35+(G.s.ene-16)*1.6+(G.s.foo-36)*2.2:G.s[k];
function chance(G,id,a){const e=evOf(id),y=e.need.reduce((s,k)=>s+Math.min(CR.cap,a[k]||0),0),w=(powOf(G,e.need[0])+powOf(G,e.need[1]))/2;return Math.round(100*cl(CR.base+y*CR.yen+(cl(w,20,80)-50)*CR.pow-(G.mode==='e'?CR.e*(G.y-1):CR.n[G.y-1]||0),.03,1))/100}
function foresee(G){const last=G.crisis?evOf(G.crisis).need:[],ok=BIG.filter(e=>e.need&&!(G.used[e.id]&&!(G.mode==='e'&&G.y-G.used[e.id]>4))),W=e=>Math.min(30,Math.max(0,e.w(G)))+(e.w(G)>0?6:0);
  const pick=f=>{let l=ok.filter(e=>W(e)>0&&f(e));if(!l.length)l=ok.filter(e=>W(e)>0);let s=l.reduce((a,e)=>a+W(e),0)*roll(G);return l.find(e=>(s-=W(e))<=0)||l[0]},over=(a,b)=>a.filter(k=>b.includes(k)).length;
  const A=pick(e=>!over(e.need,last));if(G.y===1)return G.sign=[A.id],G.hit=A.id;const B=pick(e=>e!==A&&!over(e.need,A.need)&&over(e.need,last)<2);G.sign=B===A?[A.id]:[A.id,B.id];G.hit=G.sign[Math.floor(roll(G)*G.sign.length)]}
function beginYear(G){G.y++;if(G.mode==='e')G.flag={};G.shG=G.shI=G.shW=G.shT=0;G.tal=0;G.ev=[];if(G.mode!=='h'){foresee(G);return G}
  // 争点：年が決まっているものが先、なければまだ出ていないものから
  const yr=Y0+G.y-1,left=ISSUE.filter(i=>!(i.id in G.done)&&!i.y);G.issue=ISSUE.find(i=>i.y===yr)||left[Math.floor(roll(G)*left.length)];return G}
function decide(G,i){G.done[G.issue.id]=i;apply(G,G.issue.ch[i][2]);return G.issue.ch[i]}

function pickEv(G,list){const c=list.filter(e=>!e.only||G.mode!=='h').map(e=>[e,G.used[e.id]&&!(G.mode==='e'&&G.y-G.used[e.id]>4)?0:Math.max(0,e.w(G))]);let s=c.reduce((a,x)=>a+x[1],0);if(s<=0)return null;let r=roll(G)*s;for(const[e,w]of c){r-=w;if(w>0&&r<=0)return e}return c.find(x=>x[1]>0)[0]}
/* 予算を実行し、その年の出来事を決める */
function runYear(G,p){if(G.mode!=='h')G.p=chance(G,G.hit,p.a);G.plan={lv:{...p.lv},tax:p.tax,bond:p.bond,cut:p.cut};const q=G.plan;
  G.extra=0;G.shI+=(q.tax-G.tax)*1.5;G.sup=cl(G.sup-(q.tax-G.tax)*7-(q.cut?3:0)-q.tax*1,4,92);G.shG-=(q.tax-G.tax)*.7;G.taxUp=q.tax>G.tax;G.tax=q.tax;
  const b=BOND[q.bond];G.bondSum+=b;G.shG+=b*.03;G.rate+=b*.05+(b?0:-.04);if(q.cut)apply(G,{med:-3,soc:-3,edu:-2,saf:-1});
  // 手をかけない分野は、少しずつ古くなる
  for(const k in G.s)if(k!=='ene'&&k!=='foo')G.s[k]=cl(G.s[k]-(k==='soc'||k==='fam'?1.6:2.5)*(1+old(G)*DIFF[3]),3);if(old(G)){G.s.ene-=Math.max(0,G.s.ene-12)*.05;G.s.foo-=Math.max(0,G.s.foo-32)*.05}G.s.foo=cl(G.s.foo-.35,5);
  const sp={};if(G.mode!=='h')for(const k in p.a){const a=p.a[k];if(!a)continue;G.plan.a={...p.a};sp[k]=a;for(const{t,m,x}of mixOf(k,a)){G.lv[t.id]=(G.lv[t.id]||0)+x;G.spent[t.id]=(G.spent[t.id]||0)+t.c*x;apply(G,t.fx,m)}}
  else for(const t of TOP){const l=q.lv[t.id]||0;if(!l)continue;sp[t.k]=(sp[t.k]||0)+t.c*l;G.lv[t.id]=(G.lv[t.id]||0)+l;G.spent[t.id]=(G.spent[t.id]||0)+t.c*l;const m=l===2?1.75:1;t.lag?G.pend.push({y:G.y+t.lag,id:t.id,m}):apply(G,t.fx,m)}
  for(const e of G.pend.filter(e=>e.y===G.y))apply(G,TOP.find(t=>t.id===e.id).fx,e.m);G.pend=G.pend.filter(e=>e.y>G.y);G.sp=sp;
  // 火種：外交と対話で下がり、守りの弱さでも、備えすぎでも上がる
  for(const k in G.R){const base=HOT[k][3];let d=(roll(G)-.46)*13+(base-G.R[k])*.08-(G.s.dip-50)*.09;if(k==='tw'||k==='kr'){d-=G.tal*3+(cl(G.s.def,0,70)-48)*.12;if(G.s.def>72&&G.s.dip<56)d+=5}if(k==='tr')d-=G.tal*2;if(k==='cy')d-=(G.s.cyb-40)*.1;G.R[k]=cl(G.R[k]+d,3,97)}
  // その年の大きな出来事1つと、小さな出来事2つ。1年目は大災害を出さない
  const big=G.mode!=='h'?evOf(G.hit):pickEv(G,BIG);G.used[big.id]=G.y;G.crisis=big.id;const a=pickEv(G,G.mode!=='h'?SMALL.concat(BIG.filter(e=>e.good)):SMALL);if(a)G.used[a.id]=G.y;const c=G.mode!=='h'?null:pickEv(G,SMALL);if(c)G.used[c.id]=1;
  // 0＝4月。豪雨や猛暑は季節に合わせる
  const mo=(e,[a,b])=>{const[x,y]=e&&e.mo||[a,b];return x+Math.floor(roll(G)*(y-x+1))};G.ev=[[mo(a,[1,3]),a],[mo(big,[2,8]),big],[mo(c,[6,9]),c]].filter(e=>e[1]).sort((p,q)=>p[0]-q[0]).map(([m,e])=>({m,id:e.id,big:e===big}));return G.ev}
const evOf=id=>BIG.find(e=>e.id===id)||SMALL.find(e=>e.id===id);
/* 備えの点数と、打撃の倍率 */
function impact(G,e){if(!e.r||e.good)return{r:null,m:1,lv:2};const r=cl(e.r(G)-old(G)*DIFF[1]);return{r,m:cl(1.28-r/72,.2,1.2)*(1+old(G)*DIFF[2]),lv:r>=60?2:r>=43?1:0}}
/* 効いた政策：これまでに入れたお金の多い順 */
const helped=(G,e)=>G.mode!=='h'?[...new Set((e.by||[]).map(i=>TOP.find(t=>t.id===i).k))].map(k=>({n:CAT.find(c=>c[0]===k)[1],c:Math.round(TOP.filter(t=>t.k===k).reduce((a,t)=>a+(G.spent[t.id]||0),0))})).filter(h=>h.c):(e.by||[]).filter(i=>G.spent[i]).sort((a,b)=>G.spent[b]-G.spent[a]).map(i=>({n:TOP.find(t=>t.id===i).n,c:G.spent[i]}));
function strike(G,x){const e=evOf(x.id),C=G.mode!=='h'&&x.big,im=C?{r:G.p*100}:impact(G,e);if(C){const ok=roll(G)<G.p;im.lv=ok?(G.p>=.8?2:1):0;im.m=[1.2,.6,.3][im.lv];if(!ok)G.fall=e.id}apply(G,e.hit,im.m);if(im.lv===2&&im.r!=null&&!C)G.sup=cl(G.sup+3,4,92);const N=G.mode!=='h'&&!!e.nt;if(N){if(im.r!=null)G.sup=cl(G.sup+(C?CR.sup:[-14,1,6])[im.lv],4,92);if(e.nx)apply(G,Array.isArray(e.nx)?e.nx[im.lv]:e.nx)}const T=N?e.nt:e.t,t=Array.isArray(T)?T[im.lv]:T,o={y:Y0+G.y-1,m:x.m,id:e.id,n:e.n,g:e.g,t,lv:im.lv,r:im.r,yen:e.yen?Math.max(e.yen>50?5:.1,e.yen*im.m/1.2):0,good:!!e.good,big:x.big,help:helped(G,e).slice(0,2)};if(o.yen>=50)G.debt+=o.yen*.12;G.log.push(o);return o}
const odds=(G,c)=>c[2]?cl(c[2](G),8,92)/100:1;
function respond(G,x,i){const e=evOf(x.id),c=e.ch[i],p=odds(G,c),ok=roll(G)<p;apply(G,ok?c[4]:c[6]);const o=G.log[G.log.length-1];o.ch=c[0];o.ok=ok;o.res=ok?c[3]:c[5];return{ok,p,t:o.res}}
function closeYear(G){const b=BOND[G.plan.bond],s=G.s,A=G.mode==='e'&&G.y>3?AMPE:G.mode!=='h'?AMP:{g:1,wage:1,birth:1,debt:1,sup:1};
  G.wg=G.wg*.4+3*.6+G.shW*.8-(G.T-48)*.012;
  const g=.55+(A.g>1?.35:0)+A.g*((s.eco-49)*.05+(s.tec-50)*.03+(G.wg-3)*.4+(s.edu-54)*.01+G.shG);
  G.infl=cl(2.1+(G.infl-2.1)*.3+G.shI*(1.12-s.ene/90)+b*.03,-1,18);G.wage=A.wage*(g*.75+G.liv*.16-(G.infl-2.1)*.5+(s.soc-50)*.012);G.liv*=.45;
  G.real*=1+g/100;G.gdp*=1+(g+G.infl*.85)/100;G.livI=(G.livI||100)*(1+G.wage/100);
  G.debt+=A.debt*(39.5+b*1.15-G.tax*4+Math.max(0,G.rate-2.8)*4-(g-.8)*2-12);G.debtR=G.debt/G.gdp*100;G.rate=Math.max(.5,G.rate+(G.infl-2.6)*.08+(G.debtR-164)*.012);
  G.birth*=1-.024+A.birth*((s.fam-37)*.00125+cl(G.wage,-4,4)*.003-(G.flag.quake&&G.log.some(l=>l.y===Y0+G.y-1&&/nankai|shuto/.test(l.id))?.015:0));
  const R=G.R,av=(R.tw*1.5+R.kr+R.me+R.eu+R.tr*1.2+R.cy*.6)/6.3;G.T=cl(G.T*.35+(av+4)*.65+G.shT*.8-G.wor*.08+1,4,98);
  const d=G.wage*2.1+(s.soc-50)*.07+(s.med-56)*.06-1.2+(46-G.sup)*.12-old(G)*DIFF[0]+(G.mode!=='h'?-.9+(s.edu-50)*.04+(s.saf-45)*.02:0);G.sup=cl(G.sup+d*A.sup,4,92);
  let el=null;if(G.y===3&&G.mode==='h'){el=G.sup>=52?'win':G.sup>=34?'keep':'lose';G.extra+=el==='win'?3:el==='lose'?-3:0;G.log.push({y:Y0+2,m:10,id:'elect',n:'衆議院の総選挙',g:'国内',lv:el==='win'?2:el==='keep'?1:0,t:el==='win'?'与党が大きく議席を増やした。来年度に動かせるお金が3兆円増える。':el==='keep'?'与党は過半数を保った。':'与党は過半数を割った。野党の要求で、来年度に動かせるお金が3兆円減る。'})}
  G.g=g;G.hist.push(snap(G));return{g,el}}

/* ==== 結末 ==== */
function ending(G){const s=G.s,h=G.hist[0],T=G.T,b=G.birth/67.1,big=G.log.find(l=>/nankai|shuto/.test(l.id)),c={};for(const t of TOP)c[t.k]=(c[t.k]||0)+(G.spent[t.id]||0);const tot=Object.values(c).reduce((a,x)=>a+x,0)||1,resi=(s.ene-16)*1.6+(s.foo-36)*2.2,av=(s.def+s.dip+s.edu+s.med+s.eco+s.tec+s.saf)/7,mn=Math.min(s.def,s.dip,s.edu,s.med,s.eco,s.tec,s.saf);
  const li=(G.livI||100);
  let j=G.flag.war?'war':G.debtR>180||G.rate>5?'debt':big&&big.lv===0?'ruin':big&&big.lv===2?'stand':s.soc<31?'split':li<92?'price':null;
  if(!j){const q=[['tech',G.real>=101&&li>=96?(s.tec-70)/8:-1],['baby',G.mode!=='h'?(b-1.035)/.035:(b-.955)/.03],['peace',s.dip>70&&T<46?(s.dip-70)/8+(46-T)/14:-1],['fort',s.def>70&&c.def/tot>.2?(s.def-70)/7:-1],['self',(resi-27)/9],['care',(s.med-69)/8],['learn',(s.edu-70)/8],['rich',(G.real-106.5)/3]].sort((a,b)=>b[1]-a[1]);j=q[0][1]>0?q[0][0]:av>53.5&&mn>43?'even':G.real<101&&b<.905?'shrink':'same'}
  const w=G.flag.war||(T>70)?'fire':T>58?'bloc':T<38&&G.wor>11?'help':T<41?'talk':G.used.mine&&G.used.crop||G.used.hormuz&&G.used.crop||G.used.mine&&G.used.hormuz?'grab':G.wg<2.2?'slump':s.tec>66?'race':'edge';
  const top=Object.entries(c).sort((a,b)=>b[1]-a[1]);return{j,w,cat:c,top,tier:Object.fromEntries(CAT.map(([k])=>{const x=k==='res'?35+resi*1.05:s[k];return[k,x>=62?2:x>=44?1:0]})),life:li,birth:b}}
/* ==== 大きく変わった指標 ==== [鍵, 名前, 目安の幅, 上がるとよい？, 見せ方] */
const IND=[['def','守りの力',26,1,'点'],['dip','外交の力',26,1,'点'],['edu','教育の力',26,1,'点'],['med','医療の力',26,1,'点'],['tec','技術の力',28,1,'点'],['saf','防災の力',26,1,'点'],['soc','社会のつながり',22,1,'点'],['real','経済の大きさ',7,1,'%'],['liv','家計の手取り',8,1,'%'],['birth','生まれる子ども',6,1,'万人'],['ene','エネルギー自給率',17,1,'%'],['foo','食料自給率',9,1,'%'],['debtR','国の借金（GDP比）',14,-1,'%'],['T','世界の緊張',18,-1,'点'],['infl','物価の上がり方',2.5,-1,'%']];
// 分野の力（防災の力など）は1つまで。残りは暮らしや経済に出た変化にする
function changes(a,b,n=3){const v=(h,k)=>k in h.s?h.s[k]:h[k];return IND.map(([k,name,w,d,u])=>{const cu=/real|liv|birth|debtR|ene|foo/.test(k)?Math.max(1,(b.y-a.y)/3):1,x=v(a,k),y=v(b,k),dec=/birth|ene|foo|infl/.test(k)?1:0;return{k,name,x,y,d:y-x,z:Math.abs(y-x)/w/cu,good:(y-x)*d>0,u,dec}}).filter(c=>c.x.toFixed(c.dec)!==c.y.toFixed(c.dec)).sort((p,q)=>q.z-p.z).filter((c,i,l)=>c.u!=='点'||c.k==='T'||c===l.find(o=>o.u==='点'&&o.k!=='T')).slice(0,n)}
function titleOf(G){const c=changes(G.hist[0],G.hist[G.hist.length-1],1)[0]||{k:'real',d:1},i=c.d>0?0:1;return{id:c.k+i,pre:G.mode==='e'?RANK_E.find(r=>G.y>=r[0])[1]:RANK.find(r=>G.sup>=r[0])[1],n:TITLE[c.k][i],c}}
if(typeof module!=='undefined')module.exports={newGame,CR,chance,DIFF,FALL,changes,titleOf,CATK:CAT.map(c=>c[0]),nFund,nCost,beginYear,decide,runYear,strike,respond,closeYear,ending,baseFund,total,cost,impact,odds,evOf,RANK,TITLE,TOP,CAT,JP,WD,BIG,SMALL,ISSUE,YEARS,BOND,TAX,cl};
