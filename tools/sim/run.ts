// Pacing simulator: plays the real core rules with a scripted player and
// reports the pacing targets of docs/design/decisions.md 1 and
// docs/design/economy.md. Run: cd tools/test && npm run sim [-- 普通玩家] [-- --log]
import { RESEARCH } from '../../assets/scripts/config/lab';
import { CITIES } from '../../assets/scripts/config/world';
import { INGREDIENTS } from '../../assets/scripts/config/pantry';
import { studyStatus } from '../../assets/scripts/core/lab';
import { cityStatus } from '../../assets/scripts/core/world';
import { Game } from '../../assets/scripts/core/game';
import { ITEMS, STAFF, TOOLS } from '../../assets/scripts/config/items';
import { SKILLS } from '../../assets/scripts/config/craft';
import { perkCost, PERKS, PerkBranch } from '../../assets/scripts/config/perks';
import { RANKS } from '../../assets/scripts/config/balance';
import { currentLevel, isItemVisible, isSkillVisible, levelCost, nextWorthwhileAt, perkUnlocked, previewCard, previewRates, Target, tapIncomePerSec } from '../../assets/scripts/core/rules';
import { availableCards, reviewStars } from '../../assets/scripts/core/cards';
import { formatNumber } from '../../assets/scripts/core/format';

export interface Profile {
    name: string;
    // [startHourOfDay, minutes] per day; the first entry of day 0 is the install session.
    day0: [number, number][];
    daily: [number, number][];
    tapsPerSec: number;
    goldenCatchRate: number;
    days: number;
}

export const PROFILES: Profile[] = [
    { name: '普通玩家', day0: [[20, 25], [22, 8]], daily: [[8, 5], [12.5, 5], [21, 8]], tapsPerSec: 3, goldenCatchRate: 0.7, days: 60 },
    { name: '轻度玩家', day0: [[20, 15]], daily: [[8, 3], [21, 5]], tapsPerSec: 2, goldenCatchRate: 0.5, days: 100 },
    { name: '重度玩家', day0: [[19, 60], [22, 20]], daily: [[7.5, 15], [12.5, 10], [18, 15], [22, 15]], tapsPerSec: 4, goldenCatchRate: 0.9, days: 50 },
];

const HOUR = 3600_000;
const START = Date.UTC(2026, 0, 5, 0, 0, 0); // a Monday, treated as local midnight
// Run earnings used to compare how fast each run gets going.
const SPEED_MARK = 1e7;

export function nameOf(t: Target): string {
    return ITEMS.find(i => i.id === t)?.name ?? SKILLS.find(s => s.id === t)?.name ?? '老板手艺';
}

// 路线对比（docs/work-log/sim-routes）：sim30 按 SIM_STRAT 设置买法偏好和秘方专攻；
// 不设时和原来完全一样（权重 1、不专攻）。
// 买法偏好：比较时把非偏好类的价格或回本时间乘一个系数（Infinity = 不买这一类），
// 真实价格不变。
export type PickCat = 'tap' | 'tool' | 'staff' | 'card';
let pickWeight: ((cat: PickCat) => number) | null = null;
export function setPickWeight(f: ((cat: PickCat) => number) | null): void {
    pickWeight = f;
}
export function weightOf(cat: PickCat): number {
    return pickWeight ? pickWeight(cat) : 1;
}
export function catOf(t: Target): PickCat {
    if (t === 'tap' || SKILLS.some(s => s.id === t)) return 'tap';
    return STAFF.some(d => d.id === t) ? 'staff' : 'tool';
}
// 秘方专攻：只往这一支加点（买不起就攒着），这一支开放的都满了才花到别的支。
let perkFocus: PerkBranch | null = null;
export function setPerkFocus(b: PerkBranch | null): void {
    perkFocus = b;
}

