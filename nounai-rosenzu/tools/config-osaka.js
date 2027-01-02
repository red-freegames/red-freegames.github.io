// 大阪の路線・乗り換え・徒歩の設定（書き方は config-tokyo.js と同じ）。元データは api.js で作る
exports.CITY='大阪市';exports.BOX=[135.35,135.605,34.53,34.8];
// 路線：[id, 表示名, 短い名前, 記号, 色, [取りこむ駅の id のはじまり...]]
const D=[
['O','大阪環状線','環状','O','#E8374A','jrwest-osaka-loop:|大阪環状線'],
['P','JRゆめ咲線','ゆめ咲','P','#1B4F9C','jrwest-sakurajima:|桜島線'],
['A','JR京都線・神戸線','JR京都神戸','A','#0072BA','jrwest-tokaido:|東海道線'],
['JF','おおさか東線','おおさか東','F','#5E7D8C','jrwest-osaka-higashi:|おおさか東線'],
['JH','JR東西線','JR東西','H','#E85D9A','jrwest-tozai:|JR東西線'],
['GD','学研都市線','学研都市','H','#C94F8C','jrwest-katamachi:|片町線'],
['Q','大和路線','大和路','Q','#00A56A','jrwest-yamatoji:|関西線'],
['R','阪和線','阪和','R','#F08300','jrwest-hanwa:|阪和線'],
['M','御堂筋線','御堂筋','M','#E5171F','osakametro-rail:|御堂筋線','kitakyu-osaka:|南北線'],
['T','谷町線','谷町','T','#7B3F98','osakametro-rail:|谷町線'],
['Y','四つ橋線','四つ橋','Y','#0078BA','osakametro-rail:|四つ橋線'],
['C','中央線','中央','C','#019A66','osakametro-rail:|中央線'],
['S','千日前線','千日前','S','#E44D93','osakametro-rail:|千日前線'],
['K','堺筋線','堺筋','K','#8A5A2B','osakametro-rail:|堺筋線'],
['N','長堀鶴見緑地線','長堀鶴見','N','#8DB600','osakametro-rail:|長堀鶴見緑地線'],
['I','今里筋線','今里筋','I','#EE7B1A','osakametro-rail:|今里筋線'],
['NT','ニュートラム','ニュートラム','P','#00A0DE','osakametro-rail:|南港ポートタウン線'],
['HK','阪急神戸線','阪急神戸','HK','#7A2E3A','scrape-hankyu:|神戸線'],
['HT','阪急宝塚線','阪急宝塚','HK','#A34A3A','scrape-hankyu:|宝塚線'],
['HC','阪急京都線','阪急京都','HK','#5E7A2E','scrape-hankyu:|京都線'],
['HS','阪急千里線','阪急千里','HK','#8FA05A','scrape-hankyu:|千里線'],
['HA','阪神本線','阪神','HS','#1F5FA8','hanshin-rail:|本線'],
['HN','阪神なんば線','阪神なんば','HS','#3F8FCF','hanshin-rail:|阪神なんば線'],
['KH','京阪本線','京阪','KH','#1F8A4C','scrape-keihan:|京阪本線'],
['KN','京阪中之島線','中之島','KH','#6F8F2F','scrape-keihan:|中之島線'],
['KA','近鉄難波・奈良線','近鉄奈良','A','#C8102E','kintetsu-nara-line:|難波線・奈良線'],
['KD','近鉄大阪線','近鉄大阪','D','#1F4E9E','kintetsu-osaka-line:|大阪線'],
['KF','近鉄南大阪線','近鉄南大阪','F','#2E8B57','kintetsu-minamiosaka-line:|南大阪線・吉野線'],
['NK','南海本線','南海','NK','#0F6DB5','scrape-nankai:|南海本線'],
['NY','南海高野線','南海高野','NK','#4F9A3A','scrape-nankai:|高野線','scrape-nankai:|泉北線'],
['SM','南海汐見橋線','汐見橋','NK','#7F8C3F','scrape-nankai:|汐見橋線'],
['HU','阪堺上町線','阪堺上町','HN','#5FA84A','scrape-hankai:|上町線'],
['HB','阪堺線','阪堺','HN','#3A8FB0','scrape-hankai:|阪堺線'],
];
exports.LINES=D.map(l=>[...l.slice(0,5),'X.'+l[0]]);exports.API=D.map(l=>[l[0],l.slice(5).map(x=>x.split('|'))]);
exports.EXTRA=[];exports.PAID=/^$/;exports.FREE=/^$/;
// 特急料金のいる列車（南海の「サザン」は、自由席の車両があるので使える）
exports.ISPAID=t=>/^jr/.test(t.id)&&/特急/.test(t.y+t.h)||t.r==='近鉄特急'||/ラピート/.test(t.y);
// 江坂から先（北大阪急行）は別の会社のデータなので、江坂に着くところまで足す
// 泉北線に入る列車も、別のデータに分かれているので、中百舌鳥に着くところまで足す
exports.LASTOF=(t,z)=>z.l==='NY'&&t.d==='和泉中央'?'中百舌鳥':z.k==='X.M.東三国'&&t.d==='箕面萱野'?'江坂':t.d?'':{'KA.近鉄日本橋':'大阪難波','KD.鶴橋':'大阪上本町','KF.河堀口':'大阪阿部野橋'}[z.k.slice(2)]||'';
// 元データに種別がない会社：止まる駅から決める
exports.TYPE=t=>{const l=t.v[0].l,h=n=>t.v.some(x=>x.k.endsWith('.'+n)),n=t.v.length;
 if(l==='KA'||l==='KD')return h('今里')||n<2?'各停':h('布施')?'準急など':'快速急行・急行';
 if(l==='KF')return h('河堀口')||h('北田辺')||n<2?'各停':'準急・急行';
 if(l==='KH'||l==='KN')return h('森小路')||h('千林')?'各停':h('守口市')?'準急・急行':'特急など';return ''};
