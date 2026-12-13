// ゲームの中身：データ・セーブ・ダメージ計算・戦闘の流れ・画面
import {THREE,init,initParticles,initLights,G,onUpdate,wait,fast,ftext,banner,project,camSet,camTo,camLock,cam,emit,R,pick} from './engine.js';
import {buildArena,areaIdx,LAB_AREA,AREA_NAMES,W,FOE_POS,setWeather,clearWeather,WEATHER} from './world.js';
import {Hero,Enemy} from './actors.js';
import {A,castSpell,camDefault,CAMS,ELC,elDust,foeAttack,foeCharge,foeGuard,foeHeal,foeDrain,playerGuard,dropGuard,playerRest,victoryFx,defeatFx,clearFx} from './spells.js';
import {sfx,au,snd} from './audio.js';
const $=id=>document.getElementById(id);
const V3=THREE.Vector3;

// ================= データ =================
const EL={fire:{n:'火'},water:{n:'水'},wind:{n:'風'},earth:{n:'土'},thunder:{n:'雷'}};
const ELS=['fire','water','wind','earth','thunder'];
const ELCSS={fire:'var(--fire)',water:'var(--water)',wind:'var(--wind)',earth:'var(--earth)',thunder:'var(--thunder)'};
const ETAG={fire:['燃焼','毎ターン追加ダメージ。再生を止める'],water:['濡らす','濡れた敵に雷で感電'],wind:['必中','素早い敵にも当たる'],earth:['守り無視','敵の守りを無視する'],thunder:['感電','濡れた敵を1回休み＆1.5倍']};
const ekey=(a,b)=>[a,b].sort().join('+');
// 属性2つの組み合わせ ＝ 魔法（全15種、順不同）。wx は大威力のときに変わる天候
const SP={
  'fire+fire':{n:'フレアバースト',pow:34,mp:5,hits:1,wx:'fire',d:'大爆発の一撃'},
  'fire+water':{n:'スチームキャノン',pow:20,mp:3,hits:1,wx:'water',d:'軽くて撃ちやすい蒸気弾'},
  'water+water':{n:'アイシクルレイン',pow:26,mp:4,hits:8,wx:'water',d:'氷の槍が降りそそぐ'},
  'fire+wind':{n:'ファイアストーム',pow:32,mp:5,hits:6,wx:'fire',d:'炎の竜巻が敵を包む'},
  'water+wind':{n:'ウォーターカッター',pow:28,mp:4,hits:4,wx:'wind',d:'水の刃で切り裂く'},
  'wind+wind':{n:'かまいたち',pow:19,mp:3,hits:2,wx:'wind',d:'見えない刃が交差する'},
  'earth+fire':{n:'メテオフォール',pow:58,mp:8,hits:1,wx:'fire',d:'空から隕石を落とす'},
  'earth+water':{n:'マッドラッシュ',pow:27,mp:4,hits:7,wx:'earth',d:'泥の拳を連打する'},
  'earth+wind':{n:'ブラックホール',pow:56,mp:8,hits:6,wx:'wind',d:'すべてを吸い込む重力'},
  'earth+earth':{n:'ギガントフィスト',pow:42,mp:6,hits:1,wx:'earth',d:'巨大な岩の拳'},
  'fire+thunder':{n:'オーバーロード',pow:66,mp:9,hits:4,wx:'thunder',d:'魔力を暴走させる極太の光線'},
  'thunder+water':{n:'スパークレイン',pow:30,mp:5,hits:10,wx:'water',d:'濡らしてから感電させる'},
  'thunder+wind':{n:'雷神剣',pow:36,mp:5,hits:1,wx:'thunder',d:'天から雷の大剣を落とす'},
  'earth+thunder':{n:'レールガン',pow:50,mp:7,hits:2,wx:'earth',d:'磁力で岩を撃ち出す'},
  'thunder+thunder':{n:'ジャッジメントレイ',pow:44,mp:6,hits:5,wx:'thunder',d:'天から裁きの光線'}
};
const SPK=Object.keys(SP);
// 覚醒：属性3つの組み合わせ（全35種、順不同）。それぞれ専用の名前と演出
const SP3R={
  'earth+earth+earth':['ガイアクラッシュ',3,'earth','大地の両手が敵を挟み潰す'],
  'fire+fire+fire':['サンフォール',1,'fire','頭上に生んだ太陽を落とす'],
  'thunder+thunder+thunder':['ラグナロク',9,'thunder','雷の雨と天を貫く雷柱'],
  'water+water+water':['リヴァイアサン',4,'water','地から現れた海竜が呑み込む'],
  'wind+wind+wind':['テンペスト',9,'wind','3本の竜巻が合体して巻き上げる'],
  'earth+earth+fire':['マグマタイタン',2,'fire','溶岩の巨大な拳を振り下ろす'],
  'earth+earth+thunder':['マグネゲート',5,'thunder','雷の門で挟み、柱ごと倒す'],
  'earth+earth+water':['グランドフィッシャー',6,'earth','大地を裂き水柱を噴き上げる'],
  'earth+earth+wind':['グラビティストーム',8,'earth','浮かせた岩を次々とぶつける'],
  'earth+fire+fire':['ボルケーノ',5,'fire','敵の足元に火山を噴火させる'],
  'fire+fire+thunder':['プラズマブレード',2,'thunder','巨大な光の剣で横一閃'],
  'fire+fire+water':['ブレイズガイザー',8,'water','熱水の間欠泉で囲んで突き上げる'],
  'fire+fire+wind':['フェニックス',3,'fire','炎の不死鳥が急降下する'],
  'earth+water+water':['クリスタルプリズン',3,'water','氷の結晶に閉じ込めて砕く'],
  'fire+water+water':['ボイリングタイド',2,'water','煮えたぎる大波が押し寄せる'],
  'thunder+water+water':['アクアボルテクス',6,'water','雷で結んだ水の球が収束する'],
  'water+water+wind':['メイルシュトローム',7,'water','大渦と水の竜巻で呑み込む'],
  'fire+wind+wind':['ブレイズウィング',10,'fire','炎の翼から羽の嵐を撃つ'],
  'water+wind+wind':['ブリザード',8,'water','吹雪と氷の刃で斬りつける'],
  'earth+wind+wind':['サンドドリル',6,'earth','砂の竜巻を撃ち込む'],
  'thunder+wind+wind':['ミリオンスピア',12,'thunder','雷の槍を一斉に放つ'],
  'fire+thunder+thunder':['インドラの矢',1,'thunder','光の大弓で炎雷の矢を射る'],
  'thunder+thunder+water':['サンダーオーシャン',7,'water','水没させて水面に雷を流す'],
  'thunder+thunder+wind':['雷竜',5,'thunder','稲妻の竜が空を駆ける'],
  'earth+thunder+thunder':['トールハンマー',1,'thunder','雷をまとった巨大な槌'],
  'earth+fire+thunder':['カタストロフ',6,'fire','大地を裂き溶岩と雷を呼ぶ'],
  'earth+fire+water':['ジェネシス',1,'earth','3つの元素で星を作って落とす'],
  'earth+fire+wind':['メテオストーム',8,'fire','無数の隕石を降らせる'],
  'earth+thunder+water':['クリスタルレゾナンス',5,'earth','結晶の共鳴で光線を集める'],
  'earth+thunder+wind':['スカイラプチャー',6,'wind','空へ打ち上げて叩き落とす'],
  'earth+water+wind':['ワールドツリー',5,'earth','光る大樹の根と枝が襲う'],
  'fire+thunder+water':['トリニティレイ',6,'thunder','3色の光線をらせんで束ねる'],
  'fire+thunder+wind':['グングニル',2,'thunder','炎雷の大槍を投げ放つ'],
  'fire+water+wind':['プリズムテンペスト',9,'wind','虹色の刃の渦で切り刻む'],
  'thunder+water+wind':['スーパーセル',8,'thunder','巨大な嵐雲から落雷']
};
const tkey=(a,b,c)=>[a,b,c].sort().join('+');
const SP3={};for(const [k,[n,hits,wx,d]] of Object.entries(SP3R)){const [a,b,c]=k.split('+');const ps=[SP[ekey(a,b)],SP[ekey(a,c)],SP[ekey(b,c)]];
  SP3[k]={n,hits,wx,d,pow:Math.round(ps.reduce((t,x)=>t+x.pow,0)/3*1.45),mp:Math.round(ps.reduce((t,x)=>t+x.mp,0)/3)+3}}
