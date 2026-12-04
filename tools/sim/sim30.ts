// 30 天加速模拟（sim-30d）：六类玩家 × 两种买法 × 多个种子，统一口径。
// 只用游戏自己的 core / config 代码（经济、离线、广告、钻石、传承都走 Game 的公开方法），
// 买法与长期系统的打理沿用 run.ts 的 pickTarget / tend / spendPoints。
// Run: cd tools/test && npx vite-node --config vitest.config.ts ../sim/sim30.ts -- <类型> <payback|afford> <种子> [天数上限]
// 输出一行 JSON（tools/sim/sim30_run.sh 并行跑、sim30_agg.py 汇总中位数）。
// SIM_PATCH='{"items.ECONOMY.tool.paybackRatio":2.2}' 可临时改配置试方案（不改仓库数值）。
import { ADS, AD_BOX, BOOST } from '../../assets/scripts/config/ads';
import { GEM_SHOP, PRODUCTS } from '../../assets/scripts/config/shop';
import { ITEMS, applyEconomy } from '../../assets/scripts/config/items';
import { SKILLS } from '../../assets/scripts/config/craft';
import * as itemsCfg from '../../assets/scripts/config/items';
import * as balanceCfg from '../../assets/scripts/config/balance';
import * as adsCfg from '../../assets/scripts/config/ads';
import * as shopCfg from '../../assets/scripts/config/shop';
import * as worldCfg from '../../assets/scripts/config/world';
import * as craftCfg from '../../assets/scripts/config/craft';
import { STAGES } from '../../assets/scripts/config/scene';
import { Game } from '../../assets/scripts/core/game';
import { sceneStage } from '../../assets/scripts/core/scene';
import { speedUpGems } from '../../assets/scripts/core/world';
import { availableCards } from '../../assets/scripts/core/cards';
import { isItemVisible, isSkillVisible, levelCost, tapIncomePerSec, Target } from '../../assets/scripts/core/rules';
import type { GameState } from '../../assets/scripts/core/state';
import { dronesUnlocked } from '../../assets/scripts/core/rules';
import { featureOpen, markSeen } from '../../assets/scripts/core/featureQueue';
import { UNLOCK } from '../../assets/scripts/config/featureQueue';

process.env.SIM_LIB = '1';
const lib = await import('./run');
const { tend, spendPoints, nameOf, setPickWeight, setPerkFocus, weightOf, catOf } = lib;

// ---- 路线对比（docs/work-log/sim-routes）----
// SIM_STRAT='buy=tool,perk=craft,route=export'：
//   buy  = all（默认）| tap（手艺与技能优先）| tool（设备优先）| staff（员工优先）| nocards（不买升级卡）
//   perk = cheap（默认：哪支便宜加哪支）| craft | industry | venture（只加这一支）
//   route = heritage（默认：老字号）| takeout（外卖）| export（全球扩张）| cycle（三条轮流）
// 偏好类按原价比较，其余类比较时价格或回本时间 ×BUY_BIAS。
const BUY_BIAS = 4;
const STRAT = { buy: 'all', perk: 'cheap', route: 'heritage', ...Object.fromEntries((process.env.SIM_STRAT ?? '').split(',').filter(Boolean).map(kv => kv.split('='))) } as { buy: string; perk: string; route: string };
const ROUTE_CYCLE = ['takeout', 'heritage', 'export'] as const;
if (STRAT.buy === 'nocards') setPickWeight(cat => (cat === 'card' ? Infinity : 1));
else if (STRAT.buy !== 'all') setPickWeight(cat => (cat === STRAT.buy ? 1 : BUY_BIAS));
if (STRAT.perk !== 'cheap') setPerkFocus(STRAT.perk as 'craft' | 'industry' | 'venture');
function routeFor(prestigeCount: number): 'takeout' | 'heritage' | 'export' | null {
    if (prestigeCount === 0) return null; // 第一次重新开张不选路线
    return STRAT.route === 'cycle' ? ROUTE_CYCLE[(prestigeCount - 1) % 3] : (STRAT.route as 'takeout' | 'heritage' | 'export');
}
const PERF = { pick: 0, pickMs: 0, tick: 0, tickMs: 0, probeMs: 0, tendMs: 0 };
const pickTarget: typeof lib.pickTarget = (...a) => {
    const t = performance.now();
    const r = lib.pickTarget(...a);
    PERF.pick++;
    PERF.pickMs += performance.now() - t;
    return r;
};

