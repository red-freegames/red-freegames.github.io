'use strict';
/* ==== 国の計算 ==== 画面とは切りはなしてある。1年＝ beginYear → 争点 → 予算 → runYear（出来事）→ closeYear
 はじまりの実際の数字（2026年末ごろ）：名目GDP 698.9兆円、出生数 67.1万人（2025年）、国債の残高 1,145兆円（2026年度末の見込み）、10年金利 2.8%、物価 +2.6%、エネルギー自給率 16.4%、食料自給率 37%
 動き方は、このゲームのための単純な式。予測ではない */
if(typeof require!=='undefined'&&typeof window==='undefined')Object.assign(globalThis,require('./data.js'),require('./story.js'),require('./feats.js'));
const cl=(x,a=0,b=100)=>x<a?a:x>b?b:x,YEARS={n:5,e:999},FALL=20,Y0=2027;
/* ノーマルは毎年の変化がすぐ分かるように、動きを大きくする */
const AMP={g:1.4,wage:1.05,birth:1.5,debt:1,sup:1.1},AMPE={g:.8,wage:1,birth:.6,debt:1,sup:1.7}; // AMPE＝エンドレスの4年目から。何十年も続くので、ふくらみすぎないように
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function newGame(seed,mode='n'){const G={seed,mode,years:YEARS[mode],k:0,y:0,s:{...S0},sup:50,gdp:698.9,real:100,birth:67.1,debt:1145,rate:2.8,infl:2.6,T:48,wor:0,liv:0,wage:0,extra:0,wg:3,R:{},used:{},lv:{},spent:{},hist:[],log:[],flag:{},plan:{},miss:0,due:[],put:{},ft:{}};
  for(const k in HOT)G.R[k]=HOT[k][3];G.debtR=G.debt/G.gdp*100;G.hist.push(snap(G));return G}
const roll=G=>{const f=rng(G.seed*7919+G.k++*104729);return f()};
const snap=G=>({y:Y0+G.y-1,s:{...G.s},sup:G.sup,gdp:G.gdp,real:G.real,birth:G.birth,debtR:G.debtR,rate:G.rate,infl:G.infl,wage:G.wage,T:G.T,wg:G.wg,liv:G.livI||100});
/* 効果をまとめて足す。m＝倍率 */
function apply(G,fx,m=1){for(const k in fx){const v=fx[k]*m;if(k in G.s){G.s[k]=cl(G.s[k]+(v>0&&k!=='ene'&&k!=='foo'?v*Math.min(1.1,(104-G.s[k])/60):v),k==='ene'||k==='foo'?5:3)}else if(k.startsWith('R_'))G.R[k.slice(2)]=cl(G.R[k.slice(2)]+v,3,97);else if(k==='sup')G.sup=cl(G.sup+v,4,92);else if(k==='T')G.shT=(G.shT||0)+v;else if(k==='fund')G.extra+=v;else if(k==='g')G.shG=(G.shG||0)+v;else if(k==='infl')G.shI=(G.shI||0)+v;else if(k==='wg')G.shW=(G.shW||0)+v;else if(k==='debt')G.debt+=v;else if(k==='rate')G.rate=Math.max(.5,G.rate+v);else if(k==='war'||k==='quake'||k==='fuji')G.flag[k]=Math.max(G.flag[k]||0,m);else G[k]=(G[k]||0)+v}}

/* 使えるお金：20兆円を基準に、経済（投資の実り G.inv と、経済の大きさ）、金利、前の年に選んだ手で変わる。
 経済に回したお金は、翌年から毎年、inv の割合で税収になってもどる。実りは1年に keep 倍ずつ細る */
