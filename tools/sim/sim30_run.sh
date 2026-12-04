#!/usr/bin/env bash
# 30 天模拟整批：六类玩家 × 两种买法 × 种子。默认按工作室规定 nice 19、最多 4 个并行
# （SIM_PAR / SIM_NICE 可改）。已有结果的组合自动跳过（可中断后续跑）。
# 用法：tools/sim/sim30_run.sh [标签=base] [种子="1 2 3 4 5"] [玩家="heavy ads payer returner normal light"]
#   试方案：SIM_PATCH='{"world.WORLD.buildHoursMult":3}' tools/sim/sim30_run.sh 方案名
#   比路线：SIM_STRAT='perk=craft' SIM_POLICIES=payback tools/sim/sim30_run.sh r-perk-craft（tools/sim/sim_routes.sh 一次跑全套）
# 结果：tools/sim/out/sim30/<标签>/*.json，汇总 summary.md（sim30_agg.py）。
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TAG="${1:-base}"
SEEDS="${2:-1 2 3 4 5}"
KINDS="${3:-heavy ads payer returner normal light}"
OUT="$HERE/out/sim30/$TAG"
mkdir -p "$OUT"
printf '%s 钻石=%s 路线=%s\n' "${SIM_PATCH:-{\}}" "${SIM_GEMS:-speed}" "${SIM_STRAT:-默认}" > "$OUT/patch.json"
cd "$HERE/../test"
[ -e node_modules ] || { echo "tools/test/node_modules 不存在：先 npm ci，或链接主检出的 node_modules" >&2; exit 1; }
JOBS=""
for k in $KINDS; do for p in ${SIM_POLICIES:-payback afford}; do for s in $SEEDS; do
    [ -s "$OUT/${k}_${p}_${s}.json" ] || JOBS+="$k $p $s"$'\n'
done; done; done
echo "$(printf '%s' "$JOBS" | grep -c . || true) 个组合待跑 -> $OUT"
START_TS=$(date +%s)
export OUT
export SIM_DAYS="${SIM_DAYS:-}"   # 冒烟测试用：只跑前几天
export SIM_NICE="${SIM_NICE:-19}"   # 默认按工作室规定；放开时 SIM_NICE=0 SIM_PAR=16
printf '%s' "$JOBS" | xargs -r -P"${SIM_PAR:-4}" -L1 sh -c '
    f="$OUT/${0}_${1}_${2}.json"
    if timeout 5400 nice -n "$SIM_NICE" npx vite-node --config vitest.config.ts ../sim/sim30.ts -- "$0" "$1" "$2" $SIM_DAYS 2>"$f.err" | sed -n "s/^RESULT //p" > "$f.tmp" && [ -s "$f.tmp" ]; then
        mv "$f.tmp" "$f"; rm -f "$f.err"
    else
        echo "失败：$0 $1 $2（见 $f.err）" >&2
    fi
'
echo "用时 $(( ($(date +%s) - START_TS) / 60 )) 分钟"
python3 "$HERE/sim30_agg.py" "$OUT" > "$OUT/summary.md"
echo "汇总：$OUT/summary.md"
