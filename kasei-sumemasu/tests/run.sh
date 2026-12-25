#!/bin/bash
# bash tests/run.sh … ロジックと画面の検証。cdnjs に出られない環境では THREE_JS=three.min.js(r128) のパス を渡す
cd "$(dirname "$0")" && node logic.js & A=$!; cd "$(dirname "$0")" && node ui.js & B=$!; wait $A; a=$?; wait $B; b=$?; exit $((a + b))