const SP3K=Object.keys(SP3);
// オリジナル魔法の攻撃方法。pw 威力倍率・hits ヒット数・mp 追加MP・sp 特殊（sure 必中／pierce 守り無視）
const METHOD={
  base:{n:'固有技',d:'この組み合わせ本来の技（元の魔法と同じ動き）',pw:1,mp:0},
  shot:{n:'射撃',d:'魔弾を1発撃ち出す',pw:1,hits:1,mp:0,suf:['ショット','バスター']},
  rapid:{n:'連射',d:'小さな魔弾を7連射する',pw:.9,hits:7,mp:0,suf:['バレット','ガトリング']},
  beam:{n:'光線',d:'両手から極太の光線を放つ',pw:1.15,hits:5,mp:1,suf:['レイ','キャノン']},
  scatter:{n:'散弾',d:'扇状に弾をばらまく。素早い敵にも当たる',pw:.9,hits:5,mp:0,sp:'sure',suf:['スプレッド','ショットガン']},
  homing:{n:'追尾弾',d:'弧を描いて追いかける光弾。素早い敵にも当たる',pw:.85,hits:4,mp:0,sp:'sure',suf:['ホーミング','シーカー']},
  strike:{n:'打撃',d:'巨大な魔力の拳で殴りつける重い一撃',pw:1.2,hits:1,mp:1,suf:['ナックル','インパクト']},
  slash:{n:'斬撃',d:'三日月の刃で2回斬りつける',pw:1.05,hits:2,mp:0,suf:['エッジ','スラッシュ']},
  pierce:{n:'刺突',d:'魔力の槍で貫く。敵の守りを無視する',pw:.9,hits:1,mp:0,sp:'pierce',suf:['ランス','スピア']},
  combo:{n:'連撃',d:'魔力の拳で6連打する',pw:1,hits:6,mp:0,suf:['ラッシュ','コンボ']},
  explode:{n:'爆発',d:'敵の目の前で大爆発させる',pw:1.25,hits:1,mp:2,suf:['ノヴァ','バースト']},
  fall:{n:'落下',d:'空から巨大な塊を落とす',pw:1.35,hits:1,mp:3,suf:['フォール','メテオ']},
  erupt:{n:'噴出',d:'足元から3回突き上げる',pw:1.1,hits:3,mp:1,suf:['ガイザー','ピラー']},
  vortex:{n:'渦',d:'渦に巻き込む。素早い敵にも当たる',pw:1,hits:6,mp:1,sp:'sure',suf:['ヴォルテクス','サイクロン']},
  rain:{n:'雨',d:'頭上から8発降りそそぐ',pw:1.05,hits:8,mp:1,suf:['レイン','シャワー']}
};
const MGROUP=[['射撃',['shot','rapid','beam','scatter','homing']],['近接',['strike','slash','pierce','combo']],['範囲',['explode','fall','erupt','vortex','rain']]];
const SPTAG={sure:'必中',pierce:'守り無視'};
const EPRE={fire:['フレイム','バーン','イグニス','ブレイズ'],water:['アクア','タイダル','スプラッシュ','フロスト'],wind:['エアロ','ゲイル','シルフ','ストーム'],earth:['ガイア','ロック','テラ','グランド'],thunder:['ボルト','スパーク','ライトニング','プラズマ']};
const NAMEMAX=14;
// 名前のおすすめ（rnd で言い回しを変える）
function autoName(els,m,rnd=false){const P=a=>rnd?pick(a):a[0];
  if(m==='base'){const k=els[2]?tkey(els[0],els[1],els[2]):ekey(els[0],els[1]);return (els[2]?SP3[k]:SP[k]).n}
  const u=[...new Set(els)];const pre=u.length===1?(els.length===3?'テラ':els.length===2?'ギガ':'')+P(EPRE[u[0]]):u.slice(0,2).map(e=>P(EPRE[e])).join('・');
  const nm=pre+P(METHOD[m].suf);return nm.length>NAMEMAX?P(EPRE[u[0]])+P(METHOD[m].suf):nm}
// 鍵：'a+b'（2属性）または 'a+b+c'（3つ目で覚醒、並びはソート）
const partsOf=k=>k.split('+').map(e=>({e}));
const keyOf=ps=>ps[2]?tkey(ps[0].e,ps[1].e,ps[2].e):ekey(ps[0].e,(ps[1]||ps[0]).e);
function analyze(parts,m='base'){
  const a=parts[0].e,b=(parts[1]||parts[0]).e,c=parts[2]?parts[2].e:null,k=c?tkey(a,b,c):ekey(a,b),sp=c?SP3[k]:SP[k];
  const M=METHOD[m]||METHOD.base;let pow=sp.pow,cost=sp.mp,hits=sp.hits;
  if(m!=='base'&&METHOD[m]){pow=Math.round(pow*M.pw);cost=Math.max(1,cost+M.mp);hits=M.hits}
  return {k,key:k,name:sp.n,cost,pow,hits,els:c?[a,b,c]:[a,b],awake:c,d:m==='base'?sp.d:M.d,wx:sp.wx,m:METHOD[m]?m:'base',sure:M.sp==='sure',pierce:M.sp==='pierce'};
}
// 魔法：組み合わせ（鍵）か、オリジナル魔法（'c'+番号）
const cOf=id=>SV.custom.find(c=>c.id===id);
function spOf(k){const c=cOf(k);if(c)return {id:k,name:c.n,parts:c.els.map(e=>({e})),m:c.m,custom:true};
  return {id:k,name:SV.names[k]||analyze(partsOf(k)).name,parts:partsOf(k),m:'base'}}