const TAX={inv:.3,keep:.9,real:.7,rate:1.8,min:10,max:30};
const fundOf=G=>[['eco',(G.inv||0)*TAX.inv+(G.real/Math.pow(1.007,G.y>0?G.y-1:0)-100)*TAX.real],['rate',-(G.rate-2.8)*TAX.rate],['act',G.extra]];
/* 決めるのは分野ごとの金額（兆円）だけ。中身は分野の政策に平均して回す。NC＝国の力が1段上がるのにかかるお金 */
const NC={def:4.4,dip:4.4,edu:6,med:5,eco:5,tec:7.5,saf:5.5,res:7},STEP=2,NMAX=10;
/* 組閣で選んだ大臣（G.min）の分野は、お金が BOOST 倍の効きめになる */
const BOOST=1.5,mul=(G,k)=>G.min===k?BOOST:1;
const mixOf=(k,a,u=1)=>{const l=TOP.filter(t=>t.k===k),c=l.reduce((s,t)=>s+t.c,0);return l.map(t=>({t,m:Math.pow(a*u/NC[k],.85),x:a/c}))};
const stepUp=(x,left)=>Math.min(STEP,left,NMAX-x),stepDn=x=>x%STEP||Math.min(STEP,x); // 予算は1兆円きざみなので、最後の＋だけ1兆円になることがある
const nFund=G=>cl(Math.round(20+fundOf(G).reduce((a,x)=>a+x[1],0)),TAX.min,TAX.max)+(G.seatTo>=G.y?SEAT:0),nCost=a=>Object.values(a).reduce((s,x)=>s+x,0);

/* ==== 組閣 ==== 候補は3人。総選挙のあとは、今の大臣も候補に入る */
function candidates(G){const l=CAT.map(c=>c[0]).filter(k=>k!==G.min),o=G.min?[G.min]:[];while(o.length<3)o.push(l.splice(Math.floor(roll(G)*l.length),1)[0]);return G.cand=o}
function appoint(G,k){const same=G.min===k;G.min=k;G.log.push({y:Y0+Math.max(0,G.y-1)+(G.y?1:0),m:0,id:'cab',cab:1,g:'国内',n:`組閣。${MIN[k][0]}${same?'は続投':'を選ぶ'}`,t:''})}
/* ==== 解散・総選挙 ==== 年の終わりに出られる。勝つと衆議院の任期と同じ4年間、毎年の予算が SEAT 兆円ふえる。それまでの失敗（G.miss）も帳消しになる。負けると退陣。4年たつまで、次はできない */
const SEAT=6,winRate=G=>Math.round(100*cl(.5+(G.sup-50)*.022,.03,.97))/100,canElect=G=>!(G.seatTo>G.y)&&G.y<G.years&&!G.out;
function elect(G){const p=winRate(G),d=roll(G),win=d<p,seat=Math.round(win?51+Math.min(17,(p-d)*24):49-Math.min(18,(d-p)*30));if(win){G.seatTo=G.y+4;G.miss=0}else G.out='elect';G.log.push({y:Y0+G.y-1,m:11,id:'elect',g:'国内',n:win?'衆議院の総選挙に勝つ':'衆議院の総選挙に敗れる',t:`与党の議席は${seat}%。`,ok:win});return{win,p,seat}}
/* エンドレス（mode 'e'）：支持率が FALL を下回った年の終わりに退陣。年がたつほど、備えが古びる速さ・出来事の強さ・飽きられ方が増す */
/* 1年ごとに増す厳しさ：飽きられ方、備えの古び、出来事の強さ、力のおとろえ */
const DIFF=[.9,2.2,.08,.1];
const old=G=>G.mode==='e'?Math.max(0,G.y-3):0;
/* ==== 今年の危機 ==== 年の初めに予告する。1年目は1つ、2年目からは2つのうちどちらかが起きる。
 need の2分野に今年いくら配ったかで「備え」が決まり、起きたときに3つの手（act）から1つを選ぶ。1つの分野に頼る手は、その分野のお金が lean の割合で効く。
 選んだ手の見こみが外れると失敗。1回目は支持率が大きく下がり、2回目で退陣。去年の危機とは分野が重ならないものを選ぶので、去年の配分のままでは防げない */
