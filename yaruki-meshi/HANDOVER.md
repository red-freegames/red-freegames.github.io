# 『やる気めし』引き継ぎ資料（試作）

最終更新: 2026-12-22 / 制作: レッド（RED FREE GAMES）

## 概要

やる気を5段階（何もしたくない／あんまり動きたくない／気力あり／頑張れる／天下無双）から選び、ルーレットで今日の献立を決める。家にある食材で作れるものだけ。

- 「今日は無理」：同じやる気で回し直し（直前と同じ料理は出ない）。3回・5回でルーレットがぼやく
- 「やる気が下がった」：1段下げてすぐ回す。「何もしたくない」で押すと隠し段階「無」（出前／コンビニ／寝る）
- ルーレットの回転時間と回転数もやる気に比例（何もしたくない＝1.6秒・1回転、天下無双＝5秒・9回転）
- 冷蔵庫チェック：ない食材を外すと、作れる料理だけになる。調味料（醤油・塩こしょう・砂糖・みそ・油・マヨ・ケチャップ・ソース・めんつゆ・顆粒だし・コンソメ・チューブ類）はあるものとする。保存は localStorage `yarukimeshi_v1`（try/catch）
- 「これにする」で作り方を表示。「X でシェア」は画像つき（下の「シェア」）

## 公開

- 2026-12-23 トップページ（新着スライドの先頭・一覧の先頭、ジャンルは「鑑定・診断・推理」）と sitemap.xml に掲載

## デザイン方針（2026-12-23 改修）

- 絵文字は使わない（「AI感が強い」とのことで全廃）。アイコン代わりに料理イラストを使う。各やる気段階の代表絵は `LEVELS[].pic`
- 料理本のような落ち着いた温かみ：生成りの紙色 #FAF5EC、墨色の文字、差し色はテラコッタ #C0532F。段階色は彩度を落とした5色
- 書体は Google Fonts。見出し・料理名＝しっぽり明朝 B1、本文＝Zen角ゴシック New
- やる気はドット絵文字ではなく5本のバーで表す（`meter()`）
- 盤には毎回最大10品を選び直して並べる（候補が多いと絵が小さくなるため）。候補が6品未満のときは、6マス以上になるまで同じ料理をくり返して盤に並べる（`S.slots`）。1品だけのときは「これ一択です」とぼやく
- ルーレット中央のボタンでも回せる（結果が出たあとは「もう一回」＝回し直し）

## シェア

- ダイイング・カリグラフィー／ご査収くださいと同じ仕様（`shareImage()`）。タッチ端末は共有シートに画像をつけて開き、PC は X の投稿画面を別タブで開いて画像を保存（できればクリップボードにもコピー）してトーストで案内
- 共有シートで画像を渡せないスマホ（Xのアプリ内ブラウザなど）は `shareSheet()` のポップアップで「長押しで保存 → 投稿画面を開く」
- 画像は `drawShare()` が 1200×675 で作る。「これにする」と「無」の画面を出した時点で `prepShare()` しておく（共有シートは押した直後でないと開かないため）。書体は `document.fonts.load` で読み込みを待つ（最大2.5秒）
- ファイル名は ASCII（`yaruki-meshi_<料理id>.png`、無は `yaruki-meshi_mu.png`）
- 投稿文に #REDFREEGAMES は入れない（本人の指示）。ハッシュタグは #やる気めし のみ。URL は本文の最後に入れて x.com/intent/post で開く
- GA4 イベント: `decide` / `share_native` / `share_x` / `share_sheet`

## イラスト