const anS=sp=>analyze(sp.parts,sp.m);
const WEAK={fire:'water',wind:'fire',earth:'wind',thunder:'earth',water:'thunder'};
const CYCLE=['water','fire','wind','earth','thunder'];
function elemMult(atk,def){if(!def)return 1;if(WEAK[def]===atk)return 1.5;if(atk===def)return .5;return 1}
const FOES=[
  {n:'ぷるぷるスライム',sp:'blob',el:'water',pal:{m:'#3aa8ff',d:'#0b4a9a',l:'#c4f0ff',e:'#ffffff'},hp:70,atk:8,acts:['atk','atk','guard']},
  {n:'よるのコウモリ',sp:'bat',el:'wind',pal:{m:'#5a3a8a',d:'#24123f',l:'#a07ad0',e:'#ff3355'},hp:90,atk:9,trait:'evasive',acts:['atk','atk','charge','big']},
  {n:'ほむらの精',sp:'wisp',el:'fire',pal:{m:'#ff7a1f',d:'#b02a00',l:'#ffe680',e:'#3a0a00'},hp:125,atk:11,acts:['atk','charge','big','atk']},
  {n:'いわゴーレム',sp:'golem',el:'earth',pal:{m:'#9a7a5a',d:'#4a3826',l:'#d6bc94',e:'#ffb347'},hp:175,atk:14,trait:'armor',guard:6,acts:['atk','guard','atk','charge','big']},
  {n:'人喰い大花',sp:'plant',el:'wind',pal:{m:'#3fbf6a',d:'#1a5a30',l:'#c8ff9a',e:'#ff4a6a'},hp:240,atk:16,trait:'regen',acts:['atk','heal','atk','drain']},
  {n:'いかずち鳥',sp:'bird',el:'thunder',pal:{m:'#ffd23a',d:'#8a6a10',l:'#fff6b0',e:'#40e0ff'},hp:270,atk:18,trait:'evasive',acts:['atk','atk','charge','big']},
  {n:'氷の騎士',sp:'knight',el:'water',pal:{m:'#a8dcff',d:'#3a6a9a',l:'#f0fbff',e:'#40c8ff'},hp:375,atk:19,trait:'armor',guard:9,acts:['guard','atk','charge','big','atk']},
  {n:'深淵の目',sp:'eye',el:'thunder',pal:{m:'#b03aff',d:'#3a0a5a',l:'#f0d8ff',e:'#ff2a6a'},hp:430,atk:20,acts:['drain','atk','charge','big','heal']},
  {n:'溶岩ゴーレム',sp:'golem',el:'fire',pal:{m:'#5a2a1a',d:'#2a0a05',l:'#a04a2a',e:'#ff6a00'},hp:550,atk:23,trait:'armor',guard:12,acts:['atk','guard','charge','big','atk']},
  {n:'嵐の飛竜',sp:'dragon',el:'wind',pal:{m:'#3a9a7a',d:'#134a3a',l:'#b0f0d8',e:'#e0ff6a'},hp:640,atk:24,acts:['atk','atk','charge','big','heal']},
  {n:'天使像セラフ',sp:'angel',el:'earth',pal:{m:'#e8e0c8',d:'#8a7a5a',l:'#ffffff',e:'#ffd84a'},hp:640,atk:25,trait:'armor',guard:7,acts:['guard','atk','heal','charge','big']},
  {n:'魔王竜ノクス',sp:'dragon',el:'fire',boss:true,pal:{m:'#6a3aa0',d:'#24103a',l:'#c8a0f0',e:'#ff3a3a'},hp:860,atk:24,acts:['atk','drain','charge','big','guard','atk']}
];
const TRAIT={evasive:['素早い','風が入っていないと威力半減'],armor:['硬い','1ヒットごとに守りの分だけ軽減。土が入っていれば無視'],regen:['再生','毎ターン回復。火の燃焼で止まる']};
const UNLOCK=[{e:['wind']},{},{e:['earth']},{},{},{e:['thunder']},{},{awake:true},{},{},{},{}];
const AREAN=AREA_NAMES;
const DUMMY={n:'練習用かかし',sp:'dummy',el:null,pal:{m:'#c8a060',d:'#6a4a20',l:'#f0d8a0',e:'#ffffff'},hp:9999};

// ================= セーブ =================
const KEY='mahou-rensei-v2';
const NEWSAVE=()=>({best:0,cur:0,book:['fire+fire','water+water'],deck:['fire+fire','water+water'],clear:false,custom:[],cid:0,names:{}});
let SV;
try{SV=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!SV||!Array.isArray(SV.book)){let old=null;try{old=JSON.parse(localStorage.getItem('mahou-rensei-v1'))}catch(e){}SV=NEWSAVE();if(old){SV.best=old.best??old.stage??0;SV.cur=old.cur??SV.best;SV.clear=!!old.clear}}
// 旧形式 'a+b|c' を新形式へ
const migKey=k=>{if(!k.includes('|'))return k;const [ab,c]=k.split('|');const [a,b]=ab.split('+');return tkey(a,b,c)};
SV.book=[...new Set((SV.book||[]).map(migKey))];SV.deck=[...new Set((SV.deck||[]).map(migKey))];
// オリジナル魔法と改名
SV.custom=Array.isArray(SV.custom)?SV.custom.filter(c=>c&&typeof c.id==='string'&&typeof c.n==='string'&&Array.isArray(c.els)&&c.els.length>=2&&c.els.length<=3&&c.els.every(e=>ELS.includes(e))&&METHOD[c.m]):[];
SV.custom.forEach(c=>{c.n=c.n.slice(0,NAMEMAX)||'オリジナル魔法';if(!SV.book.includes(c.id))SV.book.push(c.id)});
SV.cid=Math.max(+SV.cid||0,...SV.custom.map(c=>+c.id.slice(1)||0));
SV.names=SV.names&&typeof SV.names==='object'&&!Array.isArray(SV.names)?SV.names:{};for(const k of Object.keys(SV.names))if(!(SP[k]||SP3[k])||typeof SV.names[k]!=='string')delete SV.names[k];
const validKey=k=>!!SP[k]||!!SP3[k]||!!cOf(k);
SV.book=SV.book.filter(validKey);SV.deck=(SV.deck||[]).filter(k=>SV.book.includes(k));
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};
function unlocked(st=SV.best){const u={e:['fire','water'],awake:false};for(let i=0;i<st&&i<UNLOCK.length;i++){const x=UNLOCK[i];if(x.e)u.e.push(...x.e);if(x.awake)u.awake=true}u.e=ELS.filter(e=>u.e.includes(e));return u}
const deckSize=st=>3+(st>=3)+(st>=6)+(st>=9);
let PWR=0;const mag=()=>1+.08*Math.min(PWR,11);
const deckSpells=()=>SV.deck.filter(k=>SV.book.includes(k)).map(spOf);
const baseList=()=>SPK.filter(k=>SV.book.includes(k)).map(spOf);
const awakeList=()=>SP3K.filter(k=>SV.book.includes(k)).map(spOf);
const customList=()=>SV.custom.map(c=>spOf(c.id));

// ================= 計算 =================
let WX=null; // 戦闘中の天候 {el,turns}
function calc(parts,f,m='base'){
  const A=analyze(parts,m);const notes=[];
  const ems=A.els.map(e=>elemMult(e,f.el)),em=ems.reduce((s,x)=>s+x,0)/ems.length;
  const weak=ems.some(x=>x>1),resist=em<1;
  let total=A.pow*mag()*em;
  if(A.els.includes('thunder')&&f.st&&f.st.wet>0){total*=1.5;notes.push('感電')}
  if(WX&&A.els.includes(WX.el)){total*=1.25;notes.push('天候')}
  if(f.trait==='evasive'&&!A.els.includes('wind')&&!A.sure){total*=.5;notes.push('かわされる')}
  let g=f.guard||0;if(A.els.includes('earth')||A.pierce)g=0;
  const hits=Math.max(1,A.hits);
  if(g>0){total=Math.max(hits,total-g*hits);notes.push(`守りで-${g*hits}`)}
  if(weak)notes.unshift('弱点');else if(resist)notes.unshift('いまひとつ');
  return {total:Math.round(total),A,notes,weak};
}
// 演出の規模（1〜4）。4で天候が変わる
function tierOf(A){const b=A.pow*mag();let t=b<40?1:b<62?2:b<85?3:4;if(A.awake)t=Math.min(4,t+1);return t}
const NEUTRAL={el:null,trait:null,guard:0,st:{}};
const calcS=(sp,f)=>calc(sp.parts,f,sp.m);

// ================= アイコン =================
const eico=e=>`<span class="ei" style="--c:${ELCSS[e]}">${EL[e].n}</span>`;
const icos=ps=>ps.slice(0,2).map(p=>eico(p.e)).join('<span class="plus">＋</span>')+(ps[2]?`<span class="aw">${eico(ps[2].e)}</span>`:'');
const tagHtml=ps=>[...new Set(ps.map(p=>p.e))].map(e=>`<span class="tg" style="--c:${ELCSS[e]}" title="${ETAG[e][1]}">${ETAG[e][0]}</span>`).join('');

// ================= 3D の場面 =================
let MODE='title',busy=false,FOE=null,PL=null;
function scene3d(ai,foeData){
  buildArena(ai);clearFx();
  if(A.foe)A.foe.remove();A.foe=new Enemy(foeData);
  A.hero.pose('ready',10);A.hero.setAura(false);A.hero.eyeGlow=0;A.foe.dead=0;
  G.speed=1;cam.orbit=null;
  if(MODE==='battle'||MODE==='lab'){const c=CAMS.def;camLock(c[0],c[1],c[2])}else camLock(null);
}
function mkFoe(d,i){return {d,n:d.n,el:d.el,hp:d.hp,max:d.hp,guard:d.guard||0,base:d.guard||0,trait:d.trait,acts:d.acts||[],step:0,st:{},charging:false,stage:i,atk:d.atk}}

