// 時刻表データから、昼12時台の乗車時間を計算して ../data.js を作る
// 使い方: node build.js <都市> <mini-tokyo-3d のフォルダ、または api.js で作ったフォルダ> <場所のデータ> <raw.json>
// 都市は config-○○.js の○○。場所のデータは、東京だけ open-data-jp-railway-stations の stations.json、ほかの都市は市の形の GeoJSON
const fs=require('fs'),path=require('path'),C=require('./config-'+process.argv[2]+'.js');process.argv.splice(2,1);
const D=process.argv[2]+'/data/',rd=f=>JSON.parse(fs.readFileSync(f));
const RW=rd(D+'railways.json'),ST=rd(D+'stations.json'),GR=rd(D+'station-groups.json'),TY=new Map(rd(D+'train-types.json').map(t=>[t.id,t.title.ja]));
const sm=new Map(ST.map(s=>[s.id,s])),rw=new Map(RW.map(r=>[r.id,r]));
/* ---- 23区の駅か ---- */
const ek=[],PG=[],CITIES=[].concat(C.CITY||[]);if(C.CITY)for(const f of rd(process.argv[3]).features){const q=f.properties,g=f.geometry;if(g&&(CITIES.includes(q.N03_003)||CITIES.includes(q.N03_004)))PG.push(...(g.type==='Polygon'?[g.coordinates[0]]:g.coordinates.map(x=>x[0])))}
const inPG=([x,y])=>PG.some(R=>{let c=false;for(let i=0,j=R.length-1;i<R.length;j=i++)if((R[i][1]>y)!==(R[j][1]>y)&&x<(R[j][0]-R[i][0])*(y-R[i][1])/(R[j][1]-R[i][1])+R[i][0])c=!c;return c});
if(!C.CITY)for(const e of rd(process.argv[3]))for(const s of e.stations)ek.push([s.name_kanji,s.lat,s.lon,+s.prefecture]);
const pref=s=>{let b,bd=1e9;for(const e of ek){const d=((e[1]-s.coord[1])*111)**2+((e[2]-s.coord[0])*91)**2-(e[0]===s.title.ja?.81:0);if(d<bd){bd=d;b=e}}return b[3]};
const clean=n=>n.normalize('NFKC').replace(/〈.*〉|\(.*\)|<.*>/g,'').replace('麴','麹').replace('モノレール','').replace('市ヶ谷','市ケ谷');const BOX=C.BOX||[139.5,140,35.48,35.9];
const lineOf=new Map;C.LINES.forEach((l,i)=>l.slice(5).forEach(r=>lineOf.set(r,i)));
const use=new Map;
for(const r of [...lineOf.keys()])for(const id of rw.get(r).stations){const s=sm.get(id);if(!s||!s.coord)continue;const n=clean(s.title.ja),c=s.coord;
 if(c[0]<BOX[0]||c[0]>BOX[1]||c[1]<BOX[2]||c[1]>BOX[3])continue;
 const inn=(C.CITY?inPG(c)||(C.INSIDE||[]).includes(n):pref(s)===13)&&!C.OUTSIDE.has(n);if(inn||C.BEYOND.has(n))use.set(id,{n,inn,s})}
/* ---- 駅のまとまり（node）と、その中の場所（cluster） ---- */
const node=[],nOf=new Map,cOf=new Map;let cl=0;
const add=(ids,g)=>{ids.forEach(c=>{c.forEach(i=>{cOf.set(i,cl)});cl++});const flat=ids.flat().filter(i=>use.has(i));if(!flat.length)return;const k=node.length;node.push({ids:flat});flat.forEach(i=>nOf.set(i,k))};
const spl=new Set(C.SPLIT);
for(const g of GR){add(g.map(c=>c.filter(i=>!spl.has(i))).filter(c=>c.length))}
for(const id of use.keys())if(!nOf.has(id)){const s=use.get(id);
 // まとまりに入っていない駅：同じ名前で200m以内なら同じ駅とみなす
 const k=node.findIndex(m=>m.ids.some(i=>{const o=use.get(i);return o.n===s.n&&Math.hypot((o.s.coord[0]-s.s.coord[0])*91,(o.s.coord[1]-s.s.coord[1])*111)<.2}));
 cOf.set(id,cl++);if(k>=0){node[k].ids.push(id);nOf.set(id,k)}else{nOf.set(id,node.length);node.push({ids:[id]})}}
