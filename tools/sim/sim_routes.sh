#!/usr/bin/env bash
# 升级路线对比（docs/work-log/sim-routes/report.md）：从默认玩法出发每次只改一项，
# 轻度 / 普通 / 重度 × 最快回本 × 3 个种子，再和基线比首富日、首次传承、各阶段到达日。
# 用法：tools/sim/sim_routes.sh [基线标签=v12-base]；已跑过的组合自动跳过。
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
BASE="${1:-v12-base}"
SEEDS="${SIM_SEEDS:-1 2 3}"
KINDS="${SIM_KINDS:-light normal heavy}"
VARIANTS="buy=tap buy=tool buy=staff buy=nocards perk=craft perk=industry perk=venture route=takeout route=export route=cycle"
for v in $VARIANTS; do
    SIM_STRAT="$v" SIM_POLICIES=payback "$HERE/sim30_run.sh" "r-${v/=/-}" "$SEEDS" "$KINDS"
done
python3 "$HERE/sim_routes.py" "$HERE/out/sim30" "$BASE" $(for v in $VARIANTS; do printf 'r-%s ' "${v/=/-}"; done) > "$HERE/out/sim30/routes.md"
echo "对比：$HERE/out/sim30/routes.md"
