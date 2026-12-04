import { describe, expect, it } from 'vitest';
import { Game, Rng } from '../../assets/scripts/core/game';
import { AD_BOX, ADS, BOOST } from '../../assets/scripts/config/ads';
import { GOLDEN, OFFLINE } from '../../assets/scripts/config/balance';
import { formatHms } from '../../assets/scripts/core/format';
import { DRONE_TEXT } from '../../assets/scripts/config/news';
import { DAILY_TASKS, GEM_SHOP, LOGIN_REWARDS, PRODUCTS, WEEKLY } from '../../assets/scripts/config/shop';

// Gift-drone ad boxes, the daily ad cap and the business boost
// (monetization.md 1-2).

const T0 = Date.UTC(2026, 0, 5, 10);
const seq = (...v: number[]): Rng => {
    let i = 0;
    return { next: () => v[Math.min(i++, v.length - 1)] };
};
const game = (rng?: Rng) => new Game({ now: T0, rng, hourOf: () => 10 });

// Spawns a drone with an ad box and taps it; the rng then picks the reward.
function catchAdBox(g: Game): ReturnType<Game['clickGolden']> {
    const at = T0 + GOLDEN.firstSpawnSec * 1000;
    g.state.perm.prestigeCount = 1; // drones fly from the middle game or after a restart
    g.tick(at);
    return g.clickGolden(at);
}

describe('ad boxes', () => {
    it('holds the reward until the player answers', () => {
        // Ad box (0 < share), next drone (0.5), reward roll 0 -> coins.
        const g = game(seq(0, 0.5, 0));
        g.state.run.levels.oven = 10;
        const out = catchAdBox(g);
        expect(out).toEqual({ kind: 'adBox', reward: 'coins' });
        expect(g.adBoxPending).toBe('coins');
        const cps = g.rates(T0).baseCps;
        const got = g.claimAdBox(T0, true);
        expect(got?.kind).toBe('coins');
        expect(got && got.kind === 'coins' && got.coins).toBeCloseTo(cps * AD_BOX.rewards[0].cpsSec);
        expect(g.claimAdBox(T0, true)).toBeNull();
    });

    it('pays a small consolation without the ad', () => {
        const g = game(seq(0, 0.5, 0));
        g.state.run.levels.oven = 10;
        catchAdBox(g);
        const cps = g.rates(T0).baseCps;
        const got = g.claimAdBox(T0, false);
        expect(got).toEqual({ kind: 'consolation', coins: cps * AD_BOX.consolationCpsSec });
    });

    // 1.1 cut the coin box 2 h -> 30 min while the offer still said 2 h.
    it('offers exactly what the box pays', () => {
        expect(AD_BOX.rewards[0].cpsSec).toBe(1800);
        expect(DRONE_TEXT.reward.coins).toBe('+30 min of sales');
        // Broken by hand so ×2 stays together in the gift box's two lines.
        expect(DRONE_TEXT.reward.rush).toBe('All production ×2\nfor 10 min');
        expect(DRONE_TEXT.reward.gems).toBe('+5 gems');
        expect(DRONE_TEXT.consolation).toBe('(+5 min of sales)');
    });

    it('gives gems, a production rush, or Full Blast only once learned', () => {
        const g = game(seq(0, 0.5, 0.999));
        catchAdBox(g);
        // Full Blast not learned: the last option is gems.
        expect(g.claimAdBox(T0, true)).toEqual({ kind: 'gems', amount: 5 });
        expect(g.state.perm.gems).toBe(5);
        const r = game(seq(0, 0.5, 0.6));
        r.state.run.levels.oven = 10;
        catchAdBox(r);
        const before = r.rates(T0).cps;
        expect(r.claimAdBox(T0, true)?.kind).toBe('rush');
        expect(r.rates(T0).cps).toBeCloseTo(before * 2);
    });
});

