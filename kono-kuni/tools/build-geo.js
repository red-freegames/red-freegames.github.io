// 世界地図（geo.js）を作る。world-atlas（Natural Earth、パブリックドメイン）と topojson-client を npm で取ってから
// node kono-kuni/tools/build-geo.js <countries-110m.json> <countries-50m.json> <topojson-client.js>
const fs=require('fs'),path=require('path'),[a,b,c]=process.argv.slice(2),{feature,neighbors}=require(path.resolve(c)),t=JSON.parse(fs.readFileSync(a)),u=JSON.parse(fs.readFileSync(b));
const L0=8,LA=68,LB=-38,K=5,me=la=>Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI,W=290,P=([lo,la])=>[Math.round((((lo-L0)%360+360)%360)*K),Math.round((me(LA)-me(Math.max(-60,Math.min(80,la))))*K)];
const gs=t.objects.countries.geometries,nb=neighbors(gs),col=[];gs.forEach((g,i)=>{const n=new Set(nb[i].map(j=>col[j]));let k=0;while(n.has(k))k++;col[i]=k});
const out=[[],[],[],[],[]];
const ring=r=>{let q=r.map(P),s='',px,py,n=0;for(let i=1;i<q.length;i++)if(Math.abs(q[i][0]-q[i-1][0])>900)return'';const xs=q.map(p=>p[0]);if(Math.min(...xs)>W*K||Math.min(...q.map(p=>p[1]))>(me(LA)-me(LB))*K+30)return'';for(const[x,y]of q){if(px==null)s+=`M${x} ${y}l`;else{if(x===px&&y===py)continue;s+=(n++?' ':'')+`${x-px} ${y-py}`}px=x;py=y}return n>2?s+'z':''};
const add=(f,k)=>{const g=f.geometry;for(const p of g.type==='Polygon'?[g.coordinates]:g.coordinates)for(const r of p){const s=ring(r);if(s)out[k].push(s)}};
feature(t,t.objects.countries).features.forEach((f,i)=>{if(f.id!=='392')add(f,col[i]%4)});
feature(u,u.objects.countries).features.filter(f=>f.id==='392').forEach(f=>add(f,4));
const H=Math.round((me(LA)-me(LB))*K);fs.writeFileSync(path.join(__dirname,'../geo.js'),`'use strict';\n/* 世界地図の形。tools/build-geo.js で作る。元の地図：Natural Earth（パブリックドメイン）。国の色分けは見やすさのためで、4番が日本 */\nconst GEO={w:${W*K},h:${H},k:${K},lo:${L0},top:${me(LA)},p:${JSON.stringify(out.map(o=>o.join('')))}};\n`);console.log(W*K,H,fs.statSync(path.join(__dirname,'../geo.js')).size);