- 最初の42品のイラストは Muse 作（2026-12-22）。2026-12-24 に40品追加（`MUSE_REQUEST_2.md` で依頼）。絵が届くまでの料理は `IMG_PENDING` に入れ、空の皿に短い名前（`w`）を置いて表示する。シェア画像は絵なしのレイアウトになる。`img/<料理id>.webp`、512×512、背景は透過ではなくクリーム色 #FDF7E7（結果カードの背景も同じ色に合わせている）
- 結果カード・作り方画面と、ルーレット盤（丸く切り抜いて描画）に使う。読み込めなかった絵は絵文字で表示
- `IMG_READY` を `false` にすると全部絵文字に戻る
- `og.png`（1200×630）は `og-src.html` を playwright で 1200×630 に撮ったもの。作り直したらトップページとゲームの meta の `og.png?v=` を上げる（いま v=2）

### Muse への依頼仕様（案）

- 正方形 512×512、WebP、1枚あたり 60KB 程度まで
- 背景は透過、または全枚共通の無地
- 真上か斜め45度のどちらかに統一。器・線の太さ・塗りのタッチも全枚でそろえる
- 段階が上がるほど少し豪華に見えると良い（天下無双は湯気やキラキラなど）

## 料理一覧（82品）

### 何もしたくない

| ファイル名 | 料理 | 絵 |
|---|---|---|
| `img/tkg.webp` | 卵かけご飯 | あり |
| `img/natto-gohan.webp` | 納豆ご飯 | あり |
| `img/pan.webp` | 食パンそのまま | あり |
| `img/nori-gohan.webp` | のりご飯 | あり |
| `img/hiyayakko.webp` | パックのまま冷奴 | あり |
| `img/tunamayo-don.webp` | ツナマヨご飯 | あり |
| `img/kimchi-gohan.webp` | キムチのせご飯 | あり |
| `img/cheese.webp` | チーズをそのまま | あり |
| `img/banana.webp` | バナナ | 依頼中 |
| `img/dashi-chazuke.webp` | だし茶漬け | 依頼中 |
| `img/natto-kimchi.webp` | パックで納豆キムチ | 依頼中 |
| `img/tuna-kan.webp` | ツナ缶に醤油 | 依頼中 |
| `img/cheese-gohan.webp` | とろけるチーズご飯 | 依頼中 |
| `img/saba-don.webp` | サバ缶のっけご飯 | 依頼中 |
| `img/wiener-chin.webp` | レンジでウインナー | 依頼中 |
| `img/mayo-toast.webp` | マヨトースト | 依頼中 |

### あんまり動きたくない

| ファイル名 | 料理 | 絵 |
|---|---|---|
| `img/medama-don.webp` | 目玉焼き丼 | あり |
| `img/kamatama.webp` | レンジ釜玉うどん | あり |
| `img/french-toast.webp` | レンジでフレンチトースト | あり |
| `img/pizza-toast.webp` | ピザトースト | あり |
| `img/ham-egg.webp` | ハムエッグご飯 | あり |
| `img/moyashi-namul.webp` | もやしのレンジナムル | あり |
| `img/tuna-pasta.webp` | レンジでツナパスタ | あり |
| `img/scramble.webp` | レンジでスクランブルエッグ | あり |
| `img/negishio-tofu.webp` | ねぎ塩やっこ | あり |
| `img/tamagotoji-udon.webp` | 卵とじうどん | 依頼中 |
| `img/natto-pasta.webp` | レンジで納豆パスタ | 依頼中 |
| `img/sake-shioyaki.webp` | 鮭の塩焼き | 依頼中 |
| `img/saba-tofu.webp` | サバ缶やっこ | 依頼中 |
| `img/cabbage-tuna.webp` | キャベツとツナのレンジ蒸し | 依頼中 |
| `img/wiener-soup.webp` | ウインナーとキャベツのスープ | 依頼中 |
| `img/nasu-renji.webp` | レンジ蒸しなす | 依頼中 |
| `img/kakitama-soup.webp` | ふわふわ卵スープ | 依頼中 |

### 気力あり