// ================= HUD =================
const hudCache={};
function setH(id,html){if(hudCache[id]!==html){hudCache[id]=html;$(id).innerHTML=html}}
function intentOf(f){return f.acts[f.step%f.acts.length]}
function intentText(f){
  if(f.st.stun>0)return ['しびれて動けない','#fff27a'];
  const a=intentOf(f),v=f.atk;
  return {atk:[`攻撃 ${v}`,'#ff8a8a'],big:[`大技 ${Math.round(v*2.2)}！`,'#ff4a4a'],charge:['力をためている…','#ffb86a'],guard:['守りを固める','#c0c8d8'],heal:['回復する','#8affb0'],drain:[`魔力を吸う ${Math.round(v*.7)}`,'#c08aff']}[a];
}
const bar=(v,max,cls,label)=>`<div class="bar ${cls}"><i style="width:${Math.max(0,Math.min(100,v/max*100)).toFixed(1)}%"></i><span>${label}</span><b>${Math.max(0,Math.ceil(v))} / ${max}</b></div>`;
function hud(){
  const sw=$('cv').parentElement;if(sw.dataset.mode!==MODE)sw.dataset.mode=MODE;
  const inB=MODE==='battle'&&PL&&FOE;
  $('hudP').hidden=!inB;$('hudF').hidden=!inB;
  if(inB){
    setH('hudP',bar(PL.hp,PL.max,'hp','HP')+bar(PL.mp,PL.maxmp,'mp','MP')+(PL.guarding?'<div class="tags"><span style="--c:#bfd8ff">ガード</span></div>':''));
    const f=FOE,tags=[];if(f.guard>0)tags.push(['守り '+f.guard,'#c0c8d8']);if(f.st.burn>0)tags.push(['燃焼','#ff7a3a']);if(f.st.wet>0)tags.push(['濡れ','#7fdcff']);if(f.st.stun>0)tags.push(['麻痺','#fff27a']);if(f.trait)tags.push([TRAIT[f.trait][0],'#d8c8ff']);
    setH('hudF',`<div class="fn">${f.n}${f.el?`<span class="chip" style="background:${ELCSS[f.el]}">${EL[f.el].n}</span>`:''}</div>`+bar(f.hp,f.max,'ehp','')+`<div class="tags">${tags.map(([t,c])=>`<span style="--c:${c}">${t}</span>`).join('')}</div>`);
  }
  // 天候
  const wx=MODE==='battle'&&WX?`<span style="--c:${ELCSS[WX.el]}">天候：${WEATHER[WX.el].n}（${EL[WX.el].n}の魔法 1.25倍・あと${WX.turns}ターン）</span>`:'';setH('wxChip',wx);
  // 次の行動
  const it=inB&&!busy&&FOE.hp>0?intentText(FOE):null;const ie=$('intent');
  if(it&&A.foe){const q=project(A.foe.top());ie.hidden=false;ie.style.left=q.x+'px';ie.style.top=Math.max(40,q.y)+'px';ie.style.setProperty('--c',it[1]);if(ie.textContent!==it[0])ie.textContent=it[0]}else ie.hidden=true;
  // ラベル
  const lb=MODE==='lab'?'練習用かかし（試し撃ち）':MODE==='deck'&&FOE?`次の相手：${FOE.n}`:'';setH('slabel',lb);
}
// 敵の状態の見た目
let stT=0;
onUpdate(dt=>{hud();
  if(MODE!=='battle'||!FOE||!A.foe||fast())return;stT+=dt;if(stT<.06)return;stT=0;const c=A.foe.center();
  if(FOE.st.burn>0)elDust('fire',c.clone().add(new V3(R(-.8,.8),R(-.8,.8),R(-.6,.6))),1,1.2);
  if(FOE.st.wet>0)emit({p:c.clone().add(new V3(R(-.8,.8),R(0,1),R(-.6,.6))),v:new V3(0,-.5,0),c:'#7fdcff',s:.07,s1:.05,l:.6,g:6,i:2});
  if(FOE.st.stun>0)elDust('thunder',c.clone().add(new V3(R(-.8,.8),R(-.5,1),R(-.6,.6))),1,.8);
});

