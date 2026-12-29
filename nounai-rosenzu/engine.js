// 所要時間の計算（画面に依存しない部分）。時間の単位はすべて「10秒」
function Engine(O){const D=new Map([...O.B].map((c,i)=>[c,i])),NL=O.L.length,W=NL+1;
// legs[路線].get(駅).get(行き先) = [時間, 列車の種別]。時間には、待ち時間の平均が入っている
const legs=O.T.map(T=>{const c=[...T.a,...T.t.flatMap(x=>x[1])],M=new Map;T.a.forEach((k,i)=>{const m=new Map;c.forEach((q,j)=>{const p=(i*c.length+j)*3,s=T.s.substr(p,3);if(q!==k&&s!=='!!!')m.set(q,[D.get(s[0])*90+D.get(s[1]),D.get(s[2])])});if(m.size)M.set(k,m)});return M});
const at=O.N.map(()=>[]),walks=O.N.map(()=>[]);legs.forEach((M,l)=>{for(const k of M.keys())at[k].push(l)});
O.W.forEach(([a,b,t,l,m])=>{walks[a].push([b,t,l,m]);walks[b].push([a,t,l,m])});
const thr=(l,t)=>{for(const[m,a]of O.T[l].t)if(a.includes(t))return m;return l};
const arrL=(l,t)=>at[t].includes(l)?l:thr(l,t); // 路線 l に乗って t で降りたときの、降りたホームの路線
const xfer=(k,a,b)=>{if(a===b)return 12;const o=O.X[k]||[],p=a*100+b,q=b*100+a;for(let i=0;i<o.length;i+=2)if(o[i]===p||o[i]===q)return o[i+1]*6;return 24};
const wt=(w,a)=>(a===w[2]?w[3]:w[1])*6;
// s から全部の駅への、いちばん早い行き方
function from(s){const d=new Uint16Array(O.N.length*W).fill(65535),pv=new Array(d.length),S=s*W+NL,q=[[S]];d[S]=0;
 const put=(n,c,p)=>{if(c<d[n]){d[n]=c;pv[n]=p;(q[c]=q[c]||[]).push(n)}};
 for(let c=0;c<q.length;c++)for(const u of q[c]||[]){if(d[u]!==c||(u%W===NL&&u!==S))continue;const k=u/W|0,a=u%W;
  const ride=(k2,l,c2,pre)=>{for(const[t,v]of legs[l].get(k2))put(t*W+arrL(l,t),c2+v[0],{u,pre,k:k2,l,t})};
  for(const l of at[k])if(l!==a)ride(k,l,c+(u===S?0:xfer(k,a,l)),null);
  for(const w of walks[k]){put(w[0]*W+NL,c+wt(w,a),{u,k,l:NL,t:w[0]});for(const l of at[w[0]])ride(w[0],l,c+(l===w[2]?w[3]*6:wt(w,a)),w)}}
 return{d,pv,S}}
const best=(r,t)=>{let b=t*W;for(let a=0;a<W;a++)if(r.d[t*W+a]<r.d[b])b=t*W+a;return b};
const time=(r,t)=>r.d[best(r,t)];
// 行き方を [{from,to,line}] で返す。line が NL なら徒歩
function path(r,t){const p=[];for(let u=best(r,t);u!==r.S;){const e=r.pv[u];p.unshift({from:e.k,to:e.t,line:e.l});if(e.pre)p.unshift({from:e.u/W|0,to:e.k,line:NL});u=e.u}return p}
// 行き方の時間を1区間ずつ計算する。x＝乗る前の乗り換え、t＝乗っている時間（待ちこみ）
function cost(p){let a=NL,sum=0;const out=p.map((g,i)=>{let x=0,t,y=0;
  if(g.line===NL){const w=walks[g.from].find(w=>w[0]===g.to),n=p[i+1];t=a===w[2]||(n&&n.line===w[2])?w[3]*6:w[1]*6;a=NL}
  else{[t,y]=legs[g.line].get(g.from).get(g.to);if(a!==NL)x=xfer(g.from,a,g.line);a=arrL(g.line,g.to)}
  sum+=x+t;return{...g,x,t,y}});return{sum,legs:out}}
return{O,NL,legs,at,walks,thr,arrL,from,time,path,cost,xfer,name:(k,l)=>O.A[l*1000+k]||O.N[k][0]}}
if(typeof module!=='undefined')module.exports=Engine;
