// Pacing simulator: plays the real core rules with a scripted player and
// prints when each milestone is reached. Run: cd tools/test && npm run sim
import { Game } from '../../assets/scripts/core/game';
import { BUILDINGS, BuildingId } from '../../assets/scripts/config/buildings';
import { PERKS } from '../../assets/scripts/config/perks';
import { RANKS } from '../../assets/scripts/config/balance';
import { buildingCost, isBuildingVisible, upgradeCost } from '../../assets/scripts/core/rules';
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

type Action = { kind: 'building'; id: BuildingId } | { kind: 'upgrade'; id: string };

function incomeOf(g: Game, now: number, tapValuePerSec: number): number {
    const r = g.rates(now);
    return r.baseCps + r.click * tapValuePerSec;
}

// Greedy: minimise time-to-afford + payback time.
function pickAction(g: Game, now: number, tapValuePerSec: number): { action: Action; cost: number } | null {
    const s = g.state;
    const base = incomeOf(g, now, tapValuePerSec);
    let best: { action: Action; cost: number; score: number } | null = null;
    const consider = (action: Action, cost: number, gain: number) => {
        if (gain <= 0) return;
        const wait = Math.max(0, cost - s.run.coins) / Math.max(base, 1e-9);
        const score = wait + cost / gain;
        if (!best || score < best.score) best = { action, cost, score };
    };
    for (const b of BUILDINGS) {
        if (!isBuildingVisible(s, b)) continue;
        const cost = buildingCost(s, b.id, 1);
        s.run.buildings[b.id]++;
        const gain = incomeOf(g, now, tapValuePerSec) - base;
        s.run.buildings[b.id]--;
        consider({ kind: 'building', id: b.id }, cost, gain);
    }
    for (const u of g.availableUpgrades()) {
        const cost = upgradeCost(s, u);
        s.run.upgrades.push(u.id);
        let gain = incomeOf(g, now, tapValuePerSec) - base;
        s.run.upgrades.pop();
        // Cost-cut upgrades have no direct gain; value them as a modest one.
        if (u.effect.kind === 'upgradeCost') gain = base * 0.05;
        consider({ kind: 'upgrade', id: u.id }, cost, gain);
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

function simulate(p: Profile): void {
    let rngState = 12345;
    const rng = { next: () => ((rngState = (rngState * 1103515245 + 12345) % 2147483648) / 2147483648) };
    const firstStart = START + p.day0[0][0] * HOUR;
    const g = new Game({ now: firstStart, rng, hourOf: t => Math.floor(((t - START) % (24 * HOUR)) / HOUR) });
    const log: string[] = [];
    let online = 0;
    const mark = (now: number, what: string) =>
        log.push(`  ${fmtTime(now - firstStart, now).padEnd(12)} 在线${(online / 60_000).toFixed(0).padStart(4)}分  ${what}`);

    const seenBuildings = new Set<string>();
    const seenUpgrades = new Set<string>();
    let goldenCaught = 0;
    let prestigeAvailableMarked = false;

    for (let day = 0; day < p.days; day++) {
        const sessions = day === 0 ? p.day0 : p.daily;
        for (const [hour, minutes] of sessions) {
            const start = START + day * 24 * HOUR + hour * HOUR;
            const off = g.settleOffline(start);
            if (off.coins > 0 && day < 2) mark(start, `离线收益 ${formatNumber(off.coins)}（${(off.seconds / 3600).toFixed(1)}小时${off.capped ? '，已封顶' : ''}）`);
            for (let sec = 0; sec < minutes * 60; sec++) {
                const now = start + sec * 1000;
                g.tick(now);
                const click = g.rates(now).click;
                // Credit taps as a lump: the heat mechanic is folded into tapValuePerSec.
                (g as any).earn(click * p.tapValuePerSec);
                g.state.run.clicks += 2;
                if (g.goldenVisible() !== null && rng.next() < p.goldenCatchRate / 3) {
                    const out = g.clickGolden(now);
                    if (out && goldenCaught++ === 0) mark(now, `第一次金烧饼：${out.kind}`);
                }
                for (const e of g.drainEvents()) {
                    if (e.type === 'rankUp') mark(now, `剧情榜晋升：${RANKS[e.rank].name}`);
                    if (e.type === 'tycoon') mark(now, '*** 世界首富 ***');
                    if (e.type === 'newUnit' && ['亿', '万亿', '京'].includes(e.unit)) mark(now, `经营额首次到达单位「${e.unit}」`);
                }
                for (let i = 0; i < 20; i++) {
                    const pick = pickAction(g, now, p.tapValuePerSec);
                    if (!pick || pick.cost > g.state.run.coins) break;
                    const a = pick.action;
                    const ok = a.kind === 'building' ? g.buyBuilding(a.id) : g.buyUpgrade(a.id);
                    if (!ok) break;
                    if (a.kind === 'building' && !seenBuildings.has(a.id) && g.state.perm.prestigeCount === 0) {
                        seenBuildings.add(a.id);
                        mark(now, `首次购买 ${BUILDINGS.find(b => b.id === a.id)!.name}`);
                    }
                    if (a.kind === 'upgrade' && a.id.endsWith('_m10') && seenUpgrades.size === 0) {
                        seenUpgrades.add(a.id);
                        mark(now, `第一次里程碑升级 ${a.id}`);
                    }
                }
                const prev = g.prestigePreview();
                if (!prestigeAvailableMarked && prev.gain >= 1) {
                    prestigeAvailableMarked = true;
                    mark(now, '可以传承（1点秘方）');
                }
                // Prestige when it at least doubles claimed points and gives >= 3.
                const claimed = g.state.perm.prestigeClaimed;
                if (prev.gain >= Math.max(3, claimed)) {
                    g.prestige(now, g.state.perm.prestigeCount === 0 ? null : 'heritage');
                    for (const perk of PERKS) g.buyPerk(perk.id);
                    for (const perk of PERKS) g.buyPerk(perk.id);
                    mark(now, `传承#${g.state.perm.prestigeCount}：+${prev.gain}点（累计${g.state.perm.prestigeClaimed}），已有秘方 ${g.state.perm.perks.length} 项`);
                }
                online += 1000;
            }
        }
        const end = START + (day + 1) * 24 * HOUR;
        log.push(`  -- 第${day + 1}天结束：生涯经营额 ${formatNumber(g.state.perm.lifetimeEarned)}，每秒 ${formatNumber(g.rates(end).baseCps)}，累计在线 ${(online / 60_000).toFixed(0)} 分钟`);
        if (g.state.perm.tycoonAt !== null && day >= 1) break;
    }
    console.log(`\n=== ${p.name} ===`);
    console.log(log.join('\n'));
}

const only = process.argv[2];
for (const p of PROFILES) {
    if (!only || p.name === only) simulate(p);
}
