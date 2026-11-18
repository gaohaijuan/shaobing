// Pacing simulator: plays the real core rules with a scripted player and
// prints when each milestone is reached. Run: cd tools/test && npm run sim
import { Game } from '../../assets/scripts/core/game';
import { ITEMS, STAFF, TOOLS, TAP } from '../../assets/scripts/config/items';
import { PERKS } from '../../assets/scripts/config/perks';
import { RANKS } from '../../assets/scripts/config/balance';
import { breakthroughCount, isItemVisible, levelCost, previewRates, Target } from '../../assets/scripts/core/rules';
import { formatNumber } from '../../assets/scripts/core/format';

interface Profile {
    name: string;
    // [startHourOfDay, minutes] per day; the first entry of day 0 is the install session.
    day0: [number, number][];
    daily: [number, number][];
    // Effective taps per second while online (rhythm player ~2 taps/s with crits ≈ 6).
    tapValuePerSec: number;
    goldenCatchRate: number;
    days: number;
}

const PROFILES: Profile[] = [
    { name: '普通玩家', day0: [[20, 25], [22, 8]], daily: [[8, 5], [12.5, 5], [21, 8]], tapValuePerSec: 4, goldenCatchRate: 0.7, days: 10 },
    { name: '轻度玩家', day0: [[20, 15]], daily: [[8, 3], [21, 5]], tapValuePerSec: 3, goldenCatchRate: 0.5, days: 14 },
    { name: '重度玩家', day0: [[19, 60], [22, 20]], daily: [[7.5, 15], [12.5, 10], [18, 15], [22, 15]], tapValuePerSec: 5, goldenCatchRate: 0.9, days: 7 },
];

const HOUR = 3600_000;
const START = Date.UTC(2026, 0, 5, 0, 0, 0); // a Monday, treated as local midnight

function nameOf(t: Target): string {
    return t === 'tap' ? TAP.name : ITEMS.find(i => i.id === t)!.name;
}

function incomeOf(g: Game, rates: { baseCps: number; click: number }, tapValuePerSec: number): number {
    return rates.baseCps + rates.click * tapValuePerSec;
}

// Greedy: minimise time-to-afford + payback time, over one level of anything.
function pickTarget(g: Game, now: number, tapValuePerSec: number): { target: Target; cost: number } | null {
    const s = g.state;
    const ctx = { now, hour: 12 };
    const base = incomeOf(g, g.rates(now), tapValuePerSec);
    let best: { target: Target; cost: number; score: number } | null = null;
    const targets: Target[] = ['tap', ...ITEMS.filter(d => isItemVisible(s, d)).map(d => d.id)];
    for (const t of targets) {
        const cost = levelCost(s, t, 1);
        const gain = incomeOf(g, previewRates(s, ctx, t, 1), tapValuePerSec) - base;
        if (gain <= 0) continue;
        const wait = Math.max(0, cost - s.run.coins) / Math.max(base, 1e-9);
        const score = wait + cost / gain;
        if (!best || score < best.score) best = { target: t, cost, score };
    }
    return best;
}

// Elapsed since install for the first hour, then calendar day and clock time.
function fmtTime(sinceInstall: number, now: number): string {
    const min = sinceInstall / 60_000;
    if (min < 60) return `${min.toFixed(1)}分`;
    const day = Math.floor((now - START) / (24 * HOUR)) + 1;
    const clock = ((now - START) % (24 * HOUR)) / HOUR;
    return `第${day}天 ${Math.floor(clock)}:${String(Math.round((clock % 1) * 60)).padStart(2, '0')}`;
}

function levelsLine(g: Game): string {
    const parts = [`手艺${g.state.run.tapLevel}`];
    for (const d of [...TOOLS, ...STAFF]) {
        const l = g.state.run.levels[d.id];
        if (l > 0) parts.push(`${d.name}${l}`);
    }
    return parts.join(' ');
}

