'use strict';
/* ==== 絵 ==== 点の世界地図（東京から広がる波つき）と、国ごとの街。ぜんぶ Canvas 2D のコードで描く */
const INK='#2b2233',TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),p=h(a),q=h(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};
const RCOL={W:'#2b2233',J:'#c8202f',U:'#1d5bb8',C:'#a85c00'};
/* 地図の色。上がると赤、下がると緑（日本の株価の色） */
const PAL={led:{land:'#544b66',mid:'#ffd66b',up:'#ff4a36',dn:'#2fdc9c',wave:'#ffffff'},paper:{land:'#cfd3da',mid:'#8b8497',up:'#e0301f',dn:'#0d9a63',wave:'#2b2233'}};
const tone2=(P,p)=>p>=0?mix(P.mid,P.up,Math.min(1,p*1.6)):mix(P.mid,P.dn,Math.min(1,-p*1.6));
const TOK=[64.9,16.1],DOTS=[];MAP.forEach((s,r)=>{for(let c=0;c<s.length;c++)if(s[c]!=='0')DOTS.push([c,r,+s[c],Math.hypot(c-TOK[0],r-TOK[1])])});
/* 矢印の行き先（地図のます） */
const DEST={J:[],U:[[113,14]],C:[[52,16]],W:[[13,10],[40,22],[69,43],[132,36]]};
const TAGP={J:[70,17,0],U:[108,26,.5],C:[47,29,.5],W:[88,37,.5]};
/* o：pw＝国ごとの勢い、val＝札に出す数字、rings＝東京から広がる波 [{r,c}]、arcs＝国へ届く線 [{k,t}]、pal、top/bottom＝あける高さ */
function worldMap(x,W,H,o){const P=PAL[o.pal||'led'],wide=W>=700,c0=wide?0:26,c1=wide?144:125,r1=wide?50:44,top=o.top||0,bot=o.bottom||0,cw=Math.min((o.w||W)/(c1-c0),(H-top-bot)/r1),mx=(o.x||0)+((o.w||W)-cw*(c1-c0))/2-c0*cw,my=top+(H-top-bot-cw*r1)*(o.va??.5),X=c=>mx+c*cw,Y=r=>my+r*cw,z=cw*.74,q=(cw-z)/2;
  const g={1:new Path2D,2:new Path2D,3:new Path2D,4:new Path2D},wv=(o.rings||[]).map(()=>new Path2D);
  for(const[c,r,k,d]of DOTS){if(c<c0||c>=c1||r>=r1)continue;g[k].rect(X(c)+q,Y(r)+q,z,z);(o.rings||[]).forEach((w,i)=>{if(Math.abs(d-w.r)<2.4)wv[i].rect(X(c)+q,Y(r)+q,z,z)})}
  const pw=o.pw||{J:0,U:0,C:0,W:0};x.fillStyle=mix(P.land,tone2(P,pw.W),Math.min(.5,Math.abs(pw.W)*.75));x.fill(g[1]);
  for(const[k,n]of[['J',2],['U',3],['C',4]]){x.fillStyle=o.only&&o.only!==k?P.land:tone2(P,pw[k]);x.fill(g[n])}
  (o.rings||[]).forEach((w,i)=>{x.globalAlpha=clamp(1-w.r/95)*.85;x.fillStyle=w.c||P.wave;x.fill(wv[i])});x.globalAlpha=1;
  const tx=X(TOK[0]+.5),ty=Y(TOK[1]+.5);
  for(const a of o.arcs||[])for(const[c,r]of DEST[a.k]){if(c<c0||c>c1||r>r1)continue;const ex=X(c),ey=Y(r),cx=(tx+ex)/2,cy=Math.min(ty,ey)-Math.abs(ex-tx)*.16-cw*4,pt=u=>[(1-u)*(1-u)*tx+2*u*(1-u)*cx+u*u*ex,(1-u)*(1-u)*ty+2*u*(1-u)*cy+u*u*ey];
    const f=clamp(a.t/.9),al=clamp((2.6-a.t)*1.6);if(al<=0)continue;x.globalAlpha=al;x.strokeStyle=P.wave;x.lineWidth=Math.max(1.6,cw*.42);x.lineCap='round';x.beginPath();for(let i=0;i<=24;i++){const[u,v]=pt(i/24*f);i?x.lineTo(u,v):x.moveTo(u,v)}x.stroke();const[u,v]=pt(f);x.fillStyle=P.wave;x.beginPath();x.arc(u,v,cw*(f<1?.9:.9+(a.t-.9)*.8),0,TAU);x.fill();x.globalAlpha=1}
  x.fillStyle=P.wave;x.beginPath();x.arc(tx,ty,Math.max(2.5,cw*.62),0,TAU);x.fill();
  if(o.val)for(const k of'WCUJ'){if(o.val[k]==null)continue;const[c,r,al]=TAGP[k],s=RNAME[k]+' '+o.val[k],fs=o.fs||(wide?16:13);x.font=`700 ${fs}px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif`;const w=x.measureText(s).width+fs*.9,h=fs*1.6,L=clamp(X(c)-w*al,(o.x||0)+4,(o.x||0)+(o.w||W)-w-4),t=Y(r)-h/2;x.fillStyle=o.pal==='paper'?INK:'#fff';x.beginPath();x.roundRect(L,t,w,h,4);x.fill();x.fillStyle=o.pal==='paper'?'#fff':INK;x.textAlign='left';x.textBaseline='middle';x.fillText(s,L+fs*.45,t+h/2+fs*.04)}
  return{X,Y,cw}}