describe('daily ad cap', () => {
    it('counts ads per day and resets the next day', () => {
        const g = game();
        expect(g.adsLeft(T0)).toBe(ADS.dailyCap);
        for (let i = 0; i < ADS.dailyCap; i++) g.recordAd(T0);
        expect(g.adsLeft(T0)).toBe(0);
        expect(g.adsLeft(T0 + 86_400_000)).toBe(ADS.dailyCap);
    });
});

describe('business boost', () => {
    it('adds time per ad up to the cap and doubles production', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        const plain = g.rates(T0).cps;
        expect(g.addBoost(T0)).toBe(true);
        expect(g.boostLeftSec(T0)).toBe(BOOST.perAdSec);
        expect(g.rates(T0).cps).toBeCloseTo(plain * BOOST.mult);
        while (g.addBoost(T0));
        expect(g.boostLeftSec(T0)).toBe(BOOST.maxSec);
        expect(g.addBoost(T0)).toBe(false);
    });

    it('keeps working while away', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        g.addBoost(T0);
        const cps = g.rates(T0).baseCps;
        // Away 3 hours: the first 2 are boosted.
        const report = g.settleOffline(T0 + 3 * 3600_000);
        const seconds = Math.min(3, OFFLINE.baseCapHours) * 3600;
        expect(report.coins).toBeCloseTo(cps * OFFLINE.baseRate * (seconds + BOOST.perAdSec * (BOOST.mult - 1)));
    });

    it('formats long countdowns with hours', () => {
        expect(formatHms(59)).toBe('0:59');
        expect(formatHms(7200)).toBe('2:00:00');
        expect(formatHms(6301)).toBe('1:45:01');
    });
});

describe('daily login and tasks', () => {
    const DAY = 86_400_000;
    const dayGame = () => new Game({ now: T0, hourOf: () => 10, dayOf: t => Math.floor(t / DAY) });

    it('pays one login reward per day and walks the calendar', () => {
        const g = dayGame();
        g.state.run.levels.oven = 10;
        expect(g.loginAvailable(T0)).toBe(true);
        expect(g.loginReward().index).toBe(0);
        const first = g.claimLogin(T0)!;
        expect(first.coins).toBeCloseTo(g.rates(T0).baseCps * LOGIN_REWARDS[0].cpsSec!);
        expect(g.claimLogin(T0 + 1000)).toBeNull();
        expect(g.loginAvailable(T0 + DAY)).toBe(true);
        expect(g.claimLogin(T0 + DAY)!.gems).toBe(LOGIN_REWARDS[1].gems ?? 0);
        // Missing days does not reset the calendar.
        expect(g.loginReward().index).toBe(2);
    });

    it('tracks the day\'s taps, levels, drones and cards, and pays each task once', () => {
        const g = dayGame();
        g.state.run.coins = 1e12;
        for (let i = 0; i < 500; i++) g.tap(T0 + i * 1000);
        g.buyLevels('oven', 20);
        const tasks = g.dailyTasks(T0 + 600_000);
        expect(tasks.find(t => t.kind === 'taps')!.progress).toBe(500);
        expect(tasks.find(t => t.kind === 'levels')!.progress).toBe(20);
        expect(g.claimTask(T0 + 600_000, 'taps')).toBe(DAILY_TASKS[0].gems);
        expect(g.claimTask(T0 + 600_000, 'taps')).toBe(0);
        expect(g.claimTask(T0 + 600_000, 'drones')).toBe(0);
        // A new day starts the counts again.
        expect(g.dailyTasks(T0 + DAY).find(t => t.kind === 'taps')).toMatchObject({ progress: 0, claimed: false });
    });

    it('fills the weekly chest with days of enough tasks', () => {
        const g = dayGame();
        g.state.daily.weekDays = WEEKLY.days - 1;
        expect(g.weeklyReady()).toBe(false);
        g.state.run.coins = 1e12;
        for (let i = 0; i < 500; i++) g.tap(T0 + i * 1000);
        g.buyLevels('oven', 20);
        g.state.daily.counts.cards = 5;
        const at = T0 + 600_000;
        for (const k of ['taps', 'levels', 'cards'] as const) g.claimTask(at, k);
        expect(g.weeklyReady()).toBe(true);
        const gems = g.state.perm.gems;
        expect(g.claimWeekly(T0)).toBe(WEEKLY.gems);
        expect(g.state.perm.gems).toBe(gems + WEEKLY.gems);
    });
});