for(const m of node){const names=[...new Set(m.ids.map(i=>use.get(i).n))];m.names=names;m.n=names[0];m.inn=m.ids.some(i=>use.get(i).inn);
 const e=use.get(m.ids[0]).s;m.en=e.title.en.replace(/ ?[(<〈].*$/,'');m.x=m.ids.reduce((a,i)=>a+use.get(i).s.coord[0],0)/m.ids.length;m.y=m.ids.reduce((a,i)=>a+use.get(i).s.coord[1],0)/m.ids.length;
 m.L=new Map;m.ids.forEach(i=>{const l=lineOf.get(i.split('.').slice(0,2).join('.'));if(!m.L.has(l))m.L.set(l,i)})}
for(const m of node)if(node.filter(o=>o.n===m.n).length>1)console.log('同じ名前:',m.n,m.ids.join());
for(const[id,n]of C.RENAME||[]){const m=node.find(m=>m.ids.includes(id));if(m)m.n=n;else console.log('!! 名前を変える駅がない',id)}
{const a=node.find(m=>m.ids.includes('MIR.TsukubaExpress.Asakusa'));if(a)a.n='浅草(TX)';const w=node.find(m=>m.ids.includes('Toei.Arakawa.Waseda'));if(w)w.n='早稲田(都電)'}
const byN=new Map(node.map((m,i)=>[m.n,i]));const find=n=>{let k=byN.get(n);if(k==null)k=node.findIndex(m=>m.names.includes(n));if(k<0)console.log('!! 駅がない',n);return k};
/* ---- 列車 ---- */
const mins=t=>{const[a,b]=t.split(':').map(Number);return(a<3?a+24:a)*60+b};
const trips=new Map;
for(const r of [...lineOf.keys(),...C.EXTRA])for(const t of rd(D+'train-timetables/'+r.toLowerCase().replace(/-/g,'').replace('.','-')+'.json')){
 if(!/\.Weekday$/.test(t.id)||(C.PAID.test(t.y)&&!C.FREE.test(t.y)))continue;trips.set(t.id,t)}
// 直通でつながる列車を1本にまとめる
const chain=[],done=new Set;
const walk=(id,acc,out)=>{const t=trips.get(id);if(!t||acc.includes(id)||acc.length>8){if(acc.length)out.push(acc);return}const a=[...acc,id],nx=(t.nt||[]).filter(i=>trips.has(i));if(!nx.length)out.push(a);else nx.forEach(i=>walk(i,a,out))};
for(const[id,t]of trips)if(!(t.pt||[]).some(i=>trips.has(i)))walk(id,[],chain);
console.log('列車',trips.size,'つないだ列車',chain.length);
// 停車の列にする：{line, id, cl, node, a, d}
const runs=[];
for(const ch of chain){const v=[];for(const id of ch){const t=trips.get(id),l=lineOf.get(t.r);for(const x of t.tt){const a=x.a?mins(x.a):x.d?mins(x.d):null,d=x.d?mins(x.d):null;v.push({l,s:x.s,c:cOf.get(x.s),k:nOf.get(x.s),a,d,y:t.y})}}
 // 終点と始発で同じ駅が続くときは1つにまとめる
 const w=[];for(const x of v){const p=w[w.length-1];if(p&&(p.s===x.s||(p.k!=null&&p.k===x.k&&p.c===x.c))){if(x.d!=null){p.d=x.d;p.l2=x.l;p.y=x.y;p.s2=x.s}}else w.push({...x})}
 if(w.some(x=>x.a!=null&&x.a>=600&&x.a<1130)&&w.some(x=>x.l!=null||x.l2!=null))runs.push(w)}
const nc=cl;
// 12時台に出る列車で、駅と駅のあいだに乗っている時間。止まり方が同じ列車をまとめて平均し、1時間に2本以上あるもののうち、いちばん早いものを使う
function rides(set){const G=new Map;for(const w of runs){if(!w.some(x=>set.has(x.l)||set.has(x.l2)))continue;for(let i=0;i<w.length;i++){const p=w[i];if(p.c==null||p.d==null||p.d<720||p.d>=780)continue;const on=set.has(p.l2!=null?p.l2:p.l);
  for(let j=i+1;j<w.length;j++){const q=w[j];if(q.c===p.c)break;if(q.a==null||q.c==null||q.k==null)continue;const t=q.a-p.d;if(t<0||t>120)break;const k=(on?1:0)+','+p.c+','+q.c;if(!G.has(k))G.set(k,new Map);const g=G.get(k),y=(j-i)+'|'+w[i+1].s;if(!g.has(y))g.set(y,[0,0,{}]);const h=g.get(y);h[0]+=t;h[1]++;h[2][p.y]=(h[2][p.y]||0)+1}}}
 const E=[new Map,new Map];for(const[k,g]of G){const[on,p,q]=k.split(',').map(Number);let v=[...g.values()];const two=v.filter(h=>h[1]>1);if(two.length)v=two;const h=v.reduce((a,b)=>b[0]/b[1]<a[0]/a[1]?b:a),e=[Math.max(.5,h[0]/h[1]),Object.entries(h[2]).sort((a,b)=>b[1]-a[1])[0][0]];
  for(const x of on?[0,1]:[1]){const m=E[x];if(!m.has(p))m.set(p,new Map);const o=m.get(p).get(q);if(!o||o[0]>e[0])m.get(p).set(q,e)}}return E}
// from から乗って行ける場所までの時間。同じ路線の中の、快速と各停の乗りつぎ（1分）もふくむ。1分以上早くなるときだけ乗りつぐ
function profile([first,any],from){const d=new Map,done=new Set([from]);for(const[q,[t,y]]of first.get(from)||[])d.set(q,[t,[y]]);
 for(;;){let u=-1;for(const[q,v]of d)if(!done.has(q)&&(u<0||v[0]<d.get(u)[0]))u=q;if(u<0)break;done.add(u);const[t0,ys]=d.get(u);if(ys.length<(C.CITY?4:3))for(const[q,[t,y]]of any.get(u)||[]){const t1=t0+1+t,o=d.get(q);if(!done.has(q)&&(!o||o[0]>=t1+1))d.set(q,[t1,[...ys,y]])}}
 return d}
const c2n=new Map;for(const[id,k]of nOf)c2n.set(cOf.get(id),k);
const lid=new Map(C.LINES.map((l,i)=>[l[0],i]));
const legs=[]; // legs[line] = Map(node -> Map(node -> [分, 種別]))
C.LINES.forEach((L,li)=>{const cs=rides(new Set([li])),M=new Map;for(const[k,m]of node.entries()){if(!m.L.has(li))continue;const out=new Map,froms=new Set(m.ids.filter(i=>lineOf.get(i.split('.').slice(0,2).join('.'))===li).map(i=>cOf.get(i)));
  for(const f of froms)for(const[c,v]of profile(cs,f)){const q=c2n.get(c);if(q==null||q===k)continue;if(!out.has(q)||out.get(q)[0]>v[0])out.set(q,v)}M.set(k,out)}legs[li]=M});
for(const[ls,names]of C.SHARE){const ids=ls.map(x=>lid.get(x)),cs=rides(new Set(ids)),ks=names.split(' ').map(find);
 for(const li of ids)for(const k of ks){if(!node[k].L.has(li))continue;const p=profile(cs,cOf.get(node[k].L.get(li)));for(const[c,v]of p){const q=c2n.get(c);if(q==null||q===k||!ks.includes(q))continue;const o=legs[li].get(k),cur=o.get(q);if(cur&&cur[0]>v[0]+.01)o.set(q,v)}}}
// 他の路線へは、乗りかえなしの列車が12時台に2本以上あるときだけ「直通」とみなす
const dir=C.LINES.map(()=>new Map);for(const w of runs)for(let i=0;i<w.length;i++){const p=w[i],l=p.l2!=null?p.l2:p.l;if(l==null||p.k==null||p.d==null||p.d<720||p.d>=780)continue;const h=new Set;for(let j=i+1;j<w.length;j++)if(w[j].k!=null)h.add(w[j].k);for(const q of h)dir[l].set(p.k*1000+q,(dir[l].get(p.k*1000+q)||0)+1)}
legs.forEach((M,li)=>{const share=new Set(C.SHARE.filter(x=>x[0].includes(C.LINES[li][0])).flatMap(x=>x[0].map(y=>lid.get(y))));for(const[k,o]of M)for(const q of [...o.keys()])if(!node[q].L.has(li)&&(dir[li].get(k*1000+q)||0)<2&&![...share].some(l=>l!==li&&node[k].L.has(l)&&(dir[l].get(k*1000+q)||0)>=2))o.delete(q)});
// 行きと帰りの差が大きすぎる組は、差を C.ASYM 分までに丸める（福岡：区間快速の本数が方向でちがうため）
if(C.ASYM)legs.forEach(M=>{for(const[k,o]of M)for(const[q,v]of o){const w=legs[legs.indexOf(M)].get(q)?.get(k);if(w&&v[0]>w[0]+C.ASYM)o.set(q,[w[0]+C.ASYM,v[1]])}});
/* ---- 書き出し ---- */
// 直通で行ける他の路線の駅は、平均が長すぎるもの（本数がとても少ないもの）を外す
const B='!#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{|}~',enc=n=>B[n/90|0]+B[n%90];
const kinds=[''],kk=ys=>{const a=ys.map(t=>(TY.get(t)||'').replace(/^(普通|各駅停車)$/,'各停').replace('エアポート快特','快特').replace('快速特急','快特').replace(/など$/,'')).filter((x,i,v)=>x!==v[i-1]),n=a.length===1&&a[0]==='各停'?'':a.join('→');let i=kinds.indexOf(n);if(i<0){i=kinds.length;kinds.push(n)}return i};
const order=li=>{const seen=[];for(const r of C.LINES[li].slice(5))for(const id of rw.get(r).stations){const k=nOf.get(id);if(k!=null&&!seen.includes(k))seen.push(k)}return seen};
const pat=[];
const O={B,kinds,L:C.LINES.map((l,i)=>({k:l[0],n:l[1],s:l[2],c:l[4],y:l[3]})),N:[],T:[],W:[],X:{}};
O.N=node.map(m=>[m.n,m.en,+m.x.toFixed(4),+m.y.toFixed(4),m.inn?1:0,m.names.length>1?m.names.slice(1).join('・'):'']);
C.LINES.forEach((L,li)=>{const ord=order(li);const same=ord.filter(k=>legs[li].has(k)),ext=new Set;for(const k of same)for(const q of legs[li].get(k).keys())if(!node[q].L.has(li))ext.add(q);
 // 直通先：どの路線の駅として見せるか
 const thr={};for(const q of ext){let best=-1,bn=-1;for(const l of node[q].L.keys()){const n=runs.reduce((a,w)=>a+(w.some(x=>x.l===li||x.l2===li)&&w.some(x=>x.k===q&&(x.l===l||x.l2===l))?1:0),0);if(n>bn){bn=n;best=l}}(thr[best]=thr[best]||[]).push(q)}
 const cols=[...same,...Object.values(thr).flat()];let s='';for(const k of same)for(const q of cols){const v=legs[li].get(k).get(q);s+=v&&v[0]<120&&k!==q?enc(Math.max(1,Math.round(v[0]))*6)+enc(kk(v[1])):'!!!!'}
 O.T.push({a:same,t:Object.entries(thr).map(([l,a])=>{const o=order(+l);return[+l,a.sort((x,y)=>o.indexOf(x)-o.indexOf(y))]}),s:''});
 const T=O.T[li],c2=[...same,...T.t.flatMap(x=>x[1])];let z='';for(const k of same)for(const q of c2){const v=legs[li].get(k).get(q);z+=v&&v[0]<120&&k!==q?enc(Math.max(1,Math.round(v[0]))*6)+enc(kk(v[1])):'!!!!'}T.s=z});
for(const m of node)m.clOf=l=>cOf.get(m.L.get(l));
for(const[k,m]of node.entries()){const ls=[...m.L.keys()];if(ls.length<2)continue;const ov={};for(const src of[C.XFER[m.n],C.XFER[m.names[1]]])for(const x of(src||'').matchAll(/([A-Za-z0-9]+)-([A-Za-z0-9]+) (\d+)/g))ov[[x[1],x[2]].sort()]=+x[3]
 const seen=new Set;const o=[];for(let i=0;i<ls.length;i++)for(let j=i+1;j<ls.length;j++){const key=[C.LINES[ls[i]][0],C.LINES[ls[j]][0]].sort();const v=ov[key]!=null?ov[key]:m.clOf(ls[i])===m.clOf(ls[j])?2:4;seen.add(''+key);if(v!==4)o.push(ls[i]*100+ls[j],v)}
 for(const q in ov)if(!seen.has(q))console.log('使わない乗り換え',m.n,q);if(o.length)O.X[k]=o}
for(const n in C.XFER)if(!node.some(m=>m.n===n||m.names[1]===n))console.log('!! 乗り換えの駅がない',n);
O.W=C.WALK.map(([a,b,t,x])=>{const w=[find(a),find(b),t];if(x){const[l,m]=x.split(':');w.push(lid.get(l),+m)}return w});
// 路線によって呼び名がちがう駅（例：高輪ゲートウェイのまとまりの中の、泉岳寺）
O.A={};node.forEach((m,k)=>{for(const[l,id]of m.L){const n=use.get(id).n;if(C.CITY?n!==m.n&&!m.n.startsWith(n+'('):n!==m.names[0])O.A[l*1000+k]=n}});
// 地図の線：路線ごとの、となりあう駅
const inOrder=(li)=>{const e=[];for(const r of C.LINES[li].slice(5)){const s=rw.get(r).stations;let p=null;for(const id of s){const k=nOf.get(id);if(k!=null){if(p!=null&&p!==k&&!e.some(x=>(x[0]===p&&x[1]===k)||(x[0]===k&&x[1]===p)))e.push([p,k]);p=k}}
  if(r==='JR-East.Yamanote')e.push([nOf.get(s[0]),nOf.get(s[s.length-2])],[nOf.get(s[0]),nOf.get('JR-East.Yamanote.Shinagawa')])}
 // 環状線は、駅のならびの最初と最後がつながっている（名城線の八事日赤→名古屋大学、大阪環状線の新今宮→天王寺）。
 // config の LOOP に [路線id, 駅名, 駅名] で書く。書かないと地図の右端などが切れて見える
 for(const[id,a,b]of C.LOOP||[])if(id===C.LINES[li][0]){const x=find(a),y=find(b);if(x>=0&&y>=0&&!e.some(v=>(v[0]===x&&v[1]===y)||(v[0]===y&&v[1]===x)))e.push([x,y])}
 // 停まる駅どうしを直接つなぐ辺も足す。快速が通過駅の点を通って描かれると、前の区間と重なって
 // 「同じ区間を重複して乗っている」ように見えるため（例：湘南新宿ライン大崎→恵比寿が五反田・目黒経由に描かれる）
 const sv=order(li).filter(k=>legs[li].has(k));for(let i=1;i<sv.length;i++){const a=sv[i-1],b=sv[i],km=Math.hypot((node[a].x-node[b].x)*91,(node[a].y-node[b].y)*111);if(km<5&&!e.some(x=>(x[0]===a&&x[1]===b)||(x[0]===b&&x[1]===a)))e.push([a,b])}
 return e.filter((x,i)=>x[0]!==x[1]&&e.findIndex(y=>(y[0]===x[0]&&y[1]===x[1])||(y[0]===x[1]&&y[1]===x[0]))===i)};
O.G=C.LINES.map((l,i)=>inOrder(i).flat());
O.T.forEach((T,i)=>{const n=T.a.length*(T.a.length+T.t.reduce((a,x)=>a+x[1].length,0))*4;if(T.s.length!==n||/undefined/.test(T.s))throw Error('データの長さがおかしい '+O.L[i].n)});
fs.writeFileSync(process.argv[4],JSON.stringify(O));
console.log('駅',node.length,'23区内',node.filter(m=>m.inn).length,'路線',C.LINES.length,'大きさ',JSON.stringify(O).length,'種別',kinds.join());
