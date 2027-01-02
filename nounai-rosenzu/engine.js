// 所要時間の計算（画面に依存しない部分）。時間の単位はすべて「10秒」
function Engine(O){const D=new Map([...O.B].map((c,i)=>[c,i])),NL=O.L.length,W=NL+1;
// legs[路線].get(駅).get(行き先) = [乗っている時間, 列車の種別]。待ち時間は入れない
const legs=O.T.map(T=>{const c=[...T.a,...T.t.flatMap(x=>x[1])],M=new Map;T.a.forEach((k,i)=>{const m=new Map;c.forEach((q,j)=>{const p=(i*c.length+j)*4,s=T.s.substr(p,4);if(q!==k&&s!=='!!!!')m.set(q,[D.get(s[0])*90+D.get(s[1]),D.get(s[2])*90+D.get(s[3])])});if(m.size)M.set(k,m)});return M});
const at=O.N.map(()=>[]),walks=O.N.map(()=>[]);legs.forEach((M,l)=>{for(const k of M.keys())at[k].push(l)});
O.W.forEach(([a,b,t,l,m])=>{if(a===b)return;walks[a].push([b,t,l,m]);walks[b].push([a,t,l,m])});
const thr=(l,t)=>{for(const[m,a]of O.T[l].t)if(a.includes(t))return m;return l};
const arrL=(l,t)=>at[t].includes(l)?l:thr(l,t); // 路線 l に乗って t で降りたときの、降りたホームの路線
const xfer=(k,a,b)=>{if(a===b)return 12;const o=O.X[k]||[],p=a*100+b,q=b*100+a;for(let i=0;i<o.length;i+=2)if(o[i]===p||o[i]===q)return o[i+1]*6;return 24};
const wt=(w,a)=>(a===w[2]?w[3]:w[1])*6;
// 状態は (駅, 降りたホームの路線, その前に乗っていた路線)。直通で着いたときは、乗っていた路線を3つ目に入れる
// （例：横浜線で横浜に着くと降りたホームは京浜東北・根岸線。そこで根岸線に乗り換えられるようにするため）。同じ路線に乗り直す行き方
// （例：山手線→東海道線→山手線）は、同じ区間を重複して乗っているように見えるので除く
const rel=O.N.map((_,k)=>new Set([...at[k],...walks[k].flatMap(w=>at[w[0]])]));
// 3つ目は、ふつうに着いたときは「その前に乗っていた路線」、直通で着いたときは NL+1+「乗っていた路線」
const W2=2*NL+1,st=(k,a,p)=>(k*W+a)*W2+p,sta=u=>((u/W2)|0)%W,stk=u=>(u/(W*W2))|0;
// s から全部の駅への、いちばん早い行き方
function from(s){const d=new Map,pv=new Map,n=new Map,S=st(s,NL,NL),q=[[S]];d.set(S,0);n.set(S,0);
 const put=(v,c,p)=>{const m=n.get(p.u)+(p.pre?2:1),o=d.get(v);if(o===undefined||c<o){d.set(v,c);pv.set(v,p);n.set(v,m);(q[c]=q[c]||[]).push(v)}else if(c===o&&m<n.get(v)){pv.set(v,p);n.set(v,m)}}; // 同じ時間なら、乗り換えの少ないほう
 for(let c=0;c<q.length;c++)for(const u of q[c]||[]){if(d.get(u)!==c||(sta(u)===NL&&u!==S))continue;const k=stk(u),a=sta(u),pr=u%W2;
  const ride=(k2,l,c2,pre)=>{for(const[t,v]of legs[l].get(k2)){const al=arrL(l,t);put(st(t,al,al!==l?NL+1+l:rel[t].has(a)?a:NL),c2+v[0],{u,pre,k:k2,l,t})}};
  for(const l of at[k])if((l!==a||pr>NL)&&l!==pr)ride(k,l,c+(u===S?0:xfer(k,a,l)),null); // 直通で着いたホームの路線への乗り換え（横浜線→横浜→根岸線）は許す
  for(const w of walks[k]){put(st(w[0],NL,NL),c+wt(w,a),{u,k,l:NL,t:w[0]});for(const l of at[w[0]])if(l!==a)ride(w[0],l,c+(l===w[2]?w[3]*6:wt(w,a)),w)}} // 徒歩をはさんだ乗り直しは重複乗車に見えないので許す
 return{d,pv,n,S}}
const best=(r,t)=>{let b=-1;for(let a=0;a<W;a++)for(let p=0;p<W2;p++){const v=st(t,a,p);if(!r.d.has(v))continue;if(b<0||r.d.get(v)<r.d.get(b)||(r.d.get(v)===r.d.get(b)&&r.n.get(v)<r.n.get(b)))b=v}return b};
const time=(r,t)=>r.d.get(best(r,t));
// 行き方を [{from,to,line}] で返す。line が NL なら徒歩
function path(r,t){const p=[];for(let u=best(r,t);u!==r.S;){const e=r.pv.get(u);p.unshift({from:e.k,to:e.t,line:e.l});if(e.pre)p.unshift({from:stk(e.u),to:e.k,line:NL});u=e.u}return p}
// 行き方の時間を1区間ずつ計算する。x＝乗る前の乗り換え、t＝乗っている時間（待ちこみ）
function cost(p){let a=NL,sum=0;const out=p.map((g,i)=>{let x=0,t,y=0;
  if(g.line===NL){const w=walks[g.from].find(w=>w[0]===g.to),n=p[i+1];t=a===w[2]||(n&&n.line===w[2])?w[3]*6:w[1]*6;a=NL}
  else{[t,y]=legs[g.line].get(g.from).get(g.to);if(a!==NL)x=xfer(g.from,a,g.line);a=arrL(g.line,g.to)}
  sum+=x+t;return{...g,x,t,y}});return{sum,legs:out}}
return{O,NL,legs,at,walks,thr,arrL,from,time,path,cost,xfer,name:(k,l)=>O.A[l*1000+k]||O.N[k][0]}}
if(typeof module!=='undefined')module.exports=Engine;
