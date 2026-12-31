// ロゴ：NODE_PATH=@iconify-json/logos・simple-icons・svgpath のある node_modules で node tools/logos.js → img/*.svg と tools/logos.json
const fs=require('fs'),path=require('path'),L=require('@iconify-json/logos/icons.json'),SI=Object.fromEntries(Object.values(require('simple-icons')).map(x=>[x.slug,x])),sp=require('svgpath');
const out=path.join(__dirname,'../img'),items=[];
const col=k=>{const i=L.icons[k];return{w:i.width||L.width||256,h:i.height||L.height||256,b:i.body}};
const mono=(k,f)=>({w:24,h:24,b:`<path fill="${f||'#'+SI[k].hex}" d="${SI[k].path}"/>`});
const subs=k=>sp(SI[k].path).abs().toString().split(/(?=M)/).filter(Boolean);
const P=(d,f,x='')=>`<path fill="${f}" d="${d}" ${x}/>`;
const mx=o=>({...o,b:`<g transform="translate(${o.w} 0) scale(-1 1)">${o.b}</g>`}),my=o=>({...o,b:`<g transform="translate(0 ${o.h}) scale(1 -1)">${o.b}</g>`});
const sw=(o,...p)=>{let b=o.b;p.forEach(([x,y])=>{if(!b.includes(x))throw Error('色がない '+x);b=b.split(x).join('\0').split(y).join(x).split('\0').join(y)});return{...o,b}};
/* ar：台紙の横÷縦。図は台紙の72%に収める */
const page=(o,ar)=>{const W=ar>=1?400*ar:400,H=ar>=1?400:400/ar,s=Math.min(W*.74/o.w,H*.74/o.h);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><path fill="#fff" d="M0 0h${W}v${H}H0z"/><g transform="translate(${(W-o.w*s)/2} ${(H-o.h*s)/2}) scale(${s})">${o.b}</g></svg>`};
function add(id,n,lv,real,fakes,t,ar=1.25){const w=(k,o)=>fs.writeFileSync(path.join(out,`${id}-${k}.svg`),page(o,ar));w(0,real);items.push({id,g:'logo',n,by:'',lv,ar,r:`${id}-0.svg`,f:fakes.map((f,i)=>{w(i+1,f[1]);return{s:`${id}-${i+1}.svg`,d:f[0],lv:f[2]||lv,...(f[3]?{b:f[3]}:{})}}),t})}

const g=col('google'),gp=g.b.match(/<path[^>]*>/g);/* 順：e l g o(赤) o(黄) G */
const gc=(a)=>({...g,b:gp.map((p,i)=>p.replace(/fill="[^"]*"/,`fill="${a[i]}"`)).join('')}),B='#4285f4',Rd='#ea4335',Y='#fbbc05',Gn='#34a853';
add('google','Google',2,gc([Rd,Gn,B,Rd,Y,B]),[['「l」と「e」の色が逆です。',gc([Gn,Rd,B,Rd,Y,B]),2,[69,28,20,40]],['2つの「o」の色が逆です。',gc([Rd,Gn,B,Y,Rd,B]),3,[30,36,31,32]]],'本当は、青・赤・黄・青・緑・赤。作った人いわく「l」だけ緑なのは、決まりにしばられない会社だから。',1.7);
const ms=col('microsoft-icon');
add('microsoft','Microsoft',2,ms,[['下の2つ、青と黄が逆です。',sw(ms,['#00adef','#fbbc09']),2],['上の2つ、赤と緑が逆です。',sw(ms,['#f1511b','#80cc28']),2]],'左上から赤・緑・青・黄。4枚の窓が、今の色と形になったのは2012年。');
let mc=col('mastercard');const mcc=[...new Set(mc.b.match(/fill="#[0-9a-f]+"/gi))];
{const c=mcc.map(x=>x.slice(6,-1));const red=c.find(x=>/e[bc]00|ea00|cc00/i.test(x)),yel=c.find(x=>/f79|f59|f9a/i.test(x));if(!red||!yel)throw Error('mastercard '+c);
add('mastercard','Mastercard',2,mc,[['赤と黄色の円が、左右逆です。',sw(mc,[red,yel]),2],['2つの円が、重なっていません。本当は、まん中が重なって、オレンジ色です。',{...mc,b:mc.b.slice(0,mc.b.indexOf('<path fill="#ff5f00"'))+`<circle cx="63" cy="79" r="63" fill="${red}"/><circle cx="193" cy="79" r="63" fill="${yel}"/>`},1]],'赤が左、黄色が右。財布の中に、わりと長いこと入っています。')}
const ch=col('chrome');
add('chrome','Google Chrome',2,ch,[['赤と緑の場所が逆です。',sw(ch,['#229342','#e33b2e']),2],['左右が逆です。渦の向きがちがいます。',mx(ch),3]],'上が赤で、右が黄色、左下が緑。1日に何十回も押しているはずのボタンです。');
const tt=col('tiktok-icon');
add('tiktok','TikTok',3,tt,[['水色と赤の、ずれる向きが逆です。',sw(tt,['#ff004f','#00f2ea']),3],['音符の向きが、左右逆です。',mx(tt),1]],'水色は左上へ、赤は右下へずれる。音符の形です。');
const sf=col('spotify-icon');
add('spotify','Spotify',2,sf,[['3本の線のかたむきが、左右逆です。',mx(sf),3],['3本の線が、上下逆さまです。',my(sf),1]],'3本の線は水平ではなく、少しだけ右下がり。一度気づくと、もう水平には見えません。');
const sl=col('slack-icon');
add('slack','Slack',3,sl,[['左右が逆です。風車の向きがちがいます。',mx(sl),3],['水色と黄色の場所が逆です。',sw(sl,['#36c5f0','#ecb22e']),3]],'2019年に、#の形から今の形になりました。仕事中ずっと開いていても、色の順番は出てきません。');
const ig=col('instagram-icon'),[ig0,ig1]=[ig,{...ig,b:ig.b.replace(/m83\.686-110\.994c0 8\.484/,'m-52.246-110.994c0 8.484')}];if(ig1.b===ig.b)throw Error('ig');
add('instagram','Instagram',1,ig0,[['レンズの点が、左上にあります。本当は右上です。',ig1,1,[27,21,14,18]],['レンズの点が、右下にあります。本当は右上です。',my(ig),1,[59,61,14,18]]],'昔は、茶色いカメラの絵でした。2016年に、今のシンプルな形になりました。');
const x=col('x');
add('x','X（旧Twitter）',2,x,[['左右が逆です。太い線は、左上から右下へ向かいます。',mx(x),2],['太い線が、まっ黒です。本当は、中が白い「白抜き」です。',{...x,b:x.b.replace(/M118\.81 143\.58.*?z(?=")/,'')},2]],'白抜きの太い線は、左上から右下へ。青い鳥だったころは、顔がどちら向きかで迷えました。');
const fb=col('facebook');
add('facebook','Facebook',3,fb,[['「f」が、円のまん中に浮いています。',{...fb,b:`<circle cx="128" cy="128" r="128" fill="#1877f2"/><path fill="#fff" transform="translate(-1.5 -11)" d="M177.8 165l5.7-37H148v-24c0-10.1 5-20 20.9-20H185V52.5S170.4 50 156.3 50C127.1 50 108 67.7 108 99.8V128H75.5v37H108v62h40v-62z"/>`},2,[38,24,24,56]],['「f」の横棒が、反対側へ長く出ています。',mx({...fb,b:`<circle cx="128" cy="128" r="128" fill="#1877f2"/>`+`<g transform="translate(256 0) scale(-1 1)"><path fill="#fff" d="M193.5 165v-37H148v-24c0-10.1 5-20 20.9-20H185V52.5S170.4 50 156.3 50C127.1 50 108 67.7 108 99.8V128H94v37h14v89.4a129 129 0 0 0 40 0V165z"/></g>`}),3,[36,45,30,24]]],'「f」は少し右に寄っていて、足は円の下まで届きます。');
const ln=subs('line'),lt=ln.slice(0,4).join(''),lb=ln[4];
const line=t=>({w:24,h:24,b:`<g ${t}>${P(lb,'#06c755')}</g>${P(lt,'#fff')}`});
{const full=line('');add('line','LINE',2,full,[['ふきだしの足の向きが、左右逆です。',line('transform="translate(24 0) scale(-1 1)"'),2,[36,60,30,26]],['ふきだしに、足がありません。ただの丸になっています。',{w:24,h:24,b:`<ellipse cx="12" cy="10.6" rx="12" ry="9.9" fill="#06c755"/>${P(lt,'#fff')}`},2]],'ふきだしの足は、まん中あたりから出て、右に流れます。1日に何回も見ているのに。')}
add('mitsubishi','三菱',1,mono('mitsubishi'),[['上下が逆です。本当は、上に1つ、下に2つです。',my(mono('mitsubishi')),1],['色が、青です。本当は、赤です。',mono('mitsubishi','#0068b7'),1]],'土佐藩主の「三ツ柏」と、創業者の岩崎家の「三階菱」。2つの家紋を合わせた形です。');
add('toyota','トヨタ',2,mono('toyota'),[['上下が逆です。',my(mono('toyota')),2],['中のたての円が、ありません。',(()=>{const e=(x,y,a,b)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="#eb0a1e" stroke-width="1.55"/>`;return{w:24,h:24,b:e(12,12,11.2,7.4)+e(12,7.7,8.1,3.2)}})(),2]],'3つの楕円の組み合わせ。内側の2つで、TOYOTAの「T」になっています。');
const ring=n=>{const r=3.72,s=5.55,w=(n-1)*s+2*r+.9;return{w,h:2*r+.9,b:Array.from({length:n},(_,i)=>`<circle cx="${r+.45+i*s}" cy="${r+.45}" r="${r}" fill="none" stroke="#111" stroke-width=".86"/>`).join('')}};
add('audi','アウディ',1,ring(4),[['輪が5つあります。本当は4つです。',ring(5),1],['輪が3つしかありません。本当は4つです。',ring(3),1]],'4つの輪は、1932年に合併した4つの自動車会社。5つだと、別の大会が始まります。',1.7);
{const s=subs('subaru'),star=s[4],real=mono('subaru');add('subaru','スバル',3,real,[['左右が逆です。大きい星は、左上にあります。',mx(real),2,[44,27,31,36]],['星が1つ多い、7つです。本当は6つです。',{...real,b:real.b+P(star,'#013C74','transform="translate(4.9 14.3) scale(.8) translate(-18.35 -9.1)"')},3,[28,49,14,18]]],'星団「すばる」のマーク。大きい星が1つ、小さい星が5つで、合わせて6つです。',1.5)}
add('bmw','BMW',3,{w:24,h:24,b:`<circle cx="12" cy="12" r="11.6" fill="#fff"/>`+mono('bmw').b},[['中の青と白が、左右逆です。',(()=>{const s=subs('bmw');return{w:24,h:24,b:`<circle cx="12" cy="12" r="11.6" fill="#fff"/><path fill="#0066b1" d="${SI.bmw.path}"/><circle cx="12" cy="12" r="6.22" fill="#fff"/><path fill="#0066b1" d="M12 12V5.78A6.22 6.22 0 0 1 18.22 12zM12 12v6.22A6.22 6.22 0 0 1 5.78 12z"/>`}})(),3,[34,29,32,42]],['文字が「BWM」です。',(()=>{const s=subs('bmw'),f='#0066b1';return{w:24,h:24,b:`<circle cx="12" cy="12" r="11.6" fill="#fff"/>${P([0,1,4,5,7,6,8].map(i=>s[i]).join(''),f)}${P(s[2],f,'transform="rotate(45 12 12)"')}${P(s[3],f,'transform="rotate(-45 12 12)"')}`}})(),2,[40,10,34,22]]],'青と白は、会社のあるドイツ・バイエルン州の色。プロペラの絵という話は、あとから広まったものです。');
{const s=subs('adidas');add('adidas','アディダス',1,mono('adidas'),[['左右が逆です。本当は、右へいくほど高くなります。',mx(mono('adidas')),1],['線が4本あります。本当は3本です。',{w:24,h:24,b:`<g transform="translate(1.6 3.6) scale(.82)">${s.map(d=>P(d,'#000')).join('')}<path d="M-5.3 19.45l-1.6-2.8 4.4-2.5 3.1 5.3z"/></g>`},2]],'三本線は、右へいくほど高い山の形。乗りこえる目標を表しています。')}
add('volkswagen','フォルクスワーゲン',1,mono('volkswagen'),[['上下が逆です。本当は、Vが上、Wが下です。',my(mono('volkswagen')),1],['上の「V」がなくて、「W」だけです。',{w:24,h:24,b:(()=>{const s=subs('volkswagen');return`<path fill="${'#'+SI.volkswagen.hex}" fill-rule="evenodd" d="${s[0]}${s[2]}${s[3]}"/><path fill="#fff" d="M6.8 2.77L10.4 11.45H13.6L17.2 2.77A10.55 10.55 0 0 0 6.8 2.77z" stroke="#fff" stroke-width=".12"/>`})()},2]],'フォルクスワーゲンは「国民の車」という意味。VとWを上下に重ねてあります。');
{const s=subs('uniqlo_ja'),R0=P(s[0],'#f00');const u=(a)=>({w:24,h:24,b:`<path fill="#f00" d="M0 0h24v24H0z"/>`+a});const w=i=>P(s[i],'#fff');const ro=`<path fill="#fff" fill-rule="evenodd" d="${s[5]}${s[6]}"/>`;
const nif=`<g transform="translate(0 13.9) scale(1 -1)">${w(2)}${w(3)}</g>`;
add('uniqlo','ユニクロ',3,u(w(1)+w(2)+w(3)+w(4)+ro),[['「ニ」の2本の線が、上のほうが長くなっています。',u(w(1)+nif+w(4)+ro),2,[51,18,23,33]],['「ユ」の下の線が出ていなくて、「コ」になっています。',u(`<path fill="#fff" d="M3.5 3.3h6.9v7.3H3.5V9.1h5.4V4.8H3.5z"/>`+w(2)+w(3)+w(4)+ro),2,[26,18,23,33]]],'カタカナとアルファベットの2種類があります。どちらも2006年ごろから使われている、四角いロゴです。')}
{const s=subs('rakuten');const r=t=>({w:24,h:24,b:`<path fill="#bf0000" d="${s[1]}${s[2]}"/><g ${t}>${P(s[0],'#bf0000')}</g>`});add('rakuten','楽天',3,r(''),[['下の線の、とがっている向きが逆です。',r('transform="translate(24 0) scale(-1 1)"'),3,[18,72,64,20]],['下の線が、ありません。',{w:24,h:24,b:`<path fill="#bf0000" d="${s[1]}${s[2]}"/>`},2,[18,72,64,20]]],'下の線は、漢字の「一」がもとになっています。2018年からの形です。')}
add('suzuki','スズキ',1,mono('suzuki'),[['左右が逆です。これだと「Z」になります。',mx(mono('suzuki')),1],['色が、青です。本当は、赤です。',mono('suzuki','#0055a4'),1]],'SUZUKIの「S」。1958年から、ほとんど変わっていません。');
add('nike','ナイキ',1,mono('nike'),[['左右が逆です。本当は、右上へはね上がります。',mx(mono('nike')),1],['上下が逆です。',my(mono('nike')),1]],'1971年に、デザインを学ぶ学生が作りました。はじめの報酬は、35ドルだったそうです。',1.6);
fs.writeFileSync(path.join(__dirname,'logos.json'),JSON.stringify(items));console.log(items.length,'点');
