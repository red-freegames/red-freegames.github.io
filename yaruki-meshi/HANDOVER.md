# 『やる気めし』引き継ぎ資料（試作）

最終更新: 2026-12-22 / 制作: レッド（RED FREE GAMES）

## 概要

やる気を5段階（何もしたくない／あんまり動きたくない／気力あり／頑張れる／天下無双）から選び、ルーレットで今日の献立を決める。家にある食材で作れるものだけ。

- 「今日は無理」：同じやる気で回し直し（直前と同じ料理は出ない）。3回・5回でルーレットがぼやく
- 「やる気が下がった」：1段下げてすぐ回す。「何もしたくない」で押すと隠し段階「無」（出前／コンビニ／寝る）
- ルーレットの回転時間と回転数もやる気に比例（何もしたくない＝1.6秒・1回転、天下無双＝5秒・9回転）
- 冷蔵庫チェック：ない食材を外すと、作れる料理だけになる。調味料（醤油・塩こしょう・砂糖・みそ・油・マヨ・ケチャップ・ソース・めんつゆ・顆粒だし・コンソメ・チューブ類）はあるものとする。保存は localStorage `yarukimeshi_v1`（try/catch）
- 「これにする！」で作り方を表示、Xにポスト（テキストのみ）

## 試作でまだやっていないこと

- シェア用の画像（いまはテキストのみのポスト）
- トップページ・sitemap.xml への掲載

## イラスト

- 全42品のイラストは Muse 作（2026-12-22）。`img/<料理id>.webp`、512×512、背景は透過ではなくクリーム色 #FDF7E7（結果カードの背景も同じ色に合わせている）
- 結果カード・作り方画面と、ルーレット盤（丸く切り抜いて描画）に使う。読み込めなかった絵は絵文字で表示
- `IMG_READY` を `false` にすると全部絵文字に戻る
- `og.png`（1200×630）はイラスト5枚から生成した

### Muse への依頼仕様（案）

- 正方形 512×512、WebP、1枚あたり 60KB 程度まで
- 背景は透過、または全枚共通の無地
- 真上か斜め45度のどちらかに統一。器・線の太さ・塗りのタッチも全枚でそろえる
- 段階が上がるほど少し豪華に見えると良い（天下無双は湯気やキラキラなど）

## 料理一覧（42品）

### 何もしたくない

| ファイル名 | 料理 | 仮の絵文字 |
|---|---|---|
| `img/tkg.webp` | 卵かけご飯 | 🥚 |
| `img/natto-gohan.webp` | 納豆ご飯 | 🍚 |
| `img/pan.webp` | 食パンそのまま | 🍞 |
| `img/nori-gohan.webp` | のりご飯 | 🍙 |
| `img/hiyayakko.webp` | パックのまま冷奴 | 🧊 |
| `img/tunamayo-don.webp` | ツナマヨご飯 | 🐟 |
| `img/kimchi-gohan.webp` | キムチのせご飯 | 🌶️ |
| `img/cheese.webp` | チーズをそのまま | 🧀 |

### あんまり動きたくない

| ファイル名 | 料理 | 仮の絵文字 |
|---|---|---|
| `img/medama-don.webp` | 目玉焼き丼 | 🍳 |
| `img/kamatama.webp` | レンジ釜玉うどん | 🍜 |
| `img/french-toast.webp` | レンジでフレンチトースト | 🍯 |
| `img/pizza-toast.webp` | ピザトースト | 🍕 |
| `img/ham-egg.webp` | ハムエッグご飯 | 🥓 |
| `img/moyashi-namul.webp` | もやしのレンジナムル | 🌱 |
| `img/tuna-pasta.webp` | レンジでツナパスタ | 🍝 |
| `img/scramble.webp` | レンジでスクランブルエッグ | 🥄 |
| `img/negishio-tofu.webp` | ねぎ塩やっこ | 🥢 |

### 気力あり

| ファイル名 | 料理 | 仮の絵文字 |
|---|---|---|
| `img/shogayaki.webp` | 豚の生姜焼き | 🐷 |
| `img/oyakodon.webp` | 親子丼 | 🐔 |
| `img/yasai-itame.webp` | 野菜炒め | 🥬 |
| `img/napolitan.webp` | ナポリタン | 🍝 |
| `img/butakimchi.webp` | 豚キムチ | 🔥 |
| `img/chahan.webp` | チャーハン | 🍚 |
| `img/nikudofu.webp` | 肉豆腐 | 🍲 |
| `img/soboro-don.webp` | 2色そぼろ丼 | 🟡 |

### 頑張れる

| ファイル名 | 料理 | 仮の絵文字 |
|---|---|---|
| `img/nikujaga.webp` | 肉じゃが | 🥔 |
| `img/karaage.webp` | 唐揚げ | 🍗 |
| `img/hamburg.webp` | ハンバーグ | 🍖 |
| `img/mabo.webp` | 素を使わない麻婆豆腐 | 🌋 |
| `img/okonomiyaki.webp` | お好み焼き | 🥞 |
| `img/roll-cabbage.webp` | ロールキャベツ | 🥬 |
| `img/gratin.webp` | チキングラタン | 🧀 |
| `img/croquette.webp` | コロッケ | 🟤 |
| `img/tonjiru.webp` | 具だくさん豚汁 | 🥣 |

### 天下無双

| ファイル名 | 料理 | 仮の絵文字 |
|---|---|---|
| `img/gyoza.webp` | 皮から作る餃子 | 🥟 |
| `img/teuchi-udon.webp` | 粉から打つうどん | 🦶 |
| `img/teuchi-pasta.webp` | 手打ちパスタ | 🍝 |
| `img/menchi.webp` | メンチカツ | 🥩 |
| `img/cream-croquette.webp` | カニなしクリームコロッケ | 🤍 |
| `img/ichiju-sansai.webp` | 一汁三菜の定食 | 🍱 |
| `img/atsuyaki.webp` | 卵6個の厚焼き玉子 | 🟨 |
| `img/katsudon.webp` | とんかつから作るカツ丼 | 🏆 |