function simulate(p: Profile): void {
    let rngState = 12345;
    const rng = { next: () => ((rngState = (rngState * 1103515245 + 12345) % 2147483648) / 2147483648) };
    const firstStart = START + p.day0[0][0] * HOUR;
    const g = new Game({ now: firstStart, rng, hourOf: t => Math.floor(((t - START) % (24 * HOUR)) / HOUR) });
    const log: string[] = [];
    let online = 0;
    const mark = (now: number, what: string) =>
        log.push(`  ${fmtTime(now - firstStart, now).padEnd(12)} 在线${(online / 60_000).toFixed(0).padStart(4)}分  ${what}`);

    const firstBuy = new Set<string>();
    let autoOvertook = false;
    let goldenCaught = 0;
    let prestigeAvailableMarked = false;
    // Breakthroughs bought on a tool/staff while a later item of the same line
    // was already owned: evidence of "go back and push the old one".
    let revisits = 0;
    const revisitSamples: string[] = [];

    for (let day = 0; day < p.days; day++) {
        const sessions = day === 0 ? p.day0 : p.daily;
        for (const [hour, minutes] of sessions) {
            const start = START + day * 24 * HOUR + hour * HOUR;
            const off = g.settleOffline(start);
            if (off.coins > 0 && day < 2) mark(start, `离线收益 ${formatNumber(off.coins)}（${(off.seconds / 3600).toFixed(1)}小时${off.capped ? '，已封顶' : ''}）`);
            for (let sec = 0; sec < minutes * 60; sec++) {
                const now = start + sec * 1000;
                g.tick(now);
                const rates = g.rates(now);
                // Credit taps as a lump: the heat mechanic is folded into tapValuePerSec.
                (g as any).earn(rates.click * p.tapValuePerSec);
                if (!autoOvertook && rates.baseCps > rates.click * p.tapValuePerSec) {
                    autoOvertook = true;
                    mark(now, `自动产量首次超过手点（每秒自动 ${formatNumber(rates.baseCps)} vs 手点 ${formatNumber(rates.click * p.tapValuePerSec)}）`);
                }
                if (g.goldenVisible() !== null && rng.next() < p.goldenCatchRate / 3) {
                    const out = g.clickGolden(now);
                    if (out && goldenCaught++ === 0) mark(now, `第一次金烧饼：${out.kind}`);
                }
                for (const e of g.drainEvents()) {
                    if (e.type === 'rankUp') mark(now, `剧情榜晋升：${RANKS[e.rank].name}`);
                    if (e.type === 'tycoon') mark(now, '*** 世界首富 ***');
                }
                for (let i = 0; i < 50; i++) {
                    const pick = pickTarget(g, now, p.tapValuePerSec);
                    if (!pick || pick.cost > g.state.run.coins) break;
                    const t = pick.target;
                    const before = t === 'tap' ? g.state.run.tapLevel : g.state.run.levels[t];
                    if (!g.buyLevels(t, 1)) break;
                    const after = before + 1;
                    if (t !== 'tap' && before === 0 && !firstBuy.has(t) && g.state.perm.prestigeCount === 0) {
                        firstBuy.add(t);
                        mark(now, `首次获得 ${nameOf(t)}（每秒自动 ${formatNumber(g.rates(now).baseCps)}）`);
                    }
                    if (t !== 'tap' && breakthroughCount(after) > breakthroughCount(before) && after >= 50) {
                        const def = ITEMS.find(d => d.id === t)!;
                        const line = def.line === 'tool' ? TOOLS : STAFF;
                        const newer = line.slice(line.indexOf(def) + 1).some(d => g.state.run.levels[d.id] > 0);
                        if (newer) {
                            revisits++;
                            if (revisitSamples.length < 6) revisitSamples.push(`${fmtTime(now - firstStart, now)} ${def.name}→Lv.${after}`);
                        }
                    }
                }
                const prev = g.prestigePreview();
                if (!prestigeAvailableMarked && prev.gain >= 1) {
                    prestigeAvailableMarked = true;
                    mark(now, '可以传承（1点秘方）');
                }
                // Prestige when it at least doubles claimed points and gives >= 3.
                if (prev.gain >= Math.max(3, g.state.perm.prestigeClaimed)) {
                    g.prestige(now, g.state.perm.prestigeCount === 0 ? null : 'heritage');
                    for (let k = 0; k < 2; k++) for (const perk of PERKS) g.buyPerk(perk.id);
                    mark(now, `传承#${g.state.perm.prestigeCount}：+${prev.gain}点（累计${g.state.perm.prestigeClaimed}），已有秘方 ${g.state.perm.perks.length} 项`);
                }
                online += 1000;
                if (online === 5 * 60_000 || online === 15 * 60_000) mark(now, `等级快照：${levelsLine(g)}`);
            }
        }
        const end = START + (day + 1) * 24 * HOUR;
        log.push(`  -- 第${day + 1}天结束：生涯经营额 ${formatNumber(g.state.perm.lifetimeEarned)}，每秒 ${formatNumber(g.rates(end).baseCps)}，累计在线 ${(online / 60_000).toFixed(0)} 分钟`);
        log.push(`     ${levelsLine(g)}`);
        if (g.state.perm.tycoonAt !== null && day >= 1) break;
    }
    log.push(`  回头冲老项目的突破（≥50级，且同线已有更新的项目）：${revisits} 次；例：${revisitSamples.join('；')}`);
    console.log(`\n=== ${p.name} ===`);
    console.log(log.join('\n'));
}

const only = process.argv[2];
for (const p of PROFILES) {
    if (!only || p.name === only) simulate(p);
}
