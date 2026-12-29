// 図を作るときの共通の道具（life.js・know.js・bio.js から使う）
const fs=require('fs'),path=require('path'),ot=require('opentype.js');
const out=path.join(__dirname,'../img'),items=[],W=500,H=400;
const fnt=n=>{const b=fs.readFileSync(require.resolve(n));return ot.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const F={s:fnt('@expo-google-fonts/noto-sans-jp/700Bold/NotoSansJP_700Bold.ttf'),n:fnt('@expo-google-fonts/noto-sans-jp/500Medium/NotoSansJP_500Medium.ttf'),m:fnt('@expo-google-fonts/noto-serif-jp/700Bold/NotoSerifJP_700Bold.ttf')};
/* 文字は形にして入れる（見る端末の書体で変わらないように）。x,y は文字のまん中 */
const T=(t,x,y,sz,f='#14201f',k='s')=>{const p=F[k].getPath(t,0,0,sz),b=p.getBoundingBox();return`<path fill="${f}" transform="translate(${(x-(b.x1+b.x2)/2).toFixed(1)} ${(y-(b.y1+b.y2)/2).toFixed(1)})" d="${p.toPathData(1)}"/>`};
const R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${r?`rx="${r}"`:''} ${e}/>`,C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`,D=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const page=(b,w=W,h=H,bg='#fff')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${R(0,0,w,h,bg)}${b}</svg>`;
function add(g,id,n,lv,real,fakes,t,o={}){const w=o.w||W,h=o.h||H,wr=(k,b)=>fs.writeFileSync(path.join(out,`${id}-${k}.svg`),page(b,w,h,o.bg));wr(0,real);items.push({id,g,n,by:o.by||'',lv,ar:+(w/h).toFixed(4),r:`${id}-0.svg`,...(o.demo?{demo:o.demo}:{}),f:fakes.map((f,i)=>{wr(i+1,f[1]);return{s:`${id}-${i+1}.svg`,d:f[0],lv:f[2]||lv,...(f[3]?{b:f[3]}:{})}}),t})}
const mx=(b,w=W)=>`<g transform="translate(${w} 0) scale(-1 1)">${b}</g>`,my=(b,h=H)=>`<g transform="translate(0 ${h}) scale(1 -1)">${b}</g>`,tf=(b,t)=>`<g transform="${t}">${b}</g>`;
module.exports={fs,path,out,items,W,H,F,T,R,C,D,page,add,mx,my,tf};