// ---- 临时配置补丁（只在本进程内生效）----
const MODULES: Record<string, unknown> = { items: itemsCfg, balance: balanceCfg, ads: adsCfg, shop: shopCfg, world: worldCfg, craft: craftCfg };
const patch = JSON.parse(process.env.SIM_PATCH ?? '{}') as Record<string, unknown>;
for (const [path, value] of Object.entries(patch)) {
    const keys = path.split('.');
    let o = MODULES[keys[0]] as Record<string, unknown>;
    for (const k of keys.slice(1, -1)) o = o[k] as Record<string, unknown>;
    o[keys[keys.length - 1]] = value;
}
if (Object.keys(patch).some(k => k.startsWith('items.ECONOMY'))) applyEconomy();

const HOUR = 3600_000;
const RICH = Number(process.env.SIM_RICH ?? 50);
const GEM_MODE = process.env.SIM_GEMS ?? 'speed';
const DAY = 24 * HOUR;
const START = Date.UTC(2026, 0, 5); // 周一，按本地零点处理（与 run.ts 相同）

// ---- 六类玩家 ----
interface Kind {
    name: string;
    hours: number[]; // 每天各次打开的钟点
    minMin: number; // 每次分钟数（均匀取 minMin..maxMin）
    maxMin: number;
    tapsPerSec: number;
    goldenCatch: number; // 无人机出现时点到的概率
    ads: boolean; // 每次把能看的激励视频都看完（每日上限 ADS.dailyCap）
    gems: boolean; // SIM_GEMS=shop 时才用：营业执照、时光机
    buys?: { day: number; product: string }[]; // 第几天（从 1 数）买哪个包
    awayDays?: number[]; // 整天不上线的日子（从 1 数）
    days: number;
}
const NORMAL_HOURS = [8, 12, 16, 19, 22];
const KINDS: Record<string, Kind> = {
    light: { name: '轻度', hours: [8, 12.5, 21], minMin: 5, maxMin: 5, tapsPerSec: 2, goldenCatch: 0.5, ads: false, gems: false, days: 90 },
    normal: { name: '普通', hours: NORMAL_HOURS, minMin: 8, maxMin: 10, tapsPerSec: 3, goldenCatch: 0.7, ads: false, gems: false, days: 60 },
    ads: { name: '看广告', hours: NORMAL_HOURS, minMin: 8, maxMin: 10, tapsPerSec: 3, goldenCatch: 0.7, ads: true, gems: false, days: 60 },
    heavy: { name: '重度', hours: [7, 9, 11.5, 13, 15, 18, 20, 22], minMin: 15, maxMin: 15, tapsPerSec: 4, goldenCatch: 0.9, ads: true, gems: true, days: 45 },
    payer: { name: '小额付费', hours: NORMAL_HOURS, minMin: 8, maxMin: 10, tapsPerSec: 3, goldenCatch: 0.7, ads: false, gems: true, buys: [{ day: 2, product: 'pizza.gems.80' }, { day: 7, product: 'pizza.gems.500' }], days: 60 },
    returner: { name: '回流', hours: NORMAL_HOURS, minMin: 8, maxMin: 10, tapsPerSec: 3, goldenCatch: 0.7, ads: false, gems: false, awayDays: [11, 12, 13], days: 60 },
};

function lcg(seed: number) {
    let s = (seed * 2654435761) % 2147483648;
    return { next: () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648) };
}