// Recipe points go to the cheapest next level on offer, again and again.
export function spendPoints(g: Game): void {
    for (;;) {
        const offers = PERKS.map(def => ({ def, level: g.state.perm.perkLevels[def.id] ?? 0 }))
            .filter(({ def, level }) => level < def.maxLevel && perkUnlocked(g.state, def))
            .map(({ def, level }) => ({ id: def.id, branch: def.branch, cost: perkCost(def, level) }))
            .sort((a, b) => a.cost - b.cost);
        const focus = perkFocus ? offers.filter(o => o.branch === perkFocus) : [];
        const list = focus.length > 0 ? focus : offers;
        if (list.length === 0 || !g.buyPerk(list[0].id)) return;
    }
}

function levelSum(g: Game): number {
    return Object.values(g.state.perm.perkLevels).reduce((a, n) => a + n, 0);
}

// Long-term systems a player tends during a session (content-v4): the next
// test kitchen study, the next world branch, the daily crate and every
// ingredient level the shards allow, and finished city orders.
export function tend(g: Game, now: number): void {
    for (const r of RESEARCH) if (studyStatus(g.state, r) === 'available' && g.startStudy(now, r.id)) break;
    for (const c of CITIES) if (cityStatus(g.state, c) === 'available' && g.startBuild(now, c.id)) break;
    if (g.crateReady(now)) g.openCrate(now);
    for (const i of INGREDIENTS) while (g.upgradeIngredient(i.id));
    g.cityOrders(now).forEach((o, i) => {
        if (o.claimed || o.have < o.target) return;
        for (const c of Object.keys(g.state.perm.world.built)) if (g.claimOrder(now, i, c)) return;
    });
}

export function income(g: Game, now: number, taps: number): number {
    const r = g.rates(now);
    return r.cps + tapIncomePerSec(g.state, r, taps);
}

// Greedy: minimise time-to-afford + payback time, over one level of anything
// or one upgrade card. Drone cards add no income; they are bought once they
// cost under DRONE_CARD_SEC of income.
const DRONE_CARD_SEC = 600;
export type Pick = { target: Target; cost: number } | { card: string; cost: number };
// droneWait=false (sim30): a drone card the player cannot afford yet does not
// hold up every other purchase; it is bought once affordable and cheap enough.
export function pickTarget(g: Game, now: number, taps: number, droneWait = true): Pick | null {
    const s = g.state;
    const ctx = { now, hour: 12 };
    const base = income(g, now, taps);
    let best: (Pick & { score: number }) | null = null;
    for (const c of availableCards(s)) {
        const cw = weightOf('card');
        if (!isFinite(cw)) continue;
        if (c.effect.kind === 'drone') {
            if (c.price <= base * DRONE_CARD_SEC && (droneWait || c.price <= s.run.coins)) return { card: c.id, cost: c.price };
            continue;
        }
        const r = previewCard(s, ctx, c.id);
        s.run.cards.push(c.id);
        const gain = r.cps + tapIncomePerSec(s, r, taps) - base;
        s.run.cards.pop();
        if (gain <= 0) continue;
        const score = (Math.max(0, c.price - s.run.coins) / Math.max(base, 1e-9) + c.price / gain) * cw;
        if (!best || score < best.score) best = { card: c.id, cost: c.price, score };
    }
    const targets: Target[] = ['tap', ...ITEMS.filter(d => isItemVisible(s, d)).map(d => d.id), ...SKILLS.filter(d => isSkillVisible(s, d)).map(d => d.id)];
    for (const t of targets) {
        const cost = levelCost(s, t, 1);
        const tw = weightOf(catOf(t));
        if (!isFinite(cost) || !isFinite(tw)) continue;
        const r = previewRates(s, ctx, t, 1);
        const skills = s.run.skills as Record<string, number>;
        if (t in skills) skills[t]++;
        const gain = r.cps + tapIncomePerSec(s, r, taps) - base;
        if (t in skills) skills[t]--;
        if (gain <= 0) continue;
        const wait = Math.max(0, cost - s.run.coins) / Math.max(base, 1e-9);
        const score = (wait + cost / gain) * tw;
        if (!best || score < best.score) best = { target: t, cost, score };
    }
    return best;
}

