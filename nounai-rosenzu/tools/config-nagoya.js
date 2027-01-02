// 名古屋の路線・乗り換え・徒歩の設定（書き方は config-tokyo.js と同じ）。元データは api.js で作る
exports.CITY='名古屋市';exports.BOX=[136.75,137.08,35,35.27];
const D=[
['H','東山線','東山','H','#E8AE00','nagoya-subway-rail:|東山線'],
['M','名城線','名城','M','#8E4B9E','nagoya-subway-rail:|名港線・名城線'],
['E','名港線','名港','E','#B07CC0','nagoya-subway-rail:|名港線'],
['T','鶴舞線','鶴舞','T','#0079C2','nagoya-subway-rail:|鶴舞線'],
['S','桜通線','桜通','S','#D7003A','nagoya-subway-rail:|桜通線'],
['K','上飯田線','上飯田','K','#E56FA8','nagoya-subway-rail:|上飯田線'],
['CA','JR東海道線','JR東海道','CA','#F77321','jrc-tokaido-rail:|東海道線'],
['CF','JR中央線','JR中央','CF','#2A62B0','jrc-chuo-rail:|中央線'],
['CJ','JR関西線','JR関西','CJ','#3A9A57','jrc-kansai-rail:|関西線'],
['JO','城北線','城北','JO','#7D8790','johoku-rail:|城北線'],
['NH','名鉄名古屋本線','名鉄本線','NH','#C8102E','meitetsu-rail:|名古屋本線'],
['IY','名鉄犬山線','名鉄犬山','IY','#6A9A2F','meitetsu-inuyama-line:|犬山線'],
['TA','名鉄常滑線','名鉄常滑','TA','#2F7FB8','meitetsu-tokoname-line:|常滑線・空港線'],
['ST','名鉄瀬戸線','名鉄瀬戸','ST','#2E8B57','meitetsu-seto-line:|瀬戸線'],
['KM','名鉄小牧線','名鉄小牧','KM','#D86FA0','meitetsu-komaki-line:|小牧線'],
['KN','近鉄名古屋線','近鉄','E','#1F4E9E','kintetsu-nagoya-line:|名古屋線'],
['AN','あおなみ線','あおなみ','AN','#0092CE','aonami-rail:|あおなみ線'],
];
exports.LINES=D.map(l=>[...l.slice(0,5),'X.'+l[0]]);exports.API=D.map(l=>[l[0],l.slice(5).map(x=>x.split('|'))]);
exports.EXTRA=[];exports.PAID=/^$/;exports.FREE=/^$/;
exports.ISPAID=t=>/特急 (しなの|ひだ|南紀)/.test(t.h)||t.r==='近鉄特急'||/ミュースカイ/.test(t.y)||/^特急(ひだ|南紀)/.test(t.r);
// 名鉄は、線区ごとに分かれた同じ列車（列車番号が同じ）を1本にもどす。名城線の環状運転は、1周ごとに分かれているのをつなぐ
exports.TRIPKEY=(t,h)=>{const m=t.match(/meitetsu_weekday_(\w+?)_/)||(/左回り|右回り/.test(h)&&t.match(/(名城線・名港線-\d+)-\d+$/));return m&&'k'+m[1]};
exports.LASTOF=(t,z)=>t.d==='名古屋'&&['NH','IY'].includes(z.l)?'名鉄名古屋':t.d||{'KN.米野':'近鉄名古屋','AN.ささしまライブ':'名古屋','AN.野跡':'金城ふ頭','JO.尾張星の宮':'枇杷島','JO.味美':'勝川'}[z.k.slice(2)]||'';
exports.TYPE=t=>{const l=t.v[0].l,h=n=>t.v.some(x=>x.k.endsWith('.'+n)),n=t.v.length;if(l==='KN')return h('米野')||h('黄金')||n<2?'各停':'準急・急行';if(!t.y&&l!=='KN')return '各停';return ''};
exports.ENDT={'K.上飯田>K.平安通':2,'TA.豊田本町>NH.金山':6};
exports.JOIN=[['M','E','金山'],['E','M','金山'],['K','KM','上飯田'],['KM','K','上飯田']];exports.JOINL={IY:['NH'],TA:['NH']};
exports.GROUP=`CA:名古屋 CF:名古屋 CJ:名古屋 / H:名古屋 / S:名古屋 / NH:名鉄名古屋 IY:名鉄名古屋 / KN:近鉄名古屋 / AN:名古屋
CA:金山 CF:金山 / NH:金山 / M:金山 E:金山
CF:大曽根 / M:大曽根 / ST:大曽根
H:栄 / M:栄 / ST:栄町
CJ:八田 / H:八田 / KN:近鉄八田
NH:神宮前 TA:神宮前
NH:栄生 IY:栄生
NH:東枇杷島 IY:東枇杷島
CA:枇杷島 / JO:枇杷島
NH:堀田
M:堀田
K:上飯田 KM:上飯田`;
exports.RENAME=[['X.NH.堀田','堀田(名鉄)'],['X.CA.名古屋','名古屋'],['X.H.栄','栄']];
exports.SHARE=[[['NH','IY'],'名鉄名古屋 栄生 東枇杷島'],[['NH','TA'],'神宮前'],[['CA','CF'],'名古屋 金山'],[['M','E'],'金山']];
exports.OUTSIDE=new Set('枇杷島 清洲 勝川 尾張星の宮 味美 共和 大府 名和 聚楽園 蟹江 近鉄蟹江 下小田井 西枇杷島 印場 旭前 尾張旭 赤池 豊明 前後 中京競馬場前'.split(' '));
exports.BEYOND=new Set('枇杷島 勝川 赤池'.split(' '));
exports.XFER={
'名古屋':'CA-CF 3 CA-CJ 3 CF-CJ 3 CA-H 6 CF-H 6 CJ-H 7 CA-S 5 CF-S 5 CJ-S 5 CA-NH 7 CF-NH 7 CJ-NH 8 CA-IY 7 CF-IY 7 CJ-IY 8 CA-KN 7 CF-KN 7 CJ-KN 8 CA-AN 6 CF-AN 5 CJ-AN 5 H-S 5 H-NH 5 H-IY 5 H-KN 6 H-AN 10 S-NH 7 S-IY 7 S-KN 8 S-AN 8 NH-IY 1 NH-KN 3 IY-KN 3 NH-AN 10 IY-AN 10 KN-AN 10',
'金山':'CA-CF 3 CA-NH 3 CF-NH 3 CA-M 5 CA-E 5 CF-M 5 CF-E 5 NH-M 5 NH-E 5 M-E 1','大曽根':'CF-M 5 CF-ST 4 M-ST 5','栄':'H-M 3 H-ST 7 M-ST 6','千種':'CF-H 4','鶴舞':'CF-T 4','八田':'CJ-H 4 CJ-KN 5 H-KN 4',
'伏見':'H-T 2','今池':'H-S 3','本山':'H-M 3','久屋大通':'M-S 3','上前津':'M-T 3','八事':'M-T 3','新瑞橋':'M-S 3','平安通':'M-K 3','御器所':'T-S 2','丸の内':'T-S 4','上小田井':'IY-T 1','上飯田':'K-KM 1','神宮前':'NH-TA 1','栄生':'NH-IY 1','東枇杷島':'NH-IY 1','枇杷島':'CA-JO 5','勝川':'CF-JO 9',
};
exports.WALK=`堀田 堀田(名鉄) 8
名古屋城 東大手 5
神宮前 熱田 9
熱田 熱田神宮西 8
神宮前 熱田神宮伝馬町 10
尾頭橋 山王 10
車道 千種 9
久屋大通 栄 9
国際センター 名古屋 9 AN:14
桜 桜本町 7
矢田 ナゴヤドーム前矢田 11
矢場町 栄 8
米野 ささしまライブ 11`.split('\n').map(x=>{const a=x.split(' ');return[a[0],a[1],+a[2],a[3]]});
exports.BASE=['CA','NH'];exports.FASTL=[];

// 2027-01-02 乗り換え時間の追加見直し（名古屋駅のあおなみ線接続など）。
// 近鉄公式構内図の標準時分（ホーム中央部→相手改札。あおなみ線17分・東山線8分・桜通線10分）を根拠に、
// 東側の私鉄・地下鉄から西端のあおなみ線への接続を長くした。乗換案内サービスの転載ではない。待ち時間は入れない。
const XFER20270102b={
'名古屋':'KN-AN 17 NH-AN 14 IY-AN 14 H-AN 14 S-AN 12 KN-H 9 KN-S 11',
};
for(const n in XFER20270102b)exports.XFER[n]=((exports.XFER[n]||'')+' '+XFER20270102b[n]).trim();
exports.LOOP=[['M','八事日赤','名古屋大学']]; // 名城線は環状。地図の辺を閉じる