const CR={base:-.28,good:.7,yen:.074,pow:.005,cap:10,lean:1.3,sup:[-14,0,4],n:[0,0,.03,.06,.09],e:.04};
const powOf=(G,k)=>k==='res'?35+(G.s.ene-16)*1.6+(G.s.foo-36)*2.2:G.s[k];
// c を渡すとその手の見こみ、渡さないと今の備え（2分野を同じ重さで見る）
function chance(G,id,a,c){const e=evOf(id),q=e.need.map(k=>Math.min(CR.cap,a[k]||0)*mul(G,k)),L=CR.lean,k=c?c[1]:2,y=k===0?q[0]*L+q[1]*(2-L):k===1?q[0]*(2-L)+q[1]*L:q[0]+q[1],w=(powOf(G,e.need[0])+powOf(G,e.need[1]))/2;return Math.round(100*cl(CR.base+y*CR.yen+(c?c[2]:0)+(G.aid||0)/100+(cl(w,20,80)-50)*CR.pow-(G.mode==='e'?CR.e*(G.y-1):CR.n[G.y-1]||0),.03,1))/100}
// 最後の年は「来年の予算」がないので、代わりに支持率で払う
const lastFx=(G,fx)=>{if(fx.fund&&G.y>=G.years){const{fund,...f}=fx;return{...f,sup:(f.sup||0)+fund*(fund<0?2:1)}}return fx},actFx=(G,c)=>lastFx(G,c[3]);
function foresee(G){const last=G.crisis?evOf(G.crisis).need:[],ok=BIG.filter(e=>e.need&&!(G.used[e.id]&&!(G.mode==='e'&&G.y-G.used[e.id]>4))),W=e=>Math.min(30,Math.max(0,e.w(G)))+(e.w(G)>0?6:0);
  const pick=f=>{let l=ok.filter(e=>W(e)>0&&f(e));if(!l.length)l=ok.filter(e=>W(e)>0);let s=l.reduce((a,e)=>a+W(e),0)*roll(G);return l.find(e=>(s-=W(e))<=0)||l[0]},over=(a,b)=>a.filter(k=>b.includes(k)).length;
  const A=pick(e=>!over(e.need,last));if(G.y===1)return G.sign=[A.id],G.hit=A.id;const B=pick(e=>e!==A&&!over(e.need,A.need)&&over(e.need,last)<2);G.sign=B===A?[A.id]:[A.id,B.id];G.hit=G.sign[Math.floor(roll(G)*G.sign.length)]}