// 记录开放时刻：无人机按它自己的条件；各系统按解锁队列（core/featureQueue）真正开放的时刻。
// 模拟玩家一开放就去看（引导手指带过去），所以开放即算看过。
const FEATURES: [string, (g: Game) => boolean][] = [
    ['drones', g => dronesUnlocked(g.state)],
    ...UNLOCK.order.map(id => [id, (g: Game) => featureOpen(g.state, id)] as [string, (g: Game) => boolean]),
    ['restart2', g => g.state.perm.prestigeCount >= 2],
];

// ---- 统计结构 ----
interface Gap { day: number; onlineMin: number; stage: string; sec: number; waitedFor: string; cost: number }
interface Result {
    kind: string; policy: string; seed: number; patch: Record<string, unknown>; strat: { buy: string; perk: string; route: string };
    tycoonDay: number | null;
    moneyReadyDay: number | null; // 生涯经营额达到 TYCOON_AT 的那天（之后只差分店）
    branchDays: number[]; // 每家全球分店开张在第几天
    gemSpeed: { gems: number; hours: number }; // 钻石加速分店：花了多少钻石、省了多少小时
    gemsMode: string;
    // 金币加速分店：步数、省下的小时、按几次（两次别的购买之间连续加速算一次：按住或“加速 X 分钟”一下）
    coinSpeed: { n: number; hours: number; presses: number };
    adSpeedHours: number; // 视频加速分店省下的小时
    stageArrive: Record<string, { day: number; onlineMin: number }>;
    stageDwellMin: Record<string, number>; // 第一轮在各阶段停留的在线分钟
    day1Stages: number;
    firstPrestigeMin: number | null; firstPrestigeDay: number | null; prestiges: number;
    gaps: Gap[]; // 在线时两次购买之间超过阈值的空档（同一次打开内）
    maxGapEarly: number; maxGapLate: number;
    sessions: { day: number; min: number; moments: number }[];
    day1Moments: number; day1OnlineMin: number;
    // 8 小时离线回来：能买几级（任意一级都算，最多数到 50），离线所得折合离开时在线几分钟收入。
    offline8h: { day: number; buys: number; onlineMinEq: number }[];
    returnBuys: { day: number; gapH: number; buys: number }[];
    dailyLogEarn: number[]; plateaus: { fromDay: number; days: number }[];
    // 每天：在线收入（不含广告所得）、在线分钟、各类广告的次数和所得。
    adDaily: { day: number; onlineCoins: number; onlineMin: number; byKind: Record<string, [number, number]> }[];
    // 钻石用途；coins 为所得，dayEarnPrev 为前一天总经营额（折算“几小时收入”用）。
    iap: { day: number; product: string; gems: number; coins: number; baseCpsHours: number; dayEarnPrev: number; use: string }[];
    // 各玩法第一次开放：第几天、累计在线分钟（排解锁节奏用，docs/design/unlock-pacing.md）。
    unlockAt: Record<string, { day: number; onlineMin: number }>;
    elapsedSec: number;
}

function cheapest(g: Game): { what: string; cost: number } | null {
    const s = g.state;
    let best: { what: string; cost: number } | null = null;
    for (const c of availableCards(s)) if (!best || c.price < best.cost) best = { what: `卡:${c.id}`, cost: c.price };
    const targets: Target[] = ['tap', ...ITEMS.filter(d => isItemVisible(s, d)).map(d => d.id), ...SKILLS.filter(d => isSkillVisible(s, d)).map(d => d.id)];
    for (const t of targets) {
        const cost = levelCost(s, t, 1);
        if (isFinite(cost) && (!best || cost < best.cost)) best = { what: nameOf(t), cost };
    }
    return best;
}

function buyOne(g: Game, pick: { target: Target; cost: number } | { card: string; cost: number }): boolean {
    return 'card' in pick ? g.buyCard(pick.card) : g.buyLevels(pick.target, 1);
}

