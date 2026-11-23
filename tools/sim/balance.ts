// Economy structure check (docs/design/economy.md). Plays one long online
// session with a payback-greedy player and reports, for every tool and
// staff member, how its first level compares with the best upgrade of what
// the player already owns at the moment it becomes reachable.
//
// payback = price / extra income per second. A new item is worth opening
// when its first level pays back faster than the best existing upgrade.
//
// Run: cd tools/test && npx vite-node --config vitest.config.ts ../sim/balance.ts [--tune]
import { Game } from '../../assets/scripts/core/game';
import { ITEMS, ItemDef } from '../../assets/scripts/config/items';
import { SKILLS } from '../../assets/scripts/config/craft';
import { isItemVisible, isSkillVisible, levelCost, previewRates, Target, tapIncomePerSec } from '../../assets/scripts/core/rules';
import { formatNumber } from '../../assets/scripts/core/format';

export const TAPS_PER_SEC = 3;
// "Reachable": the price is within this many seconds of income.
const REACH_SEC = 120;

function income(g: Game, now: number): number {
    const r = g.rates(now);
    return r.cps + tapIncomePerSec(g.state, r, TAPS_PER_SEC);
}

interface Option {
    target: Target;
    cost: number;
    payback: number;
}

function options(g: Game, now: number): Option[] {
    const s = g.state;
    const ctx = { now, hour: 12 };
    const base = income(g, now);
    const targets: Target[] = ['tap', ...ITEMS.filter(d => isItemVisible(s, d)).map(d => d.id), ...SKILLS.filter(d => isSkillVisible(s, d)).map(d => d.id)];
    const out: Option[] = [];
    for (const t of targets) {
        const cost = levelCost(s, t, 1);
        if (!isFinite(cost)) continue;
        const r = previewRates(s, ctx, t, 1);
        // Skills that do not change rates (double, combo, helper) are valued
        // through the same tap-income model.
        const saved = { ...s.run.skills };
        if (t in s.run.skills) (s.run.skills as Record<string, number>)[t]++;
        const after = r.cps + tapIncomePerSec(s, r, TAPS_PER_SEC);
        Object.assign(s.run.skills, saved);
        const gain = after - base;
        if (gain > 0) out.push({ target: t, cost, payback: cost / gain });
    }
    return out;
}

export interface Reveal {
    id: string;
    name: string;
    minute: number;
    // First-level payback divided by the best payback among owned items.
    ratio: number;
    // ... and by the next level of the previous item in the same list, which
    // is what the player compares on screen.
    ratioPrev: number;
    boughtAfterMin: number | null;
}

export function analyse(minutes: number): { reveals: Reveal[]; game: Game } {
    let seed = 99;
    const rng = { next: () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) };
    const t0 = Date.UTC(2026, 0, 5, 12);
    const g = new Game({ now: t0, rng, hourOf: () => 12 });
    const reveals = new Map<string, Reveal>();
    for (let sec = 0; sec < minutes * 60; sec++) {
        const now = t0 + sec * 1000;
        g.tick(now);
        (g as unknown as { earn(n: number): void }).earn(tapIncomePerSec(g.state, g.rates(now), TAPS_PER_SEC));
        if (g.goldenVisible() !== null && rng.next() < 0.25 && g.clickGolden(now)?.kind === 'adBox') g.claimAdBox(now, false);
        g.drainEvents();
        const inc = income(g, now);
        const opts = options(g, now);
        const owned = opts.filter(o => o.target === 'tap' || (o.target in g.state.run.levels ? g.state.run.levels[o.target as never] > 0 : true));
        const bestOwned = Math.min(...owned.map(o => o.payback));
        for (const def of ITEMS) {
            if (reveals.has(def.id) || g.state.run.levels[def.id] > 0 || !isItemVisible(g.state, def)) continue;
            const o = opts.find(x => x.target === def.id);
            if (!o || o.cost > g.state.run.coins + inc * REACH_SEC) continue;
            const line = ITEMS.filter(d => d.line === def.line);
            const prev = line[line.indexOf(def) - 1];
            const po = prev && opts.find(x => x.target === prev.id);
            reveals.set(def.id, { id: def.id, name: def.name, minute: sec / 60, ratio: o.payback / bestOwned, ratioPrev: po ? o.payback / po.payback : 0, boughtAfterMin: null });
        }
        for (let i = 0; i < 40; i++) {
            const pick = options(g, now).sort((a, b) =>
                (Math.max(0, a.cost - g.state.run.coins) / inc + a.payback) - (Math.max(0, b.cost - g.state.run.coins) / inc + b.payback))[0];
            if (!pick || pick.cost > g.state.run.coins) break;
            const wasNew = pick.target in g.state.run.levels && g.state.run.levels[pick.target as never] === 0;
            if (!g.buyLevels(pick.target, 1)) break;
            const rv = reveals.get(pick.target);
            if (wasNew && rv && rv.boughtAfterMin === null) rv.boughtAfterMin = sec / 60 - rv.minute;
        }
    }
    return { reveals: [...reveals.values()], game: g };
}

function report(minutes: number): void {
    const { reveals, game } = analyse(minutes);
    console.log(`${minutes} 分钟在线，每秒点 ${TAPS_PER_SEC} 下：生涯 ${formatNumber(game.state.perm.lifetimeEarned)}`);
    console.log('项目            出现(分)  首级回本/现有最佳  /同列上一项  出现后多久买(分)');
    for (const r of reveals) {
        const def = ITEMS.find(d => d.id === r.id) as ItemDef;
        console.log(`${(def.line === 'tool' ? '设备 ' : '员工 ') + r.name.padEnd(8)} ${r.minute.toFixed(1).padStart(7)}   ${r.ratio.toFixed(2).padStart(8)}   ${r.ratioPrev.toFixed(2).padStart(8)}       ${r.boughtAfterMin === null ? '未买' : r.boughtAfterMin.toFixed(1)}`);
    }
}


// --tune: scales each item's baseOut until its first level pays back at
// TARGET x the best owned upgrade when it becomes reachable, and prints the
// values to paste into config/items.ts.
const TARGET = 0.6;
export function tune(minutes: number, rounds: number): void {
    for (let r = 0; r < rounds; r++) {
        const { reveals } = analyse(minutes);
        let worst = 0;
        for (const rv of reveals) {
            if (rv.minute < 1) continue;
            const def = ITEMS.find(d => d.id === rv.id) as { baseOut: number };
            const k = Math.min(4, Math.max(0.25, rv.ratio / TARGET));
            def.baseOut *= Math.pow(k, 0.8);
            worst = Math.max(worst, Math.abs(Math.log(rv.ratio / TARGET)));
        }
        console.log(`round ${r + 1}: worst ratio off by ×${Math.exp(worst).toFixed(2)}`);
    }
    for (const d of ITEMS) console.log(`${d.id}: ${+d.baseOut.toPrecision(3)}`);
}

if (!process.env.SIM_LIB) {
    const minutesArg = process.argv.map(Number).find(n => n > 0) ?? 240;
    if (process.argv.includes('--tune')) tune(minutesArg, 8);
    report(minutesArg);
}