// ================= 戦闘 =================
function newPlayer(){const st=SV.cur;return {hp:100+st*8,max:100+st*8,mp:10+Math.floor(st/2)*2,maxmp:10+Math.floor(st/2)*2,regen:4,guarding:false}}
function setMsg(t){$('msg').textContent=t}
async function startBattle(){
  const i=SV.cur;const d=FOES[i];PWR=i;WX=null;
  MODE='battle';FOE=mkFoe(d,i);PL=newPlayer();busy=true;
  scene3d(areaIdx(i),d);show('vBattle');renderCmds();setMsg(`${d.n}があらわれた！`);
  if(!fast()){camSet(new V3(3.5,3.2,5),A.foe.center(),46);camTo(new V3(1.4,2.2,6.2),A.foe.center(),1400,{fov:42});banner(`STAGE ${i+1}`,{sub:`${d.n}（${AREAN[areaIdx(i)]}）`,c:'#ffffff',c2:ELC[d.el][1],life:1.8});await wait(1500);await camDefault(700)}
  busy=false;renderCmds();
}
function renderCmds(){
  const box=$('cmds');box.innerHTML='';if(!PL)return;
  for(const sp of deckSpells()){
    const A0=anS(sp),est=calcS(sp,FOE);
    const b=document.createElement('button');b.className='cmd'+(A0.awake?' awake':'');b.style.setProperty('--c1',ELCSS[sp.parts[0].e]);b.style.setProperty('--c2',ELCSS[sp.parts[sp.parts.length-1].e]);b.disabled=busy||PL.mp<A0.cost;
    b.innerHTML=`<div class="nm"><b></b><span>MP ${A0.cost}</span></div><div class="sub"><span class="ic">${icos(sp.parts)}</span>${sp.m!=='base'?`<span class="mt">${METHOD[sp.m].n}</span>`:''}<span>約<strong>${est.total}</strong></span>${est.notes.length?'<span>'+est.notes.join('・')+'</span>':''}</div>`;
    b.querySelector('b').textContent=sp.name;b.onclick=()=>playerTurn(sp);box.append(b);
  }
  const mk=(t,s,fn)=>{const b=document.createElement('button');b.className='cmd basic';b.disabled=busy;b.innerHTML=`<div class="nm"><b>${t}</b></div><div class="sub">${s}</div>`;b.onclick=fn;box.append(b)};
  mk('守る','ダメージ半分・MP+2',()=>playerTurn(null,'guard'));
  mk('魔力をためる','MP+5',()=>playerTurn(null,'rest'));
}
async function playerTurn(sp,basic){
  if(busy||!FOE||FOE.hp<=0)return;busy=true;renderCmds();au();
  const f=FOE;
  if(basic==='rest'){setMsg('瞑想して魔力を集めた。');PL.mp=Math.min(PL.maxmp,PL.mp+5);ftext('MP+5',A.hero.chest().add(new V3(0,.6,0)),'#8ad0ff',30);await playerRest()}
  else if(basic==='guard'){setMsg('身を守った。');PL.guarding=true;PL.mp=Math.min(PL.maxmp,PL.mp+2);await playerGuard()}
  else{
    const A0=anS(sp);PL.mp-=A0.cost;const est=calcS(sp,f);
    setMsg(`「${sp.name}」！`);
    const total=est.total;let dealt=0,first=true;
    await castSpell(sp.parts,(n,N,p,pos)=>{const part=n===N?total-dealt:Math.round(total/N);dealt+=part;dealDamage(part,pos,p,est.weak&&first);if(first){first=false;applyStatus(sp.parts)}},{hits:A0.hits,tier:tierOf(A0),name:sp.name,wx:A0.wx,m:sp.m});
    if(!fast()&&tierOf(A0)>=4){WX={el:A0.wx,turns:3};if(WX.el==='water')f.st.wet=Math.max(f.st.wet||0,2)}
  }
  G.speed=1;
  if(f.hp<=0){await victory();return}
  await wait(250);
  await enemyTurn();
}
function dealDamage(d,pos,p,weak){
  FOE.hp-=d;const big=d>=FOE.max*.2;
  ftext(d,pos.clone().add(new V3(0,.8,0)),weak?'#ffd84a':'#ffffff',big?58:Math.min(50,30+p*10),1.1,big?'bigdmg':'');
  if(weak)ftext('WEAK!',pos.clone().add(new V3(0,1.8,0)),'#ffd84a',26,.9);
}
function applyStatus(parts){
  const f=FOE;const els=new Set(parts.map(p=>p.e));const m=mag();const at=A.foe.top();
  if(els.has('fire')){f.st.burn=3;f.burnV=Math.round(5*m)}
  if(els.has('thunder')&&els.has('water'))f.st.wet=2;
  if(els.has('thunder')){if(f.st.wet>0){f.st.stun=1;f.st.wet=0;ftext('感電！',at,'#fff27a',28)}else if(Math.random()<.25){f.st.stun=1;ftext('麻痺！',at,'#fff27a',28)}}
  if(els.has('water'))f.st.wet=2;
}
async function enemyTurn(){
  const f=FOE;const at=A.foe.top();
  if(f.st.burn>0){f.hp-=f.burnV;ftext(f.burnV,A.foe.center(),'#ff8a3a',30);elDust('fire',A.foe.center(),20,2.5);A.foe.hit(.4);sfx('hit','fire',.5);await wait(450);if(f.hp<=0){await victory();return}}
  if(f.trait==='regen'&&!(f.st.burn>0)){const h=Math.round(f.max*.04);f.hp=Math.min(f.max,f.hp+h);ftext('+'+h,at,'#8affb0',26)}
  if(f.st.stun>0){setMsg(`${f.n}はしびれて動けない！`);await wait(800)}
  else{
    const a=intentOf(f);f.step++;const v=f.atk;const el=f.el||'thunder';
    if(a==='atk'||a==='big'){f.charging=false;const dmg=a==='big'?Math.round(v*2.2):v;setMsg(`${f.n}の${a==='big'?'大技':'攻撃'}！`);await foeAttack(a==='big',el);hurtPlayer(dmg)}
    else if(a==='charge'){f.charging=true;setMsg(`${f.n}は力をためている…（次は大技！）`);await foeCharge()}
    else if(a==='guard'){f.guard=f.base+Math.round(v*.5);setMsg(`${f.n}は守りを固めた！（守り ${f.guard}）`);await foeGuard()}
    else if(a==='heal'){const h=Math.round(f.max*.15);f.hp=Math.min(f.max,f.hp+h);setMsg(`${f.n}は回復した。`);ftext('+'+h,at,'#8affb0',32);await foeHeal()}
    else if(a==='drain'){const d=Math.round(v*.7);setMsg(`${f.n}が魔力を吸い取った！`);await foeDrain();hurtPlayer(d);PL.mp=Math.max(0,PL.mp-3);ftext('MP-3',A.hero.chest().add(new V3(0,.8,0)),'#c08aff',26)}
  }
  dropGuard();
  for(const k of['burn','wet','stun'])if(f.st[k]>0)f.st[k]--;
  if(WX){if(WX.el==='water')f.st.wet=Math.max(f.st.wet,1);WX.turns--;if(WX.turns<=0){WX=null;clearWeather()}}
  if(f.d.boss&&f.hp>0){const nx=ELS[(ELS.indexOf(f.el)+2)%5];f.el=nx;setMsg(`${f.n}の属性が「${EL[nx].n}」に変わった！`);A.foe.setTint(ELC[nx][2],1)}
  if(f.guard>f.base&&intentOf(f)!=='guard')f.guard=Math.max(f.base,f.guard-3);
  if(PL.hp<=0){await defeat();return}
  PL.guarding=false;PL.mp=Math.min(PL.maxmp,PL.mp+PL.regen);G.speed=1;
  busy=false;renderCmds();
}
function hurtPlayer(d){
  const H=A.hero;let txt='';if(PL.guarding){d=Math.round(d/2);txt='ガード '}
  PL.hp-=d;H.hurt();ftext(txt+'-'+d,H.chest().add(new V3(0,.7,0)),'#ff6a7a',d>20?46:36);
}
async function victory(){
  busy=true;const f=FOE;f.hp=0;renderCmds();setMsg(`${f.n}をたおした！`);
  await victoryFx(f.d.pal);
  const st=SV.cur;const u=UNLOCK[st]||{};const last=st===FOES.length-1,newBest=st+1>SV.best;
  SV.best=Math.max(SV.best,st+1);SV.cur=last?0:st+1;if(last)SV.clear=true;store();
  show('vResult');
  $('resTitle').textContent=last?'魔王竜をたおした！ 全ステージクリア！':`STAGE ${st+1} クリア！`;
  $('resText').textContent=last?'きみの魔法が世界を救った。研究所で全部の魔法をそろえよう。':newBest?'研究所で新しい力が使えるようになった。':'次のステージへ進もう。';
  const box=$('unl');box.innerHTML='';const add=t=>{const d=document.createElement('div');d.textContent=t;box.append(d)};
  if(newBest&&u.e)u.e.forEach(e=>add(`研究所：属性「${EL[e].n}」解放（新しい組み合わせが作れる）`));
  if(newBest&&u.awake)add('研究所：3つ目の属性で魔法を「覚醒」できるように');
  if(!last&&deckSize(st+1)>deckSize(st))add(`デッキ枠が${deckSize(st+1)}つに`);
  if(!last)add(`魔力アップ（威力×${(1+.08*(st+1)).toFixed(2)}）`);
  $('resBtn').textContent=last?'戦場メニューへ':'次のデッキ編成へ';RES_NEXT=last?'field':'deck';
}
let RES_NEXT='deck';
async function defeat(){busy=true;renderCmds();setMsg('力尽きた…');await defeatFx();show('vResult');$('resTitle').textContent='敗北…';$('resText').textContent=`${FOE.n}に敗れた。デッキを組み直すか、研究所で敵の弱点を突く魔法を作って再挑戦しよう。`;$('unl').innerHTML='';$('resBtn').textContent='デッキを組み直す';RES_NEXT='deck'}

// ================= 画面 =================
let draft=null;
const VIEWS=['vTitle','vLab','vField','vDeck','vBattle','vResult'];
function show(id){for(const v of VIEWS)$(v).hidden=v!==id;
  $('navLab').setAttribute('aria-current',id==='vLab'?'page':'false');$('navField').setAttribute('aria-current',['vField','vDeck'].includes(id)?'page':'false');
  const lock=id==='vBattle';$('navLab').disabled=lock;$('navField').disabled=lock}