describe('gem shop and purchases', () => {
    it('sells time warps, at most a few a day', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        g.state.perm.gems = 1000;
        const cps = g.rates(T0).baseCps;
        expect(g.buyWarp(T0, 'warp4')).toBeCloseTo(cps * 4 * 3600);
        expect(g.state.perm.gems).toBe(1000 - GEM_SHOP.warps[0].gems);
        for (let i = 1; i < GEM_SHOP.warpsPerDay; i++) g.buyWarp(T0, 'warp4');
        expect(g.buyWarp(T0, 'warp4')).toBe(0);
    });

    it('sells three licences, each a permanent production boost', () => {
        const g = game();
        g.state.run.levels.oven = 10;
        const before = g.rates(T0).baseCps;
        g.state.perm.gems = 1e6;
        for (const l of GEM_SHOP.licences) expect(g.buyLicence()).toBe(true);
        expect(g.buyLicence()).toBe(false);
        expect(g.rates(T0).baseCps).toBeCloseTo(before * GEM_SHOP.licences.reduce((m, l) => m * l.mult, 1));
    });

    it('refuses what the player cannot pay for', () => {
        const g = game();
        expect(g.buyWarp(T0, 'warp24')).toBe(0);
        expect(g.buyLicence()).toBe(false);
        expect(g.refillBlaze(T0)).toBe(false);
    });

    it('grants store purchases once where they are one-off', () => {
        const g = game();
        expect(g.applyPurchase(PRODUCTS.vip.id)).toBe(true);
        expect(g.applyPurchase(PRODUCTS.vip.id)).toBe(false);
        expect(g.adsLeft(T0)).toBe(Infinity);
        expect(g.applyPurchase(PRODUCTS.starter.id)).toBe(true);
        expect(g.state.perm.licences).toBe(1);
        expect(g.applyPurchase(PRODUCTS.gemPacks[0].id)).toBe(true);
        expect(g.state.perm.gems).toBe(PRODUCTS.vip.gems + PRODUCTS.starter.gems + PRODUCTS.gemPacks[0].gems);
        expect(g.applyPurchase('no.such.product')).toBe(false);
    });
});

// First release ships without in-app purchases (大总管 2026-11-30): nothing
// paid may show, and the shop panel must still hold every gem item.
describe('first release without in-app purchases', () => {
    it('is switched off', async () => {
        const { IAP } = await import('../../assets/scripts/config/shop');
        expect(IAP.enabled).toBe(false);
    });

    it('hides every paid element of the shop and keeps the gem items inside the panel', async () => {
        const { SHOP_NO_IAP } = await import('../../assets/scripts/config/shop');
        const { V3_PAGES } = await import('../../assets/scripts/config/popupPages');
        const page = V3_PAGES.shop;
        const hidden = (id: string) => SHOP_NO_IAP.hidden.some(h => id.startsWith(h));
        for (const id of ['vipBuy', 'vipPrice', 'starterBuy', 'starterPrice', 'button_restore', 'restoreLabel'])
            expect(hidden(id), id).toBe(true);
        for (let i = 1; i <= PRODUCTS.gemPacks.length; i++) expect(hidden(`gemPack${i}Buy`)).toBe(true);
        const panel = page.find(e => e.id === SHOP_NO_IAP.panelId)!;
        const kept = page.filter(e => !hidden(e.id) && e.id !== panel.id && e.id !== 'close');
        expect(kept.some(e => e.id === 'license3Buy')).toBe(true);
        const bottom = Math.max(...kept.map(e => e.rect.y + e.rect.h));
        expect(bottom).toBeLessThanOrEqual(SHOP_NO_IAP.panelBottom - 24);
        // No paid text left among the shown elements.
        expect(kept.some(e => /vip|starter|gemPack|restore/i.test(e.id))).toBe(false);
    });
});