function beginYear(G){G.y++;G.aid=0;if(G.mode==='e')G.flag={};G.shG=G.shI=G.shW=G.shT=0;G.ev=[];foresee(G);return G}
function pickEv(G,list){const c=list.map(e=>[e,G.used[e.id]&&!(G.mode==='e'&&G.y-G.used[e.id]>4)?0:Math.max(0,e.w(G))]);let s=c.reduce((a,x)=>a+x[1],0);if(s<=0)return null;let r=roll(G)*s;for(const[e,w]of c){r-=w;if(w>0&&r<=0)return e}return c.find(x=>x[1]>0)[0]}
/* 予算を実行し、その年の出来事を決める */
function runYear(G,a){G.had=nFund(G);G.plan={a:{...a}};G.extra=0;for(const k in a)G.put[k]=(G.put[k]||0)+a[k]*mul(G,k);G.inv=(G.inv||0)*TAX.keep+(a.eco||0)*mul(G,'eco');
  // 手をかけない分野は、少しずつ古くなる
  for(const k in G.s)if(k!=='ene'&&k!=='foo')G.s[k]=cl(G.s[k]-(k==='soc'||k==='fam'?1.6:2.5)*(1+old(G)*DIFF[3]),3);if(old(G)){G.s.ene-=Math.max(0,G.s.ene-12)*.05;G.s.foo-=Math.max(0,G.s.foo-32)*.05}G.s.foo=cl(G.s.foo-.35,5);
  for(const k in a)if(a[k])for(const{t,m,x}of mixOf(k,a[k],mul(G,k))){G.lv[t.id]=(G.lv[t.id]||0)+x;G.spent[t.id]=(G.spent[t.id]||0)+t.c*x;apply(G,t.fx,m)}
  // 火種：外交と対話で下がり、守りの弱さでも、備えすぎでも上がる
  for(const k in G.R){const base=HOT[k][3];let d=(roll(G)-.46)*13+(base-G.R[k])*.08-(G.s.dip-50)*.09;if(k==='tw'||k==='kr'){d-=(cl(G.s.def,0,70)-48)*.12;if(G.s.def>72&&G.s.dip<56)d+=5}if(k==='cy')d-=(G.s.cyb-40)*.1;G.R[k]=cl(G.R[k]+d,3,97)}
  // 予告した危機1つと、小さな出来事1つ。前に選んだ手が返ってくる年は、小さな出来事は半分に減る
  const di=G.due.findIndex(d=>d.y<=G.y),af=di<0?null:G.due.splice(di,1)[0],big=evOf(G.hit),ft=pickFeat(G),sm=(af||ft)&&roll(G)<.5?null:pickEv(G,SMALL.concat(BIG.filter(e=>e.good)));G.used[big.id]=G.y;G.crisis=big.id;if(sm)G.used[sm.id]=G.y;
  // 0＝4月。豪雨や猛暑は季節に合わせる
  const mo=(e,[a,b])=>{const[x,y]=e&&e.mo||[a,b];return x+Math.floor(roll(G)*(y-x+1))};G.ev=[[mo(sm,[1,3]),sm],[mo(big,[2,8]),big]].filter(e=>e[1]).sort((p,q)=>p[0]-q[0]).map(([m,e])=>({m,id:e.id,big:e===big}));if(af)G.ev.unshift({m:Math.min(1,G.ev[0].m),id:evOf(af.k.slice(0,-1)).id,af});if(ft)G.ev.push({m:9+Math.floor(roll(G)*2),id:'feat',ft});return G.ev}
