# 『煽った奴が悪い！』引き継ぎ資料

高速道路で煽ってきた車を、ボコボコにして返り討ちにする3Dゲーム。`index.html` に全部入り（絵も音もコードで作っている。画像・音声ファイルなし）。
3Dは隣の `three.min.js`（three.js 0.179.1 から使う部品だけを集めたもの）。ハッシュタグは `#煽った奴が悪い`。

## 依頼（いちばん大事なこと）
「高速で煽り運転してきたカスをボコボコにするゲーム。（中略）仲間を呼ぶ、銃撃を加えるとか、どんどんアイテムが追加されて、だんだんとビームを打つ、隕石を落とすとかあり得ない技にしていく」
- **こだわる所は3つ**：ボコボコにされている時の運転手のリアクション／周りの応援／パトカーが来るが「煽った奴が悪い！」で新しいアイテムをくれる
- カスの車は、ステージが進むごとに壊れづらくなる（その分長く遊べる）
- ゲーム性は低くていい。**とにかくスカッとさせる**。負け・時間切れ・外れは作らない

## 視点（本人の指示：「後ろからの視点にして欲しい。TPSみたいな感じ」2026-12-28）
- 反撃・警察・とどめ・爆発は、**自分の車の後ろにカメラを置く**（`updCam` の最後の `else`。`az` が `PI` 前後なら後ろから）。煽られる場面で前から後ろへ回り込む
- 前から見るのは、TOP・煽られる最初の3秒・土下座だけ
- 後ろから見るときは **画面の右が -x**。`VD`（1で前向き、-1で後ろ向き）で、景色・沿道の人・光・煙の置き場所を切りかえている
- 自分の車は相手のななめ後ろ（`HX`・`hz0`）。
- 後ろからでもリアクションが見えるように、運転手は**窓から身を乗り出して振り返る**（`updJerk` の `J.ln`・`J.lb`）。車内カメラの顔も出したまま
- 並走する応援の車は前のほうを走る

## 武器は9種類だけ（本人の指示、2026-12-29）
「生卵→バット→ピストル→マシンガン→百連パンチ→ロケット弾→大砲→ハイビーム→隕石　これだけにして。大砲までは自分で狙いを定めて発射。ハイビームと隕石は自動発動。」
- 前の日に23種類（体当たり・刀・力士・ロボ・デコピンなど）まで増やしたら「なんか違うな」となり、この9種類に絞った。**勝手に増やさない**
- **自分で狙う武器**（`HAND`、生卵〜大砲の7個）：待ち時間なし。照準（`HS.aim`。マウスの位置、スマホは押した所）を、屋根の上の自分が攻撃する。長押しで連射し、押したまま動かすと狙いも動く。下のボタン・数字キー1〜7・Q/E で持ちかえる
- **自動の武器**（`ITEM`、ハイビームと隕石）：`G.cd` が0になると勝手に発動する（`tick` の play の所 → `fire`）。下の札は押せない。たまり具合だけ見せる
- 最初は生卵だけ。ステージ1〜8の警察が1個ずつくれる（`GIFT`）。ステージ9と10は、武器のかわりに威力2倍
- 狙いは外れない（車の外を狙っても、車のいちばん近い所に当たる）。そのかわり、当てた所がへこみ、当てた所に近い部品がもげる（`nearPart`）。窓から出した顔に照準を合わせると赤くなり、「顔面！」で1.5倍。10回つづけると「会心！！」で2.6倍。生卵は車内カメラの顔にもつく
- 動きは「自分で狙って攻撃」の章：`strike`（押す）→ `updHand`（姿勢と位置）→ `launch`（弾が飛ぶもの）→ `strikeHit`（当たった瞬間）。バットと百連パンチは相手のそばへ飛びかかり、手を止めると屋根へ帰る。大砲は車の屋根に積んである
- 自分が屋根にいる間、車は犬が運転している

## 流れ（1ステージ）
1. 煽られる → 追い抜かれる → 急ブレーキ（`updIntro`。スキップできる）
2. 反撃（`mode='play'`）。狙って攻撃（`strike`）。自動の武器は勝手に出る（`fire`）
3. 耐久が60%になると警察（`startPolice`）。カスが助けを求める → 「煽った奴が悪い！！」→ カス絶望 → 新しい武器をくれる。持っているステージをやり直したときは、応援がいきなり満タンになる
4. 耐久0で「とどめ」（4.2秒の連打、`startTodome`）→ 爆発（`startKO`）→ 野次馬の前で土下座 → 結果（修理費は全額自己負担）
- 応援ゲージは攻撃でたまる。満タンで「大声援」：7秒間、ダメージ2倍、自動の武器のたまる速さ2倍
- 10人倒すと2周目（耐久が 1+1.5×周 倍）。武器は全部持ったまま
- **警察を待っている間（耐久62%以下）は自動の武器が出ない**。武器が重なり続けると、警察が来る前に倒してしまうため

