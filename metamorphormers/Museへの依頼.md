# メタモルフォーマーズ：Museへの依頼「ファンが喜ぶ生き物の追加と、描き直し」（2027-01-01）

**この1枚だけで作業できます。** 前の依頼書は、これに置きかわりました。

## 0. この作品について（はじめに読む）
- **「メタモルフォーマーズ」**：スマホとパソコンのブラウザで遊ぶ無料ゲーム。生き物の力を得て、人間が変身して戦う。**330種で公開中。** 今回は、変身バトルが好きな人が喜ぶ生き物を17種足して、347種にする。
- **遊びの流れ**：地域をえらぶ → コハクを3回たたいて割る → **元の生き物だけ**が現れる → 長押しで覚醒 → **変身した人間のカード**と決め台詞 → **敵に技を決める絵** → 図鑑に入り、カードをXでシェアできる。
- **1種につき絵は3枚**：カード `<id>.webp`、技 `<id>-2.webp`、生き物だけ `<id>-c.webp`。名前・台詞・枠・星は、ゲームが上から重ねる。
- **珍しさ**：星2ノーマル、3ブロンズ、4シルバー、5ゴールド、6スーパーレア。
- **今回いちばん見せたいもの**：**本物の生き物のすごい能力が、そのまま技になっていること。** 絵を見ただけで「この生き物だから、この技なんだ」と伝わるように。
- **目指すもの**：絵の質がいちばん大事。白黒のペン画に、その生き物の色だけを足す。「強い、こわい、かっこいい」。家族で見られる絵にする。

---

## 1. 作るもの：新しい17種の追加と、描き直し2種（53枚＋データ）
A → B の順に作ってください。**Aの最初の1種 `gengorou`（3枚）ができたら、先に渡してください。**

### A. 新しく足す17種（51枚）
`gengorou`、`nutaunagi`、`aritake`、`geji`、`garagara`、`tsumugi`、`makkou`、`kagimushi`、`kabutogani`、`torakami`、`mouko`、`amenbo`、`sashigame`、`mimicocto`、`samuraiari`、`kamadouma`、`terciopelo`。1種につき、カード・技・生き物だけの3枚。

| # | id | 名前 | 学名 | 地域 | 星 |
|---|---|---|---|---|---|
| 331 | `gengorou` | ゲンゴロウ | Cybister chinensis | jp | 4 |
| 332 | `nutaunagi` | ヌタウナギ | Eptatretus burgeri | ds | 4 |
| 333 | `aritake` | タイワンアリタケ | Ophiocordyceps unilateralis | sa | 5 |
| 334 | `geji` | ゲジ | Thereuonema tuberculata | ci | 4 |
| 335 | `garagara` | ニシダイヤガラガラヘビ | Crotalus atrox | no | 5 |
| 336 | `tsumugi` | ツムギアリ | Oecophylla smaragdina | sa | 4 |
| 337 | `makkou` | マッコウクジラ | Physeter macrocephalus | ds | 5 |
| 338 | `kagimushi` | カギムシ | Euperipatoides rowelli | au | 3 |
| 339 | `kabutogani` | カブトガニ | Tachypleus tridentatus | jp | 5 |
| 340 | `torakami` | ムネマダラトラカミキリ | Xylotrechus grayii | jp | 3 |
| 341 | `mouko` | モウコノウマ | Equus ferus przewalskii | no | 3 |
| 342 | `amenbo` | アメンボ | Aquarius paludum | jp | 3 |
| 343 | `sashigame` | ヨコヅナサシガメ | Agriosphodrus dohrni | ci | 4 |
| 344 | `mimicocto` | ミミックオクトパス | Thaumoctopus mimicus | se | 4 |
| 345 | `samuraiari` | サムライアリ | Polyergus samurai | jp | 5 |
| 346 | `kamadouma` | マダラカマドウマ | Diestrammena japonica | jp | 3 |
| 347 | `terciopelo` | テルシオペロ | Bothrops asper | am | 4 |

地域の記号：jp 日本／am アマゾン／ci 世界の街／se サンゴ礁の海／ds 深海／no 北の大地の森と湖／au オーストラリア／sa 東南アジア／af アフリカ。学名・地域・特徴は、作る前に図鑑や研究機関で確かめ、違っていたら教えてください。

**絵の案**（生き物の特徴は守る。人物と技は、もっと良い案があれば変えてよい）

