// 世界地図の点（map.js）を作る。world-atlas（Natural Earth、パブリックドメイン）と topojson-client を npm で取ってから
// node 100nichigo/tools/build-map.js <countries-50m.json> <topojson-clientのフォルダ>
const fs=require('fs'),path=require('path'),t=JSON.parse(fs.readFileSync(process.argv[2])),{feature}=require(path.resolve(process.argv[3]));
const F=feature(t,t.objects.countries).features.map(f=>{const p=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;return{id:f.id,p:p.map(q=>{let a=9e9,b=-9e9,c=9e9,d=-9e9;for(const[x,y]of q[0]){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}return{r:q,bb:[a,b,c,d]}})}});
const inR=(r,x,y)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const at=(x,y)=>{for(const f of F)for(const q of f.p)if(x>=q.bb[0]&&x<=q.bb[1]&&y>=q.bb[2]&&y<=q.bb[3]&&inR(q.r[0],x,y)&&!q.r.slice(1).some(h=>inR(h,x,y)))return f.id;return null};
const S=2.5,L0=-22.5,W=144,rows=[],K={392:'2',840:'3',156:'4'};
for(let la=76;la>-56;la-=S){let s='';for(let i=0;i<W;i++){let lo=L0+i*S;const c={};let n=0;for(const a of[-.8,0,.8])for(const b of[-.8,0,.8]){let x=lo+a;if(x>180)x-=360;const k=at(x,la+b);if(k){n++;c[k]=(c[k]||0)+1}}
  const m=Object.keys(c).sort((a,b)=>c[b]-c[a])[0],jp=c['392']>=2;s+=jp?'2':n>=4?(K[+m]||'1'):'0'}rows.push(s)}
fs.writeFileSync(path.join(__dirname,'../map.js'),`'use strict';\n/* 世界地図の点。tools/build-map.js で作る。2.5度きざみ、左はしが西経22.5度、上が北緯76度。0海 1陸 2日本 3アメリカ 4中国。元の地図：Natural Earth（パブリックドメイン） */\nconst MAP=${JSON.stringify(rows).replace(/","/g,'",\n"')};\n`);console.log(rows.map(r=>r.replace(/0/g,' ')).join('\n'));
