// 横浜の路線・乗り換え・徒歩の設定（書き方は config-tokyo.js と同じ）。元データは東京と同じ mini-tokyo-3d
exports.CITY='横浜市';exports.BOX=[139.4,139.75,35.28,35.63];
exports.LINES=[
['JK','京浜東北・根岸線','京浜東北根岸','JK','#00A7DB','JR-East.KeihinTohokuNegishi'],
['JT','東海道線','東海道','JT','#F68B1E','JR-East.Tokaido'],
['JO','横須賀線','横須賀','JO','#0067C0','JR-East.Yokosuka'],
['JS','湘南新宿ライン','湘南新宿','JS','#E21F26','JR-East.ShonanShinjuku'],
['JH','横浜線','横浜線','JH','#7FC342','JR-East.Yokohama'],
['JN','南武線','南武','JN','#E0B000','JR-East.Nambu'],
['JI','鶴見線','鶴見線','JI','#D9B400','JR-East.Tsurumi','JR-East.TsurumiUmiShibauraBranch','JR-East.TsurumiOkawaBranch'],
['JA','相鉄・JR直通線','相鉄JR直通','JA','#00AC9A','JR-East.SotetsuDirect'],
['KK','京急本線・逗子線','京急','KK','#0095C8','Keikyu.Main','Keikyu.Zushi'],
['TY','東急東横線','東横','TY','#DA0442','Tokyu.Toyoko'],
['MM','みなとみらい線','みなとみらい','MM','#1D4F9E','Minatomirai.Minatomirai'],
['MG','東急目黒線','目黒','MG','#009CD2','Tokyu.Meguro'],
['SH','東急新横浜線','東急新横浜','SH','#7A5CA8','Tokyu.TokyuShinYokohama'],
['DT','東急田園都市線','田園都市','DT','#20A288','Tokyu.DenEnToshi'],
['KD','こどもの国線','こどもの国','KD','#3B8FD0','Tokyu.Kodomonokuni'],
['SO','相鉄本線','相鉄','SO','#1B2C6B','Sotetsu.Main'],
['SZ','相鉄いずみ野線','いずみ野','SO','#4A62B5','Sotetsu.Izumino'],
['SS','相鉄新横浜線','相鉄新横浜','SO','#7B4FA0','Sotetsu.SotetsuShinYokohama'],
['B','市営地下鉄ブルーライン','ブルーL','B','#0070C0','YokohamaMunicipal.Blue'],
['GR','市営地下鉄グリーンライン','グリーンL','G','#009B4C','YokohamaMunicipal.Green'],
['SL','金沢シーサイドライン','シーサイド','SL','#B06FA8','YokohamaSeaside.KanazawaSeaside'],
];
exports.EXTRA=['Tokyu.Meguro','JR-East.SaikyoKawagoe','JR-East.Utsunomiya','JR-East.Takasaki'];
exports.PAID=/^(JR-East|JR-Central)\.(LimitedExpress|Liner)$|Liner|LINER|liner|Wing|S-TRAIN|SL-/;
exports.FREE=/F-Liner/;
exports.SHARE=[
[['JO','JS'],'大船 戸塚 東戸塚 保土ケ谷 横浜 新川崎 武蔵小杉'],
[['JK','JH'],'東神奈川 横浜 桜木町 関内 石川町 山手 根岸 磯子 新杉田 洋光台 港南台 本郷台 大船'],
[['TY','MG'],'武蔵小杉 日吉'],
[['SH','SS'],'新横浜'],
];
exports.SPLIT=['YokohamaMunicipal.Blue.Gumyoji','Keikyu.Main.Sugita']; // 杉田（京急）と新杉田（JR・シーサイドライン）は別駅。徒歩10分（WALK）でつなぐ
exports.RENAME=[['YokohamaMunicipal.Blue.Gumyoji','弘明寺(地下鉄)']];
exports.XFER={
'横浜':'JK-JT 3 JK-JO 3 JK-JS 3 JK-JH 1 JT-JO 3 JT-JS 3 JT-JH 3 JO-JS 1 JO-JH 3 JS-JH 3 JK-KK 4 JT-KK 4 JO-KK 5 JS-KK 5 JH-KK 4 JK-TY 6 JT-TY 6 JO-TY 6 JS-TY 6 JH-TY 6 JK-MM 6 JT-MM 6 JO-MM 6 JS-MM 6 JH-MM 6 JK-SO 5 JT-SO 5 JO-SO 4 JS-SO 4 JH-SO 5 JK-B 6 JT-B 6 JO-B 5 JS-B 5 JH-B 6 KK-TY 6 KK-MM 6 KK-SO 6 KK-B 8 TY-MM 1 TY-SO 7 TY-B 7 MM-SO 7 MM-B 7 SO-B 5',
'新横浜':'JH-B 5 JH-SH 6 JH-SS 6 B-SH 4 B-SS 4 SH-SS 1','菊名':'TY-JH 3','東神奈川':'JK-JH 1 JK-KK 5 JH-KK 5','新子安':'JK-KK 4','鶴見':'JK-KK 5 JK-JI 3 JI-KK 6',
'上大岡':'KK-B 4','桜木町':'JK-B 4 JH-B 4 JK-JH 1','関内':'JK-B 5 JH-B 5 JK-JH 1',
'戸塚':'JT-JO 1 JT-JS 1 JO-JS 1 JT-B 5 JO-B 5 JS-B 5','大船':'JK-JT 3 JK-JO 3 JK-JS 3 JT-JO 2 JT-JS 2 JO-JS 1',
'新杉田':'JK-SL 4','金沢八景':'KK-SL 3','あざみ野':'DT-B 4','長津田':'DT-JH 4 DT-KD 3 JH-KD 5','中山':'JH-GR 4','センター南':'B-GR 2','センター北':'B-GR 2',
'日吉':'TY-MG 1 TY-SH 1 MG-SH 1 TY-GR 4 MG-GR 4 SH-GR 4','二俣川':'SO-SZ 1','西谷':'SO-SS 1','湘南台':'SZ-B 4','羽沢横浜国大':'SS-JA 1',
'武蔵小杉':'JO-JN 7 JS-JN 7 JA-JN 7 JO-TY 9 JS-TY 9 JA-TY 9 JO-MG 9 JS-MG 9 JA-MG 9 TY-MG 1 JO-JS 1 JO-JA 1 JS-JA 1','溝の口':'DT-JN 4','川崎':'JK-JT 3 JK-JN 4 JT-JN 4',
};
exports.WALK=`桜木町 馬車道 9
桜木町 日ノ出町 8
桜木町 みなとみらい 12
関内 馬車道 8
関内 日本大通り 9
関内 伊勢佐木長者町 8
石川町 元町・中華街 12
石川町 日本大通り 13
黄金町 阪東橋 7
日ノ出町 伊勢佐木長者町 9
弘明寺 弘明寺(地下鉄) 9
南太田 吉野町 9
新杉田 杉田 10
綱島 新綱島 4
川崎 京急川崎 9
神奈川 反町 9
高島町 戸部 6
平沼橋 戸部 9
新高島 高島町 9`.split('\n').map(x=>{const a=x.split(' ');return[a[0],a[1],+a[2],a[3]]});
exports.OUTSIDE=new Set;
exports.BEYOND=new Set('川崎 京急川崎 武蔵小杉 溝の口 武蔵溝ノ口 大船 湘南台 大和 尻手 新川崎'.split(' '));
exports.BASE=['JK','JH'];exports.FASTL=['JT','JO','JS'];

