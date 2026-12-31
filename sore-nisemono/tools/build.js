// node tools/build.js：paint.json・life.json・know.json・bio.json・school.json・logos.json をまとめて data.js を書く
const fs=require('fs'),path=require('path'),r=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f)));
/* 教科書は「教科書にのっている絵」（肖像・風刺画・歴史の絵）だけ。図解・公式・記号の問題は、本人の指示でやめた（2026-12-30）ので、know.json と school.json と life.json の text は使わない */
/* 本人の指示で、ロゴ・名画・教科書だけに絞った（2026-12-29）。やめたジャンルの作り方は残してある。もどし方は HANDOVER */
const OFF=['word','life','moji','bio','map','sign'],src=require('./src.js');
const its=[...r('paint.json'),...[...r('life.json'),...r('know.json'),...r('bio.json'),...r('school.json')].filter(i=>i.g!=='text'),...r('logos.json')].filter(i=>!OFF.includes(i.g)).map(i=>{if(!i.demo)delete i.demo;i.src=src(i);for(const f of i.f)if(/左右が?逆/.test(f.d))f.m=1;/* m：左右逆。index.html で、10問に1問までにする */return i});
const ids=new Set();for(const i of its){if(ids.has(i.id))throw Error('id が重なる '+i.id);ids.add(i.id);for(const s of[i.r,...i.f.map(f=>f.s)])if(!fs.existsSync(path.join(__dirname,'../img',s)))throw Error('絵がない '+s)}
const use=new Set(its.flatMap(i=>[i.r,...i.f.map(f=>f.s)]));for(const f of fs.readdirSync(path.join(__dirname,'../img')))if(!use.has(f)){console.log('使っていない絵を消す',f);fs.unlinkSync(path.join(__dirname,'../img',f))}
const C=['名画と、教科書の絵の画像：Wikimedia Commons、メトロポリタン美術館 Open Access（いずれもパブリックドメイン）','ロゴの図：Gil Barbara「logos」、Simple Icons（いずれも CC0。商標の権利は各社のものです）','文字：Noto Sans JP、Noto Serif JP（SIL Open Font License）'];
fs.writeFileSync(path.join(__dirname,'../data.js'),'// tools/build.js が書き出す。手で直さず、tools の中を直す\nconst ITEMS='+JSON.stringify(its).replace(/\},\{"id"/g,'},\n{"id"')+';\nconst CREDITS='+JSON.stringify(C)+';\nif(typeof window!=="undefined"){window.ITEMS=ITEMS;window.CREDITS=CREDITS}\n');
const n={};its.forEach(i=>n[i.g]=(n[i.g]||0)+1);console.log(its.length,'点',its.reduce((a,i)=>a+i.f.length,0),'種のニセモノ',n);