exports.ENDT={'O.桃谷>O.天王寺':4};
// 直通：[前の路線, 後の路線, つなぎ目の駅, 行き先が書かれていないので時刻だけでつなぐ（1＝種別は前の列車、2＝後の列車のもの）, 待つ分の上限]
exports.JOIN=[['K','HS','天神橋筋六丁目'],['HS','K','天神橋筋六丁目'],['HS','HC','淡路'],['HC','HS','淡路'],['HN','KA','大阪難波',1,4],['KA','HN','大阪難波',2,4]];
exports.GROUP=`O:大阪 A:大阪 JF:大阪 / M:梅田 / T:東梅田 / Y:西梅田 / HK:大阪梅田 HT:大阪梅田 HC:大阪梅田 / HA:大阪梅田 / JH:北新地
M:難波 / Y:難波 / S:難波 / KA:大阪難波 HN:大阪難波 / NK:難波 NY:難波 / Q:JR難波
O:天王寺 / Q:天王寺 / R:天王寺 / M:天王寺 / T:天王寺 / KF:大阪阿部野橋 / HU:天王寺駅前
M:心斎橋 / N:心斎橋 / Y:四ツ橋
T:谷町九丁目 / S:谷町九丁目 / KA:大阪上本町 KD:大阪上本町
O:新今宮 / Q:新今宮 / NK:新今宮 NY:新今宮 / HB:新今宮駅前 / M:動物園前 / K:動物園前
K:日本橋 / S:日本橋 / KA:近鉄日本橋
T:南森町 / K:南森町 / JH:大阪天満宮
A:新大阪 JF:新大阪 / M:新大阪
HN:ドーム前 / N:ドーム前千代崎
S:桜川 / HN:桜川 / SM:汐見橋
HC:南方 / M:西中島南方
S:野田阪神 / HA:野田 / JH:海老江
O:野田 / S:玉川
JF:JR淡路 / HC:淡路 HS:淡路
KH:関目 / I:関目成育
KH:野江 / JF:JR野江
JF:高井田中央 / C:高井田
KA:河内永和 / JF:JR河内永和
KD:俊徳道 / JF:JR俊徳道
KA:鶴橋 KD:鶴橋 / O:鶴橋 / S:鶴橋
KA:布施 KD:布施
O:今宮 / Q:今宮
JH:京橋 GD:京橋 / O:京橋 / KH:京橋 / N:京橋
JF:鴫野 GD:鴫野 / I:鴫野
JF:放出 GD:放出
JF:久宝寺 Q:久宝寺
A:尼崎 JH:尼崎
HA:尼崎 HN:尼崎
HA:大物 HN:大物
HK:十三 HT:十三 HC:十三
HK:中津 HT:中津
NK:天下茶屋 NY:天下茶屋 / K:天下茶屋
NK:岸里玉出 NY:岸里玉出 / SM:岸里玉出
R:長居 / M:長居
HU:住吉 HB:住吉 / HB:住吉鳥居前 / NK:住吉大社
HU:阿倍野 / T:阿倍野
KA:今里 KD:今里
HA:福島
HA:淀川
T:平野`;
exports.RENAME=[['X.M.梅田','大阪・梅田'],['X.M.難波','難波'],['X.HK.中津','中津(阪急)'],['X.HA.福島','福島(阪神)'],['X.KA.今里','今里(近鉄)'],['X.T.平野','平野(谷町線)'],['X.O.野田','野田'],['X.HA.尼崎','尼崎(阪神)'],['X.M.天王寺','天王寺'],['X.S.野田阪神','野田阪神'],['X.M.新大阪','新大阪'],['X.S.日本橋','日本橋'],['X.O.新今宮','新今宮'],['X.S.桜川','桜川']];
exports.SHARE=[
[['O','Q'],'今宮 新今宮 天王寺'],[['O','R'],'天王寺'],[['O','P'],'西九条'],
[['KA','KD'],'大阪上本町 鶴橋 今里(近鉄) 布施'],[['HK','HT'],'大阪梅田 中津(阪急) 十三'],[['HK','HT','HC'],'大阪梅田 十三'],[['HC','HS'],'淡路'],
[['NK','NY'],'難波 新今宮 天下茶屋 岸里玉出'],[['JF','GD'],'鴫野 放出'],[['HA','HN'],'大物 尼崎(阪神)'],[['A','JF'],'大阪 新大阪'],
];
exports.OUTSIDE=new Set('尼崎 尼崎(阪神) 杭瀬 大物 吹田 相川 庄内 堺市 堺 浅香山 中百舌鳥 なかもず 三国ケ丘 三国ヶ丘 久宝寺 高井田(JR) 布施 河内永和 JR河内永和 俊徳道 JR俊徳道 長瀬 JR長瀬 弥刀 衣摺加美北 高井田中央 徳庵 江坂 守口市 守口 大日 門真市 門真南 土居 滝井 長田 高井田 八尾南'.split(' '));
exports.BEYOND=new Set('尼崎 大物 江坂 堺市 なかもず 中百舌鳥 三国ケ丘 三国ヶ丘 久宝寺 布施 河内永和 JR河内永和 俊徳道 JR俊徳道 高井田中央 高井田 吹田 淡路 太子橋今市 守口市 衣摺加美北'.split(' '));
exports.XFER={
'大阪・梅田':'O-A 3 O-JF 5 A-JF 5 HK-HT 1 HK-HC 1 HT-HC 1 O-JH 9 A-JH 9 O-M 5 A-M 5 O-T 7 A-T 7 O-Y 8 A-Y 8 O-HK 6 O-HT 6 O-HC 6 A-HK 6 A-HT 6 A-HC 6 O-HA 5 A-HA 5 JF-JH 11 JF-M 9 JF-T 11 JF-Y 10 JF-HK 8 JF-HT 8 JF-HC 8 JF-HA 8 M-T 6 M-Y 7 M-HK 4 M-HT 4 M-HC 4 M-HA 4 M-JH 8 T-Y 8 T-HK 6 T-HT 6 T-HC 6 T-HA 5 T-JH 5 Y-HK 10 Y-HT 10 Y-HC 10 Y-HA 4 Y-JH 4 HK-HA 7 HT-HA 7 HC-HA 7 HK-JH 10 HT-JH 10 HC-JH 10 HA-JH 6',
'難波':'M-Y 4 M-S 3 Y-S 3 KA-HN 1 NK-NY 2 M-KA 4 M-HN 4 Y-KA 4 Y-HN 4 S-KA 3 S-HN 3 M-NK 4 M-NY 4 Y-NK 8 Y-NY 8 S-NK 6 S-NY 6 KA-NK 6 KA-NY 6 HN-NK 6 HN-NY 6 Q-M 8 Q-Y 4 Q-S 6 Q-KA 6 Q-HN 6 Q-NK 11 Q-NY 11',
'天王寺':'O-Q 2 O-R 4 Q-R 4 O-M 4 O-KF 4 Q-M 4 Q-KF 4 R-M 4 R-KF 4 O-T 5 O-HU 5 Q-T 5 Q-HU 5 R-T 5 R-HU 5 M-T 4 M-KF 5 T-KF 5 HU-KF 3 HU-M 5 HU-T 4',
'新今宮':'O-Q 1 NK-NY 2 O-NK 3 O-NY 3 Q-NK 3 Q-NY 3 O-M 4 Q-M 4 O-K 5 Q-K 5 NK-M 5 NY-M 5 NK-K 6 NY-K 6 M-K 3 HB-O 3 HB-Q 3 HB-NK 3 HB-NY 3 HB-M 3 HB-K 4',
'心斎橋':'M-N 2 M-Y 5 N-Y 3',
'本町':'M-C 3 M-Y 4 C-Y 2',
'堺筋本町':'K-C 2',
'谷町九丁目':'T-S 3 T-KA 5 S-KA 5 KA-KD 3 T-KD 6 S-KD 6',
'日本橋':'K-S 2 K-KA 3 S-KA 3',
'南森町':'T-K 3 T-JH 4 K-JH 4',
'新大阪':'A-JF 3 A-M 5 JF-M 5',
'ドーム前':'HN-N 5',
'桜川':'S-HN 3 S-SM 3 HN-SM 4',
'西中島南方':'HC-M 4',
'野田阪神':'S-HA 3 S-JH 3 HA-JH 5',
'淡路':'JF-HC 5 JF-HS 5 HC-HS 1',
'関目':'KH-I 4',
'野江':'KH-JF 3',
'鶴橋':'KA-KD 1 O-KA 2 O-KD 2 O-S 5 KA-S 5 KD-S 5',
'布施':'KA-KD 3',
'河内永和':'KA-JF 3',
'俊徳道':'KD-JF 3',
'今宮':'O-Q 3',
'京橋':'JH-GD 1 O-JH 3 O-GD 3 O-KH 4 JH-KH 4 GD-KH 4 O-N 6 JH-N 5 GD-N 5 KH-N 6',
'鴫野':'JF-GD 2 JF-I 5 GD-I 5',
'放出':'JF-GD 1',
'久宝寺':'JF-Q 1',
'尼崎':'A-JH 1',
'尼崎(阪神)':'HA-HN 1',
'大物':'HA-HN 1',
'十三':'HK-HT 2 HK-HC 3 HT-HC 2',
'中津(阪急)':'HK-HT 1',
'今里(近鉄)':'KA-KD 1',
'天下茶屋':'NK-NY 2 NK-K 4 NY-K 4',
'岸里玉出':'NK-NY 3 NY-SM 2 NK-SM 4',
'長居':'R-M 4',
'住吉':'HU-HB 1 HB-NK 3 HU-NK 4',
'阿倍野':'HU-T 4',
'大国町':'M-Y 1',
'弁天町':'O-C 4',
'西九条':'O-P 2 O-HN 4 P-HN 4',
'九条':'C-HN 3',
'森ノ宮':'O-C 4 O-N 5 C-N 4',
'玉造':'O-N 5',
'天満橋':'KH-KN 2 T-KH 3 T-KN 3',
'天神橋筋六丁目':'T-K 4 K-HS 1 T-HS 4',
'阿波座':'C-S 4',
'西長堀':'S-N 3',
'長堀橋':'K-N 3',
'谷町六丁目':'T-N 3',
'谷町四丁目':'T-C 3',
'緑橋':'C-I 3',
'蒲生四丁目':'N-I 3',
'太子橋今市':'T-I 4',
'今里':'S-I 3',
'大正':'O-N 5',
'住之江公園':'Y-NT 4',
'コスモスクエア':'C-NT 3',
};
exports.WALK=`扇町 天満 4
新福島 福島 3
新福島 福島(阪神) 3
福島 福島(阪神) 4
淀屋橋 大江橋 5
淀屋橋 肥後橋 7
北浜 なにわ橋 5
肥後橋 渡辺橋 5
中津 中津(阪急) 8
大阪城公園 大阪ビジネスパーク 9
美章園 河堀口 8
北田辺 田辺 8
昭和町 文の里 5
鶴ケ丘 西田辺 9
今川 駒川中野 8
針中野 駒川中野 7
我孫子町 あびこ 9
千林 千林大宮 9
関目 関目高殿 6
野江 野江内代 10
今里 今里(近鉄) 11
野田 野田阪神 9
千船 御幣島 10
芦原橋 芦原町 5
今宮 大国町 8
今宮戎 恵美須町 6
今宮戎 大国町 7
岸里 天下茶屋 6
岸里 西天下茶屋 9
玉出 岸里玉出 8
玉出 東玉出 8
天神ノ森 岸里玉出 5
粉浜 東粉浜 5
帝塚山 帝塚山三丁目 5
住吉東 神ノ木 7
心斎橋 西大橋 7
松屋町 長堀橋 8
ドーム前 大正 11
東淀川 新大阪 11
上新庄 瑞光四丁目 9`.split('\n').map(x=>{const a=x.split(' ');return[a[0],a[1],+a[2],a[3]]});
exports.BASE=['O','A'];exports.FASTL=[];