function spellTile(sp,info,{on,bd,dis,fn}={}){
  const A0=anS(sp);const d=document.createElement('button');d.className='tile'+(on?' on':'')+(bd?' hasbd':'')+(A0.awake?' awake':'');d.style.setProperty('--c1',ELCSS[sp.parts[0].e]);d.style.setProperty('--c2',ELCSS[sp.parts[sp.parts.length-1].e]);d.disabled=!!dis;
  d.innerHTML=`<b></b><span class="ic">${icos(sp.parts)}</span><small>MP ${A0.cost}・${info}</small>${bd?`<span class="bd">${bd}</span>`:''}`;
  d.querySelector('b').textContent=sp.name;d.onclick=fn;return d;
}
// ---- 研究所 ----
function openLab(){
  MODE='lab';PWR=SV.best;FOE=null;PL=null;busy=false;WX=null;
  scene3d(LAB_AREA,DUMMY);if(!fast())camDefault(10);
  if(!draft)draft=[{e:'fire'},{e:'water'}];
  show('vLab');renderLab();
}
let slotSel=0,labTab='book';
// labMode：'find'（組み合わせを試す）／'make'（オリジナル魔法を作る）。selC：選んだオリジナル魔法
let labMode='find',selC=null,renaming=false,delArm=false;
let mk={name:'',m:'shot',edit:null};
const scrollStage=()=>{if(innerWidth>760)$('cv').scrollIntoView({behavior:'smooth',block:'nearest'})};
const scrollForge=()=>{if(innerWidth>760){$('vLab').scrollIntoView({behavior:'smooth',block:'start'});return}const st=$('cv').parentElement.offsetHeight;scrollTo({top:$('vLab').getBoundingClientRect().top+scrollY-st,behavior:'smooth'})};
// 選んだ魔法の結果欄へ（スマホは画面が上に貼り付くので、その下に結果欄が来るように）
const scrollResult=()=>{if(innerWidth>760){scrollStage();return}const st=$('cv').parentElement.offsetHeight;scrollTo({top:$('result').getBoundingClientRect().top+scrollY-st-12,behavior:'smooth'})};
const mkBtn=(t,cls,fn)=>{const b=document.createElement('button');b.className=cls;b.textContent=t;b.disabled=busy;b.onclick=fn;return b};
const unknownTile=(sp,u)=>{const d=document.createElement('div');d.className='tile slot';const ok=sp.parts.every(p=>u.e.includes(p.e));d.innerHTML=ok?`<span class="ic">${icos(sp.parts)}</span><span>？？？</span>`:'<span>未解放</span>';return d};
// いま結果欄に出す魔法（試す側）
function shownSpell(){if(selC&&cOf(selC))return spOf(selC);const k=keyOf(draft);return SV.book.includes(k)?spOf(k):null}
function startMake(from){labMode='make';selC=null;renaming=false;delArm=false;
  if(from){draft=from.parts.map(p=>({...p}));mk={name:from.custom?from.name:from.name,m:from.m,edit:null}}else mk={name:'',m:mk.m==='base'?'shot':mk.m,edit:null};
  renderLab();scrollForge();if(from){const i=$('mkName');i.focus();i.select()}}
