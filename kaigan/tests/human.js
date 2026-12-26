/* 能力の偏りを測る。人が描きそうな眼を、手ぶれつきで実際に描いて読み取らせ、二回つづけて同じ能力になる割合などを出す。
   node human.js [枚数＝1並列あたり] [種] [結果の保存先]。HTML=古い版.html で前の版とくらべ、PIC=絵.png で描いた眼の一覧を見る */
const {chromium}=require('playwright'),fs=require('fs');const N=+process.argv[2]||300,S0=+process.argv[3]||1,OUT=process.argv[4],path=require('path');
(async()=>{const b=await chromium.launch();const t0=Date.now();
const all=await Promise.all([0,1,2,3].map(async w=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,300)));await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+(process.env.HTML||path.join(__dirname,'../index.html')),{waitUntil:'domcontentloaded'});
return p.evaluate(([N,seed,shots])=>{const k=__kg,{pen,circ,fil,EC,bz}=k,out=[],pics=[];let q=seed*7919+13;const R=()=>(q=q*16807%2147483647)/2147483647,r=()=>R()-.5,W=o=>{const e=Object.entries(o);let s=e.reduce((a,x)=>a+x[1],0)*R();for(const[x,w]of e)if((s-=w)<0)return x;return e[0][0]},P=x=>x[R()*x.length|0],yes=p=>R()<p;
const HEX={black:'#17141b',white:'#ffffff',red:'#e0182d',orange:'#ff7a1a',yellow:'#ffcc1f',green:'#1fae5b',cyan:'#35cdf0',blue:'#2458e6',purple:'#8a3be0',pink:'#ff6fae',brown:'#7a4a24',gray:'#8b8d96',wine:'#8f0a1c',ai:'#165e83',moe:'#c3d825',fuji:'#bbbcde',ngreen:'#39ff6a',npink:'#ff3df2',ncyan:'#3df5ff',nyel:'#f6ff3d'},B=HEX.black,K=c=>HEX[c];
const COLW={red:20,blue:15,purple:12,cyan:8,yellow:9,green:9,pink:7,orange:4,brown:4,gray:3,white:1,wine:2,ai:1.5,moe:.7,fuji:1,ngreen:1.2,npink:1.5,ncyan:1.5,nyel:1};
const wob=(p,a)=>{const f=1+R()*2,h=R()*6,g=R()*6;return p.map((z,i)=>{const t=i/p.length*6.28;return[z[0]+Math.sin(t*f+h)*a+r()*2,z[1]+Math.cos(t*f+g)*a+r()*2]})};
const dens=p=>{const o=[];for(let i=0;i+1<p.length;i++){const n=Math.max(1,Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])/12|0);for(let j=0;j<n;j++)o.push([p[i][0]+(p[i+1][0]-p[i][0])*j/n,p[i][1]+(p[i+1][1]-p[i][1])*j/n])}o.push(p[p.length-1]);return o};
const L=(c,w,p,a=6,sym=1)=>pen(c,w,wob(dens(p),a),sym);
const ring=(c,w,rad,x,y,neat)=>{if(neat)return circ(c,w,rad,x,y);const p=wob(k.circlePts(x,y,rad).filter((_,i)=>i%3===0),rad*(.03+R()*.06)),sq=.85+R()*.3;for(const z of p)z[0]=x+(z[0]-x)*sq;p.push(p[0]);return pen(c,w,p)};
const dot=(c,w,x,y)=>pen(c,w,[[x,y],[x+2,y+1]]);
const scrib=(c,w,rad,x,y)=>{const o=[];let s=1;for(let v=-rad+w/3;v<rad;v+=w*.55){const h=Math.sqrt(Math.max(0,rad*rad-v*v));o.push([x-h*s+r()*8,y+v],[x+h*s+r()*8,y+v+w*.2]);s=-s}return pen(c,w,dens(o))};
const poly=(n,rad,q2,x,y,rot=-1.5708)=>{const o=[],m=q2?n*2:n;for(let i=0;i<=m;i++){const a=rot+i*6.2832/m,d=q2&&i%2?rad*q2:rad;o.push([x+Math.cos(a)*d,y+Math.sin(a)*d])}return o};
for(let it=0;it<N;it++){const shape=W({std:11,maru:2,kire:2,tsuri:2.5,tare:1.3,neko:1.8,jito:1.2,ikari:1.8,kitsune:1,ryu:1.3,ningyo:.8,nemuri:.7});k.useShape(k.makeShape(shape));const LID=k.LID;
const X=EC.x+r()*50,Y=EC.y+r()*50,skill=R(),neat=yes(.45),ops=[],tag=[];const style=W({color:70,mono:16,doodle:7,multi:7});
const main=style==='mono'?'black':W(COLW),IR=W({90:1,115:2,140:4,165:3,190:1.5})*1+r()*16;const fillC=(c,rad,x=X,y=Y)=>yes(.6)?ops.push(ring(yes(.75)?B:c,W({5:2,12:5,24:1})*1,rad,x,y,neat),fil(c,x,y)):ops.push(ring(c,12,rad,x,y,neat),scrib(c,W({24:2,48:3})*1,rad,x,y));
// 白目
const sc=W({none:26,red:1.3,black:2.2,other:1.2});if(sc!=='none'){ops.push(fil(sc==='other'?K(W(COLW)):K(sc),EC.x-250,EC.y))}
if(style==='doodle'){const n=2+R()*9|0;for(let i=0;i<n;i++){const c=yes(.45)?B:K(W(COLW)),x=EC.x+r()*420,y=EC.y+r()*300;const pts=[];let px=x,py=y;const m=3+R()*9|0;for(let j=0;j<m;j++){pts.push([px,py]);px+=r()*220;py+=r()*180}ops.push(L(c,W({5:2,12:5,24:3,48:1})*1,pts,8))}}
else{
if(style==='mono'){ops.push(ring(B,12,IR,X,Y,neat));}else fillC(K(main),IR);
// 濃淡・二色目
if(style!=='mono'&&yes(.2)){const c2=K(W(COLW));if(yes(.5))ops.push(ring(c2,24,IR*.6,X,Y,neat));else ops.push(scrib(c2,24,IR*.45,X,Y+IR*.35));tag.push('2c')}
if(style==='multi')for(let i=1;i<3+R()*3;i++)ops.push(ring(K(W(COLW)),24,IR*(1-i*.2),X,Y,neat));
// 紋様
const pat=W({none:style==='mono'?30:40,ring:7,ray:7,star:6,tomoe:7,heart:4,cross:4,spiral:5,moon:2,tri:3,square:2,bolt:2,flower:3,blade:4,dots:4,shape6:2,letter:3,crack:2,wing:1,inf:1,scrib:5});tag.push(pat);
const pc=yes(style==='mono'?.88:.42)?B:K(W({...COLW,white:14,yellow:14,red:16})),pw=W({5:2,12:6,24:2})*1,J=4+R()*7;
const pup=()=>{const t=W({round:15,slit:3,none:1.2,big:2,colored:1.5}),c=t==='colored'?K(W(COLW)):B,pr=t==='big'?IR*.62:IR*(.2+R()*.25);if(t==='slit')ops.push(L(c,24+R()*24,[[X,Y-IR*.75],[X,Y+IR*.75]],3));else if(t!=='none')yes(.55)?ops.push(ring(c,12,pr,X,Y,neat),fil(c,X,Y)):ops.push(pr<28?dot(c,48,X,Y):scrib(c,24,pr,X,Y))};
const D=IR*(.5+R()*.35);
if(pat==='none')pup();
else if(pat==='ring'){for(let i=1+R()*3|0;i>=0;i--)ops.push(ring(pc,pw,IR*(.3+i*.2),X,Y,neat));if(yes(.6))ops.push(dot(B,48,X,Y))}
else if(pat==='ray'){const n=6+R()*14|0;if(yes(.35))ops.push(L(pc,Math.min(pw,12),[[X,Y-IR*.45],[X,Y-IR*.92]],2,P([4,5,6,8])));else for(let i=0;i<n;i++){const a=i/n*6.28+r()*.2;ops.push(L(pc,Math.min(12,pw),[[X+Math.cos(a)*IR*.4,Y+Math.sin(a)*IR*.4],[X+Math.cos(a)*IR*.9,Y+Math.sin(a)*IR*.9]],2))}pup()}
else if(pat==='star'){if(yes(.5))ops.push(L(pc,pw,poly(5,D,.45,X,Y),J));else ops.push(L(pc,pw,[0,2,4,1,3,0].map(i=>[X+Math.sin(i*1.2566)*D,Y-Math.cos(i*1.2566)*D]),J));if(yes(.6))ops.push(fil(pc,X,Y))}
else if(pat==='tomoe'){const n=P([2,3,3,3,4]);pup();if(yes(.4))ops.push(L(pc,24,[[X,Y-IR*.4],[X+IR*.25,Y-IR*.6],[X+IR*.5,Y-IR*.45]],2,3));else for(let i=0;i<n;i++){const a=i*6.283/n-1.5,x=X+Math.cos(a)*IR*.65,y=Y+Math.sin(a)*IR*.65;ops.push(dot(pc,24+R()*24,x,y));ops.push(L(pc,12,[[x,y],[X+Math.cos(a+.35)*IR*.78,Y+Math.sin(a+.35)*IR*.78],[X+Math.cos(a+.6)*IR*.72,Y+Math.sin(a+.6)*IR*.72]],2))}}
else if(pat==='heart'){const o=[];for(let i=0;i<=40;i++){const a=i/40*6.283;o.push([X+D*Math.sin(a)**3,Y-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*D/16])}ops.push(L(pc,pw,o,J));if(yes(.65))ops.push(fil(pc,X,Y))}
else if(pat==='cross'){const x=yes(.4);ops.push(L(pc,24+R()*20,x?[[X-D*.7,Y-D*.7],[X+D*.7,Y+D*.7]]:[[X,Y-D],[X,Y+D]],J),L(pc,24+R()*20,x?[[X+D*.7,Y-D*.7],[X-D*.7,Y+D*.7]]:[[X-D,Y],[X+D,Y]],J))}
else if(pat==='spiral'){const o=[],t=2+R()*2;for(let i=0;i<150;i++){const a=i/150*6.28*t;o.push([X+Math.cos(a)*i/150*IR*.9,Y+Math.sin(a)*i/150*IR*.9])}ops.push(L(pc,Math.min(pw,12),o,J))}
else if(pat==='moon'){const o=[];for(let i=0;i<=30;i++){const a=.75+i/30*4.78;o.push([X+Math.cos(a)*D,Y+Math.sin(a)*D])}for(let i=0;i<=30;i++){const a=5.25-i/30*4.2;o.push([X+D*.4+Math.cos(a)*D*.8,Y+Math.sin(a)*D*.8])}o.push(o[0]);ops.push(L(pc,pw,o,3),fil(pc,X-D*.7,Y))}
else if(pat==='tri'||pat==='square'){ops.push(L(pc,pw,poly(pat==='tri'?3:4,D,0,X,Y,pat==='tri'?-1.57:-.785),J));if(yes(.4))ops.push(fil(pc,X,Y));if(yes(.4))ops.push(dot(B,48,X,Y))}
else if(pat==='bolt')ops.push(L(pc,24,[[X+D*.3,Y-D],[X-D*.4,Y+D*.05],[X+D*.35,Y-D*.05],[X-D*.25,Y+D]],J));
else if(pat==='flower'){const n=P([4,5,6,8]);if(yes(.5))ops.push(pen(pc,pw,wob(k.circlePts(X,Y-D*.6,D*.36),3),n));else for(let i=0;i<n;i++){const a=i/n*6.28;ops.push(ring(pc,pw,D*.32,X+Math.cos(a)*D*.6,Y+Math.sin(a)*D*.6,neat))}if(yes(.6))ops.push(dot(yes(.5)?K('yellow'):B,48,X,Y))}
else if(pat==='blade'){pup();const n=P([3,3,4,6]);ops.push(L(pc,24,[[X,Y-IR*.25],[X+IR*.35,Y-IR*.5],[X+IR*.12,Y-IR*.9]],3,n))}
else if(pat==='dots'){const n=5+R()*14|0;for(let i=0;i<n;i++){const a=R()*6.28,d=IR*(.2+R()*.65);ops.push(dot(pc,W({12:1,24:3,48:1})*1,X+Math.cos(a)*d,Y+Math.sin(a)*d))}}
else if(pat==='shape6')ops.push(L(pc,12,[[X,Y],[X,Y-IR*.85]],2,6),L(pc,9,[[X-20,Y-IR*.7],[X,Y-IR*.5],[X+20,Y-IR*.7]],2,6));
else if(pat==='letter'){for(let i=0;i<4;i++)ops.push(L(pc,12,yes(.5)?[[X-D*.7,Y-D*.7+i*D*.4],[X+D*.7,Y-D*.7+i*D*.4]]:[[X-D*.6+i*D*.4,Y-D*.7],[X-D*.6+i*D*.4,Y+D*.7]],5))}
else if(pat==='crack'){pup();for(let i=0;i<4+R()*5;i++){const a=R()*6.28,b2=a+.4+r();ops.push(L(pc,5,[[X+Math.cos(a)*IR*.3,Y+Math.sin(a)*IR*.3],[X+Math.cos(b2)*IR*.6,Y+Math.sin(b2)*IR*.6],[X+Math.cos(a)*IR*.95,Y+Math.sin(a)*IR*.95]],3))}}
else if(pat==='wing')ops.push(L(pc,16,[[X-D,Y-20],[X-D*.6,Y-D*.7],[X,Y+D*.5],[X+D*.6,Y-D*.7],[X+D,Y-20]],J));
else if(pat==='inf'){const o=[];for(let i=0;i<=60;i++){const a=i/60*6.283,d=1+Math.sin(a)**2;o.push([X+Math.cos(a)*D*1.2/d,Y+Math.sin(a)*Math.cos(a)*D*1.6/d])}ops.push(L(pc,14,o,4))}
else if(pat==='scrib'){for(let i=0;i<1+R()*3;i++){const o=[];for(let j=0;j<8;j++)o.push([X+r()*IR*1.5,Y+r()*IR*1.5]);ops.push(L(pc,pw,o,8))}if(yes(.5))pup()}
// 白いかがやき
if(yes(.45)){tag.push('hl');ops.push(dot('#ffffff',48,X-IR*.38,Y-IR*.4));if(yes(.45))ops.push(dot('#ffffff',24,X+IR*.35,Y+IR*.35))}}
// 白目の血管
if(yes(.07)){tag.push('ves');for(let i=0;i<4+R()*5;i++){const s=yes(.5)?-1:1;ops.push(L(K('red'),5,[[X+s*(IR+20),Y+r()*120],[X+s*(IR+60),Y+r()*140],[X+s*(IR+110),Y+r()*150]],4))}}
// 目のまわり
if(yes(.42)){tag.push('lash');const n=3+R()*9|0,c=yes(.9)?B:K(W(COLW));for(let i=0;i<n;i++){const t=.12+i*.8/Math.max(1,n-1),z=bz(LID.u,t),l=45+R()*45;ops.push(L(c,W({5:1,12:4})*1,[[z[0],z[1]],[z[0]+(t-.5)*90+r()*14,z[1]-l]],2))}}
if(yes(.1)){tag.push('low');const n=3+R()*5|0;for(let i=0;i<n;i++){const t=.25+i*.5/Math.max(1,n-1),z=bz(LID.l||LID.u,t);ops.push(L(B,5,[[z[0],z[1]+4],[z[0]+(t-.5)*50,z[1]+44]],2))}}
if(yes(.15)){tag.push('brow');ops.push(L(B,W({12:2,24:3,48:2})*1,[[190+r()*60,200+r()*60],[430,100+r()*70],[720+r()*50,180+r()*90]],6))}
if(yes(.12)){tag.push('tear');const c=yes(.5)?K('red'):K(P(['cyan','blue','cyan','black','purple']));for(let i=0;i<1+R()*2;i++){const x=EC.x+r()*300;const y=690;ops.push(L(c,W({12:2,24:3})*1,[[x,y],[x+r()*16,y+140+R()*60]],3))}}
if(yes(.05)){tag.push('scar');ops.push(L(yes(.5)?B:K('red'),12,[[520+r()*80,170],[490,440],[450+r()*60,800]],5))}
if(yes(.06)){tag.push('bag');ops.push(L(yes(.5)?B:K('gray'),12,[[270,720],[440,780],[640,730]],4))}
if(yes(.05)){tag.push('shadow');const c=K(W(COLW));for(let i=0;i<4;i++)ops.push(L(c,48,[[190,250-i*30],[440,170-i*30],[700,240-i*30]],8))}
if(yes(.04)){tag.push('vein');for(let i=0;i<3;i++)ops.push(L(B,12,[[770,430+i*40],[850,410+i*45],[890,415+i*50]],3))}
if(yes(.03)){tag.push('third');ops.push(ring(B,12,50,456,100,true),fil(K(W(COLW)),456,100))}
// 目元（ひたい・頬・目じりの外・眼のふち）
if(yes(.3)){tag.push('face');const sp=P([[450,120],[560,800],[400,800],[620,780],[840,560],[60,620]]),fx=sp[0]+r()*50,fy=sp[1]+r()*30,fc=yes(.35)?B:K(W({...COLW,white:4,skin2:0})),S=30+R()*45,mk=W({line:12,bars:8,dots:9,star:4,heart:4,tri:7,cross:5,dia:2,moon:3,stitch:5,eye:5,rim:7,shade:6,skin:7,circ:4,drop:3,bolt:2,scars:2,glass:2,blob:4,spi:1}),low=[[380+r()*60,740],[560+r()*60,740]][R()*2|0];
if(mk==='line')for(let i=0,n=1+R()*3|0;i<n;i++)ops.push(L(fc,P([5,12,24]),[[low[0]+i*50,low[1]],[low[0]+i*50+r()*50,low[1]+110]],4));
else if(mk==='bars')for(let i=0,n=1+R()*3.3|0;i<n;i++)ops.push(L(fc,P([5,12,24]),[[570,760+i*42],[740,745+i*46]],4));
else if(mk==='dots')for(let i=0,n=1+R()*5|0;i<n;i++)ops.push(dot(fc,P([12,24,24,48]),380+i*70+r()*30,790+r()*50));
else if(mk==='star')ops.push(L(fc,12,poly(5,S,.45,fx,fy),4),fil(fc,fx,fy));
else if(mk==='heart'){const o=[];for(let i=0;i<=30;i++){const a=i/30*6.283;o.push([fx+S*Math.sin(a)**3,fy-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*S/16])}ops.push(L(fc,12,o,3),fil(fc,fx,fy))}
else if(mk==='tri')ops.push(L(fc,12,poly(3,S,0,fx,fy,1.57),4),fil(fc,fx,fy));else if(mk==='dia')ops.push(L(fc,12,poly(4,S,0,fx,fy),3),fil(fc,fx,fy));
else if(mk==='cross')ops.push(L(fc,P([12,24]),[[fx-S,fy-S],[fx+S,fy+S]],4),L(fc,12,[[fx+S,fy-S],[fx-S,fy+S]],4));
else if(mk==='moon'){const o=[];for(let i=0;i<=24;i++){const a=.75+i/24*4.78;o.push([fx+Math.cos(a)*S,fy+Math.sin(a)*S])}for(let i=0;i<=24;i++){const a=5.25-i/24*4.2;o.push([fx+S*.4+Math.cos(a)*S*.8,fy+Math.sin(a)*S*.8])}o.push(o[0]);ops.push(L(fc,8,o,2),fil(fc,fx-S*.7,fy))}
else if(mk==='stitch'){const n=3+R()*4|0;ops.push(L(fc,8,[[360,790],[640,800]],4));for(let i=0;i<n;i++){const x=385+i*230/n;ops.push(L(fc,8,[[x,765],[x+r()*16,828]],3))}}
else if(mk==='eye'){const o=[];for(let i=0;i<=24;i++){const a=i/24*6.283;o.push([520+Math.cos(a)*95,800+Math.sin(a)*42])}ops.push(L(B,8,o,4),ring(K(W(COLW)),12,18,520,800,false));if(yes(.7))ops.push(dot(ops[ops.length-1].color,24,520,800))}
else if(mk==='rim'||mk==='shade'){const u=[],l=[];for(let i=0;i<=20;i++){const a=bz(LID.u,i/20),b=bz(LID.l,i/20);u.push([a[0],a[1]-22]);l.push([b[0],b[1]+22])}ops.push(L(fc,48,u,6));if(mk==='rim')ops.push(L(fc,48,l,6),L(fc,48,[u[0],l[0]],4),L(fc,48,[u[20],l[20]],4));else ops.push(L(fc,48,u.map(p=>[p[0],p[1]-34]),6))}
else if(mk==='skin')ops.push(fil(yes(.6)?'#f2c9a4':K(W(COLW)),10,10));
else if(mk==='circ')ops.push(ring(fc,12,S,fx,fy,neat),fil(fc,fx,fy));else if(mk==='drop')ops.push(L(fc,12,[[fx,fy-S*1.2],[fx+S*.55,fy+S*.2],[fx,fy+S*.7],[fx-S*.55,fy+S*.2],[fx,fy-S*1.2]],3),fil(fc,fx,fy));
else if(mk==='bolt')ops.push(L(fc,12,[[fx+20,fy-S],[fx-20,fy+5],[fx+20,fy-5],[fx-15,fy+S]],3));else if(mk==='scars')for(let i=0,n=2+R()*2|0;i<n;i++)ops.push(L(yes(.5)?B:K('red'),12,[[420+i*100,150],[380+i*100,800]],4));
else if(mk==='glass'){const o=[];for(let i=0;i<=40;i++){const a=i/40*6.283;o.push([456+Math.cos(a)*400,480+Math.sin(a)*285])}ops.push(L(fc,12,o,4))}
else if(mk==='blob')ops.push(scrib(fc,24,S,fx,fy));else if(mk==='spi'){const o=[];for(let i=0;i<90;i++){const a=i/90*16;o.push([fx+Math.cos(a)*i/90*S*1.3,fy+Math.sin(a)*i/90*S*1.3])}ops.push(L(fc,8,o,2))}tag.push('f-'+mk)}
const L0=k.render(ops),r0=k.analyze(L0.c,ops),a={...r0.a};out.push({m:r0.main,leg:r0.leg||null,ogi:r0.ogi?1:0,a,area:r0.f.area,s:style,t:tag.join(' '),w:style==='doodle'?'-':main,sh:shape});
if(it<shots){const c=document.createElement('canvas');c.width=180;c.height=180;const g=c.getContext('2d');g.fillStyle='#f4f1ea';g.fillRect(0,0,180,180);k.drawHold?0:0;g.drawImage(L0.c,0,0,180,180);g.strokeStyle='#000';g.lineWidth=3;for(const z of[LID.u,LID.l].filter(Boolean)){g.beginPath();for(let i=0;i<=20;i++){const e=bz(z,i/20);g.lineTo(e[0]/L0.c.width*180,e[1]/L0.c.height*180)}g.stroke()}g.fillStyle='#000';g.font='11px sans-serif';g.fillText(k.AB[r0.main].core+' '+r0.main,3,12);pics.push(c.toDataURL())}}
return{out,pics}},[N,S0*10+w,w<4?16:0])}));
const o=all.flatMap(x=>x.out);if(OUT)fs.writeFileSync(OUT,JSON.stringify(o));console.log(o.length+'枚',((Date.now()-t0)/1000).toFixed(0)+'秒');
const n=o.length,c={};for(const x of o)c[x.m]=(c[x.m]||0)+1;const M=Object.entries(c).sort((a,b)=>b[1]-a[1]),same=M.reduce((s,x)=>s+x[1]*(x[1]-1),0)/(n*(n-1))*100,top=M.slice(0,10).reduce((s,x)=>s+x[1],0)/n*100;
console.log(`二回つづけて同じ能力 ${same.toFixed(2)}%　出た種類 ${M.length}　上位10種の占める割合 ${top.toFixed(1)}%\n`+M.slice(0,15).map(x=>x[0]+' '+(x[1]/n*100).toFixed(1)+'%').join('  '));if(same>.45||top>16)process.exitCode=1;
if(process.env.PIC){const p=await b.newPage({viewport:{width:1470,height:1480}});await p.setContent('<body style="margin:0;display:flex;flex-wrap:wrap;gap:3px">'+all.flatMap(x=>x.pics).map(s=>`<img src="${s}">`).join(''));await p.screenshot({path:process.env.PIC})}await b.close()})()
