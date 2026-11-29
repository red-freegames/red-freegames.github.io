#!/bin/bash
# 『同盟ルーレット戦国記』検証ハーネス
#   bash tests/run.sh          … ロジック検証（仕様§14の受け入れ基準）＋ブラウザでの通しプレイ
#   bash tests/run.sh report   … プレイヤーモデル別の結末分布表（BOT_N=試行数 BOT_S=戦略,...）
set -e
cd "$(dirname "$0")"
python3 - <<'PY'
import re
src = open('../index.html', encoding='utf-8').read()
blocks = re.findall(r'<script>(.*?)</script>', src, re.S)
assert len(blocks) == 2, 'script blocks must be exactly 2 (logic, UI)'
open('b0.js', 'w', encoding='utf-8').write(blocks[0])
PY
trap 'rm -f b0.js run-*.js' EXIT
node --check b0.js
if [ "$1" = "report" ]; then
  cat b0.js bot-lib.js bot-report.js > run-report.js && node run-report.js
  exit 0
fi
echo '--- logic ---'
cat b0.js bot-lib.js driver-logic.js > run-logic.js && node run-logic.js
echo '--- ui (chromium) ---'
node ui.js
echo 'ALL HARNESS SUITES DONE'