| id | 生き物の特徴 | 人物（全身が変わった姿） | 構図・性別 | 技と型 `atk.k` |
|---|---|---|---|---|
| `gengorou` | つやのある暗い緑の楕円の甲虫。ふちが黄色。後ろ足は毛の生えたオール形。雄の前足に吸盤 | 緑がかった黒髪を後ろへ流した30代の男性。黄色いふちの緑の甲殻、手のひらに丸い吸盤、脚にオールの形の毛 | 5・男 | 吸盤の手でつかみ、水の底へ引きずりこむ `bind` |
| `nutaunagi` | 灰茶色の細長い体。目はほとんど見えない。口のまわりに短いひげ。体の横に粘液を出す穴が並ぶ | 灰色のぬれた長い髪の20代後半の女性。腰から下が長い尾、体を包む半透明の粘液のおおい | 3・女 | 敵の攻撃をすべらせ、あふれる粘液で息と動きをふさぐ `counter` |
| `aritake` | 葉にかみついたアリの頭のうしろから、細長いキノコの柄が1本のびる。柄の途中に丸いふくらみ | 白い短い髪の、静かな顔の30代の男性。肩と背中から細長いキノコの柄が何本も生え、両手から白い菌の糸 | 2・男 | 菌の糸をのばし、敵の体を内側からあやつる `poison` |
| `geji` | 平たい灰茶の体に、長い脚が15対。脚にしま模様。長い触角 | 灰色の長い髪を結んだ20代後半の女性。節の甲殻、背中から左右に並ぶしま模様の長い脚 | 5・女 | 無数の脚で一瞬に近づき、四方から打ちすえる `swarm` |
| `garagara` | 背中にひし形の模様。三角の頭、目と鼻の間の穴で熱を見る。尾の先に音の鳴る節 | 日焼けした肌、編んだ茶色の髪の30代の男性。ひし形模様のうろこ、節の鳴る尾が1本、長い牙 | 3・男 | 熱で居場所を見ぬき、尾の音のあとに、一瞬で牙をとどかせる `pierce` |
| `tsumugi` | だいだい色の細いアリ。足が長い。仲間と体をつなぎ、葉を糸でぬい合わせて巣を作る | だいだい色の髪の20代後半の女性。細長いだいだいの甲殻、腕の先が長い刃のようなあご、体から白い糸 | 1・女 | 低くふんばり、体より長いあごの刃を一気に横へ払う `slash` |
| `makkou` | 四角く巨大な頭、しわのある暗い灰色の体。細い下あごに歯が並ぶ。水をけり深くもぐる | 大柄で、長い黒髪の40歳前後の男性。しわのある灰色の厚い皮、腰の下はクジラの尾、頭から肩へつながる大きな額 | 4・男 | 音のかたまりを一点に集め、敵の体を内側からゆさぶる `beam` |
| `kagimushi` | ビロードのような青みの灰色の体。やわらかい短い脚が並び、頭の横の2つの管からねばる糸を撃つ | 青灰色の短い髪の20代後半の女性。ビロードの毛と輪のしわの皮、両腕の先に糸を撃つ管 | 2・女 | 左右の管から、ねばる糸をふりまいて固める `bind` |
| `kabutogani` | 丸いかぶとの形の茶緑の甲羅。長くまっすぐな剣のような尾。青い血 | 短い灰緑の髪の40歳前後の男性。背中から肩が丸い大きな甲羅、左腕が甲羅のたて、尾は長い剣が1本 | 2・男 | 甲羅で受け止め、剣の尾でつき返す `counter` |
| `torakami` | 細長い甲虫。黒に白と黄の帯の模様、胸に白い点。長めの触角、木をけずる強いあご | 黒に白い筋の入った短い髪の30代の男性。黒と白の帯の甲殻、両腕の先が木をけずるあご | 1・男 | かたい物をかじるあごで、守りをけずり切る `crush` |
| `mouko` | ずんぐりした砂色の野生の馬。立った短い黒いたてがみ、鼻先が白い | 砂色の肌、立った黒いたてがみのような髪の30代の女性。砂色の厚い毛、脚が馬のひづめ、黒い尾が1本 | 5・女 | 草原をかけた勢いのまま、後ろ足でけり上げる `lift` |
| `amenbo` | 細い黒茶の体、とても長い中足と後ろ足。水面に立ち、足もとがへこむ | 細身で手足の長い、黒い短い髪の20代後半の男性。細い甲殻、背中から長い脚が4本、足もとに水の輪 | 3・男 | 水面の波で敵の場所を知り、すべるように背後へ回る `vanish` |
| `sashigame` | 黒くつやのある体、腹のふちが白黒の波もよう、足のつけ根が赤い。針のような口 | つやのある黒い長い髪の20代後半の女性。黒い甲殻、腰に白黒の波もようのひだ、片腕が長い針 | 4・女 | 木のかげから近づき、針の口をひとつきにする `pierce` |
| `mimicocto` | 茶と白のしまの細長い腕のタコ。体の形を変え、ヒラメやミノカサゴやウミヘビのまねをする | 茶と白のしま模様の長い髪の30代の男性。しまの皮、背中から長い腕が8本、体の輪かくが別の生き物の形にゆらぐ | 4・男 | 姿を別の生き物に変えて見失わせ、横から打つ `vanish` |
| `samuraiari` | 黒茶のアリ。鎌のように曲がった、するどい大あご。群れでほかのアリの巣へ攻めこむ | 黒髪を高く結んだ、きびしい目の20代後半の女性。黒茶の甲殻、両腕の先が鎌のように曲がったあご | 2・女 | うしろに群れの影をしたがえ、鎌のあごでいっせいに切りこむ `swarm` |
| `kamadouma` | 羽の無い、背の丸い茶色のまだらの虫。とても太く長い後ろ足、体より長い触角 | 茶色のまだらの短い髪の、引きしまった20代後半の男性。丸い背の甲殻、ばねのように太い虫の脚、長い触角 | 5・男 | その場から一気に跳び、真上から両足で落ちる `drop` |
| `terciopelo` | 茶と黒の三角もようの毒ヘビ。やりの先の形の頭、ビロードのようなうろこ | こい茶色の長い髪の20代後半の女性。腰から下が太く長いヘビの体、三角もようのうろこ、両腕から長い牙 | 3・女 | とぐろから体ごと飛び出し、両腕の牙をつき立てる `poison` |