## 調整する場所（`index.html` の中。上から順）
- `JERK`：煽ってくる10人。`hp` 耐久、`yen` 修理費、`stk` 車の後ろのステッカー、`spec` 車の形、`look` 顔、`ph` 残り耐久ごとのセリフ5段階、`pol` 警察への反応、`sorry` 土下座のセリフ
- `HAND`：自分で狙う武器。`m` 威力の倍率（もとの値は `ramD`）、`fly` 弾が届くまでの秒、`cd` 次を出せるまで、`ht` 当たるまで、`w` 擬音、`po` 振り方
- `ITEM`：自動の武器2個。`d` ダメージ、`cd` 次に出るまでの秒、`re` くらったときのセリフ、`ch` 周りの声。動きは `ATK` の同じ名前の関数
- `GIVER`：武器をくれる10人（ステージ順）
- `CHEER`・`RAMC`：沿道の声、`NEWS`：中継のテロップ、`RANK`：称号
- `EXPR`・`faceDraw`：顔。表情は数字の組で、間をなめらかにつなぐ。`dmg` が増えると、すす・ばんそうこう・たんこぶ・歯抜け・アフロが増える
- `SPEC`・`makeCar`：車の形。へこみは頂点を動かしている（`dent`）。部品は `detach` で外れる
- `THEME`：景色10種
- かかる時間の目安（自動プレイ、1秒4回タップ、イントロ抜き）：31・34・36・36・37・48・50・54・59・73秒

## 気をつけること
- 実在の人物・団体・車名・エンブレムは使わない。TOPの「本物の煽り運転にあったら、安全な場所に停まって110番」は消さない
- 見出しのフォントは Dela Gothic One（SIL OFL）を、使う文字だけにして埋め込んである。**擬音・武器名・ボタンなど、見出しの文字を足したら `tests/font.py` を回す**（回さないと、その字だけ別の書体になる）
- `three.min.js` に無い部品を使うときは作り直す：`npm i three@0.179.1 esbuild` のあと、下の `ent.js` を `npx esbuild ent.js --bundle --minify --format=iife --global-name=THREE --outfile=three.min.js`
```js
export { WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,InstancedMesh,BufferGeometry,BufferAttribute,BoxGeometry,SphereGeometry,CylinderGeometry,ConeGeometry,PlaneGeometry,TorusGeometry,CapsuleGeometry,LatheGeometry,CircleGeometry,RingGeometry,IcosahedronGeometry,MeshStandardMaterial,MeshBasicMaterial,ShaderMaterial,Points,Sprite,SpriteMaterial,CanvasTexture,Color,Vector2,Vector3,Matrix4,Quaternion,Euler,DirectionalLight,HemisphereLight,Fog,PMREMGenerator,DynamicDrawUsage,AdditiveBlending,NormalBlending,DoubleSide,BackSide,FrontSide,SRGBColorSpace,RepeatWrapping,PCFSoftShadowMap,ACESFilmicToneMapping } from 'three';
export { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
```
- 重い端末では、`frame` が自動で解像度と影を下げる
- `#talk`・`#res` の `opacity:.999` は消さない（消すと、下の板の高さだけ3Dの上が描かれないことがある）

## 広告枠
まだ入れていない。入れるときは本人に確認する。遊んでいる間は出さない

## 保存
localStorage `aotta-yatsu-v1`：`w` 警察からもらった武器の数（0〜8）、`c` 倒した人数、`lap` 周回、`tot` 通算の修理費、`best` ステージごとの最高、`mute` 音

## 確認
- `node aotta-yatsu/tests/play.js [スクショの保存先]`：全10ステージの通しプレイ、6つの画面サイズのはみ出し、後ろからの視点になっているか、武器9個（順番・狙った所に当たるか・長押し・弱い順か・自動で出るか）、保存、共有画像、キーボード（2分弱。`ONLY=stage`・`ONLY=ui` で半分ずつ）
- `node aotta-yatsu/tests/og.js`：og.jpg を作り直す（Noto Sans JP が要る）
- `#test` を付けて開くと `window.T_` から中身を触れる（`T_.begin(6);T_.startPlay()` でステージ7から）
- 音は合成で、耳での確認はしていない（エラーが出ないことだけ確認）