/* 支持率：1つの分野だけでは上がりきらないようにする。手取りの効きめは ±SUP.top で頭打ち。どの分野も、はじまりより良くなったぶんだけ効く */
const SUP={wage:1.2,top:1.6,soc:.08,med:.13,edu:.14,saf:.13,dip:.12,def:.12,tec:.03,res:.11,c:-4.3,r:.2};
const popular=G=>[['wage',SUP.top*Math.tanh(G.wage*SUP.wage/SUP.top)],...[['soc',50],['med',56],['edu',50],['saf',45],['dip',50],['def',48],['tec',50],['res',38]].map(([k,b])=>[k,(powOf(G,k)-b)*SUP[k]])];
const evOf=id=>BIG.find(e=>e.id===id)||SMALL.find(e=>e.id===id);
/* 備えの点数と、打撃の倍率 */
function impact(G,e){if(!e.r||e.good)return{r:null,m:1,lv:2};const r=cl(e.r(G)-old(G)*DIFF[1]);return{r,m:cl(1.28-r/72,.2,1.2)*(1+old(G)*DIFF[2]),lv:r>=60?2:r>=43?1:0}}
/* 効いた政策：これまでに入れたお金の多い順 */
const helped=(G,e)=>[...new Set((e.by||[]).map(i=>TOP.find(t=>t.id===i).k))].map(k=>({n:CAT.find(c=>c[0]===k)[1],c:Math.round(TOP.filter(t=>t.k===k).reduce((a,t)=>a+(G.spent[t.id]||0),0))})).filter(h=>h.c);
const logEv=(G,e,x,o)=>{o={y:Y0+G.y-1,m:x.m,id:e.id,n:e.n,g:e.g,good:!!e.good,big:!!x.big,yen:0,...o};if(o.yen>=50)G.debt+=o.yen*.12;G.log.push(o);return o};
const dmg=(e,m)=>e.yen?Math.max(e.yen>50?5:.1,e.yen*m/1.2):0;
/* 小さな出来事：選択はなく、これまでの備えで決まる */
function strike(G,x){const e=evOf(x.id),im=impact(G,e),T=e.nt||e.t;apply(G,e.hit,im.m);if(im.lv===2&&im.r!=null)G.sup=cl(G.sup+3,4,92);if(e.nx)apply(G,e.nx);return logEv(G,e,x,{t:Array.isArray(T)?T[im.lv]:T,lv:im.lv,r:im.r,yen:dmg(e,im.m),help:helped(G,e).slice(0,2)})}
/* 前に選んだ手が返ってくる。i＝選んだほう（0か1）。af＝{y:返ってくる年, k:鍵, f:選んだ年度, ch:選んだ手} */
function follow(G,x,i){const A=AFTER[x.af.k],c=A[3+i];apply(G,lastFx(G,c[1]));return logEv(G,evOf(x.id),x,{n:A[1],ch:c[0],t:`${c[2]}「${c[3].replace(/「/g,'『').replace(/」/g,'』')}」`,who:c[2],say:c[3],af:x.af})}
/* 今年成し遂げたこと。条件を満たした、まだ起きていないものから1つ。同じ分野は下の段から。今年お金を多く入れた分野ほど選ばれやすい */
function pickFeat(G){const seen={},l=Object.keys(FEATS).filter(id=>{const f=FEATS[id];if(G.ft[id]||!f.ok(G))return false;if(f.tier<5){if(seen[f.k])return false;seen[f.k]=1}return true});if(!l.length)return null;const w=id=>1+(G.plan.a[FEATS[id].k]||0)+(FEATS[id].tier===5?4:0);let r=roll(G)*l.reduce((s,id)=>s+w(id),0);return l.find(id=>(r-=w(id))<=0)||l[0]}
function feat(G,x){const f=FEATS[x.ft];G.ft[x.ft]=G.y;apply(G,lastFx(G,f.fx));const o={y:Y0+G.y-1,m:x.m,id:'feat',ft:x.ft,k:f.k,n:f.n,g:'成し遂げたこと',good:true,yen:0,t:f.t,who:f.who,say:f.say};G.log.push(o);return o}
/* 今年の危機：i 番目の手を選ぶ。外れると失敗（G.miss）。2回目で退陣（G.fall） */
function respond(G,x,i){const e=evOf(x.id),c=e.act[i],p=chance(G,e.id,G.plan.a,c),ok=roll(G)<p,lv=ok?(p>=CR.good?2:1):0,m=[1.2,.6,.3][lv];if(!ok){G.bad=G.y;if(++G.miss>1)G.fall=e.id}G.due.push({y:G.y+AFTER[e.id+i][0],k:e.id+i,f:Y0+G.y-1,ch:c[0]});apply(G,e.hit,m);apply(G,actFx(G,c));G.sup=cl(G.sup+CR.sup[lv],4,92);if(e.nx)apply(G,e.nx[lv]);return logEv(G,e,x,{ch:c[0],ok,p,lv,t:c[ok?4:5],who:VOICE[e.id][i][0],say:VOICE[e.id][i][ok?1:2],yen:dmg(e,m)})}
/* 1年のまとめの声：いちばん多く回した分野と、1円も回さず力の弱い分野。同じ声は、ひと回りするまで出さない */
function voices(G){const a=G.plan.a,u=G.vu||(G.vu=[]),K=CAT.map(c=>c[0]),one=(l,i)=>{if(!l.length)return null;const k=l.find(k=>!u.includes(k+i))||l[0];u.push(k+i);if(u.length>9)u.shift();return{k,up:!i,who:FVOICE[k][0],say:FVOICE[k][1+i]}};return[one(K.filter(k=>a[k]>0).sort((x,y)=>a[y]*mul(G,y)-a[x]*mul(G,x)),0),one(K.filter(k=>!a[k]).sort((x,y)=>powOf(G,x)-powOf(G,y)),1)].filter(Boolean)}
function closeYear(G){const s=G.s,A=G.mode==='e'&&G.y>3?AMPE:AMP;
  G.wg=G.wg*.4+3*.6+G.shW*.8-(G.T-48)*.012;
  const g=(A===AMP?.9:.55)+A.g*((s.eco-49)*.05+(s.tec-50)*.03+(G.wg-3)*.4+(s.edu-54)*.01+G.shG);
  G.infl=cl(2.1+(G.infl-2.1)*.3+G.shI*(1.12-s.ene/90),-1,18);G.wage=A.wage*(g*.75+G.liv*.16-(G.infl-2.1)*.5+(s.soc-50)*.012);G.liv*=.45;
  G.real*=1+g/100;G.gdp*=1+(g+G.infl*.85)/100;G.livI=(G.livI||100)*(1+G.wage/100);
  G.debt+=A.debt*(39.5+Math.max(0,G.rate-2.8)*4-(g-.8)*2-12);G.debtR=G.debt/G.gdp*100;G.rate=Math.max(.5,G.rate+(G.infl-2.6)*.08+(G.debtR-164)*.012);
  G.birth*=1-.024+A.birth*((s.fam-37)*.00125+cl(G.wage,-4,4)*.003-(G.flag.quake&&G.log.some(l=>l.y===Y0+G.y-1&&/nankai|shuto/.test(l.id))?.015:0));
  const R=G.R,av=(R.tw*1.5+R.kr+R.me+R.eu+R.tr*1.2+R.cy*.6)/6.3;G.T=cl(G.T*.35+(av+4)*.65+G.shT*.8-G.wor*.08+1,4,98);
  const q=popular(G),d=q.reduce((a,x)=>a+x[1],0)+SUP.c+(46-G.sup)*SUP.r-old(G)*DIFF[0];G.sup=cl(G.sup+d*A.sup,4,92);G.plus=q.sort((a,b)=>b[1]-a[1])[0][0];
  G.g=g;G.hist.push(snap(G));return{g}}