function renderLab(){
  const u=unlocked();
  draft=draft.map(p=>u.e.includes(p.e)?p:{e:u.e[0]});if(draft[2]&&!u.awake)draft.length=2;
  if(selC&&!cOf(selC))selC=null;
  const make=labMode==='make';
  $('segFind').setAttribute('aria-selected',String(!make));$('segMake').setAttribute('aria-selected',String(make));
  $('segFind').onclick=()=>{if(busy)return;labMode='find';renaming=false;renderLab()};$('segMake').onclick=()=>{if(busy)return;if(!make)startMake()};
  $('mkRow').hidden=!make;$('methods').hidden=!make;
  // 両手と覚醒
  const pickEl=()=>{selC=null;renaming=false;delArm=false};
  for(const i of [0,1]){const b=$('slot'+i),p=draft[i];b.setAttribute('aria-pressed',String(slotSel===i));b.className='slotb';b.innerHTML=`${eico(p.e)}<span class="lb"><b>${ETAG[p.e][0]}</b></span>`;b.onclick=()=>{slotSel=i;renderLab()}}
  $('awakeW').hidden=!u.awake;
  const b3=$('slot2');b3.setAttribute('aria-pressed',String(slotSel===2));
  if(draft[2]){b3.className='slotb s3';b3.innerHTML=`${eico(draft[2].e)}<span class="lb"><b>覚醒：${ETAG[draft[2].e][0]}</b></span>`}else{b3.className='slotb s3 empty';b3.innerHTML='<b>＋</b><span>覚醒（3つ目）</span>'}
  b3.onclick=()=>{if(!draft[2]){draft[2]={e:u.e[0]};pickEl()}slotSel=2;renderLab()};
  $('slotX').hidden=!draft[2];$('slotX').onclick=()=>{draft.length=2;slotSel=0;pickEl();renderLab()};
  if(slotSel===2&&!draft[2])slotSel=0;
  const pk=$('picker');pk.innerHTML='';const r=document.createElement('div');r.className='prow';
  for(const e of ELS){const b=document.createElement('button');const ok=u.e.includes(e);b.innerHTML=`${eico(e)}<span>${ok?EL[e].n:'未解放'}</span>`;b.setAttribute('aria-pressed',String(draft[slotSel].e===e));b.disabled=!ok;
    b.onclick=()=>{draft[slotSel]={e};slotSel=slotSel===0?1:slotSel===1?0:2;pickEl();renderLab()};r.append(b)}
  pk.append(r);
  const res=$('result'),acts=$('acts');acts.innerHTML='';
  const statHtml=(A0,est,extra='')=>`<div class="st"><span>威力 <b>${est.total}</b></span><span>MP <b>${A0.cost}</b></span>${A0.hits>1?`<span>${A0.hits}ヒット</span>`:''}<span class="tier">演出 ${'★'.repeat(tierOf(A0))}${tierOf(A0)>=4?'（天候が変わる）':''}</span></div><div>${extra}${tagHtml(draft)}</div>`;
  const spTag=A0=>A0.sure?`<span class="tg" style="--c:#c8cff0">${SPTAG.sure}</span>`:A0.pierce?`<span class="tg" style="--c:#c8cff0">${SPTAG.pierce}</span>`:'';
  if(make){
    // ---- オリジナル魔法を作る ----
    const els=draft.map(p=>p.e),sug=autoName(els,mk.m);const nm=$('mkName');if(nm.value!==mk.name)nm.value=mk.name;nm.placeholder=sug;nm.disabled=busy;
    nm.oninput=()=>{mk.name=nm.value.slice(0,NAMEMAX);res.querySelector('.rname').textContent=mk.name.trim()||sug};
    nm.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('test').click()}};
    $('mkDice').disabled=busy;$('mkDice').onclick=()=>{let n=autoName(els,mk.m,true);for(let i=0;i<6&&n===mk.name;i++)n=autoName(els,mk.m,true);mk.name=n;renderLab()};
    const mg=$('methods');mg.innerHTML='';
    const grp=(label,ids)=>{const g=document.createElement('div');g.className='mgrp';g.innerHTML=`<div class="mgl">${label}</div>`;const row=document.createElement('div');row.className='mrow';
      for(const id of ids){const M=METHOD[id];const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(mk.m===id));b.disabled=busy;
        b.innerHTML=`<b>${M.n}</b><small>${id==='base'?'元の魔法の動き':(M.hits>1?M.hits+'ヒット':'1発')+(M.sp?'・'+SPTAG[M.sp]:'')}</small>`;b.onclick=()=>{mk.m=id;renderLab()};row.append(b)}
      g.append(row);mg.append(g)};
    for(const [l,ids] of MGROUP)grp(l,ids);grp('固有',['base']);
    const A0=analyze(draft,mk.m),est=calc(draft,NEUTRAL,mk.m);
    res.innerHTML=`<div class="rname"></div><div class="rd"></div>${statHtml(A0,est,spTag(A0))}`;
    res.querySelector('.rname').textContent=mk.name.trim()||sug;
    res.querySelector('.rd').textContent=`${METHOD[mk.m].n}：${A0.d}`;
    $('test').textContent=mk.edit?'上書きして錬成':'この魔法を錬成する';$('test').className='btn';$('test').disabled=busy;
    if(mk.edit)acts.append(mkBtn('作り直しをやめる','btn sub',()=>{selC=mk.edit;const c=cOf(mk.edit);if(c)draft=c.els.map(e=>({e}));mk={name:'',m:mk.m,edit:null};labMode='find';renderLab()}));
  }else{
    // ---- 組み合わせを試す／選んだ魔法 ----
    const sp=shownSpell();const A0=sp?anS(sp):analyze(draft),est=sp?calcS(sp,NEUTRAL):calc(draft,NEUTRAL);
    res.innerHTML=`<div class="rname"></div><div class="rd"></div>${statHtml(A0,est,sp&&sp.m!=='base'?`<span class="tg" style="--c:#ffe39a">${METHOD[sp.m].n}</span>${spTag(A0)}`:'')}`;
    const rn=res.querySelector('.rname');
    if(sp&&renaming){
      // 名前の変更
      const orig=sp.custom?null:analyze(sp.parts).name;
      rn.innerHTML='<input class="rin" maxlength="14" aria-label="新しい名前" autocomplete="off">';const inp=rn.querySelector('input');inp.value=sp.name;
      const ok=()=>{const v=inp.value.trim().slice(0,NAMEMAX);if(sp.custom){if(v)cOf(sp.id).n=v}else if(v&&v!==orig)SV.names[sp.id]=v;else delete SV.names[sp.id];store();renaming=false;renderLab()};
      inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok()}else if(e.key==='Escape'){renaming=false;renderLab()}};
      acts.append(mkBtn('決定','btn',ok),mkBtn('やめる','btn sub',()=>{renaming=false;renderLab()}));
      if(orig&&SV.names[sp.id])acts.append(mkBtn(`元の名前（${orig}）に戻す`,'btn sub',()=>{delete SV.names[sp.id];store();renaming=false;renderLab()}));
      $('test').hidden=true;setTimeout(()=>{inp.focus();inp.select()},0);
    }else{
      $('test').hidden=false;
      rn.textContent=sp?sp.name:'？？？';
      res.querySelector('.rd').textContent=sp?(sp.custom?`オリジナル魔法・${METHOD[sp.m].n}：${A0.d}`:(SV.names[sp.id]?`元の名前：${A0.name}・`:'')+A0.d):'まだ見つけていない魔法';
      $('test').textContent=sp?'試し撃ち':'錬成する';$('test').className=sp?'btn sub':'btn';$('test').disabled=busy;
      if(sp){
        acts.append(mkBtn('名前を変える','btn sub',()=>{renaming=true;delArm=false;renderLab()}));
        acts.append(mkBtn('コピーして作る','btn sub',()=>startMake(sp)));
        if(sp.custom){
          acts.append(mkBtn('作り直す','btn sub',()=>{const c=cOf(sp.id);labMode='make';draft=c.els.map(e=>({e}));mk={name:c.n,m:c.m,edit:c.id};renderLab();scrollForge()}));
          acts.append(mkBtn(delArm?'本当に消す？':'消す','btn sub'+(delArm?' warn':''),()=>{if(!delArm){delArm=true;renderLab();return}
            SV.custom=SV.custom.filter(c=>c.id!==sp.id);SV.book=SV.book.filter(k=>k!==sp.id);SV.deck=SV.deck.filter(k=>k!==sp.id);store();selC=null;delArm=false;renderLab()}));
        }
      }
    }
  }
  if(!(!make&&renaming))$('test').hidden=false;
  // ---- 魔法書 ----
  for(const [t,id,pid] of [['book','tabBook','pBook'],['guide','tabGuide','pGuide']]){$(id).setAttribute('aria-selected',String(labTab===t));$(pid).hidden=labTab!==t;$(id).onclick=()=>{labTab=t;renderLab()}}
  const nb=SPK.filter(k=>SV.book.includes(k)).length;$('tabBook').textContent=`魔法書 ${nb}/${SPK.length}`;
  const curK=!make&&!selC?keyOf(draft):null;
  const tile=sp=>spellTile(sp,(sp.m!=='base'?METHOD[sp.m].n+'・':'')+`威力 <em>${calcS(sp,NEUTRAL).total}</em>`,{on:!make&&(sp.custom?selC===sp.id:curK===sp.id),dis:busy,fn:()=>{
    labMode='find';renaming=false;delArm=false;selC=sp.custom?sp.id:null;draft=sp.parts.map(p=>({...p}));renderLab();scrollResult();testFire(sp)}});
  const box=$('book');box.innerHTML='';
  for(const k of SPK){const sp=spOf(k);box.append(SV.book.includes(k)?tile(sp):unknownTile(sp,u))}
  const aw=awakeList();$('awakeH').hidden=!u.awake;$('awakeH').textContent=`覚醒魔法 ${aw.length}/${SP3K.length}`;const ab=$('awakeBook');ab.innerHTML='';
  if(u.awake)for(const k of SP3K){const sp=spOf(k);ab.append(SV.book.includes(k)?tile(sp):unknownTile(sp,u))}
  const cl=customList();$('origH').textContent=`オリジナル魔法 ${cl.length}`;const ob=$('origBook');ob.innerHTML='';
  for(const sp of cl)ob.append(tile(sp));
  const nw=document.createElement('button');nw.className='tile newt';nw.disabled=busy;nw.innerHTML='<b>＋ 新しく作る</b><small>名前・属性・攻撃方法を決めて錬成</small>';nw.onclick=()=>startMake();ob.append(nw);
  // ---- 早見表 ----
  $('guide').className='guide';
  $('guide').innerHTML=`<div class="cyc">相性：${CYCLE.map(eico).join('→')}→${eico(CYCLE[0])}<span>矢印の先に1.5倍・同じ属性は半分。属性の平均で決まる</span></div>
    <div class="gr">${ELS.map(e=>`${eico(e)}<span class="tg" style="--c:${ELCSS[e]}">${ETAG[e][0]}</span><span class="d">${ETAG[e][1]}</span>`).join('')}</div>
    <div class="gr">${Object.values(TRAIT).map(([n,d])=>`<span></span><span class="tg" style="--c:#c8cff0">${n}</span><span class="d">${d}</span>`).join('')}</div>
    <p class="d">威力が高い魔法ほど演出が大きくなり、★4では<b>天候が変わる</b>。天候の間（3ターン）はその属性の魔法が1.25倍。豪雨の間は敵がずっと濡れている。</p>
    ${u.awake?'<p class="d"><b>覚醒</b>：3つ目の属性を頭上に重ねると、まったく別の大魔法になる（全35種）。威力が大きく、3つの属性の効果が付く。</p>':''}
    <h3 class="dexh">オリジナル魔法の攻撃方法</h3><p class="d">属性の組み合わせで基本の威力が決まり、攻撃方法で威力・MP・ヒット数が変わる。ヒット数が多いと硬い敵の守りに弱い。</p>
    <div class="gr mg">${MGROUP.flatMap(([l,ids])=>ids).map(id=>{const M=METHOD[id];return `<span class="tg" style="--c:#ffe39a">${M.n}</span><span>威力×${M.pw}・${M.hits}ヒット${M.mp?`・MP+${M.mp}`:''}</span><span class="d">${M.d}</span>`}).join('')}</div>`;
}
// 試し撃ち（新しい組み合わせなら魔法書に載る）
async function testFire(sp,o={}){
  if(busy||MODE!=='lab')return;busy=true;au();renderLab();
  const A0=anS(sp),fresh=!sp.custom&&!SV.book.includes(A0.key),per=Math.round(calcS(sp,NEUTRAL).total/Math.max(1,A0.hits));
  if(fresh){SV.book.push(A0.key);if(SV.deck.length<deckSize(SV.cur))SV.deck.push(A0.key);store()}
  await castSpell(sp.parts,(n,N,p,pos)=>{ftext(per,pos.clone().add(new V3(0,.8,0)),'#ffffff',32)},{hits:A0.hits,tier:tierOf(A0),name:fresh?'？？？':sp.name,wx:A0.wx,m:sp.m});
  if(fresh){sfx('learn');banner('新しい魔法を習得！',{sub:A0.name,c:'#ffe39a',c2:'#ff9a2a',life:2.2,cls:'learn'});await wait(1600)}
  if(o.forged){sfx('learn');banner(o.forged,{sub:sp.name,c:'#ffe39a',c2:'#b07aff',life:2.2,cls:'learn'});await wait(1600)}
  if(W.wx)clearWeather();
  G.speed=1;busy=false;if(MODE==='lab')renderLab();
}
// オリジナル魔法を錬成（新規または上書き）
function forgeCustom(){
  if(busy)return;const els=draft.map(p=>p.e);const name=(mk.name.trim()||autoName(els,mk.m)).slice(0,NAMEMAX);
  let c=mk.edit&&cOf(mk.edit);const edit=!!c;
  if(c){c.n=name;c.els=els;c.m=mk.m}else{c={id:'c'+(++SV.cid),n:name,els,m:mk.m};SV.custom.push(c);SV.book.push(c.id);if(SV.deck.length<deckSize(SV.cur))SV.deck.push(c.id)}
  store();mk={name:'',m:mk.m,edit:null};selC=c.id;labMode='find';renaming=false;delArm=false;
  scrollStage();return testFire(spOf(c.id),{forged:edit?'魔法を作り直した！':'オリジナル魔法を錬成！'});
}
$('test').onclick=()=>{if(busy)return;if(labMode==='make'){forgeCustom();return}scrollStage();const sp=shownSpell();testFire(sp||{id:keyOf(draft),name:'',parts:draft.map(p=>({...p})),m:'base'})};

