// 路線・乗り換え・徒歩の設定。ここを直したら build.js を流し直す
// [id, 表示名, 短い名前, 記号, 色, 元データの路線ID...]（先頭の路線の駅順を、駅えらびの並びに使う）
exports.LINES=[
['JY','山手線','山手','JY','#80C241','JR-East.Yamanote'],
['JK','京浜東北線','京浜東北','JK','#00A7DB','JR-East.KeihinTohokuNegishi'],
['JC','中央線快速','中央快速','JC','#F15A22','JR-East.ChuoRapid'],
['JB','中央・総武線各停','総武各停','JB','#F2C500','JR-East.ChuoSobuLocal'],
['JT','上野東京ライン・東海道線','上野東京L','JT','#F68B1E','JR-East.Takasaki','JR-East.Utsunomiya','JR-East.Tokaido'],
['JJ','常磐線快速','常磐快速','JJ','#00A65D','JR-East.JobanRapid','JR-East.Joban'],
['JL','常磐線各停','常磐各停','JL','#868587','JR-East.JobanLocal'],
['JO','横須賀・総武線快速','横須賀総武','JO','#0067C0','JR-East.Yokosuka','JR-East.SobuRapid'],
['JE','京葉線','京葉','JE','#C9242F','JR-East.Keiyo','JR-East.KeiyoFutamataBranch'],
['JA','埼京線','埼京','JA','#00AC9A','JR-East.SaikyoKawagoe','JR-East.SotetsuDirect'],
['JS','湘南新宿ライン','湘南新宿','JS','#E21F26','JR-East.ShonanShinjuku','JR-East.OsakiBranch'],
['JN','南武線','南武','JN','#E0B000','JR-East.Nambu'],
['R','りんかい線','りんかい','R','#00418E','TWR.Rinkai'],
['G','銀座線','銀座','G','#FF9500','TokyoMetro.Ginza'],
['M','丸ノ内線','丸ノ内','M','#F62E36','TokyoMetro.Marunouchi','TokyoMetro.MarunouchiBranch'],
['H','日比谷線','日比谷','H','#A3A39B','TokyoMetro.Hibiya'],
['T','東西線','東西','T','#009BBF','TokyoMetro.Tozai'],
['C','千代田線','千代田','C','#00A574','TokyoMetro.Chiyoda'],
['Y','有楽町線','有楽町','Y','#B89A5E','TokyoMetro.Yurakucho'],
['Z','半蔵門線','半蔵門','Z','#8F76D6','TokyoMetro.Hanzomon'],
['N','南北線','南北','N','#00AC9B','TokyoMetro.Namboku'],
['F','副都心線','副都心','F','#9C5E31','TokyoMetro.Fukutoshin'],
['A','都営浅草線','浅草','A','#E85298','Toei.Asakusa'],
['I','都営三田線','三田','I','#0079C2','Toei.Mita'],
['S','都営新宿線','都営新宿','S','#8FA80F','Toei.Shinjuku'],
['E','都営大江戸線','大江戸','E','#B6007A','Toei.Oedo'],
['NT','日暮里・舎人ライナー','舎人L','NT','#5A8F29','Toei.NipporiToneri'],
['SA','都電荒川線','都電','SA','#E0679B','Toei.Arakawa'],
['KO','京王線','京王','KO','#DD0077','Keio.Keio'],
['KN','京王新線','京王新','KN','#DD0077','Keio.KeioNew'],
['IN','京王井の頭線','井の頭','IN','#2A3FA0','Keio.Inokashira'],
['KK','京急本線・空港線','京急','KK','#0095C8','Keikyu.Main','Keikyu.Airport'],
['KS','京成本線','京成','KS','#1D50A2','Keisei.Main','Keisei.NaritaSkyAccess'],
['KO2','京成押上線','京成押上','KS','#1D50A2','Keisei.Oshiage'],
['KM','京成金町線','京成金町','KS','#1D50A2','Keisei.Kanamachi'],
['HS','北総線','北総','HS','#00A9CE','Hokuso.Hokuso'],
['TS','東武スカイツリーライン','東武スカイ','TS','#0F6CC3','Tobu.TobuSkytree','Tobu.TobuSkytreeBranch'],
['TK','東武亀戸線','東武亀戸','TS','#0F6CC3','Tobu.Kameido'],
['TD','東武大師線','東武大師','TS','#0F6CC3','Tobu.Daishi'],
['TJ','東武東上線','東上','TJ','#004098','Tobu.Tojo'],
['SI','西武池袋線','西武池袋','SI','#EF7A00','Seibu.Ikebukuro','Seibu.Toshima'],
['SY','西武有楽町線','西武有楽町','SI','#EF7A00','Seibu.SeibuYurakucho'],
['SS','西武新宿線','西武新宿','SS','#0099CC','Seibu.Shinjuku'],
['OH','小田急線','小田急','OH','#1E82C8','Odakyu.Odawara'],
['DT','東急田園都市線','田園都市','DT','#20A288','Tokyu.DenEnToshi'],
['TY','東急東横線','東横','TY','#DA0442','Tokyu.Toyoko'],
['MG','東急目黒線','目黒','MG','#009CD2','Tokyu.Meguro'],
['OM','東急大井町線','大井町','OM','#F18C43','Tokyu.Oimachi'],
['IK','東急池上線','池上','IK','#D9669A','Tokyu.Ikegami'],
['TM','東急多摩川線','東急多摩川','TM','#AE0378','Tokyu.TokyuTamagawa'],
['SG','東急世田谷線','世田谷','SG','#D9A900','Tokyu.Setagaya'],
['SR','埼玉高速鉄道','埼玉高速','SR','#2351A5','SaitamaRailway.SaitamaRailway'],
['TX','つくばエクスプレス','TX','TX','#2A2F8F','MIR.TsukubaExpress'],
['U','ゆりかもめ','ゆりかもめ','U','#1662B8','Yurikamome.Yurikamome'],
['MO','東京モノレール','モノレール','MO','#00559E','TokyoMonorail.HanedaAirport'],
];
// 走っている列車のつながり（直通）をたどるためだけに読む路線
exports.EXTRA=['JR-East.YamanoteFreight','JR-East.TokaidoFreight','Seibu.S-Fukutoshin','Seibu.S-Yurakucho','Keio.Sagamihara','Keio.Takao','JR-East.KeiyoKoyaBranch'];
// 乗車券のほかに料金がいる列車
exports.PAID=/^(JR-East|JR-Central|Odakyu|OdakyuHakone|Seibu|Tobu|TokyoMetro)\.(LimitedExpress|Liner)$|Liner|LINER|liner|Wing|S-TRAIN|SL-/;
exports.FREE=/F-Liner/;
// 同じホームや線路を使い、先に来たほうに乗れる区間 [路線, 路線..., [駅...]]
exports.SHARE=[
[['JY','JK'],'田端 西日暮里 日暮里 鶯谷 上野 御徒町 秋葉原 神田 東京 有楽町 新橋 浜松町 田町 高輪ゲートウェイ 品川'],
[['N','I'],'目黒 白金台 白金高輪 不動前 武蔵小山 西小山 洗足 大岡山 奥沢 田園調布 多摩川 武蔵小杉'],
[['Y','F'],'小竹向原 氷川台 平和台 地下鉄赤塚 地下鉄成増 和光市'],
[['TY','MG'],'田園調布 多摩川 武蔵小杉'],
[['JA','JS'],'大崎 恵比寿 渋谷 新宿 池袋'],
[['JO','JS','JA'],'西大井 武蔵小杉'],
[['JT','JJ'],'品川 新橋 東京 上野'],
[['OM','DT'],'二子玉川 溝の口'],
[['KS','KO2'],'青砥 京成高砂'],
];
// 駅のまとまりから切りはなす路線（新宿西口は、新宿とは別の駅として扱う）
exports.SPLIT=['Toei.Oedo.ShinjukuNishiguchi'];
// 乗り換えの目安（分）。書いていない組は、別の場所なら4分、同じ場所なら2分
exports.XFER={
'渋谷':'G-F 8 G-TY 8 G-Z 6 G-DT 6 G-JY 4 G-JA 5 G-JS 5 G-IN 3 JY-F 6 JY-TY 6 JA-F 6 JA-TY 6 JS-F 6 JS-TY 6 JY-Z 5 JY-DT 5 JA-Z 6 JA-DT 6 JS-Z 6 JS-DT 6 IN-JY 5 IN-JA 6 IN-JS 6 IN-F 9 IN-TY 9 IN-Z 7 IN-DT 7 F-Z 4 F-DT 4 TY-Z 4 TY-DT 4 JY-JA 2',
'新宿':'OH-JY 4 OH-JC 4 OH-JB 4 OH-JA 4 OH-JS 4 E-JY 7 E-JC 7 E-JB 7 E-JA 6 E-JS 6 KN-JY 6 KN-JC 6 KN-JB 6 KN-JA 5 KN-JS 5 S-JY 6 S-JC 6 S-JB 6 S-JA 5 S-JS 5 KO-JY 4 M-JY 5 M-JC 5 M-JB 5 M-JA 6 M-JS 6 OH-KO 3 OH-KN 5 OH-S 5 OH-E 6 OH-M 5 E-S 4 E-KN 4 E-KO 6 E-M 10 S-KO 4 KN-KO 4 S-M 8 KN-M 8 KO-M 6 S-KN 1',
'池袋':'JY-Y 6 JA-Y 6 JS-Y 6 JY-F 7 JA-F 7 JS-F 7 TJ-Y 4 TJ-M 5 TJ-F 4 SI-Y 6 SI-M 5 SI-F 9 Y-M 5 Y-F 5 M-F 8',
'東京':'JY-M 5 JK-M 5 JC-M 5 JT-M 5 JJ-M 5 JY-JO 8 JK-JO 8 JC-JO 9 JT-JO 7 JJ-JO 7 JY-JE 11 JK-JE 11 JC-JE 13 JT-JE 10 JJ-JE 10 M-JO 5 M-JE 14 JO-JE 13 JC-JY 3 JC-JK 3 JC-JT 4 JC-JJ 4',
'上野':'JY-H 5 JK-H 5 JT-H 5 JJ-H 5 JY-KS 6 JK-KS 6 JT-KS 6 JJ-KS 6 H-G 3 H-KS 6 G-KS 6',
'御徒町':'JY-G 3 JK-G 3 G-E 2 G-H 6 E-H 3',
'秋葉原':'JB-JY 3 JB-JK 3 JB-TX 6 JY-TX 5 JK-TX 5 JB-H 4 JY-H 5 JK-H 5 TX-H 6 JB-S 7 JY-S 7 JK-S 7 TX-S 10 H-S 5',
'有楽町':'JY-Y 3 JK-Y 3 JY-I 7 JK-I 7 JY-C 8 JK-C 8 JY-H 5 JK-H 5 Y-I 5 Y-C 7 Y-H 4 I-C 3',
'新橋':'U-G 6 U-JO 6 U-A 5 G-JO 5',
'浜松町':'JY-A 5 JK-A 5 JY-E 6 JK-E 6 MO-A 6 MO-E 7 A-E 3',
'田町':'JY-A 5 JK-A 5 JY-I 7 JK-I 7 A-I 5',
'高輪ゲートウェイ':'JY-A 7 JK-A 7 JY-KK 7 JK-KK 7',
'四ツ谷':'JC-M 3 JB-M 3 JC-N 5 JB-N 5',
'飯田橋':'JB-Y 5 JB-N 5 JB-E 7 Y-N 2 Y-T 5 N-T 5 Y-E 7 N-E 7 T-E 8',
'市ケ谷':'JB-S 5 N-Y 2 N-S 3 Y-S 3',
'大井町':'JK-OM 3 JK-R 5 OM-R 5',
'北千住':'JJ-C 5 TX-TS 5 TX-H 5 TX-C 5 TS-C 4 H-C 4 TS-H 2',
'武蔵小杉':'JO-JN 7 JS-JN 7 JA-JN 7 JO-TY 9 JS-TY 9 JA-TY 9 JO-MG 9 JS-MG 9 JA-MG 9',
'新日本橋':'JO-G 7 JO-Z 4 G-Z 5','馬喰町':'JO-A 7','板橋':'JA-I 6','国際展示場':'R-U 5','天王洲アイル':'R-MO 5',
'表参道':'C-G 3 C-Z 3 G-Z 1','青山一丁目':'G-E 3 Z-E 3 G-Z 2',
'永田町':'Y-M 8 Y-G 8 N-Z 3 N-M 6 N-G 6 Z-M 5 Z-G 5 M-G 1',
'国会議事堂前':'M-N 7 M-G 8 C-N 5 C-G 6 N-G 3','虎ノ門':'G-H 6',
'銀座':'M-H 3 M-G 3 H-G 3 M-Y 9 H-Y 9 G-Y 6','日本橋':'G-T 3 T-A 3','浅草':'TS-G 3 TS-A 5',
'中野坂上':'M-E 3','新宿三丁目':'M-S 2 F-S 3','霞ケ関':'M-H 3 M-C 5 H-C 3',
'大手町':'Z-T 3 Z-I 3 M-C 6 M-I 6 T-I 5 C-I 5','淡路町':'M-S 2 M-C 5 S-C 3','本郷三丁目':'M-E 5',
'後楽園':'M-N 5 M-E 7 M-I 6 N-E 5 E-I 3','六本木':'H-E 5','築地':'H-Y 5','人形町':'A-H 2 A-Z 7 H-Z 8','三ノ輪':'H-SA 5',
'九段下':'Z-S 1','門前仲町':'T-E 3','豊洲':'Y-U 5','神保町':'Z-S 2 Z-I 3 S-I 3','清澄白河':'E-Z 3','住吉':'S-Z 2',
'押上':'A-KO2 1 Z-TS 1','中延':'A-OM 4','戸越':'A-IK 5','蔵前':'A-E 8','森下':'S-E 3','新御徒町':'E-TX 3','中井':'E-SS 5',
'熊野前':'NT-SA 3','明大前':'KO-IN 2','下高井戸':'KO-SG 2','天空橋':'KK-MO 3','羽田空港第3ターミナル':'KK-MO 3',
'京成高砂':'KM-KS 3 KM-HS 3 KS-HS 1','三軒茶屋':'DT-SG 5','自由が丘':'TY-OM 2','多摩川':'TY-TM 3 MG-TM 3 TY-MG 1','旗の台':'OM-IK 3',
'五反田':'JY-IK 3','原宿':'JY-F 5 C-F 3','代々木':'JY-E 5 JB-E 5 JY-JB 1','高田馬場':'JY-SS 3','大塚':'JY-SA 3',
'西日暮里':'NT-C 5 JY-C 3 JK-C 3','日暮里':'KS-JJ 3 KS-JY 3 KS-JK 3 JJ-JY 2 JJ-JK 2','両国':'JB-E 7','水道橋':'JB-I 5','蒲田':'JK-IK 3 JK-TM 3 IK-TM 1',
'御茶ノ水':'JC-JB 1','中野':'JB-T 1 JC-T 2','代々木上原':'OH-C 1','綾瀬':'C-JL 1','小竹向原':'Y-F 1 Y-SY 1 F-SY 1','白金高輪':'N-I 1','目黒':'N-I 1 N-MG 1 I-MG 1','白金台':'N-I 1',
'田園調布':'TY-MG 1','大岡山':'MG-OM 1','青砥':'KS-KO2 1','笹塚':'KO-KN 1','泉岳寺':'A-KK 1','二子玉川':'DT-OM 1','赤羽岩淵':'N-SR 1','中目黒':'H-TY 1','曳舟':'TS-TK 2',
};
// 田端〜品川の山手線と京浜東北線は同じホーム（1分）
for(const s of '田端 西日暮里 日暮里 鶯谷 上野 御徒町 秋葉原 神田 東京 有楽町 新橋 浜松町 田町 高輪ゲートウェイ 品川'.split(' '))exports.XFER[s]=(exports.XFER[s]||'')+' JY-JK 1';
// 歩いて乗り換えられる、となりの駅（ホームからホームまでの目安・分）。「JE:15」は、その路線だけ15分
exports.WALK=`御茶ノ水 淡路町 5
東京 大手町 8 JE:15
西武新宿 新宿 9
西武新宿 新宿西口 7
新宿 新宿西口 5
有楽町 銀座 6
銀座 東銀座 5
東京 有楽町 14 JE:8
浅草 浅草(TX) 9
大崎 大崎広小路 8
曳舟 京成曳舟 7
代々木公園 代々木八幡 4
千駄ケ谷 国立競技場 4
品川シーサイド 青物横丁 9
立会川 大井競馬場前 12
東京テレポート 青海 5
東京テレポート お台場海浜公園 8
京急蒲田 蒲田 13
三河島 新三河島 7
赤羽 赤羽岩淵 10
十条 東十条 11
上中里 西ケ原 9
新大久保 大久保 6
江古田 新江古田 9
江古田 新桜台 7
東長崎 落合南長崎 10
越中島 門前仲町 10
御徒町 湯島 6
内幸町 新橋 7
新橋 汐留 6
下赤塚 地下鉄赤塚 5
成増 地下鉄成増 6
尾久 荒川車庫前 7
宝町 京橋 5
南新宿 代々木 5
早稲田 早稲田(都電) 9`.split('\n').map(x=>{const a=x.split(' ');return[a[0],a[1],+a[2],a[3]]});
// 23区の西のはしより先（東京都だが市部）。ここより西の駅は、出発にも到着にもしない
exports.OUTSIDE=new Set('吉祥寺 三鷹 武蔵境 東小金井 武蔵小金井 仙川 つつじヶ丘 柴崎 国領 布田 調布 西調布 飛田給 武蔵野台 多磨霊園 三鷹台 井の頭公園 保谷 ひばりヶ丘 東久留米 清瀬 東伏見 西武柳沢 田無 花小金井 狛江 和泉多摩川 矢野口 稲城長沼 京王多摩川 稲城 京王よみうりランド'.split(' '));
// 23区の外でも、乗り換えに使える駅
exports.BEYOND=new Set('武蔵小杉 川崎 和光市 吉祥寺 溝の口 武蔵溝ノ口 市川 松戸 西船橋 本八幡 京成八幡 三鷹'.split(' '));