function cheapestPick(g: Game): ({ target: Target; cost: number } | { card: string; cost: number }) | null {
    const s = g.state;
    let best: ({ target: Target; cost: number } | { card: string; cost: number }) | null = null;
    let bestW = Infinity; // 加权后的价格（买法偏好），不偏时就是价格
    const cw = weightOf('card');
    if (isFinite(cw)) for (const c of availableCards(s)) if (c.price * cw < bestW) { best = { card: c.id, cost: c.price }; bestW = c.price * cw; }
    const targets: Target[] = ['tap', ...ITEMS.filter(d => isItemVisible(s, d)).map(d => d.id), ...SKILLS.filter(d => isSkillVisible(s, d)).map(d => d.id)];
    for (const t of targets) {
        const cost = levelCost(s, t, 1);
        const w = weightOf(catOf(t));
        if (isFinite(cost) && isFinite(w) && cost * w < bestW) { best = { target: t, cost }; bestW = cost * w; }
    }
    return best;
}

function pickName(p: { target: Target } | { card: string }): string {
    return 'card' in p ? `卡:${p.card}` : nameOf(p.target);
}

export function run(kindId: string, policy: 'payback' | 'afford', seed: number, maxDays?: number): Result {
    const t0 = Date.now();
    const k = KINDS[kindId];
    const rng = lcg(seed);
    const jit = lcg(seed * 7919 + 17);
    const hourOf = (t: number) => ((t - START) % DAY) / HOUR;
    const firstStart = START + k.hours[0] * HOUR;
    const g = new Game({ now: firstStart, rng, hourOf });
    const res: Result = {
        kind: k.name, policy, seed, patch, strat: STRAT, tycoonDay: null, moneyReadyDay: null, branchDays: [], gemSpeed: { gems: 0, hours: 0 }, gemsMode: GEM_MODE, coinSpeed: { n: 0, hours: 0, presses: 0 }, adSpeedHours: 0, stageArrive: {}, stageDwellMin: {}, day1Stages: 0,
        firstPrestigeMin: null, firstPrestigeDay: null, prestiges: 0, gaps: [], maxGapEarly: 0, maxGapLate: 0, sessions: [], day1Moments: 0, day1OnlineMin: 0,
        offline8h: [], returnBuys: [], dailyLogEarn: [], plateaus: [], adDaily: [], iap: [], unlockAt: {}, elapsedSec: 0,
    };
    const days = maxDays ?? k.days;
    let online = 0; // 在线秒
    const everOwned = new Set<string>();
    let curStage = 'stall';
    let stageEnteredOnline = 0;
    let firstRun = true;
    res.stageArrive.stall = { day: 1, onlineMin: 0 };
    let lastActive = firstStart;
    let prevDayEarnAbs = 0;

    // 钻石：营业执照优先（长期 ×1.2），其次时光机 4 小时（每天限次）。
    // 钻石用法（SIM_GEMS）：speed（默认，所有玩家）= 分店建到后一半就用钻石加速建完——
    // 首富卡在 12 家分店的建造时间上，这是钻石对进度最有用的用法，游戏里也有“加速”按钮；
    // shop = 只给付费和重度用：营业执照优先、再时光机（旧口径对照）；none = 不用。
    const spendGems = (now: number, day: number, label: string) => {
        if (GEM_MODE === 'speed') {
            const b = g.state.perm.world.building;
            const cost = speedUpGems(g.state, now);
            if (b && cost !== null && cost > 0 && cost <= g.state.perm.gems) {
                const leftH = (b.endsAt - now) / HOUR;
                if (g.speedUpBuild(now)) {
                    res.gemSpeed.gems += cost;
                    res.gemSpeed.hours += leftH;
                    if (label) res.iap.push({ day, product: label, gems: cost, coins: 0, baseCpsHours: 0, dayEarnPrev: prevDayEarnAbs, use: `分店加速 ${leftH.toFixed(1)}h` });
                }
            }
            return;
        }
        if (GEM_MODE !== 'shop' || !k.gems) return;
        while (g.state.perm.licences < GEM_SHOP.licences.length && g.state.perm.gems >= GEM_SHOP.licences[g.state.perm.licences].gems) {
            g.buyLicence();
            if (label) res.iap.push({ day, product: label, gems: GEM_SHOP.licences[g.state.perm.licences - 1].gems, coins: 0, baseCpsHours: 0, dayEarnPrev: prevDayEarnAbs, use: `营业执照#${g.state.perm.licences}（×${GEM_SHOP.licences[g.state.perm.licences - 1].mult} 永久）` });
        }
        const w = GEM_SHOP.warps[0];
        while (g.state.perm.gems >= w.gems && g.warpsLeft(now) > 0) {
            const cps = g.rates(now).baseCps;
            const coins = g.buyWarp(now, w.id);
            if (coins <= 0) break;
            if (label) res.iap.push({ day, product: label, gems: w.gems, coins, baseCpsHours: coins / Math.max(cps, 1e-9) / 3600, dayEarnPrev: prevDayEarnAbs, use: `时光机 ${w.seconds / 3600}h` });
        }
    };

    let prevDayEarn = -1;
    let flatRun = 0;
    for (let day = 0; day < days && res.tycoonDay === null; day++) {
        const dayNo = day + 1;
        const lifeAtDayStart = g.state.perm.lifetimeEarned;
        const adDay = { day: dayNo, onlineCoins: 0, onlineMin: 0, byKind: {} as Record<string, [number, number]> };
        const ad = (kind: string, n: number, coins: number) => {
            const v = (adDay.byKind[kind] ??= [0, 0]);
            v[0] += n;
            v[1] += coins;
        };
        if (k.awayDays?.includes(dayNo)) {
            res.dailyLogEarn.push(NaN);
            continue;
        }
        for (const hourBase of k.hours) {
            const hour = hourBase + (jit.next() - 0.5) * 0.5;
            const minutes = k.minMin + (k.maxMin - k.minMin) * jit.next();
            const start = START + day * DAY + hour * HOUR;
            const gapH = (start - lastActive) / HOUR;
            // 离线期间营业加速的那部分（settleOffline 同样的算法），记在广告名下。
            const gapSec = Math.max(0, start - g.state.lastActiveAt) / 1000;
            const boostUntil = g.state.boostUntil;
            const rep = g.settleOffline(start);
            if (k.ads && rep.seconds > 0) {
                const from = start - gapSec * 1000;
                const boosted = Math.max(0, Math.min(boostUntil, from + rep.seconds * 1000) - from) / 1000;
                ad('营业加速', 0, g.rates(start).baseCps * boosted * (BOOST.mult - 1) * rep.rate);
            }
            g.claimLogin(start);
            // 看广告：回来时的离线收益翻倍。
            if (k.ads && rep.coins > 0 && g.adsLeft(start) > 0) {
                const c = g.claimOfflineBonus(ADS.offlineBonusMult);
                g.recordAd(start);
                ad('离线翻倍', 1, c);
            } else g.dropOfflineBonus();
            // v1.1 视频加速分店：每次打开先看一次（计入每日上限）。
            if (k.ads && typeof g.adSpeedUpBuild === 'function' && g.adsLeft(start) > 0 && g.state.perm.world.building) {
                const b = g.state.perm.world.building;
                const before = b.endsAt;
                if (g.adSpeedUpBuild(start)) {
                    g.recordAd(start);
                    ad('视频加速分店', 1, 0);
                    res.adSpeedHours += (before - (g.state.perm.world.building?.endsAt ?? start)) / HOUR;
                }
            }
            for (const b of k.buys ?? []) {
                if (b.day === dayNo && !res.iap.some(x => x.product === b.product)) {
                    const pack = PRODUCTS.gemPacks.find(p => p.id === b.product)!;
                    g.applyPurchase(b.product);
                    res.iap.push({ day: dayNo, product: b.product, gems: pack.gems, coins: 0, baseCpsHours: 0, dayEarnPrev: prevDayEarnAbs, use: '到账' });
                    spendGems(start, dayNo, b.product);
                }
            }
            spendGems(start, dayNo, '');
            const session = { day: dayNo, min: minutes, moments: 0 };
            let sinceBuy = 0;
            let gapPick = '';
            let gapCost = 0;
            let buysAtStart = 0;
            let speedRun = false;
            let pick: ReturnType<typeof pickTarget> = null;
            let blazeTrialEnds = 0;
            const lifeAtOnlineStart = g.state.perm.lifetimeEarned;
            let adCoinsThisSession = 0;
            const adOnline = (kind: string, n: number, coins: number) => {
                ad(kind, n, coins);
                adCoinsThisSession += coins;
            };
            const endGap = () => {
                const early = dayNo <= 3;
                if (early) res.maxGapEarly = Math.max(res.maxGapEarly, sinceBuy);
                else res.maxGapLate = Math.max(res.maxGapLate, sinceBuy);
                if (sinceBuy > (early ? 60 : 180)) res.gaps.push({ day: dayNo, onlineMin: (online - sinceBuy) / 60, stage: curStage, sec: sinceBuy, waitedFor: gapPick, cost: gapCost });
            };
            const nSec = Math.round(minutes * 60);
            for (let sec = 0; sec < nSec; sec++) {
                const now = start + sec * 1000;
                const tk = performance.now();
                g.tick(now);
                PERF.tick++;
                PERF.tickMs += performance.now() - tk;
                const r = g.rates(now);
                const tapInc = tapIncomePerSec(g.state, r, k.tapsPerSec);
                (g as unknown as { earn(n: number): void }).earn(tapInc);
                const incNow = Math.max(r.cps + tapInc, 1e-9);
                // 广告带来的额外收入：加速期间的翻倍部分、广告盒 ×2 的部分。
                if (k.ads) {
                    if (r.boost) adOnline('营业加速', 0, incNow * (1 - 1 / BOOST.mult));
                    const rush = g.state.buffs.find(b => b.kind === 'adRush' && b.endsAt > now);
                    if (rush) adOnline('广告盒', 0, incNow / (r.boost ? BOOST.mult : 1) * (1 - 1 / rush.mult));
                    if (sec % 10 === 0) {
                        while (g.adsLeft(now) > 0 && g.addBoost(now)) {
                            g.recordAd(now);
                            ad('营业加速', 1, 0);
                        }
                        if (g.adsLeft(now) > 0 && g.startBlazeTrial(now)) {
                            g.recordAd(now);
                            ad('火力全开试用', 1, 0);
                            blazeTrialEnds = now + craftCfg.BLAZE.trialSec * 1000;
                        }
                    }
                }
                if (sec % 60 === 0) spendGems(now, dayNo, '');
                if (g.goldenVisible() !== null && rng.next() < k.goldenCatch / 3) {
                    const o = g.clickGolden(now);
                    if (o?.kind === 'adBox') {
                        const watch = k.ads && g.adsLeft(now) > 0;
                        const out = g.claimAdBox(now, watch);
                        if (watch && out) {
                            g.recordAd(now);
                            adOnline('广告盒', 1, out.kind === 'coins' ? out.coins : 0);
                        }
                    }
                }
                g.state.choiceInSec = Number.MAX_SAFE_INTEGER;
                let trialGain = 0;
                for (const e of g.drainEvents()) {
                    if (e.type === 'rankUp' || e.type === 'branchOpened' || e.type === 'newUnit' || e.type === 'studyDone') session.moments++;
                    if (e.type === 'branchOpened') res.branchDays.push(dayNo);
                    if (e.type === 'tycoon') {
                        session.moments++;
                        res.tycoonDay = dayNo;
                    }
                    if (e.type === 'autoTap' && now < blazeTrialEnds) trialGain += e.tap.gain;
                }
                if (trialGain > 0) adOnline('火力全开试用', 0, trialGain);
                if (sec % 10 === 0) {
                    const tt = performance.now();
                    tend(g, now);
                    PERF.tendMs += performance.now() - tt;
                }

                // ---- 买 ----
                let bought = 0;
                if (policy === 'payback') {
                    // 钱远多于最便宜的一级（传承后重买、离线回来）：先按便宜的买，
                    // 这时顺序几乎不影响结果，又省掉大量逐级比较（只为加快模拟）。
                    for (let i = 0; i < 400; i++) {
                        const c = cheapestPick(g);
                        if (!c || c.cost * RICH > g.state.run.coins || !buyOne(g, c)) break;
                        bought++;
                        if ('target' in c && ITEMS.some(d => d.id === c.target) && !everOwned.has(c.target)) {
                            everOwned.add(c.target);
                            session.moments++;
                        }
                        pick = null;
                    }
                    if (pick === null || sec % 5 === 0 || g.state.run.coins >= pick.cost) pick = pickTarget(g, now, k.tapsPerSec, false);
                    for (let i = 0; i < 60 && pick && pick.cost <= g.state.run.coins; i++) {
                        const before = 'target' in pick && ITEMS.some(d => d.id === (pick as { target: Target }).target) ? (pick as { target: string }).target : null;
                        if (!buyOne(g, pick)) break;
                        bought++;
                        if (before && !everOwned.has(before)) {
                            everOwned.add(before);
                            session.moments++;
                        }
                        pick = pickTarget(g, now, k.tapsPerSec, false);
                    }
                } else {
                    for (let i = 0; i < 200; i++) {
                        const p = cheapestPick(g);
                        if (!p || p.cost > g.state.run.coins || !buyOne(g, p)) break;
                        bought++;
                        if ('target' in p && ITEMS.some(d => d.id === p.target) && !everOwned.has(p.target)) {
                            everOwned.add(p.target);
                            session.moments++;
                        }
                    }
                }
                // v1.1 金币加速分店（branch-speedup.md 1）：没别的东西 5 分钟内买得到时才买，
                // 只在 g 有这个方法时（旧代码上跑也不报错）。
                if (bought > 0) speedRun = false;
                if (bought === 0 && typeof g.coinSpeedOffer === 'function') {
                    const offer = g.coinSpeedOffer(now);
                    const nextWait = pick ? Math.max(0, pick.cost - g.state.run.coins) / incNow : Infinity;
                    const cheap = policy === 'afford' ? cheapestPick(g) : null;
                    const nothingSoon = policy === 'payback' ? nextWait > 300 : !cheap || cheap.cost > g.state.run.coins;
                    if (offer && nothingSoon && offer.cost <= g.state.run.coins && g.speedUpBuildCoins(now)) {
                        bought++;
                        res.coinSpeed.n++;
                        if (!speedRun) res.coinSpeed.presses++;
                        speedRun = true;
                        res.coinSpeed.hours += offer.cutMs / HOUR;
                    }
                }
                if (sec < 5) buysAtStart += bought;
                if (bought > 0) {
                    if (sinceBuy > 0) endGap();
                    sinceBuy = 0;
                } else {
                    if (sinceBuy === 0) {
                        const nx = policy === 'payback' ? pick : cheapestPick(g);
                        gapPick = nx ? pickName(nx) : '-';
                        gapCost = nx ? nx.cost / incNow : 0; // 折合秒数
                    }
                    sinceBuy++;
                }

                // ---- 阶段 ----
                const st = sceneStage(g.state).id;
                if (st !== curStage) {
                    if (firstRun) res.stageDwellMin[curStage] = (online - stageEnteredOnline) / 60;
                    curStage = st;
                    stageEnteredOnline = online;
                    if (!res.stageArrive[st]) {
                        res.stageArrive[st] = { day: dayNo, onlineMin: online / 60 };
                        session.moments++;
                    }
                }

                // ---- 玩法开放 ----
                for (const [id, on] of FEATURES) {
                    if (!res.unlockAt[id] && on(g)) res.unlockAt[id] = { day: dayNo, onlineMin: online / 60 };
                }
                for (const id of UNLOCK.order) markSeen(g.state, id);

                // ---- 传承 ----
                // 传承页开放后才能重新开张（解锁队列可能让它晚几分钟）。
                if (featureOpen(g.state, 'legacy') && g.prestigePreview().worthwhile) {
                    g.prestige(now, routeFor(g.state.perm.prestigeCount));
                    spendPoints(g);
                    res.prestiges++;
                    session.moments++;
                    if (res.firstPrestigeMin === null) {
                        res.firstPrestigeMin = online / 60;
                        res.firstPrestigeDay = dayNo;
                        if (firstRun) res.stageDwellMin[curStage] = (online - stageEnteredOnline) / 60;
                        firstRun = false;
                    }
                    curStage = sceneStage(g.state).id;
                    stageEnteredOnline = online;
                    pick = null;
                }
                online++;
                if (res.moneyReadyDay === null && g.state.perm.lifetimeEarned >= balanceCfg.TYCOON_AT) res.moneyReadyDay = dayNo;
                if (res.tycoonDay !== null) break;
            }
            if (sinceBuy > 0) endGap();
            const endNow = start + nSec * 1000;
            lastActive = endNow;
            const sessionEarn = g.state.perm.lifetimeEarned - lifeAtOnlineStart;
            adDay.onlineCoins += Math.max(0, sessionEarn - adCoinsThisSession);
            adDay.onlineMin += nSec / 60;
            if (gapH >= 6 && day > 0) res.returnBuys.push({ day: dayNo, gapH, buys: buysAtStart });
            res.sessions.push(session);
            if (dayNo === 1) {
                res.day1Moments += session.moments;
                res.day1OnlineMin += minutes;
            }
            if (res.tycoonDay !== null) break;
        }
        if (dayNo === 1) res.day1Stages = Object.values(res.stageArrive).filter(a => a.day === 1).length - 1;
        // 8 小时离线回来能买几样：拷一份存档单独算，不影响主线。
        const tp = performance.now();
        if (res.tycoonDay === null) {
            const copy = new Game({ state: JSON.parse(JSON.stringify(g.state)) as GameState, now: lastActive, rng: lcg(1), hourOf });
            const back = lastActive + 8 * HOUR;
            const r0 = copy.rates(lastActive);
            const onlinePerMin = (r0.cps + tapIncomePerSec(copy.state, r0, k.tapsPerSec)) * 60;
            const off = copy.settleOffline(back);
            let n = 0;
            for (let i = 0; i < 50; i++) {
                const p = policy === 'payback' ? pickTarget(copy, back, k.tapsPerSec, false) : cheapestPick(copy);
                if (!p || p.cost > copy.state.run.coins || !buyOne(copy, p)) break;
                n++;
            }
            res.offline8h.push({ day: dayNo, buys: n, onlineMinEq: onlinePerMin > 0 ? off.coins / onlinePerMin : 0 });
        }
        PERF.probeMs += performance.now() - tp;
        res.adDaily.push(adDay);
        const earn = g.state.perm.lifetimeEarned - lifeAtDayStart;
        res.dailyLogEarn.push(Math.log10(Math.max(earn, 1)));
        // 平台期：当天经营额比前一天涨不到 10%（离线回流的整天不计）。
        if (prevDayEarn > 0 && earn < prevDayEarn * 1.1) flatRun++;
        else {
            if (flatRun >= 2) res.plateaus.push({ fromDay: dayNo - flatRun, days: flatRun });
            flatRun = 0;
        }
        prevDayEarn = earn;
        prevDayEarnAbs = earn;
        if (process.env.SIM_PROGRESS) console.error(`PROGRESS day ${dayNo} ${((Date.now() - t0) / 1000).toFixed(1)}s pick ${PERF.pick} prestiges ${res.prestiges} claimed ${g.state.perm.prestigeClaimed} logEarn ${Math.log10(Math.max(earn, 1)).toFixed(1)} branches ${Object.keys(g.state.perm.world.built).length} stage ${curStage}`);
    }
    if (flatRun >= 2) res.plateaus.push({ fromDay: res.dailyLogEarn.length - flatRun + 1, days: flatRun });
    res.elapsedSec = (Date.now() - t0) / 1000;
    return res;
}

const args = process.argv.slice(2).filter(a => a !== '--');
if (args.length >= 3) {
    const r = run(args[0], args[1] as 'payback' | 'afford', Number(args[2]), args[3] ? Number(args[3]) : undefined);
    console.log('RESULT ' + JSON.stringify(r));
}
export { KINDS, STAGES, AD_BOX };
