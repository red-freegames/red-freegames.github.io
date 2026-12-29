// Transit API（transit.ls8h.com）から取った「駅ごとの発車時刻」を、build.js が読む形（mini-tokyo-3d と同じ形）に直す
// 使い方: node api.js <都市> <駅ごとの発車.json（fetch.py で作る）> <書き出すフォルダ>
const fs=require('fs'),[,,CT,IN,OUT]=process.argv,C=require('./config-'+CT+'.js'),src=JSON.parse(fs.readFileSync(IN));
const nz=s=>s.normalize('NFKC').replace(/[（(].*?[)）]/g,'').replace(/ヶ/g,'ケ').trim();
/* ---- 駅の id を、路線と駅名に ---- */
const own=new Map,ST=new Map; // API の id → [路線, 駅名]
for(const[id,s]of Object.entries(src)){for(const[l,ps]of C.API)if(ps.some(([f,t])=>id.startsWith(f)&&id.split(':').slice(1).join(':').split('station.').pop().split('-').slice(-2)[0]===t)){const n=(C.FIX||{})[s.name]||s.name.normalize('NFKC');own.set(id,[l,n]);const k='X.'+l+'.'+nz(n);if(!ST.has(k))ST.set(k,{id:k,title:{ja:n,en:''},coord:[s.lon,s.lat],l});break}if(!own.has(id))console.log('使わない駅',id)}
/* ---- 列車ごとにまとめる ---- */
const T=new Map,typ=s=>(s||'').replace(/^.*(関空快速|紀州路快速|大和路快速|区間快速|直通快速|新快速|快速急行|区間急行|区間準急|通勤準急|通勤特急|準特急|直通特急|快特|準急|急行|快速|特急).*$/,'$1').replace(/^(?!(関空快速|紀州路快速|大和路快速|区間快速|直通快速|新快速|快速急行|区間急行|区間準急|通勤準急|通勤特急|準特急|直通特急|快特|準急|急行|快速|特急)$).*$/,'各停');
for(const[id,s]of Object.entries(src)){const o=own.get(id);if(!o)continue;for(const[t,r,h,d,y]of s.dep){const m=Math.round(d/60);if(m>930)continue;const j=t.match(/^jrwest-[^:]+:.*-t(\d+)(-\d+)?$/),q=(C.TRIPKEY&&C.TRIPKEY(t,h||''))||(j?'jr'+j[1]:t); // JR西日本は、線区ごとに分かれた同じ列車（番号が同じ）を1本にもどす
  if(!T.has(q))T.set(q,{id:q,r,h:h||'',y:y||'',v:[]});const e=t.match(/endpoint\/([^/]+)/),u=T.get(q);if(e&&!u.h)u.h=e[1];u.v.push({k:'X.'+o[0]+'.'+nz(o[1]),l:o[0],n:nz(o[1]),m,y:typ(y||h||'')})}}
for(const t of T.values()){t.v.sort((a,b)=>a.m-b.m);
 // 同じ駅・同じ時刻が、いくつかの線区や種別でくりかえし出てくるので、1つにまとめる。路線は、いちばん長くつづくものを選ぶ
 const g=[];for(const x of t.v){const p=g.find(y=>y.n===x.n&&Math.abs(y.m-x.m)<2);if(p){p.ls.add(x.l);p.ys.add(x.y)}else g.push({n:x.n,m:x.m,ls:new Set([x.l]),ys:new Set([x.y])})}
 const o=[];for(let i=0;i<g.length;){let bl,bn=0;for(const l of g[i].ls){let j=i;while(j<g.length&&g[j].ls.has(l))j++;if(j-i>bn){bn=j-i;bl=l}}for(let j=0;j<bn;j++,i++)o.push({k:'X.'+bl+'.'+g[i].n,l:bl,m:g[i].m,y:g[i].ys.has('各停')?'各停':[...g[i].ys][0]})}t.v=o;t.d=nz(t.h).replace(/行き?$/,'').split(/[ ・]/).pop();t.ty=t.v[0].y;const ty=C.TYPE&&C.TYPE(t);if(ty){t.ty=ty;t.v.forEach(x=>x.y=ty)}}