// 2027-01-02 乗り換え時間の見直し（有名な乗り換えの個別修正＋未設定だった組の棚卸し）。
// 数値は実測記事・駅の構造（同一ホーム/別改札/深層）からの目安で、乗換案内サービスの転載ではない。
// 待ち時間は入れない（従来どおり）。ここに書いた組は上の設定より優先する。
const XFER20270102={
'九段下':'T-Z 2 T-S 3', // 東西線⇔半蔵門線は近く、未設定4分は長すぎた
'大手町':'Z-T 6 Z-I 6 M-T 5 M-Z 6 M-I 8 T-C 5 C-Z 5 T-I 6 C-I 6', // 地下の連絡が長いことで知られる
'永田町':'Y-Z 6 Y-N 6 N-M 7 N-G 7 Z-M 6 Z-G 6', // 南北線・有楽町線は離れている（ホーム間約610m）
'池袋':'M-F 4 SI-F 5 JY-F 5 JA-F 5 JS-F 5 JY-TJ 5 JA-TJ 5 JS-TJ 5 TJ-SI 8', // 副都心線は実測約3〜5分。東上線⇔西武線は東西横断
'新橋':'JY-JO 5 JT-JO 5 JJ-JO 5 JO-G 5 JO-A 5 G-A 3',
'上野':'JY-G 5 JK-G 5 JT-G 5 JJ-G 5',
'恵比寿':'JY-H 5 JA-H 5 JS-H 5',
'日暮里':'JY-NT 5 JJ-NT 5 NT-KS 5',
'北千住':'JJ-H 5 JJ-TS 5 JJ-TX 6',
'押上':'KO2-TS 3',
'南千住':'JJ-H 5 JJ-TX 5 H-TX 5',
'新木場':'JE-Y 5 R-Y 5',
'五反田':'JY-A 5 A-IK 5',
'高田馬場':'JY-T 5 T-SS 5',
'東京':'JC-JT 3 JC-JJ 3',
'浜松町':'JY-MO 5 JK-MO 5',
'吉祥寺':'JC-IN 5 JB-IN 5',
'錦糸町':'JB-Z 5 JO-Z 5',
'市ケ谷':'JB-Y 5 JB-N 5',
'馬喰町':'JO-S 5 A-S 5',
'武蔵小杉':'JN-TY 6 JN-MG 6',
'練馬':'E-SI 5 E-SY 5',
'原宿':'JY-C 5','巣鴨':'JY-I 5','駒込':'JY-N 5','西日暮里':'JY-NT 5','四ツ谷':'M-N 5',
'飯田橋':'JB-T 6','東中野':'JB-E 5','八丁堀':'JE-H 5','国会議事堂前':'M-C 5',
'日本橋':'G-A 3','浅草':'G-A 5','新宿三丁目':'M-F 5','後楽園':'N-I 5','東銀座':'H-A 3',
'茅場町':'H-T 3','月島':'Y-E 5','麻布十番':'N-E 5','東新宿':'F-E 5','下北沢':'IN-OH 3',
'羽田空港第1ターミナル':'KK-MO 3',
};
for(const n in XFER20270102)exports.XFER[n]=((exports.XFER[n]||'')+' '+XFER20270102[n]).trim();
// 徒歩接続の追加（ホームからホームまでの目安）
exports.WALK.push(['六本木','六本木一丁目',7],['築地','築地市場',7]);
// 2027-01-03 X指摘「押上〜とうきょうスカイツリーの徒歩連絡はないのでしょうか？」への対応。
// 両駅は隣接し運賃計算上は同一駅扱い。直線約370m、ホーム間徒歩は7分が目安（曳舟〜京成曳舟7分と同程度）
exports.WALK.push(['押上','とうきょうスカイツリー',7]);

