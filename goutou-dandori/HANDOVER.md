# 強盗は段取りが9割（goutou-dandori）

単一ファイルのブラウザゲーム。`index.html` に `<script>` が2つ。

- 1つ目：ロジック（データと進行）。`globalThis.__GD__` に公開。DOMに触らないので Node でも動く。
  - `CREW` / `ITEMS` / `DISGUISES` / `VEHICLES` / `SCOUTS`：仲間・道具・変装・逃走車・下見の値段と性能
  - `STAGES`：全6ステージ。ASCIIマップ、警備員の巡回（昼/夜）、カメラ、客、レーザー、予算・ノルマ、逃走の難しさ
  - 実行フェイズ：`startExec` → `moveCrew` / `doAction` / `endTurn`（警備員の視界は90°・5マス、カメラは怪しさメーター4で通報）
  - 逃走フェイズ：`genCity`（毎回ランダムな15×12の街）→ `startEscape` → `esMove` / `esUse`
  - ランク：`rankOf`（S＝ノルマ1.6倍以上かつ通報なし／A＝1.3倍以上 or 通報なし／B＝ノルマ達成）
- 2つ目：画面（DOM・キャンバス）。`globalThis.__GD_UI__` に公開。
  - 先頭の `R3` が3D表示（Three.js r128 を cdnjs から読む）。実行・逃走・タイトルの盤面を立体で描く。床は2D図面（`drawBank`/`drawCity` の `flat:true`）をそのままテクスチャに貼り、壁・扉・金庫・人・車を3Dで重ねる。
  - WebGL か Three.js が使えないときは `R3.ok=false` になり、従来の2D図面で動く。下見・作戦の地図は青図面（2D）のまま。
- セーブ：localStorage `gd_save_v1`（ステージごとの最高額・ランク、解放ステージ、説明を見たか）

## 調整するとき
- ステージの難しさは `STAGES[i]` の `budget`（予算）・`norm`（ノルマ）・`policeT`（通報から警察到着まで）・`esc`（逃走時のパトカー数など）
- マップ記号は `STAGES` の前のコメントを参照
