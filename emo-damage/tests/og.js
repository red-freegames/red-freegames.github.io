// og.jpg（1200×630）を作る：node emo-damage/tests/og.js（日本語の太字フォント Noto Sans JP が要る）。作り直したら og:image の ?v= を1つ上げる
const{chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.route(/^https?:/,r=>r.abort());await p.goto('file://'+path.join(__dirname,'../index.html')+'#test');await p.waitForTimeout(300);
const d=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1200;c.height=630;const g=c.getContext('2d');TT.setT(2.2);TT.key(g,1200,630,.9);
  const F='"Noto Sans JP",sans-serif';g.font='900 132px '+F;g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=28;g.strokeStyle='#1b1d2a';const a='エモ',e='ダメージ',w=g.measureText(a).width,x=600-(w+g.measureText(e).width)/2;g.strokeText(a+e,x,148);g.fillStyle='#fff';g.fillText(a,x,148);g.fillStyle='#ffd84a';g.fillText(e,x+w,148);
  g.fillStyle='#fbfaf5';g.beginPath();g.roundRect(290,548,620,62,31);g.fill();g.textAlign='center';g.font='900 31px '+F;g.fillStyle='#1b1d2a';g.fillText('平成1桁生まれの懐かしさテスト',600,590);return c.toDataURL('image/jpeg',.88)});
fs.writeFileSync(path.join(__dirname,'../og.jpg'),Buffer.from(d.split(',')[1],'base64'));await b.close()})();