const paid=t=>(C.ISPAID||(()=>false))(t);let nP=0;for(const[k,t]of[...T])if(paid(t)){T.delete(k);nP++}
/* ---- 終点に着く時刻：反対向きの列車の、同じ区間の時間を使う ---- */
const seg=new Map;for(const t of T.values())for(let i=1;i<t.v.length;i++){const a=t.v[i-1],b=t.v[i],k=a.k+'>'+b.k;if(!seg.has(k))seg.set(k,[]);seg.get(k).push(b.m-a.m)}
for(const[q,f]of Object.entries(C.ENDT||{})){const k=q.split('>').map(x=>'X.'+x).join('>');if(!seg.has(k))seg.set(k,[f])}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];let nE=0;const miss=new Map;
for(const t of T.values()){const z=t.v[t.v.length-1],l=z.l;let d=t.d;if(C.LASTOF){const x=C.LASTOF(t,z);if(x)d=x}
 if(!d)continue;const c=[l,...((C.JOINL||{})[l]||[])].map(x=>'X.'+x+'.'+nz(d)).find(k=>ST.has(k));if(!c||t.v.slice(-12).some(x=>x.k===c))continue;
 const s=seg.get(z.k+'>'+c)||seg.get(c+'>'+z.k);const f=((C.ENDT||{})[z.k.slice(2)+'>'+c.slice(2)]);if(f==null&&!s){const q=z.k+'>'+c;miss.set(q,(miss.get(q)||0)+1);continue}t.v.push({k:c,l:c.split('.')[1],y:z.y,m:z.m+(f!=null?f:med(s)),end:true});nE++}
for(const[k,n]of miss)if(n>2)console.log('終点までの時間がわからない',k,n);
/* ---- 直通：つなぎ目の駅で、同じ行き先・ほぼ同じ時刻の列車をつなぐ ---- */
const all=[...T.values()],nx=new Map,pv=new Map;let nJ=0;
for(const[a,b,x,any,wait=3]of C.JOIN||[]){const A='X.'+a+'.'+nz(x),B='X.'+b+'.'+nz(x),ins=all.filter(t=>t.v[t.v.length-1].l===a&&!nx.has(t)).map(t=>{const z=t.v[t.v.length-1];if(z.k===A)return[t,z.m];const s=!t.v.some(x=>x.k===A)&&(seg.get(z.k+'>'+A)||seg.get(A+'>'+z.k));return s?[t,z.m+med(s)]:null}).filter(Boolean),outs=all.filter(t=>t.v[0].k===B&&t.v.length>1&&!pv.has(t));let c=0;
 for(const o of outs.sort((p,q)=>p.v[0].m-q.v[0].m)){const w=o.v[0].m,h=ins.filter(([t,m])=>!nx.has(t)&&m-1<=w&&w-m<=wait&&(any||t.d===o.d)).sort((p,q)=>Math.abs(w-p[1])-Math.abs(w-q[1]))[0];if(h){const g=h[0],z=g.v[g.v.length-1];if(z.k!==A)g.v.push({k:A,l:a,y:z.y,m:h[1],end:true});if(any){const y=any===1?g:o;for(const q of[g,o])if(q!==y)q.v.forEach(x=>x.y=(any===1?z:o.v[0]).y)}nx.set(g,o);pv.set(o,g);c++}}
 console.log('直通',a,'→',b,x,c,'本 /',ins.length,outs.length);nJ+=c}
/* ---- 着く時刻 ---- */
// 元データは発車時刻だけなので、長く止まる駅では、停車の時間が乗車時間にまざる。反対向きより2分以上長くかかる区間は、反対向きの時間で着いたことにする
// 直通する列車は、同じ駅がちがう路線の駅になることがあるので、駅の名前でくらべる
const sn=k=>k.split('.').slice(2).join('.'),SG=new Map;for(const[k,v]of seg){const n=k.split('>').map(sn).join('>');SG.set(n,[...(SG.get(n)||[]),...v])}
let nA=0;for(const t of all)for(let i=1;i<t.v.length;i++){const a=t.v[i-1],b=t.v[i],f=b.m-a.m,r=SG.get(sn(b.k)+'>'+sn(a.k));if(!r)continue;const q=med(r);if(f>q+1){b.a=a.m+Math.max(1,q);nA++}}
console.log('停車の時間をのぞいた',nA);
/* ---- 書き出し ---- */
const hm=m=>String((m/60|0)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),types=new Map,tt=new Map(C.API.map(x=>[x[0],[]]));const name=new Map;all.forEach((t,i)=>name.set(t,i));
for(const t of all){const seq=[];for(const s of t.v){const g=seq[seq.length-1];if(g&&g.l===s.l&&g.y===s.y)g.v.push(s);else seq.push({l:s.l,y:s.y,v:[s]})}
 // 1本の列車が2つの路線にまたがるとき（京阪の本線と中之島線など）は、路線ごとに切って、つながりを書く
 seq.forEach((g,j)=>{types.set('T.'+g.y,g.y);const id=(i,q)=>'X.'+i+'.'+q+'.Weekday';const me=id(name.get(t),j);const N=[],P=[];if(j<seq.length-1)N.push(id(name.get(t),j+1));else if(nx.has(t))N.push(id(name.get(nx.get(t)),0));if(j)P.push(id(name.get(t),j-1));else if(pv.has(t)){const p=pv.get(t);const c=p.v.reduce((a,s,i)=>a+(i&&(s.l!==p.v[i-1].l||s.y!==p.v[i-1].y)?1:0),0);P.push(id(name.get(p),c))}
  tt.get(g.l).push({id:me,r:'X.'+g.l,y:'T.'+g.y,...(N.length?{nt:N}:{}),...(P.length?{pt:P}:{}),tt:g.v.map(s=>s.end?{s:s.k,a:hm(s.a||s.m)}:{s:s.k,...(s.a?{a:hm(s.a)}:{}),d:hm(s.m)})})})}