/* 来年の予算。why：20兆円からの増減の内わけ（足すと、ちょうど合うように丸める）。next：今の配り方のままで、危機をふつうにしのいだときの見こみ */
function fundWhy(G){const q={...G,y:G.y+1},n=nFund(q),seat=G.seatTo>=q.y?SEAT:0,l=fundOf(q).map(([k,v])=>[k,Math.round(v),v]);let d=n-seat-20-l.reduce((a,x)=>a+x[1],0);l[0][1]+=d;if(seat)l.push(['seat',seat]);return{n,l:l.filter(x=>x[1]).map(x=>[x[0],x[1]])}}
function fundNext(G,a){const q=JSON.parse(JSON.stringify(G));runYear(q,a);for(const id of G.sign)apply(q,evOf(id).hit,.6/G.sign.length);closeYear(q);q.y++;return nFund(q)}

/* ==== 結末 ==== */
function ending(G){const s=G.s,h=G.hist[0],T=G.T,b=G.birth/67.1,big=G.log.find(l=>/nankai|shuto/.test(l.id)),c={};for(const t of TOP)c[t.k]=(c[t.k]||0)+(G.spent[t.id]||0);const tot=Object.values(c).reduce((a,x)=>a+x,0)||1,resi=(s.ene-16)*1.6+(s.foo-36)*2.2,av=(s.def+s.dip+s.edu+s.med+s.eco+s.tec+s.saf)/7,mn=Math.min(s.def,s.dip,s.edu,s.med,s.eco,s.tec,s.saf);
  const li=(G.livI||100);
  let j=G.flag.war?'war':G.debtR>180||G.rate>5?'debt':big&&big.lv===0?'ruin':big&&big.lv===2?'stand':s.soc<41?'split':li<95?'price':null;
  if(!j){const q=[['tech',G.real>=101&&li>=96?(s.tec-70)/8:-1],['baby',(b-1.035)/.035],['peace',s.dip>70&&T<46?(s.dip-70)/8+(46-T)/14:-1],['fort',s.def>70&&c.def/tot>.2?(s.def-70)/7:-1],['self',(resi-27)/9],['care',(s.med-69)/8],['learn',(s.edu-66)/8],['rich',(G.real-106.5)/3]].sort((a,b)=>b[1]-a[1]);j=q[0][1]>0?q[0][0]:av>53.5&&mn>43?'even':G.real<102.5&&b<.95?'shrink':'same'}
  const w=G.flag.war||(T>70)?'fire':T>58?'bloc':T<38&&G.wor>11?'help':T<41?'talk':G.used.mine&&G.used.crop||G.used.hormuz&&G.used.crop||G.used.mine&&G.used.hormuz?'grab':G.wg<2.2?'slump':s.tec>66?'race':'edge';
  const top=Object.entries(c).sort((a,b)=>b[1]-a[1]);return{j,w,cat:c,top,tier:Object.fromEntries(CAT.map(([k])=>{const x=k==='res'?35+resi*1.05:s[k];return[k,x>=62?2:x>=44?1:0]})),life:li,birth:b}}