// ---- 戦場 ----
let confirmReset=false;
function openField(){
  MODE='field';FOE=null;PL=null;busy=false;confirmReset=false;
  scene3d(areaIdx(SV.cur),FOES[SV.cur]);titleCam();
  show('vField');
  $('fieldInfo').textContent=SV.clear?'全ステージクリア済み。はじめからもう一度挑戦できる。':`最高到達：STAGE ${Math.min(SV.best+1,12)}`;
  $('fromStart').classList.remove('warn');$('fromStartSub').textContent='STAGE 1 から';
  $('fromMid').disabled=SV.cur===0;$('fromMidSub').textContent=SV.cur?`STAGE ${SV.cur+1}「${FOES[SV.cur].n}」から`:'途中の記録はない';
}
$('fromStart').onclick=()=>{if(SV.cur>0&&!confirmReset){confirmReset=true;$('fromStart').classList.add('warn');$('fromStartSub').textContent=`STAGE ${SV.cur+1} の記録が消える。もう一度押すと開始`;return}SV.cur=0;store();openDeck()};
$('fromMid').onclick=()=>{if(SV.cur>0)openDeck()};
// ---- デッキ ----
function openDeck(){
  const i=SV.cur;PWR=i;MODE='deck';busy=false;PL=null;WX=null;FOE=mkFoe(FOES[i],i);
  scene3d(areaIdx(i),FOES[i]);if(!fast()){camSet(new V3(2.6,2.4,4.6),A.foe.center(),46);cam.orbit={c:A.foe.center().add(new V3(0,-.3,0)),a:Math.PI+.5,w:.12,r:6.5+A.foe.info.r*A.foe.sc*2.2,h:.6+A.foe.info.r*A.foe.sc*.4}}
  SV.deck=SV.deck.filter(k=>SV.book.includes(k)).slice(0,deckSize(i));store();
  show('vDeck');renderDeck();
}
function renderDeck(){
  const i=SV.cur,f=FOES[i],max=deckSize(i),foe={el:f.el,trait:f.trait,guard:f.guard||0,st:{}};
  const fi=$('foeinfo');
  fi.innerHTML=`<div>STAGE ${i+1}　<b></b>　<span class="chip" style="background:${ELCSS[f.el]}">${EL[f.el].n}属性</span>　HP ${f.hp}</div><div class="tips"></div>`;
  fi.querySelector('b').textContent=f.n;
  fi.querySelector('.tips').textContent=`弱点：${EL[WEAK[f.el]].n}（1.5倍）・同じ${EL[f.el].n}属性は半減`+(f.trait?`　／　${TRAIT[f.trait][0]}：${TRAIT[f.trait][1]}`:'')+(f.boss?'　／　ターンごとに属性が変わる':'');
  const est=sp=>{const c=calcS(sp,foe);return (sp.m!=='base'?METHOD[sp.m].n+'・':'')+`約<em>${c.total}</em>`+(c.notes.length?'・'+c.notes.join('・'):'')};
  const ds=deckSpells();
  $('deckTitle').textContent=`魔法デッキ（${ds.length} / ${max}）`;
  const deck=$('deck');deck.innerHTML='';
  ds.forEach(sp=>deck.append(spellTile(sp,est(sp),{bd:'✕',fn:()=>{SV.deck=SV.deck.filter(id=>id!==sp.id);store();renderDeck()}})));
  for(let k=ds.length;k<max;k++){const d=document.createElement('div');d.className='tile slot';d.textContent='空き';deck.append(d)}
  if(max<6){const d=document.createElement('div');d.className='tile slot';d.textContent=`STAGE ${[3,6,9].find(x=>x>i)+1}で枠+1`;d.style.opacity='.5';deck.append(d)}
  const pool=$('pool');pool.innerHTML='';
  const rest=[...baseList(),...awakeList(),...customList()].filter(s=>!SV.deck.includes(s.id));
  if(!rest.length)pool.innerHTML='<div class="empty">全部デッキに入っている。研究所で錬成しよう。</div>';
  for(const sp of rest)pool.append(spellTile(sp,est(sp),{bd:'＋',dis:ds.length>=max,fn:()=>{if(SV.deck.length<max){SV.deck.push(sp.id);store();renderDeck()}}}));
  $('sortie').textContent=`STAGE ${i+1} へ出撃`;$('sortie').disabled=!ds.length;
}
$('sortie').onclick=()=>{if(!busy&&deckSpells().length){au();startBattle()}};

// ---- つなぎ ----
$('resBtn').onclick=()=>{RES_NEXT==='field'?openField():openDeck()};
$('resLab').onclick=()=>openLab();
$('goLab').onclick=()=>{au();openLab()};
$('goField').onclick=()=>{au();openField()};
$('navLab').onclick=()=>{if(!busy&&MODE!=='battle')openLab()};
$('navField').onclick=()=>{if(!busy&&MODE!=='battle')openField()};
$('labToField').onclick=()=>openField();
$('fieldToLab').onclick=()=>openLab();
$('deckToLab').onclick=()=>openLab();
$('brand').onclick=e=>{e.preventDefault();if(!busy&&MODE!=='battle')title()};
$('snd').onclick=()=>{snd.muted=!snd.muted;$('snd').textContent=snd.muted?'音 OFF':'音 ON';$('snd').setAttribute('aria-pressed',String(!snd.muted))};
// 演出中にタップすると早送り
$('ov').addEventListener('pointerdown',()=>{if(busy)G.speed=2.6});

function titleCam(){if(fast())return;cam.orbit={c:new V3(0,1.3,2),a:2.6,w:.08,r:5.2,h:.5}}
function title(){MODE='title';FOE=null;PL=null;busy=false;scene3d(0,DUMMY);A.foe.g.visible=false;titleCam();show('vTitle');
  const nb=SPK.filter(k=>SV.book.includes(k)).length;$('saveinfo').textContent=SV.best||nb>2?`最高到達 STAGE ${Math.min(SV.best+1,12)}・魔法書 ${nb}/${SPK.length}`:''}

// ================= 起動 =================
init($('cv'),$('ov'));initParticles();initLights();
A.hero=new Hero();
onUpdate(dt=>{A.hero.update(dt);if(A.foe)A.foe.update(dt)});
window.__game={get SV(){return SV},METHOD,forgeCustom,get mk(){return mk},set labMode(v){labMode=v},renderLab,testFire,get FOE(){return FOE},get PL(){return PL},analyze,calc,playerTurn,openLab,openField,openDeck,startBattle,unlocked,deckSize,store,get busy(){return busy},reset(){SV=NEWSAVE();store()},SP,SPK,spOf,tierOf,get MODE(){return MODE},A,castSpell,G};
title();
