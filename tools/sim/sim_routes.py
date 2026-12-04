# 升级路线对比汇总（tools/sim/sim_routes.sh 调用）：
#   python3 sim_routes.py <out/sim30 目录> <基线标签> <路线标签...>
# 只比“最快回本”买法、基线和各路线都跑了的玩家与种子（同种子成对比较）。
# 判定：首富日比基线快超过 15% = 路线偏强（该路线可能一家独大），慢超过 15% = 偏弱（选了会吃亏）；
# 卡死（模拟天数内没到首富）单列。
import json
import statistics
import sys
from pathlib import Path

ROOT = Path(sys.argv[1])
BASE = sys.argv[2]
TAGS = sys.argv[3:]
KIND_ORDER = ['轻度', '普通', '重度', '看广告', '小额付费', '回流']
STAGES = [('shop', '小店'), ('shop2', '二号店'), ('diner', '餐厅'), ('flagship', '旗舰店'), ('factory', '工厂'), ('global', '全球'), ('space', '太空')]
LABEL = {
    'buy-tap': '买法：手艺与技能优先', 'buy-tool': '买法：设备优先', 'buy-staff': '买法：员工优先', 'buy-nocards': '买法：不买升级卡',
    'perk-craft': '秘方：只加手艺支', 'perk-industry': '秘方：只加产业支', 'perk-venture': '秘方：只加经营支',
    'route-takeout': '路线：每次外卖', 'route-export': '路线：每次全球扩张', 'route-cycle': '路线：三条轮流',
}
LIMIT = 0.15


def name(tag):
    return LABEL.get(tag[2:] if len(tag) > 2 and tag[1] == '-' else tag, tag)


def load(tag):
    out = {}
    for f in (ROOT / tag).glob('*_payback_*.json'):
        r = json.loads(f.read_text())
        out[(r['kind'], r['seed'])] = r
    return out


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def fmt(x, nd=0):
    return '-' if x is None else (f'{x:.{nd}f}' if nd else f'{round(x)}')


base = load(BASE)
rows = []
print(f'# 升级路线对比（基线 {BASE}，最快回本，同种子成对）\n')
print('首富 = 第几天到世界首富；钱够 = 生涯经营额第几天够首富（之后只等 12 家分店建完）；'
      '传承 = 首次重新开张时的累计在线分钟；Δ 相对基线（负 = 更快）。'
      f'判定：首富或钱够 |Δ| > {int(LIMIT * 100)}% 且差 2 天以上记为偏强 / 偏弱（钱够那一项说明经济强弱，首富被分店门槛压平时也看得出）。\n')
print('| 路线 | 玩家 | 种子 | 首富（基线 → 路线） | Δ | 钱够（基线 → 路线） | Δ | 首次传承分 | 传承次数 | 判定 |')
print('|---|---|---|---|---|---|---|---|---|---|')
flags = []
for tag in TAGS:
    runs = load(tag)
    for kind in KIND_ORDER:
        pairs = [(base[k], runs[k]) for k in runs if k[0] == kind and k in base]
        if not pairs:
            continue
        bt = med([b['tycoonDay'] for b, _ in pairs])
        rt = med([r['tycoonDay'] for _, r in pairs])
        stuck = sum(1 for _, r in pairs if r['tycoonDay'] is None)
        bp = med([b['firstPrestigeMin'] for b, _ in pairs])
        rp = med([r['firstPrestigeMin'] for _, r in pairs])
        npres = med([r['prestiges'] for _, r in pairs])
        bm = med([b['moneyReadyDay'] for b, _ in pairs])
        rm = med([r['moneyReadyDay'] for _, r in pairs])
        d = None if bt is None or rt is None else (rt - bt) / bt
        dm = None if bm is None or rm is None else (rm - bm) / bm
        # 差不到 2 天的不算（重度钱够第 5 天 → 第 4 天就是 -20%，其实只差一天）。
        real = [x for x, a, b in ((d, bt, rt), (dm, bm, rm)) if x is not None and abs(b - a) >= 2]
        worst = max(real, key=abs, default=None)
        verdict = '卡死' if stuck else ('偏强' if worst is not None and worst < -LIMIT else '偏弱' if worst is not None and worst > LIMIT else '持平')
        if verdict != '持平':
            flags.append((name(tag), kind, verdict, d, dm))
        pct = lambda x: '-' if x is None else f'{x * 100:+.0f}%'
        print(f'| {name(tag)} | {kind} | {len(pairs)} | {fmt(bt)} → {fmt(rt)} | {pct(d)} | {fmt(bm)} → {fmt(rm)} | {pct(dm)} | {fmt(bp)} → {fmt(rp)} | {fmt(npres)} | {verdict} |')

print('\n## 各阶段到达日（中位，基线 / 路线）\n')
print('| 路线 | 玩家 | ' + ' | '.join(n for _, n in STAGES) + ' |')
print('|---|---|' + '---|' * len(STAGES))
for tag in [BASE] + TAGS:
    runs = load(tag)
    for kind in KIND_ORDER:
        rs = [r for k, r in runs.items() if k[0] == kind and (tag == BASE or k in base)]
        if not rs:
            continue
        cells = [fmt(med([r['stageArrive'].get(s, {}).get('day') for r in rs])) for s, _ in STAGES]
        print(f'| {"基线" if tag == BASE else name(tag)} | {kind} | ' + ' | '.join(cells) + ' |')

print('\n## 需要看的\n')
if not flags:
    print(f'没有路线偏离基线超过 {int(LIMIT * 100)}%。')
for label, kind, verdict, d, dm in flags:
    parts = [f'首富 {d * 100:+.0f}%' if d is not None else '', f'钱够 {dm * 100:+.0f}%' if dm is not None else '']
    print(f'- {label} / {kind}：{verdict}（' + '，'.join(p for p in parts if p) + '）')
