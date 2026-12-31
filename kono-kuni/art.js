'use strict';
/* ==== 絵 ==== 国の力で育つ町と、地図帳の世界地図。ぜんぶ Canvas 2D のコードで描く */
let g;const INK='#22303c',TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,cp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const mix=(a,b,t)=>{t=cp(t);const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),p=h(a),q=h(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};
const R=(x,y,w,h,f,r)=>{g.fillStyle=f;if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}else g.fillRect(x,y,w,h)},C=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill()},P=(f,...a)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<a.length;i+=2)i?g.lineTo(a[i],a[i+1]):g.moveTo(a[i],a[i+1]);g.fill()},L=(c,w,...a)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<a.length;i+=2)i?g.lineTo(a[i],a[i+1]):g.moveTo(a[i],a[i+1]);g.stroke()};
const at=(x,y,k,f)=>{g.save();g.translate(x,y);g.scale(k,k);f();g.restore()};
const wins=(x,y,w,h,nx,ny,f)=>{const a=w/nx,b=h/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)R(x+a*(i+.22),y+b*(j+.22),a*.56,b*.5,f)};
/* 町の部品。原点は地面のまん中、単位は町の高さの1/100。n＝育ち具合（0〜1） */
const B={
hosp(n,lit){const w=16+n*12,h=11+n*19;R(-w/2,-h,w,h,'#fff');R(-w/2,-h,w,2,'#d7dfe5');wins(-w/2+1,-h+(n>.35?9:7),w-2,h-(n>.35?13:10),Math.round(w/4),Math.max(1,Math.round((h-10)/6)),lit?'#8cc7e6':'#4a5560');R(-3.2,-5,6.4,5,'#7fb2cc');const s=2.6+n*1.4;R(-s,-h+1.2+s-s*.33,s*2,s*.66,'#d8304f');R(-s*.33,-h+1.2,s*.66,s*2,'#d8304f');if(n>.55){R(w/2,-h*.55,11,h*.55,'#eef3f6');wins(w/2+1,-h*.55+2,9,h*.55-5,3,2,lit?'#8cc7e6':'#4a5560');L('#d8304f',.9,-w/2+3,-h,-w/2+3,-h-3);R(-w/2+1,-h-3.6,6,1,'#d8304f')}},
school(n,lit){const w=22+n*14,h=9+n*8;R(-w/2,-h,w,h,'#f6e3b8');R(-w/2,-h-1.4,w,1.8,'#c96b3b');wins(-w/2+1,-h+1.5,w-2,h-3,Math.round(w/4),n>.4?2:1,lit?'#7fbbdb':'#4a5560');R(-4,-h-6,8,h+6,'#efd49b');P('#c96b3b',-5,-h-6,0,-h-10,5,-h-6);C(0,-h-2.2,2.4,'#fff');L(INK,.6,0,-h-2.2,0,-h-3.8);L(INK,.6,0,-h-2.2,1.2,-h-1.6);R(-2,-4.5,4,4.5,'#8a5a3a');if(n>.6){const q=w/2+2;R(q,-7,12,7,'#e7edf1');g.fillStyle='#4f9ac2';g.beginPath();g.arc(q+6,-7,6,Math.PI,0);g.fill()}},
fact(n,t,lit){const m=1+Math.round(n*3);for(let i=0;i<m;i++){const a=i*10-m*5;R(a,-9,10,9,'#c9ced6');P('#aeb6c1',a,-9,a,-14,a+10,-9);R(a+2,-6,6,2.4,lit?'#ffd66b':'#4a5560')}const w=m*10;R(w/2,-15-n*7,8,15+n*7,'#e8ebef');wins(w/2+1,-13-n*7,6,10+n*5,2,3,lit?'#8cc7e6':'#4a5560');for(let i=0;i<Math.min(2,m-1);i++){R(-w/2+4+i*8,-24,3,16,'#e06b3f');R(-w/2+4+i*8,-22,3,2,'#fff');for(let k=0;k<3;k++){const u=(t*.22+k/3+i*.2)%1;g.globalAlpha=(1-u)*.6;C(-w/2+5.5+i*8+u*7,-25-u*13,1.4+u*3,'#fff')}g.globalAlpha=1}},
lab(n,t,lit){const r=6+n*5;R(-r-3,-7,r*2+6,7,'#e9e4f5');wins(-r-2,-5.6,r*2+4,3.6,5,1,lit?'#9d86d8':'#4a5560');g.fillStyle='#b9a8e6';g.beginPath();g.arc(0,-7,r,Math.PI,0);g.fill();L('#8a72cc',.7,0,-7-r,0,-7);if(n>.3){at(-r-7,0,1,()=>{L('#6a6f7c',1,0,0,0,-9);g.save();g.translate(0,-10);g.rotate(-.7+Math.sin(t*.5)*.25);g.fillStyle='#fff';g.beginPath();g.arc(0,0,5,0,Math.PI);g.fill();L('#6a6f7c',.6,0,0,0,-3);g.restore()})}if(n>.55){const y=0;at(r+9,y,.9+n*.25,()=>{L('#8a93a0',1,4,0,4,-22);for(let i=0;i<5;i++)L('#8a93a0',.5,1,-3-i*4,4,-5-i*4);R(-2.4,-20,4.8,18,'#fff');P('#e2553a',-2.4,-20,0,-27,2.4,-20);P('#e2553a',-2.4,-6,-5,-1,-2.4,-2);P('#e2553a',2.4,-6,5,-1,2.4,-2);C(0,-15,1.2,'#4f9ac2')})}},
house(c,q,lit){R(-4.5,-6,9,6,'#fff7ea');P(c,-6,-6,0,-11,6,-6);R(-3.2,-4.4,2.6,2.4,lit?'#ffd66b':'#5b6570');R(.8,-4,2.4,4,'#a8714a');if(q)P('#3f7fc4',-4,-7.4,0,-10.6,3.6,-7.6,0,-6.2)},
tree(k){R(-.6*k,-3*k,1.2*k,3*k,'#8a6a45');C(0,-5*k,3*k,'#5fa35a');C(-1.6*k,-4*k,2*k,'#5fa35a')},
wind(t,o){L('#f4f7f9',1,0,0,0,-22);for(let i=0;i<3;i++){const a=t*1.5+o+i*TAU/3;L('#fff',1.3,0,-22,Math.cos(a)*9,-22+Math.sin(a)*9)}C(0,-22,1.2,'#d9e0e5')},
atom(n){for(let i=0;i<n;i++){at(i*13,0,1,()=>{R(-5,-8,10,8,'#e8ecef');g.fillStyle='#f7f9fa';g.beginPath();g.arc(0,-8,5,Math.PI,0);g.fill();R(-5,-8,10,1.6,'#4f9ac2');R(5.6,-20,1.6,20,'#fff');R(5.6,-19,1.6,2,'#e2553a')})}},
navy(){P('#7f8b99',-17,-4,18,-4,14,1.6,-13,1.6);R(-7,-9,12,5,'#98a4b1');R(-3,-13,6,4,'#98a4b1');L('#6b7683',.8,0,-13,0,-20);L('#6b7683',.6,-3,-17,3,-17);L('#6b7683',1.2,9,-5.5,15,-7);R(7,-7,4,3,'#98a4b1')},
cargo(n){P('#b5433a',-20,-4,20,-4,16,2,-17,2);R(-17,-13,6,9,'#fff');R(-16,-11.5,4,1.6,'#4f7ea0');const c=['#e0a22e','#3b7fb5','#4c9a72','#d9623b'];for(let i=0;i<5;i++)for(let j=0;j<1+Math.round(n*2);j++)R(-9+i*5.2,-7.4-j*3.3,4.8,3,c[(i*3+j)%4])},
robot(t){R(-2,-6,4,4,'#dfe6ec',.8);R(-1.4,-9,2.8,2.6,'#dfe6ec',.8);C(-.6,-7.7,.4,'#2b8fd0');C(.6,-7.7,.4,'#2b8fd0');L('#8d99a6',.8,-1,-2,-1,0);L('#8d99a6',.8,1,-2,1,0);L('#8d99a6',.8,2,-5,4,-5-Math.abs(Math.sin(t*3))*2)},
man(c,t,k){const a=Math.sin(t*7)*1.1;L(INK,.8*k,0,-3*k,a*k,0);L(INK,.8*k,0,-3*k,-a*k,0);R(-1.2*k,-6*k,2.4*k,3.6*k,c,1*k);C(0,-7.4*k,1.35*k,'#f2c9a0');g.fillStyle=INK;g.beginPath();g.arc(0,-7.6*k,1.4*k,Math.PI,0);g.fill()}
};
/* o：s＝国の力、lv＝政策にかけた段階の累計、t＝時間、sup＝支持率、birth＝出生数の割合、real＝経済の大きさ、fx＝いま起きていること、hurt＝こわれ具合、worn＝危機に負けて明かりの消えたビルの割合、f＝表示の強さ */
function town(x,W,H,o){g=x;const s=o.s,t=o.t||0,k=Math.min(H/100,W/235),gy=H-24*k,v=q=>cp((s[q]-26)/60),fx=o.fx||'',lv=o.lv||{},lit=fx!=='cyber',dark=fx==='cyber'?.5:0,wet=/flood|typh/.test(fx),ash=fx==='fuji'||o.fuji,X=f=>f*W,wide=W/k;
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();if(/quake|nankai|shuto/.test(fx)&&!o.still)g.translate(Math.sin(t*50)*k*1.4*(o.f??1),Math.cos(t*43)*k*(o.f??1));
  let sky=mix('#c5dbe4','#a6dcf2',(o.sup-25)/40);if(wet)sky='#8fa1ad';const eve=fx==='festa'&&!wet&&!ash;if(eve)sky='#34406e';if(ash)sky=mix(sky,'#a79f98',.7);if(fx==='heat')sky='#ffd9a3';R(-9,-9,W+18,H+18,sky);if(eve)for(let i=0;i<26;i++)C((i*.381%1)*W,(i*.227%.5)*gy,.45*k,'#cfd8f5');else if(!wet&&!ash)C(W*.9,15*k,fx==='heat'?11*k:7*k,fx==='heat'?'#ff8a3d':'#ffe27a');
  for(let i=0;i<4;i++){const u=((i*.29+t*.004*(1+i*.2))%1.2-.1)*W,y=(9+i*7%17)*k;const c=wet?'#7a8b97':eve?'#56639a':'#fff';C(u,y,4.5*k,c);C(u+5*k,y-2*k,5.5*k,c);C(u+11*k,y,4*k,c);R(u-2*k,y,15*k,4*k,c,2*k)}
  // 富士山と丘
  const m=X(.55);P('#8fb0cf',m-62*k,gy,m-9*k,gy-56*k,m+9*k,gy-56*k,m+62*k,gy);P('#fff',m-21*k,gy-43*k,m-9*k,gy-56*k,m+9*k,gy-56*k,m+21*k,gy-43*k,m+12*k,gy-46*k,m+5*k,gy-41*k,m-3*k,gy-46*k,m-11*k,gy-41*k);if(ash)for(let i=0;i<9;i++){const u=(t*.12+i/9)%1;g.globalAlpha=.8*(1-u*.7);C(m+(u*u*40-4)*k,gy-(57+u*34)*k,(5+u*13)*k,'#6b6460')}g.globalAlpha=1;
  g.fillStyle='#a9d08c';g.beginPath();g.moveTo(X(.2),gy);for(let i=0;i<=24;i++){const f=.2+i/24*.85;g.lineTo(X(f),gy-(10+Math.sin(i*.8)*5+Math.sin(i*.33+1)*6)*k)}g.lineTo(W+9,gy);g.fill();
  const nw=Math.min(7,Math.round((lv.r2||0)*1.1));for(let i=0;i<nw;i++)at(X(.31+i*.105),gy-(12+(i%2)*5)*k,k*.8,()=>B.wind(t,i));
  // 海
  const sx=X(.25);R(-9,gy-3*k,sx+9,H,'#4fa3cc');R(-9,gy-3*k,sx+9,2*k,'#7cc0de');for(let i=0;i<9;i++)R(((i*37+t*3)%110)/110*sx-4*k,gy+(3+i*2.4)*k,6*k,.7*k,'#8fcbe4');
  const nd=Math.round(v('def')*3.2-.5);for(let i=0;i<nd;i++)at(sx*(.7-i*.27),gy+(4+i*7)*k+Math.sin(t*1.3+i)*k*.6,k*(.72+i*.1),B.navy);at(((t*.012)%1.5-.2)*sx,gy-1*k,k*.62,()=>B.cargo(v('dip')));
  // 陸
  P('#8fc573',sx-4*k,gy,W+9,gy,W+9,H+9,sx-13*k,H+9);R(sx+2*k,gy+9*k,W,5.4*k,'#8b95a0');for(let i=0;i<60;i++)R(sx+(6+i*9)*k,gy+11.4*k,4*k,.7*k,'#fff');
  const wl=v('saf');P(mix('#c9b48a','#e3e6e8',wl*2),sx-5*k,gy-(1+wl*9)*k,sx+(1+wl*2)*k,gy-(1+wl*9)*k,sx+(3+wl*2)*k,gy+3*k,sx-11*k,H+9,sx-15*k,H+9,sx-7*k,gy+2*k);
  if(lv.r1)at(sx+12*k,gy,k*.8,()=>B.atom(Math.min(3,Math.ceil(lv.r1/2))));
  // 奥のビル。経済の大きさで伸びる
  let sd=7;const rn=()=>(sd=(sd*9301+49297)%233280)/233280,ec=cp((o.real-88)/28),nb=Math.floor(wide/11);for(let i=0;i<nb;i++){const f=.36+i/nb*.62,h=(9+rn()*15)*(.5+ec*1.1),w=7+rn()*4,c=['#dfe7ee','#c9d8e6','#efe2cf','#d6dfd9'][rn()*4|0],q=o.hurt&&rn()<o.hurt*.6,z=!q&&o.worn&&rn()<o.worn;if(rn()<.2)continue;g.save();g.translate(X(f),gy);if(q)g.rotate(.13);R(-w/2*k,-h*k,w*k,h*k,mix(c,'#7d8389',q?.5:z?.62:0));wins(-w/2*k+k*.6,-h*k+k,w*k-k*1.2,h*k-k*2,3,Math.max(2,Math.round(h/5)),lit&&!z?(rn()<.7?'#9cc3da':'#ffd66b'):'#55616c');g.restore()}
  // 主な建物
  at(X(.365)+4*k,gy+2*k,k,()=>B.hosp(v('med'),lit));at(X(.52),gy+2*k,k,()=>B.school(v('edu'),lit));at(X(.715),gy+2*k,k,()=>B.fact(v('eco'),t,lit));at(X(.885),gy+2*k,k*.92,()=>B.lab(v('tec'),t,lit));
  const md=Math.round(v('def')*3-.8);for(let i=0;i<md;i++)at(X(.625)+i*7*k,gy-9*k,k*.8,()=>{R(-3,-2,7,2,'#5d6b4a');g.save();g.rotate(-.5);R(-1,-5,7,2.4,'#7a8a63');R(4,-5,2.4,2.4,'#fff');g.restore()});
  if((lv.k3||0)>0){const u=((t*.07)%1.3);R(sx+2*k,gy+5*k,W,1*k,'#6b7683');g.save();g.beginPath();g.rect(sx+2*k,0,W,H);g.clip();at(sx-40*k+u*(W-sx),gy+5.4*k,k,()=>{for(let i=0;i<3;i++){R(i*13,-5.5,12.4,5,'#fff',1);R(i*13,-2.6,12.4,1.1,'#2f7fd0');for(let j=0;j<4;j++)R(i*13+1.2+j*2.8,-4.8,1.9,1.7,'#4a6a80')}});g.restore()}
  // 手前：家、畑、人
  const nh=Math.floor(wide/22);for(let i=0;i<nh;i++){const f=.3+i/nh*.42;at(X(f),H-1.5*k,k*.92,()=>B.house(['#c96b3b','#4f7ea0','#5b8a5a','#a8566b'][i%4],(lv.r2||0)>i,lit))}
  const fw=X(.76),fo=cp((s.foo-33)/14);P('#c9b26a',fw,gy+15*k,W+9,gy+15*k,W+9,H+9,fw-6*k,H+9);for(let r=0;r<3;r++)for(let i=0;i<Math.floor((W-fw)/(3.4*k));i++){if((i*7+r*5)%10<10*fo+2)P(fo>.5?'#5f9e3f':'#8aa84a',fw+(i*3.4+r)*k,gy+(18.6+r*2.7)*k,fw+(i*3.4+r+1.1)*k,gy+(15.4+r*2.7-fo)*k,fw+(i*3.4+r+2.2)*k,gy+(18.6+r*2.7)*k)}
  const np=Math.round((wide/16)*cp(o.birth??1,.3,1.3)),col=['#d9541e','#2f7fd0','#3d8536','#6a4bb0','#c93a5b','#e0a22e'];for(let i=0;i<np;i++){const d=i%2?1:-1,u=(((i*.618+t*.006*d*(1+i%3*.3))%1)+1)%1,kid=i%3===0&&v('fam')>.12;at(X(.28+u*.7),gy+(9.2+(i%4)*1.6)*k,k,()=>B.man(col[i%6],t+i,kid?.62:1))}
  const kd=Math.round(v('fam')*9);for(let i=0;i<kd;i++)at(X(.52)+(i*4.2-kd*2.1)*k,gy+5*k-Math.abs(Math.sin(t*4+i))*1.6*k,k,()=>B.man(col[(i*2)%6],t+i,.62));
  const rb=Math.round(cp(v('tec')*1.6-.6)*4);for(let i=0;i<rb;i++)at(X(.8+i*.055),gy+15.5*k,k,()=>B.robot(t+i));
  if(o.war||fx==='taiwan'){for(let i=0;i<3;i++){const u=(t*.2+i/3)%1;g.globalAlpha=(1-u)*.75;C(sx*.18+u*6*k,gy-(4+u*26)*k,(3+u*6)*k,'#4d5359')}g.globalAlpha=1}
  if(wet){R(sx-6*k,gy+(fx==='flood'?6:14)*k,W,H,'rgba(122,118,96,.62)');for(let i=0;i<70;i++){const a=(i*.137+t*.9)%1,b=(i*.619)%1;L('rgba(255,255,255,.55)',.6*k,b*W,a*H,(b*W)-2*k,a*H+6*k)}}
  if(ash){g.fillStyle='rgba(90,84,80,.28)';g.fillRect(-9,-9,W+18,H+18);for(let i=0;i<60;i++)C((i*.619%1)*W+Math.sin(t+i)*3*k,((i*.137+t*.1)%1)*H,.8*k,'#5a5450')}
  // 成し遂げたこと：花火と、ロケットの打ち上げ
  if(eve)for(let i=0;i<7;i++){const q=(o.still?.55:(o.ft||0)/1.7)+i*.37,u=q%1,n=Math.floor(q)+i*3,x0=(.12+(n*.271+i*.13)%.78)*W,y0=(.16+(n*.173)%.34)*gy,c=['#ffd66b','#ff8f6b','#8fd4ff','#ffb3d1','#b6f09c'][n%5];if(u<.25){L(c,.7*k,x0,gy-(gy-y0)*u*4,x0,gy-(gy-y0)*u*4+4*k);continue}const v=(u-.25)/.75,r=(1-(1-v)*(1-v))*17*k;g.globalAlpha=1-v*v;for(let j=0;j<14;j++){const a=j/14*TAU;C(x0+Math.cos(a)*r,y0+Math.sin(a)*r+v*v*5*k,.95*k,c);C(x0+Math.cos(a)*r*.55,y0+Math.sin(a)*r*.55+v*v*5*k,.65*k,'#fff')}g.globalAlpha=1}
  if(fx==='launch'){const T=o.still?1.9:o.ft||0,u=Math.max(0,T-.7),y=gy-u*u*9*k,x0=X(.5);for(let i=0;i<16;i++){const q=i/16,a=T<.7?T/.7:1;g.globalAlpha=.85*(1-q*.5);C(x0+Math.sin(i*2.4)*(5+Math.min(u,3)*4)*k*a,gy-Math.min(q*(gy-y),(gy-y))*.9-1*k,(3+(1-q)*4)*k*a,'#f3f6f8')}g.globalAlpha=1;at(x0,y,k*1.5,()=>{P('#ffb02e',-2,0,2,0,0,9+Math.sin(t*40)*2.5);P('#fff3b0',-1,0,1,0,0,5);R(-2.6,-20,5.2,20,'#fff');P('#e2553a',-2.6,-20,0,-28,2.6,-20);P('#e2553a',-2.6,-6,-6,1,-2.6,0);P('#e2553a',2.6,-6,6,1,2.6,0);C(0,-14,1.4,'#4f9ac2')})}
  if(dark){g.fillStyle=`rgba(16,26,46,${dark})`;g.fillRect(-9,-9,W+18,H+18)}
  g.restore()}