fs.mkdirSync(OUT+'/data/train-timetables',{recursive:true});const w=(f,o)=>fs.writeFileSync(OUT+'/data/'+f,JSON.stringify(o));
// 駅順：config の ORDER があればそれ、なければ、いちばん多くの駅に止まる列車の順に、残りを距離の近いところへ入れる
const pos=k=>ST.get(k).coord,dist=(a,b)=>Math.hypot((pos(a)[0]-pos(b)[0])*91,(pos(a)[1]-pos(b)[1])*111);
const RW=C.API.map(([l])=>{const ks=[...ST.keys()].filter(k=>ST.get(k).l===l);let o;if((C.ORDER||{})[l])o=C.ORDER[l].split(' ').map(n=>'X.'+l+'.'+nz(n)).filter(k=>ST.has(k)||console.log('!! 並びの駅がない',k));else{let b=[];for(const t of all){const s=t.v.filter(x=>x.l===l).map(x=>x.k);if(new Set(s).size===s.length&&s.length>b.length)b=s}o=[...b];for(const k of ks)if(!o.includes(k)){let bi=0,bd=1e9;for(let i=0;i<=o.length;i++){const d=i===0?o.length?dist(k,o[0]):0:i===o.length?dist(k,o[i-1]):dist(k,o[i-1])+dist(k,o[i])-dist(o[i-1],o[i]);if(d<bd){bd=d;bi=i}}o.splice(bi,0,k)}}
 for(const k of ks)if(!o.includes(k))console.log('!! 並びに入っていない駅',k);return{id:'X.'+l,stations:o}});
w('railways.json',RW);w('stations.json',[...ST.values()].map(({l,...s})=>s));w('train-types.json',[...types].map(([id,n])=>({id,title:{ja:n}})));
for(const[l,a]of tt)w('train-timetables/x-'+l.toLowerCase()+'.json',a);
// 駅のまとまり：同じ名前で500m以内は自動、名前のちがう駅は config の GROUP
const G=[],used=new Set;const at=n=>{const m=n.match(/^(\w+):(.+)$/);return[...ST.keys()].filter(k=>nz(ST.get(k).title.ja)===nz(m?m[2]:n)&&(!m||ST.get(k).l===m[1])&&!used.has(k))};
for(const line of (C.GROUP||'').split('\n').filter(Boolean)){const g=line.split(' / ').map(c=>c.split(' ').flatMap(n=>{const a=at(n);if(!a.length)console.log('!! まとまりの駅がない',n);return a})).filter(c=>c.length);g.flat().forEach(k=>used.add(k));G.push(g)}
for(const k of ST.keys())if(!used.has(k)){const n=nz(ST.get(k).title.ja),v=[...ST.keys()].filter(q=>!used.has(q)&&nz(ST.get(q).title.ja)===n&&dist(k,q)<.5);v.forEach(q=>used.add(q));G.push(v.map(q=>[q]))}
w('station-groups.json',G);
console.log('列車',all.length,'料金のいる列車',nP,'終点をおぎなった',nE,'直通',nJ);RW.forEach((r,i)=>console.log(C.API[i][0],r.stations.map(k=>ST.get(k).title.ja).join(' ')));