/* ==== 大きく変わった指標 ==== [鍵, 名前, 目安の幅, 上がるとよい？, 見せ方] */
const IND=[['def','守りの力',26,1,'点'],['dip','外交の力',26,1,'点'],['edu','教育の力',26,1,'点'],['med','医療の力',26,1,'点'],['tec','技術の力',28,1,'点'],['saf','防災の力',26,1,'点'],['soc','社会のつながり',22,1,'点'],['real','経済の大きさ',7,1,'%'],['liv','家計の手取り',8,1,'%'],['birth','生まれる子ども',6,1,'万人'],['ene','エネルギー自給率',17,1,'%'],['foo','食料自給率',9,1,'%'],['debtR','国の借金（GDP比）',14,-1,'%'],['T','世界の緊張',18,-1,'点'],['infl','物価の上がり方',2.5,-1,'%']];
// 分野の力（防災の力など）は1つまで。残りは暮らしや経済に出た変化にする
function changes(a,b,n=3){const v=(h,k)=>k in h.s?h.s[k]:h[k];return IND.map(([k,name,w,d,u])=>{const cu=/real|liv|birth|debtR|ene|foo/.test(k)?Math.max(1,(b.y-a.y)/3):1,x=v(a,k),y=v(b,k),dec=/birth|ene|foo|infl/.test(k)?1:0;return{k,name,x,y,d:y-x,z:Math.abs(y-x)/w/cu,good:(y-x)*d>0,u,dec}}).filter(c=>c.x.toFixed(c.dec)!==c.y.toFixed(c.dec)).sort((p,q)=>q.z-p.z).filter((c,i,l)=>c.u!=='点'||c.k==='T'||c===l.find(o=>o.u==='点'&&o.k!=='T')).slice(0,n)}
function titleOf(G){const c=changes(G.hist[0],G.hist[G.hist.length-1],1)[0]||{k:'real',d:1},i=c.d>0?0:1;return{id:c.k+i,pre:G.mode==='e'?RANK_E.find(r=>G.y>=r[0])[1]:RANK.find(r=>G.sup>=r[0])[1],n:TITLE[c.k][i],c}}
if(typeof module!=='undefined')module.exports={feat,FEATS,stepUp,TAX,fundWhy,fundNext,follow,voices,lastFx,AFTER,VOICE,FVOICE,SUP,popular,newGame,candidates,appoint,winRate,canElect,elect,MIN,BOOST,SEAT,CR,chance,actFx,DIFF,FALL,changes,titleOf,CATK:CAT.map(c=>c[0]),nFund,nCost,beginYear,runYear,strike,respond,closeYear,ending,impact,evOf,RANK,TITLE,TOP,CAT,JP,WD,BIG,SMALL,YEARS,cl};