// 2027-01-02 乗り換え時間の見直し（有名な乗り換えの個別修正＋未設定だった組の棚卸し）。
// 数値は改札間距離・駅の構造からの目安で、乗換案内サービスの転載ではない。
const XFER20270102={
'横浜':'JK-TY 4 JT-TY 4 JO-TY 4 JS-TY 4 JH-TY 4 JK-MM 4 JT-MM 4 JO-MM 4 JS-MM 4 JH-MM 4 KK-TY 5 KK-MM 5 TY-SO 4 MM-SO 4 TY-B 6 MM-B 6 KK-B 7', // 東急は改札間85m、相鉄は174m
'川崎':'JK-KK 7 JT-KK 7 JN-KK 7', // 京急川崎は別駅
'武蔵小杉':'JN-TY 6 JN-MG 6',
};
for(const n in XFER20270102)exports.XFER[n]=((exports.XFER[n]||'')+' '+XFER20270102[n]).trim();

// 2027-01-02 乗り換え時間の追加見直し（新横浜の新横浜線接続など）。
// 新横浜 JR⇔相鉄・東急新横浜線は東急公式案内で徒歩約10分。その他は実測・駅構造からの目安。
// 乗換案内サービスの転載ではない。待ち時間は入れない。
const XFER20270102b={
'新横浜':'JH-SH 10 JH-SS 10 B-SH 6 B-SS 6',
'横浜':'KK-JK 3 KK-JT 3 KK-JO 4 KK-JS 4',
'上大岡':'KK-B 5',
'関内':'JK-B 4',
};
for(const n in XFER20270102b)exports.XFER[n]=((exports.XFER[n]||'')+' '+XFER20270102b[n]).trim();