const RNAME={W:'世界株',J:'日本株',U:'米国株',C:'上海株'};
const pct=(a,b)=>{const p=(b/a-1)*100;return(Math.abs(p)<.05?'±0':(p>0?'+':'−')+Math.abs(p).toFixed(Math.abs(p)>=99.95?0:1))+'%'};

/* 街。p＝勢い（-1〜1）。高いほどビルが伸び、明かりがつき、港には荷物が増える */
function city(x,W,H,k,p){const q=(p+1)/2,col=RCOL[k],b=H-9;let s=k.charCodeAt(0)*97;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
  const rc=(a,c,w,h,f)=>{x.fillStyle=f;x.fillRect(a,c,w,h)},far=mix(col,'#ffffff',.62),near=mix(col,INK,.62),mid=mix(col,'#ffffff',.28);
  x.save();x.beginPath();x.rect(0,0,W,H);x.clip();rc(0,0,W,H,p>=0?mix('#e8ecf1','#ffdccb',p):mix('#e8ecf1','#c3d3d2',-p));
  if(k==='W'){port(x,W,H,q,rnd,rc);x.restore();return}
  const poly=(f,...a)=>{x.fillStyle=f;x.beginPath();a.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.fill()};
  if(k==='J'){const f=W*.2;poly(mix('#8fa3bd','#e8ecf1',.35),[f-H*1.5,b],[f-H*.2,H*.2],[f+H*.2,H*.2],[f+H*1.5,b]);poly('#fff',[f-H*.42,H*.36],[f-H*.2,H*.2],[f+H*.2,H*.2],[f+H*.42,H*.36],[f+H*.2,H*.32],[f+H*.05,H*.4],[f-H*.18,H*.32])}
  for(let i=-6;i<W;){const w=13+rnd()*17,h=H*(.16+rnd()*.3)*(.55+q*.85);rc(i,b-h,w,h,far);i+=w+1}
  const u=H/100*(.62+q*.3);x.save();x.translate(W*(k==='J'?.63:.6),b);x.scale(u,u);
  const po=(f,d)=>{x.fillStyle=f;x.fill(new Path2D(d))};
  if(k==='J'){po('#e2402c','M-20 0 Q-6-34-3.5-72 L-1.2-72 L-1-98 L1-98 L1.2-72 L3.5-72 Q6-34 20 0 L12 0 Q0-22-12 0Z');rc(-9.5,-38,19,6,'#fff');rc(-5,-66,10,4,'#fff');x.strokeStyle='#fff';x.lineWidth=1.3;x.stroke(new Path2D('M-9-28 L7-20M9-28 L-7-20M-5.6-45 L4.6-56M5.6-45 L-4.6-56'));po(mid,'M62 0 L66-84 L68-84 L69-104 L70-84 L72-84 L76 0Z');rc(63.5,-66,11,5,near);rc(65,-80,8,3,near)}
  if(k==='U'){po(mid,'M-15 0 V-52 H-11 V-66 H-7 V-76 H-3 V-84 H-1 V-104 H1 V-84 H3 V-76 H7 V-66 H11 V-52 H15 V0Z');x.strokeStyle='#fff';x.globalAlpha=.5;x.lineWidth=1.2;x.stroke(new Path2D('M-8-4 V-50M-3-4 V-72M3-4 V-72M8-4 V-50'));x.globalAlpha=1;po(near,'M48 0 L48-60 L56-92 L58-92 L59-110 L60-92 L62-92 L70-60 L70 0Z');po(mid,'M59-92 L48-58 L70-58Z');po(near,'M-62 0 V-48 H-58 L-52-70 L-46-48 H-42 V0Z')}
  if(k==='C'){po(mid,'M-9 0 L-3-24 L3-24 L9 0 L5 0 L0-14 L-5 0Z');rc(-2.6,-72,5.2,54,mid);x.fillStyle='#d8432e';for(const[y,r]of[[-28,10],[-62,6.5],[-78,3]]){x.beginPath();x.arc(0,y,r,0,TAU);x.fill()}rc(-.8,-102,1.6,24,mid);po(near,'M42 0 Q36-60 45-112 L55-106 Q64-60 60 0Z');x.strokeStyle=far;x.lineWidth=1.4;x.stroke(new Path2D('M50-108 Q43-60 52-2'));po(mid,'M70 0 L72-82 L75-82 L75-74 L83-74 L83-82 L86-82 L88 0Z');po(near,'M-56 0 V-30 L-53-34 V-48 L-50-54 V-62 L-46-74 L-42-62 V-54 L-39-48 V-34 L-36-30 V0Z')}
  x.restore();
  for(let i=-4;i<W;){const w=17+rnd()*19,h=H*(.1+rnd()*.22)*(.6+q*.75);rc(i,b-h,w,h,near);for(let a=i+3.5;a<i+w-4;a+=5)for(let c=b-h+4;c<b-4;c+=6)if(rnd()<.06+q*.8)rc(a,c,2.4,3,'#ffd66b');i+=w+1.5}
  rc(0,b,W,H-b,INK);x.restore()}
