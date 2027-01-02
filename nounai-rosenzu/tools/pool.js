// raw.json から出題する区間を選び、../data.js を書き出す。使い方: node pool.js <都市> <raw.json>。書き出し先は、東京が ../data.js、ほかは ../data-<都市>.js
const fs=require('fs'),path=require('path'),O=JSON.parse(fs.readFileSync(process.argv[3])),CT=process.argv[2],C=require('./config-'+CT+'.js'),E=require('../engine.js')(O),N=O.N.length;
let seed=20261229;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SA=O.L.findIndex(l=>l.k==='SA'),SG=O.L.findIndex(l=>l.k==='SG');
const deg=O.N.map((_,k)=>E.at[k].length),tram=k=>E.at[k].every(l=>l===SA||l===SG);
const pools=[[],[],[],[],[]];let bad=0;const far=new Set;
for(let s=0;s<N;s++){if(!O.N[s][4]||!deg[s])continue;const r=E.from(s);
 for(let t=0;t<N;t++){if(t===s||!O.N[t][4]||!deg[t])continue;const T=E.time(r,t)/6;if(T>9999){far.add(O.N[t][0]);continue}const p=E.path(r,t),c=E.cost(p).sum/6;if(Math.abs(c-T)>.01)bad++;
  const tr=p.filter(g=>g.line!==E.NL).length,w=p.some(g=>g.line===E.NL);if(tr<2||w&&(p[0].line===E.NL||p[p.length-1].line===E.NL))continue;
  // 乗り換え1回までの、いちばん早い行き方と、その選択肢の数
  const one=[];for(const l of E.at[s]){for(const[k,v]of E.legs[l].get(s)){if(k===t){one.push([v[0]/6,-1]);continue}for(const m of E.at[k]){const e=E.legs[m].get(k).get(t);if(e&&m!==l)one.push([(v[0]+E.xfer(k,E.arrL(l,k),m)+e[0])/6,k])}}}
  one.sort((a,b)=>a[0]-b[0]);const g=one.length?one[0][0]-T:99,alt=new Set(one.filter(x=>x[0]<T+6).map(x=>x[1])).size,ds=Math.min(deg[s],deg[t]),dm=Math.max(deg[s],deg[t]);
  const o={s,t,T,w,tr};
  if(tram(s)&&tram(t))continue;
  // 東京より路線の少ない都市は、条件をゆるめる
  if(C.POOLRELAX){if(tr===2&&!w&&T>=10&&T<=30&&dm>=2)pools[0].push(o);else if(tr===2&&!w&&T>=15&&T<=40&&alt>=2)pools[1].push(o);else if(tr===2&&!w&&T>=20&&T<=45)pools[2].push(o);
   if(tr===3&&!w&&T>=18&&T<=70&&g>=1)pools[3].push(o);if(tr>=2&&(w||tr>=4)&&T>=18&&T<=80&&g>=1)pools[4].push(o);continue}
  if(C.CITY){if(tr===2&&!w&&T>=10&&T<=40){if(ds>=2&&alt>=1)pools[0].push(o);else if(dm>=2&&alt>=2)pools[1].push(o);else if(ds===1&&T>=15&&alt>=2)pools[2].push(o)}
   if(tr===3&&!w&&T>=18&&T<=70&&g>=1)pools[3].push(o);if(tr>=2&&(w||tr>=4)&&T>=18&&T<=80&&g>=1)pools[4].push(o);continue}
  if(tr===2&&!w&&ds>=3&&T>=14&&T<=32&&alt>=3)pools[0].push(o);
  else if(tr===2&&!w&&ds>=2&&T>=18&&T<=42&&alt>=3)pools[1].push(o);
  else if(tr===2&&!w&&ds===1&&T>=22&&T<=50&&alt>=4)pools[2].push(o);
  if(tr===3&&g>=1.5&&g<=15&&T>=25&&T<=58&&ds===1&&!w)pools[3].push(o);
  if(tr>=3&&(w||tr>=4)&&T>=30&&T<=75&&g>=2)pools[4].push(o)}}
