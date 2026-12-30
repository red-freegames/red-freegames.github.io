'use strict';
/* ==== 線の形から結末を決める ==== v は101個（0日目〜100日目）、0＝0円、.5＝6万円（はじまり）、1＝12万円
 上から順に調べて、最初に当てはまったもの。手で描いた線はふるえるので、どの条件にも遊びを持たせている */
const YEN=120000;
/* 山と谷を拾う。th より小さいゆれは無視 */
function zig(v,th){const p=[0];let hi=0,lo=0,d=0;for(let i=1;i<v.length;i++){if(d>=0&&v[i]>v[hi])hi=i;if(d<=0&&v[i]<v[lo])lo=i;
  if(d>=0&&v[hi]-v[i]>=th){if(hi>0&&(d||v[hi]-v[0]>=th))p.push(hi);d=-1;lo=i}else if(d<=0&&v[i]-v[lo]>=th){if(lo>0&&(d||v[0]-v[lo]>=th))p.push(lo);d=1;hi=i}}
  p.push(v.length-1);return p}
const cv=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)*(y-m),0)/a.length)/(m||1)};
function judge(v){
  const n=100,end=v[n],hi=Math.max(...v),lo=Math.min(...v),range=hi-lo,net=end-v[0],cnt=f=>v.filter(f).length;
  const z=zig(v,.075),legs=z.slice(1).map((b,i)=>({a:z[i],b,d:v[b]-v[z[i]],w:b-z[i]})),L=legs.length;
  if(range<.035)return'flat';
  if(cnt(x=>x<.03)>=92)return'early0';
  if(cnt(x=>x>.97)>=92)return'early1';
  if(range<.13&&Math.abs(net)<.065&&L<4)return'calm';
  // 平らな線に、とがり
  const med=[...v].sort((a,b)=>a-b)[50],off=[];let near=0;v.forEach((x,i)=>{const e=Math.abs(x-med);if(e<.055)near++;if(e>.11){const l=off[off.length-1];l&&i-l[1]<=2?l[1]=i:off.push([i,i])}});
  if(off.length&&near>=60&&off.every(o=>o[1]-o[0]<=12&&o[0]>2&&o[1]<98))return off.length>1?'pulse':'sneeze';
  // てっぺんと底の往復
  if(L>=4&&legs.slice(1,-1).every(l=>Math.abs(l.d)>=.78))return'zeroone';
  // 終わりぎわの急変
  if(L<=4&&v[88]-end>=.4&&v[88]>=.55&&v[80]>=.5)return'bill';
  if(L<=4&&end-v[88]>=.4&&v[88]<=.45&&v[80]<=.5)return'dawn';
  // 階段と、1回だけの段差
  const st=[];let fl=0,sm=0;for(let i=2;i<=n-2;i++){const s=v[i+2]-v[i-2];sm=Math.max(sm,Math.abs(s));if(Math.abs(s)<.03)fl++;if(Math.abs(s)>=.075){const l=st[st.length-1];l&&i-l.b<=5&&l.s===Math.sign(s)?l.b=i:st.push({a:i,b:i,s:Math.sign(s)})}}
  if(fl>=38&&st.length>=3&&st.every(s=>s.s===st[0].s)&&Math.abs(net)>.18&&L===1)return st[0].s>0?'stairup':'stairdown';
  if(st.length===1&&sm>=.15&&fl>=70&&st[0].b-st[0].a<=12&&Math.abs(net)>=.2&&L===1&&st[0].a>6&&end>.04&&end<.96)return st[0].s>0?'jumpup':'jumpdown';
  // 床とてんじょう
  if(L<=6&&lo<.03&&end>=.42)return'phoenix';
  if(cnt(x=>x>.965)>=30&&end>.9)return'moon';
  if(cnt(x=>x<.035)>=30&&end<.05)return'niboshi';
  if(end<.035&&L<=5)return'imo';
  // 数字の遊び
  if(L>=2&&range>.25&&Math.abs(end-.5)<.0045)return'reset';
  if(Math.abs(end*YEN-77777)<500)return'lucky';
  // 何度もゆれる線
  if(L>=6){const up=legs.filter(l=>l.d>0),dn=legs.filter(l=>l.d<0),av=a=>a.reduce((x,l)=>x+l.w,0)/a.length,q=av(up)/av(dn);
    if(L>=16)return'nemu';
    if(dn.length>=3&&q>=2.3)return'saw';
    const mid=legs.slice(1,-1);if(cv(mid.map(l=>l.w))<.34&&cv(mid.map(l=>Math.abs(l.d)))<.3)return'surf';
    return'coaster'}
  if(L===5)return'menu';
  if(L===4){const p=z.map(i=>v[i]);return legs[0].d>0?(Math.abs(p[1]-p[3])<.17?'neko':'menu'):(Math.abs(p[1]-p[3])<.17?'www':'menu')}
  if(L===3)return legs[0].d>0?'dance':'lost';
  if(L===2){
    if(legs[0].d>0)return net<-.14?'bubble':net>.2?'gold':'fuji';
    if(net>.14)return'gyakuten';if(net<-.2)return'yojo';
    const m=lo+(Math.min(v[0],end)-lo)*.3;return cnt(x=>x<m)>=42?'tub':'peace'}
  // ずっと同じ向き
  const lin=(v[0]+end)/2,mid=(v[45]+v[50]+v[55])/3;
  if(net>0){if(mid-lin>.09)return'gold';if(lin-mid>.09)return'fast';return end>.79?'oku':'teiji'}
  if(end<.2)return'hatake';return end<.37?'yojo':'moyashi'}

/* 結末の「決め手」に添える、線のデータ */
function facts(v){let u=0,d=0,ui=1,di=1,hi=0,lo=0;for(let i=1;i<=100;i++){const x=v[i]-v[Math.max(0,i-1)];if(x>u){u=x;ui=i}if(x<d){d=x;di=i}if(v[i]>v[hi])hi=i;if(v[i]<v[lo])lo=i}return{u,d,ui,di,hi,lo}}

/* i日目の空気。途中のニュースを選ぶのに使う */
function mood(v,i){const a=Math.max(0,i-11),s=v.slice(a,i+1);let c=0,u=0;for(let k=a+2;k<=i;k++){c=Math.min(c,v[k]-v[k-2]);u=Math.max(u,v[k]-v[k-2])}
  const sw=zig(s,.05).length-2,x=v[i],d=x-v[a];
  if(x<.035)return'zero';if(sw>=2)return'wobble';if(c<-.16)return'crash';if(u>.16)return'surge';if(x>.965)return'top';if(d>.035)return'up';if(d<-.035)return'down';return x>.66?'high':x<.34?'low':'mid'}
if(typeof module!=='undefined')module.exports={judge,zig,mood,facts};
