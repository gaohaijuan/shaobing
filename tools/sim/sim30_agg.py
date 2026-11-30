#!/usr/bin/env python3
"""汇总 sim30 结果：各组合（玩家 × 买法）取种子中位数，对照 30 天目标逐条判定。
用法：python3 tools/sim/sim30_agg.py tools/sim/out/sim30/<标签> [对照标签目录]
输出 Markdown（中文）。"""
import json
import math
import statistics
import sys
from pathlib import Path

KIND_ORDER = ['轻度', '普通', '看广告', '重度', '小额付费', '回流']
POL = {'payback': '最快回本', 'afford': '能买就买'}
STAGES = ['stall', 'shop', 'shop2', 'diner', 'flagship', 'factory', 'global', 'space']
STAGE_CN = {'stall': '路边摊', 'shop': '小店', 'shop2': '二号店', 'diner': '餐厅', 'flagship': '旗舰店', 'factory': '工厂', 'global': '全球', 'space': '太空'}


def med(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return statistics.median(xs) if xs else None


def f(x, nd=0):
    if x is None:
        return '-'
    return f'{x:.{nd}f}'


def load(d):
    runs = []
    for p in sorted(Path(d).glob('*.json')):
        if p.name == 'patch.json':
            continue
        try:
            runs.append(json.loads(p.read_text()))
        except Exception:
            pass
    groups = {}
    for r in runs:
        groups.setdefault((r['kind'], r['policy']), []).append(r)
    return groups


def summarize(rs):
    s = {}
    s['n'] = len(rs)
    s['tycoon'] = med([r['tycoonDay'] for r in rs])
    s['tycoon_all'] = [r['tycoonDay'] for r in rs]
    s['money'] = med([r.get('moneyReadyDay') for r in rs])
    s['fp'] = med([r['firstPrestigeMin'] for r in rs])
    s['d1st'] = med([r['day1Stages'] for r in rs])
    s['arrive'] = {st: med([r['stageArrive'].get(st, {}).get('day') for r in rs]) for st in STAGES}
    s['arrive_min'] = {st: med([r['stageArrive'].get(st, {}).get('onlineMin') for r in rs]) for st in STAGES}
    s['dwell'] = {st: med([r['stageDwellMin'].get(st) for r in rs]) for st in STAGES}
    s['gapE'] = med([r['maxGapEarly'] for r in rs])
    s['gapL'] = med([r['maxGapLate'] for r in rs])
    s['gaps'] = [dict(g, seed=r['seed']) for r in rs for g in r['gaps']]
    # 每次打开的大时刻
    allsess = [x for r in rs for x in r['sessions']]
    s['mom_per_sess'] = statistics.mean([x['moments'] for x in allsess]) if allsess else None
    s['zero_share'] = sum(1 for x in allsess if x['moments'] == 0 and x['day'] > 1) / max(1, sum(1 for x in allsess if x['day'] > 1))
    s['d1_interval'] = med([r['day1OnlineMin'] / r['day1Moments'] if r['day1Moments'] else None for r in rs])
    by_day = {}
    for x in allsess:
        by_day.setdefault(x['day'], []).append(x['moments'])
    s['mom_by_day'] = {d: statistics.mean(v) for d, v in by_day.items()}
    off = [o for r in rs for o in r['offline8h']]
    s['off_buys_early'] = med([o['buys'] for o in off if o['day'] <= 3])
    s['off_buys_late'] = med([o['buys'] for o in off if o['day'] > 3])
    s['off_min_early'] = med([o['onlineMinEq'] for o in off if o['day'] <= 3])
    s['off_min_late'] = med([o['onlineMinEq'] for o in off if o['day'] > 3])
    s['ret'] = [(x['day'], x['gapH'], x['buys']) for r in rs for x in r['returnBuys'] if x['gapH'] > 20]
    s['plateaus'] = [dict(p, seed=r['seed']) for r in rs for p in r['plateaus']]
    s['branch'] = med([len(r.get('branchDays', [])) for r in rs])
    s['branch_days'] = rs[0].get('branchDays', [])
    s['prestiges'] = med([r['prestiges'] for r in rs])
    s['gemH'] = med([r.get('gemSpeed', {}).get('hours') for r in rs])
    # 广告
    kinds = {}
    daily_share = []
    ads_per_day = []
    for r in rs:
        for d in r['adDaily']:
            oc, om = d['onlineCoins'], d['onlineMin']
            if om <= 0 or oc <= 0:
                continue
            per_min = oc / om
            tot_n = sum(v[0] for v in d['byKind'].values())
            tot_c = sum(v[1] for v in d['byKind'].values())
            if tot_n:
                ads_per_day.append(tot_n)
                daily_share.append(tot_c / oc)
            for k, (n, c) in d['byKind'].items():
                e = kinds.setdefault(k, {'n': 0, 'vals': []})
                e['n'] += n
                if n:
                    e['vals'].append(c / n / per_min)
    s['ads'] = {k: {'n': v['n'], 'min': med(v['vals'])} for k, v in kinds.items()}
    s['ad_share_med'] = med(daily_share)
    # 取 P90：刚传承完的那天在线收入很小，最大值会被这种日子放大到几千倍，没有意义。
    s['ad_share_max'] = sorted(daily_share)[int(len(daily_share) * 0.9)] if daily_share else None
    s['ads_per_day'] = med(ads_per_day)
    # 内购
    iap = {}
    for r in rs:
        for i in r['iap']:
            e = iap.setdefault(i['product'], {'cpsH': 0.0, 'realH': 0.0, 'use': [], 'runs': set()})
            e['runs'].add(r['seed'])
            e['cpsH'] += i['baseCpsHours']
            # 折合买的那天平均每小时总收入（在线 + 离线）。
            le = r['dailyLogEarn'][i['day'] - 1] if i['day'] - 1 < len(r['dailyLogEarn']) else None
            if i['coins'] and le is not None:
                e['realH'] += i['coins'] / (10 ** le / 24)
            if i['use'] != '到账':
                e['use'].append(i['use'])
    for k, e in iap.items():
        n = max(1, len(e['runs']))
        e['cpsH'] /= n
        e['realH'] /= n
        e['use'] = sorted(set(e['use']))
    s['iap'] = iap
    return s


def main():
    d = sys.argv[1]
    G = load(d)
    S = {k: summarize(v) for k, v in G.items()}
    patch = (Path(d) / 'patch.json').read_text().strip() if (Path(d) / 'patch.json').exists() else '{}'
    out = []
    w = out.append
    w(f'# sim30 汇总：{Path(d).name}（补丁 {patch}）\n')
    w('## 1. 首富与阶段（种子中位数；阶段 = 第几天首次到达）\n')
    w('| 玩家 | 买法 | 种子 | 首富 | 钱够首富 | 首次传承(在线分) | 第1天阶段数 | ' + ' | '.join(STAGE_CN[x] for x in STAGES[1:]) + ' | 传承次数 | 钻石加速分店(小时) |')
    w('|' + '---|' * (10 + len(STAGES) - 1))
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if not s:
                continue
            w(f"| {kn} | {POL[pol]} | {s['n']} | {f(s['tycoon'])} {s['tycoon_all']} | {f(s['money'])} | {f(s['fp'])} | {f(s['d1st'])} | " + ' | '.join(f(s['arrive'][x]) for x in STAGES[1:]) + f" | {f(s['prestiges'])} | {f(s['gemH'])} |")
    w('\n## 2. 第一轮在各阶段停留（在线分钟）\n')
    w('| 玩家 | 买法 | ' + ' | '.join(STAGE_CN[x] for x in STAGES[:-1]) + ' |')
    w('|' + '---|' * (2 + len(STAGES) - 1))
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if s:
                w(f'| {kn} | {POL[pol]} | ' + ' | '.join(f(s['dwell'][x], 1) for x in STAGES[:-1]) + ' |')
    w('\n## 3. 卡住（在线时两次购买之间的最长空档，秒；违规 = 前 3 天 >60 秒、之后 >180 秒）\n')
    w('| 玩家 | 买法 | 前3天最长 | 之后最长 | 违规次数(全部种子) | 第一小时内违规 |')
    w('|---|---|---|---|---|---|')
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if s:
                first_hour = sum(1 for g in s['gaps'] if g.get('onlineMin', 99) < 60)
                w(f"| {kn} | {POL[pol]} | {f(s['gapE'])} | {f(s['gapL'])} | {len(s['gaps'])} | {first_hour} |")
    w('\n违规明细（每组最多 8 条，按时长排序）：\n')
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if s and s['gaps']:
                top = sorted(s['gaps'], key=lambda g: -g['sec'])[:8]
                items = '；'.join(f"种子{g['seed']} 第{g['day']}天 在线{g.get('onlineMin', 0):.0f}分 {STAGE_CN.get(g['stage'], g['stage'])} 等{g['sec']}秒 买{g['waitedFor']}" for g in top)
                w(f'- {kn}/{POL[pol]}：{items}')
    w('\n## 4. 大时刻（新设备/员工首次、新阶段、剧情晋升、传承、分店开张、研发完成、数字进位、首富）\n')
    w('| 玩家 | 买法 | 每次打开平均 | 第2天起零时刻的打开占比 | 第1天平均几分钟一次 | 第1/2/3/7/14天每次打开 |')
    w('|---|---|---|---|---|---|')
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if s:
                bd = s['mom_by_day']
                w(f"| {kn} | {POL[pol]} | {f(s['mom_per_sess'], 1)} | {s['zero_share']*100:.0f}% | {f(s['d1_interval'], 1)} | " + ' / '.join(f(bd.get(x), 1) for x in (1, 2, 3, 7, 14)) + ' |')
    w('\n## 5. 离线回来（8 小时，拷存档试算）\n')
    w('| 玩家 | 买法 | 前3天能买几级(封顶50) | 之后 | 前3天折合离开时在线分钟 | 之后 | 3 天不上线回来（间隔小时，开头 5 秒买几级） |')
    w('|---|---|---|---|---|---|---|')
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if s:
                ret = '；'.join(f'第{d}天 {h:.0f}h {b}级' for d, h, b in s['ret'][:3]) or '-'
                w(f"| {kn} | {POL[pol]} | {f(s['off_buys_early'])} | {f(s['off_buys_late'])} | {f(s['off_min_early'])} | {f(s['off_min_late'])} | {ret} |")
    w('\n## 6. 平台期（当天经营额比前一天涨不到 10%，连续 ≥2 天）\n')
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if s:
                pl = '；'.join(f"种子{p['seed']} 第{p['fromDay']}天起 {p['days']}天" for p in s['plateaus'][:6]) or '无'
                w(f"- {kn}/{POL[pol]}：{pl}；分店开张日（种子1）{s['branch_days']}")
    w('\n## 7. 广告价值（每次折合当天在线每分钟收入的分钟数；营业加速含离线部分）\n')
    w('| 玩家 | 买法 | 每天看几次 | 各类：次数 / 每次几分钟 | 每天广告所得 / 在线收入（中位 / P90） |')
    w('|---|---|---|---|---|')
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if s and s['ads_per_day']:
                ks = '；'.join(f"{k} {v['n']}/{f(v['min'])}" for k, v in s['ads'].items() if v['n'])
                w(f"| {kn} | {POL[pol]} | {f(s['ads_per_day'])} | {ks} | {f(s['ad_share_med'] * 100)}% / {f(s['ad_share_max'] * 100)}% |")
    w('\n## 8. 内购（钻石用途；小时 = 折合当时每秒产量的小时数 / 折合买的那天平均每小时总收入）\n')
    for kn in KIND_ORDER:
        for pol in POL:
            s = S.get((kn, pol))
            if s and s['iap']:
                for prod, e in s['iap'].items():
                    w(f"- {kn}/{POL[pol]} {prod}：{f(e['cpsH'], 1)} 小时产量 / {f(e['realH'], 1)} 小时实际收入；用途 {'、'.join(e['use'])}")
    # 目标判定（最快回本为准）
    w('\n## 9. 目标判定（最快回本；卡住看能买就买）\n')
    P = lambda kn, pol='payback': S.get((kn, pol))
    rows = []
    def ty(kn):
        s = P(kn)
        return s['tycoon'] if s else None
    n = ty('普通')
    rows.append(('普通首富 28–35 天', f(n), n is not None and 28 <= n <= 35))
    x = ty('轻度')
    rows.append(('轻度首富 ≤60 天', f(x), x is not None and x <= 60))
    x = ty('重度')
    rows.append(('重度首富 ≥12 天', f(x), x is not None and x >= 12))
    x = ty('看广告')
    rows.append(('看广告比普通快 20–30%', f'{f(x)}（快 {f((1 - x / n) * 100) if x and n else "-"}%）', bool(x and n and 0.7 <= x / n <= 0.8)))
    x = ty('小额付费')
    rows.append(('小额付费最多快 35%', f'{f(x)}（快 {f((1 - x / n) * 100) if x and n else "-"}%）', bool(x and n and x / n >= 0.65)))
    s = P('普通')
    if s:
        rows.append(('第 1 天解锁 ≥2 个阶段', f(s['d1st']), s['d1st'] is not None and s['d1st'] >= 2))
        rows.append(('首次传承 40–60 在线分钟', f(s['fp']), s['fp'] is not None and 40 <= s['fp'] <= 60))
        rows.append(('第 1 天每 3–5 分钟一个大时刻', f(s['d1_interval'], 1), s['d1_interval'] is not None and 3 <= s['d1_interval'] <= 5))
        ob = s['off_buys_early']
        # 一级一级都算的话总是几十级，按“折合在线几分钟”另看，判定留给人。
        rows.append(('8 小时离线能买 1–3 样', f'{f(ob)} / {f(s["off_buys_late"])} 级；折合在线 {f(s["off_min_early"])} / {f(s["off_min_late"])} 分钟', None))
        rows.append(('经营额平台期不超过 1 天', str(len(s['plateaus'])) + ' 段', len(s['plateaus']) == 0))
    a = S.get(('普通', 'afford'))
    if a:
        rows.append(('卡住：前 3 天每段 ≤60 秒、之后 ≤3 分钟（能买就买）', f"{f(a['gapE'])} / {f(a['gapL'])} 秒", (a['gapE'] or 0) <= 60 and (a['gapL'] or 0) <= 180))
    if s:
        rows.append(('任何时候 5 分钟内有可达目标（最快回本）', f"最长 {f(max(s['gapE'] or 0, s['gapL'] or 0))} 秒", max(s['gapE'] or 0, s['gapL'] or 0) <= 300))
    ad = P('看广告')
    if ad and ad['ads']:
        vals = {k: v['min'] for k, v in ad['ads'].items() if v['n']}
        ok = all(v is not None and 5 <= v <= 20 for v in vals.values())
        rows.append(('每次广告值 5–20 分钟收入', '；'.join(f'{k} {f(v)}' for k, v in vals.items()), ok))
        rows.append(('每天广告所得 ≤ 当天在线收入 50%', f"中位 {f(ad['ad_share_med'] * 100)}% / P90 {f(ad['ad_share_max'] * 100)}%", (ad['ad_share_med'] or 0) <= 0.5))
    pay = P('小额付费')
    if pay and pay['iap']:
        c = pay['iap'].get('pizza.gems.80')
        m = pay['iap'].get('pizza.gems.500')
        if c:
            rows.append(('最便宜包 ≈2–4 小时收入', f"{f(c['cpsH'], 1)} 小时产量 / {f(c['realH'], 1)} 小时实际收入", 2 <= c['realH'] <= 4))
        if m:
            rows.append(('中档包 ≈8–12 小时收入', '、'.join(m['use']), None))
    w('| 目标 | 结果 | 判定 |')
    w('|---|---|---|')
    for name, val, ok in rows:
        w(f"| {name} | {val} | {'需判断' if ok is None else '通过' if ok else '不通过'} |")
    print('\n'.join(out))


if __name__ == '__main__':
    main()