// 2027-01-02 乗り換え時間の見直し（有名な乗り換えの個別修正）。数値は駅の構造からの目安。
const XFER20270102={
'本町':'M-Y 7', // 御堂筋線⇔四つ橋線は約400m離れている
'淡路':'JF-HC 6 JF-HS 6', // JR淡路⇔阪急淡路は改札間約450m
};
for(const n in XFER20270102)exports.XFER[n]=((exports.XFER[n]||'')+' '+XFER20270102[n]).trim();

// 2027-01-02 乗り換え時間の追加見直し（未設定デフォルト4分の残り5組＋有名な長い乗り換え）。
// 数値は実測・公式調査・駅の構造からの目安で、乗換案内サービスの転載ではない。待ち時間は入れない。
const XFER20270102b={
'野田':'O-S 4', // 千日前線・玉川駅との乗り換え。4分妥当
'高井田中央':'JF-C 4', // 中央線・高井田駅の真上。上下移動が大きい
'北浜':'K-KH 4', // 連絡通路約100m
'淀屋橋':'M-KH 3', // 連絡通路が短く北浜より近い
'恵美須町':'K-HB 5', // 阪堺ホーム移設で遠くなった
'難波':'M-Y 5', // 御堂筋線⇔四つ橋線は約250m
'京橋':'KH-N 8', // 京阪⇔長堀鶴見緑地線は改札間358m（大阪市調査）
'大阪・梅田':'O-HK 5 O-HT 5 O-HC 5 O-HA 4',
'天王寺':'O-KF 5 Q-KF 5 R-KF 5', // JR⇔近鉄大阪阿部野橋
};
for(const n in XFER20270102b)exports.XFER[n]=((exports.XFER[n]||'')+' '+XFER20270102b[n]).trim();
exports.LOOP=[['O','新今宮','天王寺']]; // 大阪環状線は環状。地図の辺を閉じる