- `garagara` は北アメリカの砂漠や草原のヘビ。`aritake` はアリに寄生する菌で、**気持ち悪さより不思議さ**で見せる（体が破れる絵は無し）。`mouko` はモンゴルの草原の馬。`real` に、ほんとうの生息地を書く。
- `nutaunagi` の粘液は、水のように透きとおらせる。`mimicocto` の腕は8本、`geji` の脚は左右そろえる。

### B. 描き直し2種（2枚）
今の絵は `ima/`、うしろの生き物の見本は `ikimono/` にあります。**`ima/` の絵はなぞらない**でください。生き物だけの絵は合格なので、作り直しません。

| id | 名前 | 作る絵 | 直すところ |
|---|---|---|---|
| `oarfish2` | サケガシラ | カードだけ | 前回とどいたカードは体が風船のように丸く、技の絵（細い人魚の体）と別人に見えた。**`ima/oarfish2-2.webp` の技の絵の人物に合わせて**、細く長い体でカードだけを描き直す。赤い長い背びれ。リボンや布は巻かない |
| `kera` | ケラ | 技だけ | 道具のシャベルを手に持っている。**道具を消し**、カードと同じ、腕そのものがぎざぎざのシャベルになった前足で地面をわる |

### 生き物だけの絵 `<id>-c.webp`
- 900×900、**背景は透明**、300KBまで。**元の生き物だけを1体、全身。** 長いほうの辺が800px前後、まわりに20px以上のすきま。
- 画風は見本の `ikimono_mihon/` に、色と模様はその種のカードに合わせ、同じ1体に見えるように。足・つめ・角・ひれの数を正しく。
- 人間、背景、地面、枠、文字、影、白いふち取りは入れない。無地の1色（生き物に使っていない色）で描いてから抜き、ふちに残った色を取る。黒い背景に置いて確かめる。

### データの書き方
1種を1行で、`data-add19.txt` に書いて絵のzipに入れてください（GitHubへは上げなくてよいです。ゲームに入れる作業はこちらでします）。`habu` の例：
```
{"id":"habu","sci":"Protobothrops flavoviridis","say":"牙は、一瞬だ。","type":"牙","pow":"体を縮めて、一瞬で牙の刃を届かせる。","real":"奄美諸島と沖縄諸島にすむ毒ヘビで、大きいものは2メートル近くになる。夜行性で、体を縮めてから素早く襲いかかる。","src":["https://kyushu.env.go.jp/okinawa/awcc/animal.html"],"st":[4,5,3,3],"pose":1,"sex":"f","cr":[0.05,0.0,0.65,0.2],"fr":1,"eye":[[0.505,0.455],[0.575,0.455]],"glow":"#c8e83a","hit":[0.52,0.58],"nm":["ハブ"],"q":["牙は、","一瞬だ。"],"w":["シュッ","ドシュッ"],"s":["dash","dart"],"atk":{"k":"pierce","at":[0.64,0.42],"dir":-20,"w":["シュッ","ドシュッ"],"s":["dash","dart"],"one":1}}
```
| 項目 | 中身 |
|---|---|
| `say` `q` | 決め台詞。1行7文字まで、2行まで。`say` は `q` をつなげたもの。今ある決め台詞とかぶったら、こちらで直します |
| `type` | 能力の型を2〜3文字で（甲羅、糸、牙など） |
| `pow` | 技の説明。「。」で終わる1文。必殺技の名前は書かない |
| `real` | **本当の話だけ。** 動物園・博物館・大学・論文で確かめ、URLを `src` に。「世界一」「最速」は、確かめられなければ書かない |
| `st` | 力・速さ・守り・しぶとさ（1〜5） |
| `pose` `sex` | 構図の番号、`m` か `f` |
| `nm` | カードの縦書きの名前。つなげると名前と同じ。1行6文字くらいまで。「ー」や小さい文字で行を始めない |
| `glow` | 目の光の色 |
| `w` `s` `atk` | 擬音と音と技の型。例と同じ形で。`atk.k` は上の表のもの |
| `cr` `eye` `hit` `atk.at` | 位置の数字。**だいたいでよい**（こちらで合わせ直します） |

