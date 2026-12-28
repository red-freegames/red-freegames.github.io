// og.jpg（1200×630）を作る：node tests/og.js（日本語の太字フォント Noto Sans JP が要る）
const{chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.route(/^https?:/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'../index.html')+'#test');await p.waitForTimeout(300);
const d=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1200;c.height=630;const g=c.getContext('2d');TT.setT(2.2);TT.key(g,1200,630,1.25);
  const t=(s,y,z,col,lw)=>{g.font=`900 ${z}px "Noto Sans JP",sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=lw;g.strokeStyle='#1b1d2a';g.strokeText(s,600,y);g.fillStyle=col;g.fillText(s,600,y)};
  t('ドパガキ検定',168,142,'#fff',30);t('2026',272,92,'#ffd84a',24);
  g.fillStyle='#fbfaf5';g.beginPath();g.roundRect(190,520,820,84,42);g.fill();g.font='900 38px "Noto Sans JP",sans-serif';g.fillStyle='#1b1d2a';g.fillText('2026年の流行り、知らないほど、えらい。',600,576);return c.toDataURL('image/jpeg',.88)});
fs.writeFileSync(path.join(__dirname,'../og.jpg'),Buffer.from(d.split(',')[1],'base64'));await b.close()})();