console.log('候補',pools.map(p=>p.length).join(' '),'計算の食いちがい',bad,far.size?'行けない駅 '+[...far]:'');
// 同じ駅がつづけて出ないように、駅ごとの出番を平らにして、むずかしさごとに選ぶ
const P=pools.map((c,i)=>{const use=new Map,out=[],seen=new Set;for(let j=c.length-1;j>0;j--){const k=rnd()*(j+1)|0;[c[j],c[k]]=[c[k],c[j]]}
 for(let cap=2;out.length<400&&cap<40;cap++)for(const o of c){if(out.length>=400)break;const id=o.s*1000+o.t,re=o.t*1000+o.s;if(seen.has(id)||seen.has(re)||(use.get(o.s)||0)>=cap||(use.get(o.t)||0)>=cap||((tram(o.s)||tram(o.t))&&rnd()<.6))continue;seen.add(id);use.set(o.s,(use.get(o.s)||0)+1);use.set(o.t,(use.get(o.t)||0)+1);out.push(o)}
 for(let j=out.length-1;j>0;j--){const k=rnd()*(j+1)|0;[out[j],out[k]]=[out[k],out[j]]}return out});
// 地図：快速などの線は、並んで走る各駅停車の線の駅を通るように直す
{const base=(C.BASE||['JY','JK','JB','JA']).map(k=>O.L.findIndex(l=>l.k===k)),dist=(a,b)=>Math.hypot((O.N[a][2]-O.N[b][2])*91,(O.N[a][3]-O.N[b][3])*111);
 const adj=l=>{const m=new Map;for(let i=0;i<O.G[l].length;i+=2){const[a,b]=[O.G[l][i],O.G[l][i+1]];m.set(a,[...(m.get(a)||[]),b]);m.set(b,[...(m.get(b)||[]),a])}return m};
 for(const k of C.FASTL||['JA','JC','JT','JJ','JO','JS']){const l=O.L.findIndex(x=>x.k===k),out=[];const ad=base.filter(b=>b!==l).map(adj);
  for(let i=0;i<O.G[l].length;i+=2){const a=O.G[l][i],b=O.G[l][i+1];let bp=null;for(const m of ad){if(!m.has(a)||!m.has(b))continue;const d=new Map([[a,0]]),pr=new Map,q=[a];while(q.length){q.sort((x,y)=>d.get(x)-d.get(y));const u=q.shift();for(const v of m.get(u)){const n=d.get(u)+dist(u,v);if(!d.has(v)||n<d.get(v)){d.set(v,n);pr.set(v,u);q.push(v)}}}
    if(d.has(b)&&d.get(b)<dist(a,b)*1.3){const p=[b];while(p[0]!==a)p.unshift(pr.get(p[0]));if(!bp||p.length>bp.length)bp=p}}
   if(bp)for(let j=1;j<bp.length;j++)out.push(bp[j-1],bp[j]);else out.push(a,b)}O.G[l]=out}}
O.P=P.map(p=>p.flatMap(o=>[o.s,o.t]));
// 前の8分の5が「今日の5区間」、残りがフリー走行（index.html の DN）
P.forEach((p,i)=>{console.log('むずかしさ',i+1,p.length);p.slice(0,7).forEach(o=>console.log('  ',O.N[o.s][0],'→',O.N[o.t][0],o.T.toFixed(1),E.path(E.from(o.s),o.t).map(g=>(g.line===E.NL?'徒歩':O.L[g.line].s)+'→'+O.N[g.to][0]).join(' ')))});
fs.writeFileSync(path.join(__dirname,'../data'+(CT==='tokyo'?'':'-'+CT)+'.js'),'// tools/build.js と tools/pool.js で作ったデータ。手で直さない（作り方は HANDOVER.md）\nvar DATA='+JSON.stringify(O)+';\nif(typeof module!=="undefined")module.exports=DATA;\n');
