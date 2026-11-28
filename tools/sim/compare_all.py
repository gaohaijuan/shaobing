"""Pacing comparison (content-v4 §13): every profile at five restart timings.

Usage, from the repo root of the scheme to test:
    python3 tools/sim/compare_all.py <scheme label> '<json patch>' [workers]
Writes one JSON line per run to tools/sim/out/compare.jsonl: the profile,
the patch with its worthwhileShare, the World's Richest day and restarts.
The seed is fixed in tools/sim/run.ts, so the same inputs give the same days.
"""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'tools/sim/out/compare.jsonl'
SHARES = [0.25, 0.5, 1, 2, 4]
PROFILES = ['普通玩家', '轻度玩家', '重度玩家']


def run(job):
    label, patch = job
    cmd = ['npx', 'vite-node', '--config', 'vitest.config.ts', '../sim/compare.ts', '--', label, patch['_profile'],
           json.dumps({k: v for k, v in patch.items() if k != '_profile'})]
    out = subprocess.run(cmd, cwd=ROOT / 'tools/test', env={**__import__('os').environ, 'SIM_LIB': '1'}, capture_output=True, text=True).stdout
    return [l[len('RESULT '):] for l in out.splitlines() if l.startswith('RESULT ')]


if __name__ == '__main__':
    label, base = sys.argv[1], json.loads(sys.argv[2])
    workers = int(sys.argv[3]) if len(sys.argv) > 3 else 15
    jobs = [(label, {**base, 'balance.PRESTIGE.worthwhileShare': s, '_profile': p}) for s in SHARES for p in PROFILES]
    OUT.parent.mkdir(exist_ok=True)
    with ThreadPoolExecutor(workers) as ex, OUT.open('a', encoding='utf-8') as f:
        for lines in ex.map(run, jobs):
            for l in lines:
                f.write(l + '\n')
