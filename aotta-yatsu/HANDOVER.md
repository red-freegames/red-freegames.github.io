# 『煽った奴が悪い！』引き継ぎ資料

高速道路で煽ってきた車を、ボコボコにして返り討ちにする3Dゲーム。`index.html` に全部入り（絵も音もコードで作っている。画像・音声ファイルなし）。
3Dは隣の `three.min.js`（three.js 0.179.1 から使う部品だけを集めたもの）。ハッシュタグは `#煽った奴が悪い`。

## 依頼（いちばん大事なこと）
「高速で煽り運転してきたカスをボコボコにするゲーム。（中略）仲間を呼ぶ、銃撃を加えるとか、どんどんアイテムが追加されて、だんだんとビームを打つ、隕石を落とすとかあり得ない技にしていく」
- **こだわる所は3つ**：ボコボコにされている時の運転手のリアクション／周りの応援／パトカーが来るが「煽った奴が悪い！」で新しいアイテムをくれる
- カスの車は、ステージが進むごとに壊れづらくなる（その分長く遊べる）
- ゲーム性は低くていい。**とにかくスカッとさせる**。負け・時間切れ・外れは作らない

## 流れ（1ステージ）
1. 煽られる → 追い抜かれる → 急ブレーキ（`updIntro`。スキップできる）
2. 反撃（`mode='play'`）。連打で体当たり（`ram`。押した側からぶつかる）、下のボタンか数字キーで武器（`fire`）。武器はためなしで待ち時間だけ
3. 耐久が62%になると警察（`startPolice`）。カスが助けを求める → 「煽った奴が悪い！！」→ カス絶望 → 新しい武器をくれる。持っているステージをやり直したときは、応援がいきなり満タンになる
4. 耐久0で「とどめ」（4.2秒の連打、`startTodome`）→ 爆発（`startKO`）→ 野次馬の前で土下座 → 結果（修理費は全額自己負担）
- 応援ゲージは攻撃でたまる。満タンで「大声援」：7秒間、ダメージ2倍、武器の待ち時間半分
- 10人倒すと2周目（耐久が 1+1.5×周 倍）。武器は10個とも持ったまま
- **警察を待っている間（耐久62%以下）は武器を撃てない**。武器が重なり続けると、警察が来る前に倒してしまうため

## 調整する場所（`index.html` の中。上から順）
- `JERK`：煽ってくる10人。`hp` 耐久、`yen` 修理費、`spec` 車の形、`look` 顔、`ph` 残り耐久ごとのセリフ5段階、`pol` 警察への反応、`sorry` 土下座のセリフ
- `ITEM`：武器10個。`d` ダメージ、`cd` 待ち時間、`re` くらったときのセリフ、`ch` 周りの声。動きは `ATK` の同じ名前の関数
- `GIVER`：武器をくれる10人（ステージ順）
- `CHEER`・`RAMC`：沿道の声、`NEWS`：中継のテロップ、`RANK`：称号
- `EXPR`・`faceDraw`：顔。表情は数字の組で、間をなめらかにつなぐ。`dmg` が増えると、すす・ばんそうこう・たんこぶ・歯抜け・アフロが増える
- `SPEC`・`makeCar`：車の形。へこみは頂点を動かしている（`dent`）。部品は `detach` で外れる
- `THEME`：景色10種
- かかる時間の目安（自動プレイ、1秒4回タップ、イントロ抜き）：26・27・32・35・39・43・44・57・57・70秒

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
localStorage `aotta-yatsu-v1`：`own` 持っている武器の数、`c` 倒した人数、`lap` 周回、`tot` 通算の修理費、`best` ステージごとの最高、`mute` 音

## 確認
- `node aotta-yatsu/tests/play.js [スクショの保存先]`：全10ステージの通しプレイ、6つの画面サイズのはみ出し、保存、共有画像、キーボード（1分弱）
- `node aotta-yatsu/tests/og.js`：og.jpg を作り直す（Noto Sans JP が要る）
- `#test` を付けて開くと `window.T_` から中身を触れる（`T_.begin(6);T_.startPlay()` でステージ7から）
- 音は合成で、耳での確認はしていない（エラーが出ないことだけ確認）