// 2027-01-02 乗り換え時間の追加見直し（未設定デフォルト4分の残り65組を全て個別設定）。
// 数値は実測記事・駅の構造（同一ホーム/別改札/深層/改札外）からの目安で、乗換案内サービスの転載ではない。
// 4分と書いた組は、確認のうえ4分が妥当と判断した組。待ち時間は入れない。
const XFER20270102b={
'目黒':'JY-N 4 JY-I 4 JY-MG 4', // JR地上⇔地下線は3〜5分
'新宿':'JC-KO 5 JB-KO 6 JA-KO 4 JS-KO 4', // 京王地下⇔JR。総武各停は東寄りで遠い
'池袋':'JY-M 3 JY-SI 3 JA-M 3 JS-M 3 JA-SI 4 JS-SI 4', // JR⇔丸ノ内線・西武線は実測2分前後
'御徒町':'JY-H 6 JY-E 5', // 仲御徒町・上野御徒町は地下通路経由
'神田':'JY-G 4 JK-G 4 JC-G 4',
'有楽町':'H-C 3 H-I 6', // 日比谷線⇔三田線は千代田線ホームを縦断する
'新橋':'JY-G 5 JY-A 5 JY-U 5 JT-G 5 JT-A 5 JT-U 5 JJ-G 5 JJ-A 5 JJ-U 5', // JR⇔地下線・ゆりかもめは5〜6分目安
'品川':'JY-KK 3 JK-KK 3 JT-KK 3 JJ-KK 3 JO-KK 4', // JR⇔京急は実測2分前後
'御茶ノ水':'JC-M 5 JB-M 5', // お茶の水橋を渡る改札外乗り換え
'荻窪':'JC-M 3 JB-M 3',
'西船橋':'JB-JE 4 JE-T 5',
'本八幡':'JB-S 5 JB-KS 6 S-KS 5', // 都営は地下3階、京成八幡は屋外経由
'亀戸':'JB-TK 3','浅草橋':'JB-A 4',
'王子':'JK-N 5 JK-SA 3 N-SA 5',
'金町':'JL-KM 4','新木場':'JE-R 3',
'武蔵溝ノ口':'JN-DT 3 JN-OM 3', // 改札間約90m
'町屋':'C-SA 4 C-KS 5 SA-KS 4',
'東池袋':'Y-SA 3',
'押上':'Z-A 4 Z-KO2 4 A-TS 4', // B1ホーム⇔B3ホーム。実測2分強＋平均位置
'雑司が谷':'F-SA 5', // 鬼子母神前停留場。副都心線は地下約34m
'西巣鴨':'I-SA 6', // 新庚申塚停留場まで約250m
'汐留':'E-U 6','京成関屋':'KS-TS 3','豪徳寺':'OH-SG 3','豊島園':'E-SI 4',
'川崎':'JK-JN 4 JT-JN 4', // 横浜側の設定とそろえる
'大崎':'JY-R 3 JA-R 3 JS-R 3',
'赤羽':'JK-JA 3 JT-JA 3',
};
for(const n in XFER20270102b)exports.XFER[n]=((exports.XFER[n]||'')+' '+XFER20270102b[n]).trim();

// 2027-01-02 フォーム指摘への対応。品川の横須賀線ホームは地下深く、
// JR在来線ホームからの乗り換えは2分では無理（高輪ゲートウェイ→品川乗り換え→錦糸町が最速になっていた）。
const XFER20270102c={
'品川':'JY-JO 6 JK-JO 6 JT-JO 6 JJ-JO 6',
};
for(const n in XFER20270102c)exports.XFER[n]=((exports.XFER[n]||'')+' '+XFER20270102c[n]).trim();
