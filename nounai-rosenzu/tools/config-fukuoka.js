// 福岡（福岡都市圏）の路線・乗り換え・徒歩の設定（書き方は config-nagoya.js と同じ）。元データは api.js で作る
// 範囲：地下鉄3線、西鉄天神大牟田線（西鉄二日市まで）・太宰府線・貝塚線、
// JR鹿児島本線（赤間〜鳥栖）・篠栗線（桂川まで）・筑肥線（筑前前原まで）・香椎線（全線）。
// 市内だけだと行き方がほぼ1通りになるため、都市圏まで広げた（2027-01-02）。
exports.CITY=['福岡市','春日市','大野城市','太宰府市','筑紫野市','那珂川市','糸島市','宗像市','福津市','古賀市','新宮町','粕屋町','篠栗町','桂川町','飯塚市','須恵町','宇美町','志免町','基山町','鳥栖市'];
exports.BOX=[130.15,130.72,33.32,33.85];
const D=[
['K','地下鉄空港線','空港線','K','#F39700','scrape-fukuoka-subway:|空港線'],
['H','地下鉄箱崎線','箱崎線','H','#0068B7','scrape-fukuoka-subway:|箱崎線'],
['N','地下鉄七隈線','七隈線','N','#009944','scrape-fukuoka-subway:|七隈線'],
['NT','西鉄天神大牟田線','西鉄大牟田','NT','#C8102E','nishitetsu-rail-part-01:|天神大牟田線'],
['ND','西鉄太宰府線','西鉄太宰府','ND','#E56FA8','nishitetsu-rail-part-01:|太宰府線'],
['NB','西鉄貝塚線','西鉄貝塚','NB','#2E8B57','nishitetsu-rail-part-02:|貝塚線'],
['JK','JR鹿児島本線','JR鹿児島','JK','#E60012','jrkyushu-kagoshima-honsen:|鹿児島線'],
['JS','JR篠栗線','JR篠栗','JS','#00A7DB','jrkyushu-sasaguri:|筑豊線・篠栗線'],
['JC','JR筑肥線','JR筑肥','JC','#F77321','jrkyushu-chikuhi:|筑肥線'],
['KS','JR香椎線','JR香椎','KS','#7D8790','jrkyushu-kashii:|香椎線'],
];
exports.LINES=D.map(l=>[...l.slice(0,5),'X.'+l[0]]);exports.API=D.map(l=>[l[0],l.slice(5).map(x=>x.split('|'))]);
exports.EXTRA=[];exports.PAID=/^$/;exports.FREE=/^$/;
// JRの特急（ソニック・かいおう等）は特急料金がいるので除く。西鉄特急は料金不要なので残す
exports.ISPAID=t=>t.y==='特急'&&/鹿児島本線|篠栗線|筑肥線|香椎線/.test(t.r);
exports.TRIPKEY=(t,h)=>{const m=t.match(/-t(\d+)(-\d+)?$/);return m&&/jrkyushu/.test(t)?'jr'+m[1]:null};
exports.LASTOF=(t,z)=>z.k.endsWith('.筑前大分')?'桂川':t.d||''; // 篠栗線の直方・新飯塚行きは桂川までを範囲とする
exports.TYPE=t=>'';
exports.ENDT={'JS.筑前大分>JS.桂川':5}; // 桂川行きは篠栗線フィードに着時刻が無い（反対向き5分）
exports.JOIN=[['K','H','中洲川端'],['H','K','中洲川端'],['K','JC','姪浜'],['JC','K','姪浜'],['NT','ND','西鉄二日市'],['ND','NT','西鉄二日市']];
exports.JOINL={};
exports.GROUP=`JK:博多 JS:博多 / K:博多 / N:博多
K:中洲川端 H:中洲川端
K:姪浜 JC:姪浜
H:貝塚 NB:貝塚
NT:薬院 / N:薬院
NT:西鉄二日市 ND:西鉄二日市
JK:吉塚 JS:吉塚
JK:香椎 / KS:香椎
JS:長者原 / KS:長者原`;
exports.RENAME=[['X.NT.西鉄福岡','西鉄福岡(天神)']];
exports.SHARE=[[['JK','JS'],'博多 吉塚']];
// 範囲の外（同じ自治体内でも、終点より先の駅は入れない）
exports.OUTSIDE=new Set('肥前旭 教育大前 東郷 田代 美咲が丘 加布里 一貴山 筑前深江 大入 福吉 鹿家 紫 朝倉街道 桜台 筑紫 津古 三国が丘'.split(' '));
exports.BEYOND=new Set;
// 乗り換え時間は全ペア個別設定。数値は実測記事・改札間距離・駅の構造からの目安で、
// 乗換案内サービスの転載ではない。待ち時間は入れない（2027-01-02）。
exports.XFER={
'博多':'JK-JS 1 JK-K 5 JK-N 6 JS-K 5 JS-N 6 K-N 3',
'中洲川端':'K-H 1','姪浜':'K-JC 1','貝塚':'H-NB 1','薬院':'NT-N 3','西鉄二日市':'NT-ND 2',
'吉塚':'JK-JS 3','香椎':'JK-KS 3','長者原':'JS-KS 3','和白':'NB-KS 3',
};
exports.WALK=`天神 天神南 7
西鉄福岡(天神) 天神南 3
西鉄福岡(天神) 天神 6
千早 西鉄千早 3
香椎 西鉄香椎 6
二日市 西鉄二日市 12
春日 春日原 7
大野城 白木原 4
南福岡 雑餉隈 10
笹原 井尻 9
水城 下大利 9
都府楼南 都府楼前 8
九産大前 唐の原 10
渡辺通 天神南 6
六本松 別府 9`.split('\n').map(x=>{const a=x.split(' ');return[a[0],a[1],+a[2],a[3]]});
exports.ORDER={KS:'西戸崎 海ノ中道 雁ノ巣 奈多 和白 香椎 香椎神宮 舞松原 土井 伊賀 長者原 酒殿 須恵 須恵中央 新原 宇美'};
exports.POOLRELAX=1;exports.ASYM=8; // 区間快速の本数が方向でちがい、行き帰りの差が大きくなるため // 乗り換え駅が少ないため、出題の条件をゆるめる（pool.js）
exports.BASE=['K','JK'];exports.FASTL=[];