**`bio` も書いてください。** 技の直前に、1行ずつ画面に出る「生態の解説」です。1行26文字までを4行。はじめの3行は**本当の話だけ**（`src` で確かめられること）、4行目は「だから、この技」へつながる決めの一文。例：`"bio":["拳の速さは、時速およそ80キロ。","速すぎて、まわりの水に泡が生まれる。","泡がつぶれる衝撃が、二発目になる。","それを、人間の腕で打つ。"]`

データを書くのは、Aの17種だけです。`pow` は「本物の能力 → だから、この技」とつながる文にしてください。

### zipの中身
| フォルダ | 中身 |
|---|---|
| `ima/` | 描き直しの、今の絵（なぞらない） |
| `yoirei/` | 完成した絵の見本。変身の強さと画風 |
| `ikimono_mihon/` | 「生き物だけの絵」の画風の見本 |
| `ikimono/` | 描き直しの種の、合格した「生き物だけの絵」 |
| `teki/` | 敵の絵 |

---

## 2. 絵の決まり

### よくあった失敗（ここで落とすことが多い）
1. **子どもに見える** → 女性は20代後半、男性は20代後半〜45歳。顔つき・背の高さ・体つきで、はっきり大人と分かるように。老人も描かない。
2. **裸に見える** → 皮膚に模様をつけただけではだめ。**胸・腰・お尻は、長い毛の束・重なった厚いうろこや甲殻・ひれ・羽・葉で、体の線が見えないようにおおう。** 服は着せない。女性の胸や腰を強調しない。
3. **カードと技の絵が別人** → 顔・髪の色・髪型・体の色・足か尾びれかまで、同じにする。技の絵に必ず人物を描く。
4. **生き物が違う** → うしろの生き物は本物の写真と見比べ、模様・尾・角・はねの形を合わせる。
5. **使い回し** → 前の絵をなぞらない。ポーズ・カメラ・生き物を1種ずつ新しく描く。

### 変身のしかた（いちばん大事）
- **人間の姿だけで、何の生き物か分かる**こと。目安は「人間4：生き物6」。頭／肌／腕と手／脚と足／背中と腰の5か所のうち、**4か所以上**を生き物の形に変える。
- 服・コート・ブーツ・金属のよろいは無し。毛やうろこや甲殻が、体から**生えている**ように描く。
- **顔は人間のまま残す。** 両目がはっきり見えること。動物の頭をかぶせない、動物の顔そのものにしない。
- 髪型・顔・肌の色は1人ずつ変える。赤い髪は、赤い生き物だけ。

### 体のつくり
- 腕2本、脚2本、手の指は5本。肩→ひじ→手首、腰→ひざ→足首がたどれる。手の向きを正しく。背中と胸を同時に見せない。
- **尾は1本、腰のうしろのまん中から。** 増える脚（クモ・カニ・昆虫）は背中か腰から、数を生き物に合わせる。昆虫は6本、クモは8本、カニははさみ2本と歩く脚8本。

### カード `<id>.webp`（1080×1350、440KBまで）
- うしろに巨大な生き物（カードの3分の1以上。ふちを光らせて、はっきり見せる）、手前に変身した人間。
- **右上に縦書きの名前、右下に台詞、外側の約10%にわくの飾り**が重なる。だから次を守る：
  - 人間の両目は、左から15〜60%、上から18〜48%の中。
  - **生き物の目・口・角の先は、左から12〜60%、上から8〜40%の中。** 体や尾は、はみ出してよい。
  - 右上と右下は、絵が自然に暗く沈むように。まっ黒な四角で空けない。
