# メタモルフォーマーズ：Museへの依頼「ファンが喜ぶ生き物の追加と、描き直し」（2027-01-01）

**この1枚だけで作業できます。** 前の依頼書は、これに置きかわりました。

## 0. この作品について（はじめに読む）
- **「メタモルフォーマーズ」**：スマホとパソコンのブラウザで遊ぶ無料ゲーム。生き物の力を得て、人間が変身して戦う。**317種で公開中。** 今回は、変身バトルが好きな人が喜ぶ生き物を13種足して、330種にする。
- **遊びの流れ**：地域をえらぶ → コハクを3回たたいて割る → **元の生き物だけ**が現れる → 長押しで覚醒 → **変身した人間のカード**と決め台詞 → **敵に技を決める絵** → 図鑑に入り、カードをXでシェアできる。
- **1種につき絵は3枚**：カード `<id>.webp`、技 `<id>-2.webp`、生き物だけ `<id>-c.webp`。名前・台詞・枠・星は、ゲームが上から重ねる。
- **珍しさ**：星2ノーマル、3ブロンズ、4シルバー、5ゴールド、6スーパーレア。
- **今回いちばん見せたいもの**：**本物の生き物のすごい能力が、そのまま技になっていること。** 絵を見ただけで「この生き物だから、この技なんだ」と伝わるように。
- **目指すもの**：絵の質がいちばん大事。白黒のペン画に、その生き物の色だけを足す。「強い、こわい、かっこいい」。家族で見られる絵にする。

---

## 1. 作るもの：新しい13種の追加と、描き直し8種（53枚＋データ）
A → B の順に作ってください。**Aの最初の1種 `anboina`（3枚）ができたら、先に渡してください。**

### A. 新しく足す13種（39枚）
`anboina`、`urokofune`、`washimimi`、`kumohitode`、`nijiiro`、`emerald`、`hanekakushi`、`nemuri`、`kaiko`、`maimai`、`kera`、`nagenawa`、`cholla`。1種につき、カード・技・生き物だけの3枚。

| # | id | 名前 | 学名 | 地域 | 星 |
|---|---|---|---|---|---|
| 318 | `anboina` | アンボイナガイ | Conus geographus | se | 4 |
| 319 | `urokofune` | ウロコフネタマガイ（スケーリーフット） | Chrysomallon squamiferum | ds | 5 |
| 320 | `washimimi` | ワシミミズク | Bubo bubo | no | 4 |
| 321 | `kumohitode` | ニホンクモヒトデ | Ophioplocus japonicus | jp | 3 |
| 322 | `nijiiro` | ニジイロクワガタ | Phalacrognathus muelleri | au | 5 |
| 323 | `emerald` | エメラルドゴキブリバチ | Ampulex compressa | sa | 5 |
| 324 | `hanekakushi` | メダカハネカクシ | Stenus | jp | 3 |
| 325 | `nemuri` | ネムリユスリカ | Polypedilum vanderplanki | af | 4 |
| 326 | `kaiko` | カイコガ | Bombyx mori | jp | 3 |
| 327 | `maimai` | マイマイカブリ | Damaster blaptoides | jp | 4 |
| 328 | `kera` | ケラ | Gryllotalpa orientalis | jp | 4 |
| 329 | `nagenawa` | ナゲナワグモ | Ordgarius magnificus | au | 4 |
| 330 | `cholla` | ジャンピング・チョーヤ | Cylindropuntia fulgida | au | 4 |

地域の記号：jp 日本／se サンゴ礁の海／ds 深海／no 北の森と湖／au オーストラリア／sa 東南アジア／af アフリカ。学名・地域・特徴は、作る前に図鑑や研究機関で確かめ、違っていたら教えてください。

**絵の案**（生き物の特徴は守る。人物と技は、もっと良い案があれば変えてよい）

