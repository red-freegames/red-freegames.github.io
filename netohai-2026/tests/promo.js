// Xに投稿する画像（960×1200 の2倍）を作る：node tests/promo.js 保存先.png [king|shake]
const{chromium}=require('playwright'),path=require('path'),fs=require('fs');
// find：出す問題（問題文の一部）、order：選択肢のならび（0が正解）、px：ジジイの横の位置
const SET={king:{find:'〇〇KING',hook:'わかる？',sub:'2026年に大流行した「〇〇KING」',order:[2,0,3,1],px:.385},shake:{find:'シェイクスピアはなぜ',hook:'わかる？',sub:'シェイクスピアが、作らなかったもの',order:[1,3,0,2],px:.31}};
const NAME=SET[process.argv[3]]?process.argv[3]:'king',{find:FIND,hook:HOOK,sub:SUB,order:ORDER,px:PX}=SET[NAME];
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.route(/^https?:/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'../index.html')+'#test');await p.waitForTimeout(300);
const d=await p.evaluate(({FIND,HOOK,SUB,ORDER,PX,NAME})=>{const K=2,W=960,H=1200,S=746,INK='#1b1d2a',F='"Noto Sans CJK JP","Noto Sans JP",sans-serif',c=document.createElement('canvas');c.width=W*K;c.height=H*K;const g=c.getContext('2d');g.scale(K,K);
  let a;for(const k in TT.QUIZ)for(const q of TT.QUIZ[k])if(q[1].includes(FIND))a={k,q};
  // 景色とジジイ
  TT.setT(2.2);const px=PX,z=1.02;g.save();g.beginPath();g.rect(0,0,W,S);g.clip();TT.paint(g,W,S,{w:0,d:.56,h:1,px,z,nomoon:1,real:[],pop:[]});
  const u=z*Math.min(W/380,S/225),L=Math.max(100*u,S*.36),py=S-L+L*.4-L*.1+L*.2;
  const el=(x,y,r,f,ry=r)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,r,ry,0,0,7);g.fill()},ln=(pts,w,f)=>{g.strokeStyle=f;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((q,i)=>q.length>2?g.quadraticCurveTo(...q):i?g.lineTo(...q):g.moveTo(...q));g.stroke()},po=(pts,f)=>{g.fillStyle=f;g.beginPath();pts.forEach((q,i)=>q.length>4?g.bezierCurveTo(...q):q.length>2?g.quadraticCurveTo(...q):i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
  g.translate(W*px-8*u,py);g.scale(u*1.12,u*1.12);
  if(NAME==='king'){// 王冠
    g.save();g.translate(28,-50);g.rotate(.2);g.translate(-3,1);g.scale(.86,.86);
    po([[-19,-15],[-22,-35],[-11.5,-26],[-2,-40],[7.5,-26],[18,-35],[15,-15],[-2,-11,-19,-15]],'#ffc93c');po([[-19,-15],[-19.8,-20.5],[-2,-16.5,15.8,-20.5],[15,-15],[-2,-11,-19,-15]],'#e79a1c');
    el(-22,-36,2.7,'#ff5f6d');el(-2,-41,3,'#5cc8ff');el(18,-36,2.7,'#ff5f6d');el(-2,-16,2.4,'#ff5f6d');el(-11,-17,1.8,'#fff');el(7,-17,1.8,'#fff');g.restore()}
  else{
  // シェイクスピア（こたつの右、左向き）
  el(152,3,40,'rgba(20,30,30,.25)',6);el(156,0,26,'#6b4a7a',6);
  ln([[158,-11],[162,-30,154,-42]],30,'#2b2733');ln([[156,-10],[132,-24],[122,-3]],13,'#4a4158');ln([[120,-1],[112,-1]],8,'#1d1a22');for(const y of[-40,-31,-22])el(145,y,1.6,'#e2b84a');
  const hx=150,hy=-68;for(let i=0;i<11;i++){const t=i/10;el(hx-17+t*36,hy+22+Math.sin(t*3.14)*4,5.6,i%2?'#fff':'#e6e2d6',6.5)}
  el(hx+9,hy+2,14,'#5a3a28',19);el(hx-1,hy-1,17.5,'#f3c49c',20);po([[hx+4,hy-19],[hx+22,hy-21,hx+25,hy-2],[hx+27,hy+12,hx+20,hy+18],[hx+10,hy+16,hx+10,hy+4],[hx+6,hy-6,hx+4,hy-19]],'#5a3a28');el(hx+8,hy+3,4,'#f3c49c');ln([[hx+9,hy+8],[hx+9,hy+10]],2.4,'#e2b84a');
  el(hx-11,hy-1,3.6,'#fff',4.4);el(hx-12.4,hy,2,INK,2.6);ln([[hx-16,hy-9],[hx-11,hy-12,hx-6,hy-9]],2.2,'#5a3a28');ln([[hx-18,hy+9],[hx-14,hy+6,hx-12,hy+8],[hx-9,hy+6,hx-4,hy+10]],2.6,'#5a3a28');po([[hx-14,hy+13],[hx-7,hy+13],[hx-10,hy+22]],'#5a3a28');
  // 羽ペン
  ln([[152,-40],[136,-32],[130,-46]],9,'#3a3445');el(130,-47,4.8,'#f3c49c');ln([[131,-39],[121,-68]],1.6,'#d8d2c0');po([[126,-55],[110,-68,112,-90],[127,-76,129,-57]],'#fff');ln([[127,-55],[114,-84]],1,'#c9c4b4');
  // ふたをした料理
  el(102,-33.5,17,'#fff',3.6);g.fillStyle='#cfd6dc';g.beginPath();g.arc(102,-35,14,Math.PI,0);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(96,-42,2.6,4.6,.5,0,7);g.fill();el(102,-50.5,2.6,'#aab3bb');g.font='900 13px '+F;g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText('？',103,-41)}g.restore();
  // ネット側の図形（文字のじゃまをしない所だけ）
  g.save();for(const[i,x,y,r]of[[0,82,420,-.2],[1,880,415,.12],[2,120,560,.1],[6,868,560,-.1],[3,868,690,-.06],[5,75,680,-.1]]){g.save();g.translate(x,y);g.rotate(r);g.scale(2.1,2.1);g.shadowColor='rgba(8,10,30,.5)';g.shadowBlur=12;TT.POP[i](g);g.restore()}g.restore();
  // 文字
  const t=(s,x,y,s0,f,al='left',w=900)=>{g.font=`${w} ${s0}px ${F}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=f;g.fillText(s,x,y)};
  g.font='900 35px '+F;const n1=g.measureText('ネト廃検定').width,n2=g.measureText('2026').width,bw=n1+n2+66;g.fillStyle=INK;g.beginPath();g.roundRect((W-bw)/2,50,bw,70,35);g.fill();t('ネト廃検定',(W-n1-n2)/2,98,35,'#fff');t('2026',(W-n1-n2)/2+n1,98,35,'#ffd84a');
  const big=(s,y,z0,o)=>{t(s,W/2,y+o,z0,INK,'center');g.save();g.shadowColor='rgba(20,22,40,.45)';g.shadowBlur=22;t(s,W/2,y,z0,'#fff','center');g.restore()};big(HOOK,238,106,6);let z1=50;g.font=`900 ${z1}px ${F}`;while(g.measureText(SUB).width>860)g.font=`900 ${--z1}px ${F}`;big(SUB,322,z1,4);
  g.fillStyle='#fbfaf5';g.fillRect(0,S,W,H-S);t(TT.GEN.find(x=>x.k===a.k).n,62,800,24,'#7d8092','left',700);
  const ls=a.q[1].split(/(?<=」。)/);let zq=38;g.font=`900 ${zq}px ${F}`;while(Math.max(...ls.map(l=>g.measureText(l).width))>836)g.font=`900 ${--zq}px ${F}`;ls.forEach((l,i)=>t(l,62-(l[0]==='「'?zq*.45:0),856+i*54,zq,INK));
  ORDER.forEach((o,i)=>{const x=i%2?492:64,y=i<2?944:1046;g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.roundRect(x,y,404,78,16);g.fill();g.stroke();t('ABCD'[i],x+26,y+51,32,'#6a2fb5');t(a.q[2][o],x+64,y+51,32,INK)});
  t('2026年のXのネタから24問　答えはゲームで',W/2,1173,24,'#7d8092','center',700);return c.toDataURL('image/png')},{FIND,HOOK,SUB,ORDER,PX,NAME});
fs.writeFileSync(process.argv[2]||'promo.png',Buffer.from(d.split(',')[1],'base64'));await b.close()})();