| ファイル名 | 料理 | 絵 |
|---|---|---|
| `img/shogayaki.webp` | 豚の生姜焼き | あり |
| `img/oyakodon.webp` | 親子丼 | あり |
| `img/yasai-itame.webp` | 野菜炒め | あり |
| `img/napolitan.webp` | ナポリタン | あり |
| `img/butakimchi.webp` | 豚キムチ | あり |
| `img/chahan.webp` | チャーハン | あり |
| `img/nikudofu.webp` | 肉豆腐 | あり |
| `img/soboro-don.webp` | 2色そぼろ丼 | あり |
| `img/german-potato.webp` | ジャーマンポテト | 依頼中 |
| `img/sake-foil.webp` | 鮭ときのこのホイル焼き | 依頼中 |
| `img/nasu-miso.webp` | なすと豚肉のみそ炒め | 依頼中 |
| `img/kinoko-pasta.webp` | きのことベーコンの和風パスタ | 依頼中 |
| `img/cheese-omelet.webp` | チーズオムレツ | 依頼中 |
| `img/teriyaki.webp` | 鶏の照り焼き | 依頼中 |
| `img/yaki-udon.webp` | 焼きうどん | 依頼中 |
| `img/negishio-butadon.webp` | ねぎ塩豚丼 | 依頼中 |

### 頑張れる

| ファイル名 | 料理 | 絵 |
|---|---|---|
| `img/nikujaga.webp` | 肉じゃが | あり |
| `img/karaage.webp` | 唐揚げ | あり |
| `img/hamburg.webp` | ハンバーグ | あり |
| `img/mabo.webp` | 素を使わない麻婆豆腐 | あり |
| `img/okonomiyaki.webp` | お好み焼き | あり |
| `img/roll-cabbage.webp` | ロールキャベツ | あり |
| `img/gratin.webp` | チキングラタン | あり |
| `img/croquette.webp` | コロッケ | あり |
| `img/tonjiru.webp` | 具だくさん豚汁 | あり |
| `img/tofu-hamburg.webp` | 豆腐ハンバーグ | 依頼中 |
| `img/chicken-nanban.webp` | チキン南蛮 | 依頼中 |
| `img/potesara.webp` | ポテトサラダ | 依頼中 |
| `img/cream-stew.webp` | ルウなしクリームシチュー | 依頼中 |
| `img/sake-meuniere.webp` | 鮭のムニエル 自家製タルタル | 依頼中 |
| `img/mabo-nasu.webp` | 麻婆なす | 依頼中 |
| `img/meat-sauce.webp` | ミートソースパスタ | 依頼中 |
| `img/nasu-hasami.webp` | なすのはさみ焼き | 依頼中 |

### 天下無双

| ファイル名 | 料理 | 絵 |
|---|---|---|
| `img/gyoza.webp` | 皮から作る餃子 | あり |
| `img/teuchi-udon.webp` | 粉から打つうどん | あり |
| `img/teuchi-pasta.webp` | 手打ちパスタ | あり |
| `img/menchi.webp` | メンチカツ | あり |
| `img/cream-croquette.webp` | カニなしクリームコロッケ | あり |
| `img/ichiju-sansai.webp` | 一汁三菜の定食 | あり |
| `img/atsuyaki.webp` | 卵6個の厚焼き玉子 | あり |
| `img/katsudon.webp` | とんかつから作るカツ丼 | あり |
| `img/roast-chicken.webp` | ひと晩漬けのローストチキン | 依頼中 |
| `img/mille-crepe.webp` | クレープから作るミルクレープ | 依頼中 |
| `img/nikomi-hamburg.webp` | ソースから作る煮込みハンバーグ | 依頼中 |
| `img/lasagna.webp` | 生地から作るラザニア | 依頼中 |
| `img/kakuni.webp` | 豚の角煮 | 依頼中 |
| `img/ganmo.webp` | 手作りがんもどき | 依頼中 |
| `img/kakiage.webp` | 野菜のかき揚げ天ぷら | 依頼中 |
| `img/chirashi.webp` | ちらし寿司 | 依頼中 |