| id | 生き物の特徴 | 人物（全身が変わった姿） | 構図・性別 | 技と型 `atk.k` |
|---|---|---|---|---|
| `anboina` | 網目もようの、うすい茶と白の細長い巻貝。口から長い管をのばし、もりの形の歯で魚をとらえる | 浅黒い肌、編みこんだ黒髪の30代の男性。背中から肩が網目もようの巻貝の殻、右腕がのびる管と1本のもり | 4・男 | 腕の管から、毒のもりを一瞬で撃ちこむ `pierce` |
| `urokofune` | 黒い巻貝。足に、鉄をふくむ黒い金属のつやのうろこが、屋根がわらのように重なる。熱い水のふき出す海底にすむ | 大柄で、短い黒髪の20代後半の女性。脚から腰、両腕が黒鉄のうろこにおおわれ、背中に黒い巻貝 | 2・女 | どんな一撃も鉄のうろこで受け止め、そのまま押し返す `counter` |
| `washimimi` | 大型のミミズク。頭の左右に立つ羽の束、オレンジ色の大きな目、茶と黒のたてじま、太い足とかぎ爪 | 茶色の長い髪の40歳前後の男性。髪の左右に羽の束が立ち、腕が大きな翼、足が羽毛のはえたかぎ爪 | 5・男 | 音もなく真上から舞いおり、かぎ爪でつかむ `drop` |
| `kumohitode` | 丸くて平たい体から、細長く節のある腕が5本。灰色と茶色のまだら | 灰色の短い髪の、細身の20代後半の女性。腕と脚に節のある板が並び、背中からヘビのような長い腕が5本 | 1・女 | 5本の腕が別々の方向からのび、からめとる `bind` |
| `nijiiro` | 緑・赤・金にかがやく、鏡のような甲虫。上へ反った大あごの先がふたまた | 銀色の長い髪の30代の男性。全身が虹色にかがやく甲殻、両腕の先が上へ反った大あご。背中に開いた羽 | 2・男 | 反った大あごですくい上げ、空へ投げる `lift` |
| `emerald` | 金属のようにかがやく青緑の細いハチ。後ろ4本の脚のももが赤い。腰が細い | 頭をそり上げた、鋭い目の30代の男性。青緑の鏡のような甲殻、ももだけが赤い。右腕の先が長い針 | 4・男 | たった一点をねらった針で、相手の動きを止める `poison` |
| `hanekakushi` | 細長い黒い小さな甲虫。メダカのように大きな目、短い前ばね。水面をすべって進む | 水色がかった短い髪の、小柄で引きしまった20代後半の女性。大きな目、黒いつやの甲殻、足もとに広がる虹色の膜 | 5・女 | 水面をすべる一瞬の加速で、横から駆けぬける `slash` |
| `nemuri` | 蚊に似た細い虫（血は吸わない）。房のような触角、透明な羽。幼虫はからからに乾いても、水にもどすと生き返る | うす茶の長い髪の20代後半の女性。体の左半分が乾いてひびわれた甲殻、右半分は水を得てつややか。透明な羽 | 3・女 | くだけたはずの乾いた殻から、水しぶきとともによみがえって打つ `counter` |
| `kaiko` | 白くてふわふわの太い体の蛾。くしの形の黒っぽい触角、小さめの白い羽 | 白い巻き毛の、やさしい顔の30代の男性。首と胸と腰を厚い白い毛がおおい、両手から銀の糸 | 1・男 | 銀の糸を編んで、はねのけられない網にする `bind` |
| `maimai` | 首とあごが細長くのびた、黒く青みのある甲虫。長い脚。危ないと、しりの先から液をふき出す | 首の長い、黒髪を高く結んだ20代後半の女性。青黒い甲殻、腰のうしろに細長い腹 | 4・女 | ふり向きざまに、酸の霧をまっすぐふき出す `boom` |
| `kera` | 茶色いビロードの毛の、コオロギの仲間。前足がモグラのようなシャベル形で、ぎざぎざ | ずんぐりとたくましい、あごひげの40歳前後の男性。茶色の短い毛と甲殻、両腕が大きなぎざぎざのシャベル | 2・男 | 両腕で地面ごとかき分け、正面からこじ開ける `crush` |
| `nagenawa` | 白い丸い腹に、黄色い2つのこぶとピンクの点。糸の先にねばる玉をつけ、ふり回して蛾をとらえる | 白に近い金の長い髪の30代の女性。腰のうしろに白く丸い腹、背中から長い脚。光る糸の先に大きなねばる玉 | 5・女 | 糸の先の玉をふり回し、遠くから引きよせる `swarm` |
| `cholla` | 節の連なったサボテン。全体が銀白色のとげでおおわれ、節がかんたんに取れて、ふれたものにくっつく | 緑がかった短い髪の、日焼けした40歳前後の男性。肩と腕が、銀白のとげだらけの節の連なり | 1・男 | 近づいただけで、とげの節がいっせいに飛びつく `hit` |

