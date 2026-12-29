// node tools/build.js：logos.json・life.json・paint.json をまとめて data.js を書く
const fs=require('fs'),path=require('path'),r=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f)));
const its=[...r('paint.json'),...r('life.json'),...r('logos.json')].map(i=>{if(!i.demo)delete i.demo;return i});
const ids=new Set();for(const i of its){if(ids.has(i.id))throw Error('id が重なる '+i.id);ids.add(i.id);for(const s of[i.r,...i.f.map(f=>f.s)])if(!fs.existsSync(path.join(__dirname,'../img',s)))throw Error('絵がない '+s)}
const use=new Set(its.flatMap(i=>[i.r,...i.f.map(f=>f.s)]));for(const f of fs.readdirSync(path.join(__dirname,'../img')))if(!use.has(f)){console.log('使っていない絵を消す',f);fs.unlinkSync(path.join(__dirname,'../img',f))}
const C=['名画の画像：Wikimedia Commons、メトロポリタン美術館 Open Access（いずれもパブリックドメイン）','「止まれ」と非常口の図：Wikimedia Commons（パブリックドメイン）','トランプの図：English pattern playing cards（CC0）','ロゴの図：Gil Barbara「logos」、Simple Icons（いずれも CC0。商標の権利は各社のものです）','地図：Natural Earth（パブリックドメイン）','文字：Noto Sans JP、Noto Serif JP（SIL Open Font License）','QRコードは株式会社デンソーウェーブの、オセロは株式会社メガハウスの登録商標です'];
fs.writeFileSync(path.join(__dirname,'../data.js'),'// tools/build.js が書き出す。手で直さず、tools の中を直す\nconst ITEMS='+JSON.stringify(its).replace(/\},\{"id"/g,'},\n{"id"')+';\nconst CREDITS='+JSON.stringify(C)+';\nif(typeof window!=="undefined"){window.ITEMS=ITEMS;window.CREDITS=CREDITS}\n');
const n={};its.forEach(i=>n[i.g]=(n[i.g]||0)+1);console.log(its.length,'点',its.reduce((a,i)=>a+i.f.length,0),'種のニセモノ',n);