function port(x,W,H,q,rnd,rc){const b=H-20,u=H/100,CC=['#c8202f','#1d5bb8','#e0941b','#2c8a68','#efe9e2'];rc(0,b,W,20,'#51718f');for(let i=0;i<W;i+=26)rc(i+rnd()*12,b+6+rnd()*8,12,1.5,'#86a3bd');
  for(const f of[.12,.27,.88]){const c=W*f,h=66*u;x.strokeStyle='#8a4a3a';x.lineWidth=3*u;x.beginPath();x.moveTo(c-12*u,b);x.lineTo(c-8*u,b-h);x.moveTo(c+12*u,b);x.lineTo(c+8*u,b-h);x.moveTo(c-30*u,b-h*.86);x.lineTo(c+46*u,b-h*.86);x.moveTo(c,b-h*1.18);x.lineTo(c+44*u,b-h*.86);x.moveTo(c,b-h*1.18);x.lineTo(c-28*u,b-h*.86);x.moveTo(c,b-h*1.18);x.lineTo(c,b-h*.86);x.stroke()}
  const L=W*.3,w=W*.52,d=b+4;x.fillStyle=INK;x.beginPath();x.moveTo(L-14*u,d-22*u);x.lineTo(L+w+20*u,d-22*u);x.lineTo(L+w+4*u,d+5*u);x.lineTo(L,d+5*u);x.fill();rc(L-14*u,d-2*u,w+26*u,3*u,'#c8202f');rc(L+2*u,d-56*u,15*u,34*u,'#fff');rc(L+4*u,d-51*u,11*u,4*u,'#51718f');rc(L+5*u,d-66*u,7*u,10*u,'#c8202f');
  const n=Math.max(3,Math.floor((w-26*u)/(17*u))),mx=q*5.2;for(let i=0;i<n;i++){const hh=Math.max(0,Math.round(mx-rnd()*1.5));for(let j=0;j<hh;j++)rc(L+22*u+i*17*u,d-22*u-(j+1)*8.6*u,16*u,7.8*u,CC[rnd()*5|0])}}