function fmtTime(sinceInstall: number, now: number): string {
    const min = sinceInstall / 60_000;
    if (min < 60) return `${min.toFixed(1)}分`;
    const day = Math.floor((now - START) / (24 * HOUR)) + 1;
    const clock = ((now - START) % (24 * HOUR)) / HOUR;
    return `第${day}天 ${Math.floor(clock)}:${String(Math.round((clock % 1) * 60)).padStart(2, '0')}`;
}

export interface Pacing {
    firstAutoSec: number | null;
    firstPrestigeMin: number | null;
    tycoonDay: number | null;
    // Online minutes each run needed to earn SPEED_MARK.
    runSpeedMin: number[];
    // Lifetime earnings and online minutes at each restart, and the lifetime
    // earnings at which the next restart becomes worth it.
    prestigeAt: { lifetime: number; onlineMin: number; nextWorthAt: number }[];
    log: string[];
}

export function simulate(p: Profile): Pacing {
    let rngState = 12345;
    const rng = { next: () => ((rngState = (rngState * 1103515245 + 12345) % 2147483648) / 2147483648) };
    const firstStart = START + p.day0[0][0] * HOUR;
    const g = new Game({ now: firstStart, rng, hourOf: t => ((t - START) % (24 * HOUR)) / HOUR });
    const out: Pacing = { firstAutoSec: null, firstPrestigeMin: null, tycoonDay: null, runSpeedMin: [], prestigeAt: [], log: [] };
    let online = 0;
    let runStartOnline = 0;
    const mark = (now: number, what: string) =>
        out.log.push(`  ${fmtTime(now - firstStart, now).padEnd(12)} 在线${(online / 60_000).toFixed(0).padStart(4)}分  ${what}`);
    const firstBuy = new Set<string>();

    for (let day = 0; day < p.days && out.tycoonDay === null; day++) {
        const sessions = day === 0 ? p.day0 : p.daily;
        for (const [hour, minutes] of sessions) {
            const start = START + day * 24 * HOUR + hour * HOUR;
            g.settleOffline(start);
            for (let sec = 0; sec < minutes * 60; sec++) {
                const now = start + sec * 1000;
                g.tick(now);
                (g as unknown as { earn(n: number): void }).earn(tapIncomePerSec(g.state, g.rates(now), p.tapsPerSec));
                // A free player who never watches ads takes the ad box's consolation.
                if (g.goldenVisible() !== null && rng.next() < p.goldenCatchRate / 3 && g.clickGolden(now)?.kind === 'adBox') g.claimAdBox(now, false);
                // Choice events are left out: what they add depends on the
                // answers (about a tenth more while online at best), and the
                // pacing targets are about the economy itself.
                g.state.choiceInSec = Number.MAX_SAFE_INTEGER;
                for (const e of g.drainEvents()) {
                    if (e.type === 'rankUp') mark(now, `剧情榜晋升：${RANKS[e.rank].name}`);
                    if (e.type === 'tycoon') {
                        mark(now, '*** 世界首富 ***');
                        out.tycoonDay = day + 1;
                    }
                }
                // SIM_NO_TEND=1: the core loop only, as the pacing targets were first set.
                if (sec % 10 === 0 && !process.env.SIM_NO_TEND) tend(g, now);
                for (let i = 0; i < 60; i++) {
                    const pick = pickTarget(g, now, p.tapsPerSec);
                    if (!pick || pick.cost > g.state.run.coins) break;
                    if ('card' in pick) {
                        if (!g.buyCard(pick.card)) break;
                        continue;
                    }
                    const isItem = ITEMS.some(d => d.id === pick.target);
                    const before = currentLevel(g.state, pick.target);
                    if (!g.buyLevels(pick.target, 1)) break;
                    if (isItem && before === 0 && g.state.perm.prestigeCount === 0 && !firstBuy.has(pick.target)) {
                        firstBuy.add(pick.target);
                        if (out.firstAutoSec === null) out.firstAutoSec = online / 1000;
                        mark(now, `首次获得 ${nameOf(pick.target)}`);
                    }
                }
                if (out.runSpeedMin.length === g.state.perm.prestigeCount && g.state.run.earned >= SPEED_MARK) {
                    out.runSpeedMin.push((online - runStartOnline) / 60_000);
                }
                const prev = g.prestigePreview();
                // Restart when the heritage panel says it is worth it.
                if (prev.worthwhile) {
                    const lifetime = g.state.perm.lifetimeEarned;
                    g.prestige(now, g.state.perm.prestigeCount === 0 ? null : 'heritage');
                    out.prestigeAt.push({ lifetime, onlineMin: online / 60_000, nextWorthAt: nextWorthwhileAt(g.state.perm.prestigeClaimed) });
                    spendPoints(g);
                    if (out.firstPrestigeMin === null) out.firstPrestigeMin = online / 60_000;
                    runStartOnline = online;
                    mark(now, `传承#${g.state.perm.prestigeCount}：+${prev.gain}点（累计${g.state.perm.prestigeClaimed}），秘方 ${levelSum(g)} 级`);
                }
                online += 1000;
            }
        }
        const end = START + (day + 1) * 24 * HOUR;
        const kinds = g.state.run.cards.map(id => id.split('_')[0]);
        const cardCount = [...new Set(kinds)].map(k => `${k}${kinds.filter(x => x === k).length}`).join(' ');
        out.log.push(`  -- 第${day + 1}天结束：生涯 ${formatNumber(g.state.perm.lifetimeEarned)}，每秒 ${formatNumber(g.rates(end).baseCps)}，在线 ${(online / 60_000).toFixed(0)} 分，秘方点 ${g.state.perm.prestigeClaimed}，好评星 ${reviewStars(g.state)}，卡 ${cardCount}`);
    }
    const levels = [...TOOLS, ...STAFF].filter(d => g.state.run.levels[d.id] > 0).map(d => `${d.name}${g.state.run.levels[d.id]}`);
    const skills = SKILLS.filter(d => g.state.run.skills[d.id] > 0).map(d => `${d.name}${g.state.run.skills[d.id]}`);
    out.log.push(`  最后：手艺${g.state.run.tapLevel} ${levels.join(' ')} | 技能 ${skills.join(' ') || '无'}`);
    return out;
}

export function summary(p: Profile, r: Pacing): string {
    const speed = r.runSpeedMin.map(m => m.toFixed(0)).join(' → ');
    const [a, b] = r.prestigeAt;
    const second = a && b ? ` | 第二次传承：值得时身价×${(a.nextWorthAt / a.lifetime).toFixed(1)}，实际×${(b.lifetime / a.lifetime).toFixed(1)}，在线 +${(b.onlineMin - a.onlineMin).toFixed(0)}分` : '';
    return `${p.name}：首个自动 ${r.firstAutoSec?.toFixed(0) ?? '-'}秒 | 首次传承 在线${r.firstPrestigeMin?.toFixed(0) ?? '-'}分 | 首富 第${r.tycoonDay ?? '-'}天 | 每轮到${formatNumber(SPEED_MARK)}用时(分) ${speed}${second}`;
}

// Library use (balance experiments) sets SIM_LIB before importing.
if (!process.env.SIM_LIB) {
    const only = PROFILES.find(p => process.argv.includes(p.name));
    for (const p of only ? [only] : PROFILES) {
        const r = simulate(p);
        if (process.argv.includes('--log')) console.log(`\n=== ${p.name} ===\n${r.log.join('\n')}`);
        console.log(summary(p, r));
    }
}