/* 世界地図。R＝火種の強さ、pin＝出来事の場所 [経度,緯度] */
const LAND=['#f6e3a1','#cfe5a8','#f5c9a5','#e3d3ec','#e2553a'];let GP=null;
const LVL=r=>r>=62?['高い','#d0342c']:r>=42?['注意','#d97a00']:['低い','#2f7d4f'];
function atlas(x,W,H,o){g=x;const mob=W<560,x0=mob?0:0,gw=GEO.w,k=Math.max(W/gw,H/GEO.h*(mob?1:.8)),sc=Math.min(k,W/gw*1.25),ox=(W-gw*sc)/2,oy=(H-GEO.h*sc)*(mob?.35:.45);if(!GP)GP=GEO.p.map(d=>new Path2D(d));
  R(0,0,W,H,'#bfe0ee');g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.strokeStyle='#d5ecf5';g.lineWidth=1;g.beginPath();for(let i=0;i<=GEO.w;i+=150){g.moveTo(ox+i*sc,0);g.lineTo(ox+i*sc,H)}for(let i=0;i<=GEO.h;i+=110){g.moveTo(0,oy+i*sc);g.lineTo(W,oy+i*sc)}g.stroke();
  g.save();g.translate(ox,oy);g.scale(sc,sc);GP.forEach((p,i)=>{g.fillStyle=LAND[i];g.fill(p);g.strokeStyle=i===4?'#a83320':'#9c8f78';g.lineWidth=(i===4?.7:.6)/sc;g.stroke(p)});g.restore();
  const me=la=>Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI,XY=(lo,la)=>[ox+((((lo-GEO.lo)%360)+360)%360)*GEO.k*sc,oy+(GEO.top-me(la))*GEO.k*sc],fs=mob?12.5:15;
  const tag=(s,px,py,c,al)=>{g.font=`700 ${fs}px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif`;const w=g.measureText(s).width+fs*.8,h=fs*1.5,X=cp(al<0?px-w-fs*.7:al===1?px+fs*.7:px-w/2,3,W-w-3),Y=cp(al===0?py+fs*.6:al===2?py-h-fs*.6:py-h/2,3,H-h-3);R(X,Y,w,h,c,3);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(s,X+fs*.4,Y+h/2+.5)};
  const t=o.t||0;if(o.R)for(const[key,al]of[['eu',2],['me',0],['kr',-1],['tw',1],['tr',0]]){const[n,lo,la]=HOT[key],[l,c]=LVL(o.R[key]),[px,py]=XY(lo,la),q=o.R[key]/100;g.globalAlpha=.3;C(px,py,fs*(.6+q*1.5)*(1+Math.sin(t*2.4+lo)*.1),c);g.globalAlpha=1;C(px,py,fs*.34,c);if(!o.pin)tag(n+' '+l,px,py,c,al)}
  if(o.pin){const[px,py]=XY(...o.pin);for(let i=0;i<2;i++){const u=(t*.7+i/2)%1;g.globalAlpha=1-u;g.strokeStyle='#d0342c';g.lineWidth=3;g.beginPath();g.arc(px,py,fs*(.5+u*3),0,TAU);g.stroke()}g.globalAlpha=1;C(px,py,fs*.6,'#d0342c');C(px,py,fs*.25,'#fff');if(o.name)tag(o.name,px,py+fs*.4,'#d0342c',0)}
  g.restore()}