- `cholla` はもともと北アメリカの砂漠のサボテンで、オーストラリアに入って広がっている。`real` にそのことを書く。

- `emerald` は、ゴキブリをあやつる場面を絵にしない。針の一点の正確さで見せる。`kaiko` の `real` には、クモの糸のたんぱく質をふくむ絹を作るカイコの研究が本当にあることを、大学や研究機関のページで確かめて書く。

### B. 描き直し8種（14枚）
今の絵は `ima/`、うしろの生き物の見本は `ikimono/` にあります。**`ima/` の絵はなぞらない**でください。生き物だけの絵は合格なので、作り直しません。

| id | 名前 | 作る絵 | 直すところ |
|---|---|---|---|
| `oarfish2` | サケガシラ | カード・技 | とどいた絵が裸に見えた。銀のうろこの板と、赤く長い背びれを体に巻くように重ねて、胸・腰・お尻を厚くおおう。細長い体の魚は1本だけ |
| `bearded_seal` | アゴヒゲアザラシ | カード・技 | とどいた絵は体の線がそのまま見えた。灰色の厚い毛の束を首から腰まで。腰から下はアザラシのひれ。ほおから太い白いひげ。髪は灰色（今の赤い髪はやめる） |
| `fukurou` | フクロウ | 技だけ | カードは黒髪、技の絵は灰色の長い髪で別人に見える。**今のカードの人物（黒い短い髪）に合わせて**、技だけ描き直す。胸は厚い羽でおおう |
| `crocodile` | ナイルワニ | カード・技 | とどいた絵は裸に近かった。首から足まで、ごつごつした厚い背中のうろこの板を重ねる。太い尾を1本。今の服を着た人にもしない |
| `riock` | リオック | カードだけ | 右腕のあごの中から、人の手が出ている。**人の手を消し**、前腕の先を、2本の大きなあごにする。ほかは今の絵の人物のまま |
| `huntsman` | アシダカグモ | カード・技 | 裸に見え、全体が暗くて地味。灰茶の厚い毛と甲殻の板で体をおおい、背中から長い脚を8本、画面いっぱいに広げる。ふちの光を強く。クモの目を8つはっきり |
| `quokka` | クオッカ | カード・技 | とどいた絵は子どもに見え、体の線も出た。**はっきり大人**（30歳前後・背が高い）に。首から腰まで、丸くふくらんだ厚い茶色の毛。尾は細く1本。笑顔は残す |
| `meer` | ミーアキャット | カード・技 | 体の線がそのまま見える。肩から腰まで長い毛の束を重ね、背中にしま。正面か、ななめ前から描く |

### 生き物だけの絵 `<id>-c.webp`
- 900×900、**背景は透明**、300KBまで。**元の生き物だけを1体、全身。** 長いほうの辺が800px前後、まわりに20px以上のすきま。
- 画風は見本の `ikimono_mihon/` に、色と模様はその種のカードに合わせ、同じ1体に見えるように。足・つめ・角・ひれの数を正しく。
- 人間、背景、地面、枠、文字、影、白いふち取りは入れない。無地の1色（生き物に使っていない色）で描いてから抜き、ふちに残った色を取る。黒い背景に置いて確かめる。

### データの書き方
1種を1行で、`data-add18.txt` に書いて絵のzipに入れてください（GitHubへは上げなくてよいです。ゲームに入れる作業はこちらでします）。`habu` の例：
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

データを書くのは、Aの13種だけです。`pow` は「本物の能力 → だから、この技」とつながる文にしてください。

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
- 絵は `art/` フォルダごとzipにして渡す（1つ30MBまで）。名前は `metamorphormers-r3-01.zip` から順に番号をつける。
- データは `data-add18.txt`。
- 渡す前に、1枚ずつ確かめる：
  - [ ] 大人に見える／裸に見えない
  - [ ] カードと技が同じ人物・同じ色
  - [ ] 生き物の種類・模様・尾が正しい
  - [ ] 指5本、腕と脚は2本ずつ、尾は1本
  - [ ] 人と生き物の顔が、右上の名前とわくにかからない
  - [ ] ファイル名・大きさ・枚数がそろっている