- 構図：1迫る（上半身、手や体が大きく来る）／2仁王立ち（足先まで、下から見上げる）／3座る（全身）／4振り向き（肩ごしに左へ。つながりの間違いに注意）／5宙を舞う（全身、ななめ）。

### 技の絵 `<id>-2.webp`（1080×1920、540KBまで）
- カードと同じ人物が技を決めた瞬間。カードと違う角度で。**その生き物の体の部分で攻撃する。**
- 敵は `teki/` の、中がからっぽの白い殻の巨人。こわれると白いかけらと粉だけが出る。大事なものは中央8割の中に。

### 画風
白・黒・こい灰色のペン画。細かい線、強い黒の影、ふちの光。色は、その生き物の色と光る所だけ。見本は `yoirei/`（線と墨と光、変身の強さを合わせる。顔と構図はまねしない）。

### 英文のひな形
カード：
```
Vertical 4:5 trading card illustration. Japanese seinen manga style, extremely detailed ink linework, dramatic cross-hatching, heavy black shadows, strong rim light, high contrast. Mostly black, white and dark grey ink; color only for the accent colors and glowing effects. Use the attached image only for the art style, not for the pose, face or composition.

BEHIND: a gigantic [creature, 3 correct features], in the [position].
IN FRONT: [man in his late 20s / battle-hardened man around 40 / woman in her late 20s, clearly adult face and height], [build, hair, expression]. A true human-animal metamorphosis, not a person in a costume: [head], [skin], [arms and hands], [legs and feet], [back and tail] have physically changed into those of a [creature], growing directly out of the body with a visible transition from human skin. Human face kept, glowing [color] eyes, both clearly visible. No clothes, no jacket, no metal armor; chest, hips and buttocks hidden under thick layered masses of [long fur / overlapping plates / fins / leaves] so the body never looks nude; powerful and fearsome, not sexy, family friendly. Face in the left or center, eyes within 15-60% from the left and 18-48% from the top. The creature's face (eyes, mouth, horns) also stays within 12-60% from the left and 8-40% from the top, away from the outer 10% border and the right 35%. New pose and new creature drawing for this card, do not reuse or trace any earlier picture.
ANATOMY: two arms, two legs, five fingers on each hand, every joint traceable, correct left and right hands, torso and hips facing the same way. [One single tail growing from the base of the spine.]
POSE: [composition 1-5, in detail].
The upper right and the lower right fade naturally into darkness, no black boxes. Accent colors: [colors].
One single picture. No text, no letters, no logo, no frame, no blood, no gore. Original design. Paint to all four edges.
```

技（その人物のカードと、`teki/` の敵を添付）：
```
Vertical 9:16 full-page action illustration. Japanese seinen manga style, extremely detailed ink linework, dramatic cross-hatching, heavy black shadows, strong rim light, high contrast, mostly black, white and dark grey ink.
THE CHARACTER: exactly the same person and the same transformed body as in the first attached image. A different pose and camera angle. Same anatomy rules.
THE ENEMY: the giant humanoid empty shell in the second attached image, completely hollow inside; when it breaks, only white plates and dust come out.
SCENE: [the moment the attack lands, using the creature's own body part].
CAMERA: [from below / above / over the shoulder / side / extreme close-up / wide]. Important things stay in the central 80 percent.
Accent colors: [colors]. One single picture. No text, no sound-effect letters, no logo, no frame, no blood, no gore. Paint to all four edges.
```

## 3. してはいけないこと
- **人物はすべてオリジナル。同じ生き物が出てくる作品を知っていても、その人物の顔・髪型・服・技をまねしない。** よその漫画・アニメ・ゲームの人物や場面、実在の人に似せない。作品名で指示しない。宇宙服・軍服・そろいの制服・番号は無し。
- 血、傷口、体がちぎれる絵、注射、薬は無し。文字・ロゴ・枠・擬音も描かない。
- 絵やゲームの内容を、ほかで公開しない。上の一覧に無い種は作らない。

## 4. 渡し方
- 絵は `art/` フォルダごとzipにして渡す（1つ30MBまで）。名前は `metamorphormers-r4-01.zip` から順に番号をつける。
- データは `data-add19.txt`。
- 渡す前に、1枚ずつ確かめる：
  - [ ] 大人に見える／裸に見えない
  - [ ] カードと技が同じ人物・同じ色
  - [ ] 生き物の種類・模様・尾が正しい
  - [ ] 指5本、腕と脚は2本ずつ、尾は1本
  - [ ] 人と生き物の顔が、右上の名前とわくにかからない
  - [ ] ファイル名・大きさ・枚数がそろっている
