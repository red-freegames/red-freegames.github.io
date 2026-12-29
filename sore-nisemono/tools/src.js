// 問題ごとの出典：[文, リンク]。build.js が使う。素材を差し替えたら、ここも直す
const W=f=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f.replace(/ /g,'_')).replace(/%2C/g,',');
const art=(o,f)=>[`${o}／画像 Wikimedia Commons`,W(f)],met=n=>['メトロポリタン美術館 Open Access','https://www.metmuseum.org/art/collection/search/'+n];
const gsi=p=>['国土地理院「地図記号」をもとに作図','https://www.gsi.go.jp/KIDS/'+p],road=['国土交通省「道路標識一覧」をもとに作図','https://www.mlit.go.jp/road/sign/sign/douro/ichiran.pdf'];
const ne=['Natural Earth の地図データをもとに作図','https://www.naturalearthdata.com/'],nm=['このゲームのための作図（音符の形は Noto Music）','https://fonts.google.com/noto/specimen/Noto+Music'],own=['このゲームのための作図',''];
const LG=['Gil Barbara「logos」（CC0）／商標は各社のもの','https://github.com/gilbarbara/logos'],SI=['Simple Icons（CC0）／商標は各社のもの','https://simpleicons.org/'];
const ID={
mona:art('ルーヴル美術館 所蔵','Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg'),
pearl:art('マウリッツハイス美術館 所蔵','1665 Girl with a Pearl Earring.jpg'),
starry:art('ニューヨーク近代美術館 所蔵','Van Gogh - Starry Night - Google Art Project.jpg'),
scream:art('ノルウェー国立美術館 所蔵','Edvard Munch, 1893, The Scream, oil, tempera and pastel on cardboard, 91 x 73 cm, National Gallery of Norway.jpg'),
jatte:art('シカゴ美術館 所蔵','A Sunday on La Grande Jatte, Georges Seurat, 1884.jpg'),
mikaeri:art('東京国立博物館 所蔵','Beauty looking back.jpg'),
parasol:art('ワシントン・ナショナル・ギャラリー 所蔵','Claude Monet - Woman with a Parasol - Madame Monet and Her Son - Google Art Project.jpg'),
gothic:art('シカゴ美術館 所蔵','Grant Wood - American Gothic - Google Art Project.jpg'),
milk:art('アムステルダム国立美術館 所蔵','Johannes Vermeer - Het melkmeisje - Google Art Project.jpg'),
sunf:art('ノイエ・ピナコテーク 所蔵','Vincent Willem van Gogh 128.jpg'),
ochibo:art('オルセー美術館 所蔵','Jean-François Millet - Gleaners - Google Art Project 2.jpg'),
fujin:art('建仁寺 所蔵','Fujinraijin-tawaraya.jpg'),
adam:art('システィーナ礼拝堂の天井画','Michelangelo - Creation of Adam (cropped).jpg'),
wave:met(45434),sharaku:met(37358),
napoleon:art('マルメゾン城 所蔵','David - Napoleon crossing the Alps - Malmaison2.jpg'),
supper:art('サンタ・マリア・デッレ・グラツィエ修道院 所蔵','Leonardo da Vinci (1452-1519) - The Last Supper (1495-1498).jpg'),
yatsuhashi:met(39664),suiren:met(437127),jigazo:met(436532),mugi:met(436535),odoriko:met(438817),
beethoven:art('ベートーヴェン・ハウス 所蔵',"Joseph Karl Stieler's Beethoven mit dem Manuskript der Missa solemnis.jpg"),
kiss:art('ベルヴェデーレ宮殿 所蔵','The Kiss - Gustav Klimt - Google Cultural Institute.jpg'),
zabieru:art('神戸市立博物館 所蔵','Franciscus de Xabier.jpg'),chouju:art('高山寺 所蔵','Chouju sumo2.jpg'),
toon:nm,do:nm,heon:nm,houi:own,
keisatsu:gsi('map-sign-tizukigou-2022keisatusho.htm'),shoubou:gsi('map-sign-tizukigou-2022-shoubousho.htm'),cha:gsi('map-sign-tizukigou-2022-tyabatake.htm'),ta:gsi('map-sign-tizukigou-2022-ta.htm'),
noentry:road,nopark:road,stop:['道路標識「一時停止」／画像 Wikimedia Commons',W('Japan road sign 330-A.svg')],exit:['国際規格 ISO 7010／画像 Wikimedia Commons',W('ISO 7010 E001.svg')],
shi:['文字の形は Noto Sans JP','https://fonts.google.com/noto/specimen/Noto+Sans+JP']};
const COL=['google','microsoft','mastercard','chrome','tiktok','spotify','slack','instagram','x','facebook'];
module.exports=i=>{const s=ID[i.id]||{map:ne,moji:['文化庁「常用漢字表」／文字の形は Noto Sans JP','https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/kanji/'],logo:COL.includes(i.id)?LG:SI,bio:own,sign:own,text:own}[i.g];if(!s||(i.g==='art'&&!ID[i.id]))throw Error('出典がない '+i.id);return s};
