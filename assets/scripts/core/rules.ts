import { BOND_MULT, BOND_TIERS, BONDS, BondDef, BREAKTHROUGH, ECONOMY, ITEMS, ItemDef, ItemId, itemDef, STAFF, TAP, TOOLS } from '../config/items';
import { GOLDEN, HOLD, OFFLINE, PRESTIGE, RANKS, RUSH_HOURS, TYCOON_REWARD } from '../config/balance';
import { BLAZE, COMBO, CRIT, isSkillId, SkillDef, skillDef, SkillId } from '../config/craft';
import { PERKS, PerkBranch, PerkDef, perkDef, PerkEffect } from '../config/perks';
import { dynastyPerkDef } from '../config/dynasty';
import { routeDef } from '../config/routes';
import { LEGACY } from '../config/upgrades';
import { BOOST } from '../config/ads';
import { GEM_SHOP } from '../config/shop';
import { ownedCardEffects, reviewStars } from './cards';
import { pantryTotals } from './pantry';
import { worldTotals } from './world';
import { researchMods } from './lab';
import { Buff, GameState } from './state';

// Pure production and price rules. Everything here derives from GameState;
// nothing mutates it (previews mutate a copy of one field and restore it).

export type Target = ItemId | 'tap' | SkillId;

export interface RateContext {
    now: number;
    // Local time of day in hours (0-24, fractional), for the rush hours.
    hour: number;
}

export interface Rates {
    // Steady production per second from tools and staff, with every permanent
    // multiplier. Offline settlement uses only this.
    baseCps: number;
    // What the player sees online: base plus buffs and the rush hours.
    cps: number;
    perItem: Record<ItemId, number>;
    // Value of one ordinary tap, before lucky doubles and combos.
    click: number;
    rush: boolean;
    // The business boost is running.
    boost: boolean;
}

// ---- Breakthroughs ----

// Gift drones fly from the middle game on: a tool of GOLDEN.unlockTier
// owned in this run, or any restart done (its perks act on drones).
export function dronesUnlocked(state: GameState): boolean {
    if (state.perm.prestigeCount > 0) return true;
    return TOOLS.some(t => t.tier === GOLDEN.unlockTier && state.run.levels[t.id] > 0);
}

export function breakthroughMult(level: number): number {
    if (level <= 0) return 0;
    const b = BREAKTHROUGH;
    let m = level >= b.first.level ? b.first.mult : 1;
    m *= Math.pow(b.every25, Math.floor(level / 25));
    m *= Math.pow(b.every100, Math.floor(level / 100));
    m *= Math.pow(b.every500, Math.floor(level / 500));
    m *= Math.pow(b.every1000, Math.floor(level / 1000));
    return m;
}

// Number of breakthrough points at or below the level (10, 25, 50, 75, ...).
export function breakthroughCount(level: number): number {
    if (level < BREAKTHROUGH.first.level) return 0;
    return 1 + Math.floor(level / 25);
}

// The next level that multiplies output, and by how much.
export function nextBreakthrough(level: number): { level: number; mult: number } {
    const next = level < BREAKTHROUGH.first.level ? BREAKTHROUGH.first.level : (Math.floor(level / 25) + 1) * 25;
    // Rounded: non-integer multipliers (×1.6) would print as ×3.1999999999999997.
    return { level: next, mult: Math.round((breakthroughMult(next) / breakthroughMult(next - 1)) * 100) / 100 };
}

// How far a level is from the last breakthrough to the next one, 0..1: the
// thin bar beside a row's level.
export function breakthroughProgress(level: number): number {
    const next = nextBreakthrough(level).level;
    const prev = next <= BREAKTHROUGH.first.level ? 0 : Math.max(BREAKTHROUGH.first.level, next - 25);
    return Math.min(1, Math.max(0, (level - prev) / (next - prev)));
}

// ---- Modifiers ----

function perkEffects(state: GameState): PerkEffect[] {
    const out: PerkEffect[] = [];
    for (const id of Object.keys(state.perm.perkLevels)) {
        const p = perkDef(id);
        const level = perkLevel(state, id);
        if (p && level > 0) out.push(p.at(level));
    }
    for (const id of state.perm.dynasty.perks) {
        const p = dynastyPerkDef(id);
        if (p) out.push(p.effect);
    }
    return out;
}

// A recipe's level, 0 when it has none.
// The lunch and dinner rush multiplier, recipes included (Rush Hour Pro and
// Legendary Line add to it).
export function rushMult(state: GameState): number {
    return RUSH_HOURS.mult + perkEffectsOf(state, 'rush').reduce((a, e) => a + e.add, 0);
}

export function perkLevel(state: GameState, id: string): number {
    return state.perm.perkLevels[id] ?? 0;
}

// Recipe levels owned in one branch: what opens the deeper recipes there
// (docs/design/decisions.md 传承支线解锁).
export function branchLevels(state: GameState, branch: PerkBranch): number {
    return PERKS.reduce((sum, def) => def.branch === branch ? sum + perkLevel(state, def.id) : sum, 0);
}

export function perkUnlocked(state: GameState, def: PerkDef): boolean {
    return branchLevels(state, def.branch) >= (def.unlockLevels ?? 0);
}

function effectProduct(state: GameState, kind: 'pointBonus' | 'worldBonus'): number {
    return perkEffectsOf(state, kind).reduce((m, e) => m * e.mult, 1);
}

// Sales that count toward recipe points: those since the last dynasty was
// founded, or all of them before the first.
export function recipeEarned(state: GameState): number {
    const d = state.perm.dynasty;
    return d.count > 0 ? d.earned : state.perm.lifetimeEarned;
}

export function perkEffectsOf<K extends PerkEffect['kind']>(state: GameState, kind: K): Extract<PerkEffect, { kind: K }>[] {
    return perkEffects(state).filter((e): e is Extract<PerkEffect, { kind: K }> => e.kind === kind);
}

// Signature bonus steps a staff member currently grants: one for being hired,
// plus one per breakthrough reached.
export function staffSteps(level: number): number {
    return level > 0 ? 1 + breakthroughCount(level) : 0;
}

export function bondTier(state: GameState, bond: BondDef): number {
    const lv = state.run.levels;
    return BOND_TIERS.filter(t => lv[bond.staff] >= t && lv[bond.tool] >= t).length;
}

function bondMult(state: GameState, id: ItemId): number {
    let m = 1;
    const recipes = ownedCardEffects(state, 'bond');
    for (const b of BONDS) {
        if (b.staff !== id && b.tool !== id) continue;
        const tier = bondTier(state, b);
        m *= Math.pow(BOND_MULT, tier);
        if (tier > 0) for (const r of recipes) if (r.tool === b.tool) m *= r.mult;
    }
    return m;
}

// Share of the recipe points' potential working this run: LEGACY.base after
// a restart, plus each family-recipe card bought.
export function legacyShare(state: GameState): number {
    return Math.min(1, LEGACY.base + ownedCardEffects(state, 'legacy').reduce((a, e) => a + e.share, 0));
}

interface Mods {
    global: number;
    tap: number;
    staff: number;
    tool: Record<string, number>;
    // Upgrade-card multipliers per item (mastery).
    item: Record<string, number>;
    offlineAdd: number;
    golden: number;
}

function modifiers(state: GameState): Mods {
    const route = routeDef(state.run.route);
    const mods: Mods = {
        global: 1 + state.perm.prestigeClaimed * PRESTIGE.cpsPerPoint * legacyShare(state) * effectProduct(state, 'pointBonus'),
        tap: route?.tapMult ?? 1,
        staff: route?.staffMult ?? 1,
        tool: {},
        item: {},
        offlineAdd: 0,
        golden: 1,
    };
    for (const t of TOOLS) mods.tool[t.id] = (t.tier && route?.tierMult[t.tier]) ?? 1;
    for (const e of ownedCardEffects(state, 'item')) mods.item[e.id] = (mods.item[e.id] ?? 1) * e.mult;
    const training: Record<string, number> = {};
    for (const e of ownedCardEffects(state, 'training')) training[e.id] = (training[e.id] ?? 1) * e.mult;
    for (const e of ownedCardEffects(state, 'global')) mods.global *= e.mult;
    const stars = reviewStars(state);
    for (const e of ownedCardEffects(state, 'reviews')) mods.global *= 1 + stars * e.perStar;

    for (const s of STAFF) {
        const steps = staffSteps(state.run.levels[s.id]);
        const b = s.bonus;
        if (!b || steps === 0) continue;
        const m = 1 + b.per * (training[s.id] ?? 1) * steps;
        if (b.kind === 'tap') mods.tap *= m;
        else if (b.kind === 'all') mods.global *= m;
        else if (b.kind === 'staff') mods.staff *= m;
        else if (b.kind === 'tools') {
            for (const t of TOOLS) {
                if (!b.targets || b.targets.includes(t.id as never)) mods.tool[t.id] *= m;
            }
        } else if (b.kind === 'offline') mods.offlineAdd += b.per * (training[s.id] ?? 1) * steps;
        else if (b.kind === 'golden') mods.golden *= m;
    }
    for (const e of perkEffects(state)) {
        if (e.kind === 'global') mods.global *= e.mult;
        else if (e.kind === 'tap') mods.tap *= e.mult;
        else if (e.kind === 'staff') mods.staff *= e.mult;
        else if (e.kind === 'tools') for (const t of TOOLS) mods.tool[t.id] *= e.mult;
    }
    const pairs: [Record<string, number>, number][] = [[pantryTotals(state), 1], [worldTotals(state), effectProduct(state, 'worldBonus')]];
    for (const [totals, k] of pairs) {
        mods.global *= 1 + totals.global * k;
        mods.tap *= 1 + totals.tap * k;
        mods.staff *= 1 + totals.staff * k;
        for (const t of TOOLS) mods.tool[t.id] *= 1 + totals.tools * k;
        mods.offlineAdd += totals.offline * k;
        mods.golden *= 1 + totals.golden * k;
    }
    const lab = researchMods(state);
    mods.global *= lab.global;
    mods.tap *= lab.tap;
    mods.staff *= lab.staff;
    for (const t of TOOLS) mods.tool[t.id] *= lab.tools;
    for (const [id, m] of Object.entries(lab.item)) mods.item[id] = (mods.item[id] ?? 1) * m;
    mods.offlineAdd += lab.offline;
    mods.golden *= lab.golden;
    if (state.perm.tycoonAt !== null) mods.global *= TYCOON_REWARD.globalMult;
    for (let i = 0; i < state.perm.licences; i++) mods.global *= GEM_SHOP.licences[i].mult;
    return mods;
}

export function isRushHour(hour: number): boolean {
    return RUSH_HOURS.windows.some(w => hour >= w.start && hour < w.end);
}

export function tapCpsShare(tapLevel: number): number {
    return TAP.cpsShareAt.filter(s => tapLevel >= s.level).reduce((a, s) => a + s.share, 0);
}

export function itemOutput(state: GameState, def: ItemDef, mods: Mods): number {
    const level = state.run.levels[def.id];
    if (level <= 0) return 0;
    const lineMult = def.line === 'tool' ? mods.tool[def.id] : mods.staff;
    return def.baseOut * level * breakthroughMult(level) * bondMult(state, def.id) * lineMult * (mods.item[def.id] ?? 1) * mods.global;
}

function activeBuffMult(state: GameState, kind: Buff['kind'], now: number): number {
    let m = 1;
    for (const b of state.buffs) if (b.kind === kind && b.endsAt > now) m *= b.mult;
    return m;
}

export function computeRates(state: GameState, ctx: RateContext): Rates {
    const mods = modifiers(state);
    mods.staff *= activeBuffMult(state, 'staffCut', ctx.now);
    for (const b of state.buffs) {
        if (b.kind === 'itemBoost' && b.item && b.endsAt > ctx.now) mods.item[b.item] = (mods.item[b.item] ?? 1) * b.mult;
    }
    const perItem = {} as Record<ItemId, number>;
    let baseCps = 0;
    for (const def of ITEMS) {
        const v = itemOutput(state, def, mods);
        perItem[def.id] = v;
        baseCps += v;
    }

    let online = activeBuffMult(state, 'frenzy', ctx.now) * activeBuffMult(state, 'adRush', ctx.now);
    const boost = ctx.now < state.boostUntil;
    if (boost) online *= BOOST.mult;
    const tapBuff = activeBuffMult(state, 'livestream', ctx.now);
    const rush = isRushHour(ctx.hour);
    if (rush) online *= rushMult(state);
    const cps = baseCps * online;

    const L = state.run.tapLevel;
    const ownTap = TAP.basePerLevel * L * breakthroughMult(L) * mods.tap * mods.global;
    const share = tapCpsShare(L) + skillEffect(state, 'shout')
        + perkEffectsOf(state, 'tapCps').reduce((a, e) => a + e.share, 0)
        + ownedCardEffects(state, 'tapCps').reduce((a, e) => a + e.share, 0);
    // Frenzy and the rush hours scale taps too ("all production").
    const click = (ownTap + baseCps * share) * tapBuff * online;

    return { baseCps, cps, perItem, click, rush, boost };
}

// ---- Prices ----

export function levelCostMult(state: GameState): number {
    let mult = routeDef(state.run.route)?.levelCostMult ?? 1;
    for (const e of perkEffectsOf(state, 'levelCost')) mult *= e.mult;
    return mult;
}

export function currentLevel(state: GameState, target: Target): number {
    if (target === 'tap') return state.run.tapLevel;
    return isSkillId(target) ? state.run.skills[target] : state.run.levels[target];
}

// Levels that can still be bought (skills have a cap).
export function levelsLeft(state: GameState, target: Target): number {
    return isSkillId(target) ? skillDef(target).maxLevel - state.run.skills[target] : Infinity;
}

// Price of `qty` more levels, as a geometric series from the current level.
export function levelCost(state: GameState, target: Target, qty = 1): number {
    if (qty > levelsLeft(state, target)) return Infinity;
    let base: number, index: number, growth: number;
    if (target === 'tap') {
        // Craft starts at level 1 for free, so its price index is one behind.
        [base, index, growth] = [TAP.baseCost, state.run.tapLevel - 1, TAP.growth];
    } else if (isSkillId(target)) {
        const d = skillDef(target);
        [base, index, growth] = [d.baseCost, state.run.skills[target], d.growth];
    } else {
        [base, index, growth] = [itemDef(target).baseCost, state.run.levels[target], ECONOMY.levelGrowth];
    }
    const first = base * Math.pow(growth, index);
    const series = (Math.pow(growth, qty) - 1) / (growth - 1);
    return Math.ceil(first * series * levelCostMult(state));
}

// How many levels can be bought right now, capped at `limit`. Solved from
// the geometric series, then nudged by one either way for rounding, so a
// "max" button costs nothing per frame however many levels it covers.
export function affordableLevels(state: GameState, target: Target, limit: number): number {
    const cap = Math.min(limit, levelsLeft(state, target));
    if (cap < 1) return 0;
    const one = levelCost(state, target, 1);
    if (one > state.run.coins) return 0;
    const growth = target === 'tap' ? TAP.growth : isSkillId(target) ? skillDef(target).growth : ECONOMY.levelGrowth;
    // coins >= one x (g^n - 1) / (g - 1)  =>  n <= log(1 + coins (g - 1) / one) / log g
    let n = Math.floor(Math.log(1 + (state.run.coins * (growth - 1)) / one) / Math.log(growth));
    n = Math.max(1, Math.min(cap, Number.isFinite(n) ? n : cap));
    while (n > 1 && levelCost(state, target, n) > state.run.coins) n--;
    while (n < cap && levelCost(state, target, n + 1) <= state.run.coins) n++;
    return n;
}

// The upgrade list's buying step (producer audit 2026-11-29: after a restart
// every item had to be bought back one level at a time).
export type BuyMode = 'one' | 'ten' | 'next' | 'max';
export const BUY_MODES: readonly BuyMode[] = ['one', 'ten', 'next', 'max'];

// Levels one press buys in this mode: 1; 10; up to the next breakthrough;
// as many as the coins cover (at least 1, to show its price). Never more
// than a skill has left.
export function buyQty(state: GameState, target: Target, mode: BuyMode): number {
    const left = levelsLeft(state, target);
    if (left < 1) return 0;
    switch (mode) {
        case 'one': return 1;
        case 'ten': return Math.min(10, left);
        case 'next': {
            if (isSkillId(target)) return Math.min(10, left);
            const level = currentLevel(state, target);
            return Math.min(left, Math.max(1, nextBreakthrough(level).level - level));
        }
        case 'max': return Math.max(1, affordableLevels(state, target, left));
    }
}

// ---- Craft skills ----

export function isSkillVisible(state: GameState, def: SkillDef): boolean {
    return state.run.tapLevel >= def.unlockAt || state.run.skills[def.id] > 0;
}

// The skill's effect at its current level, in the unit of SkillDef.per.
export function skillEffect(state: GameState, id: SkillId, extraLevels = 0): number {
    return (state.run.skills[id] + extraLevels) * skillDef(id).per;
}

export interface TapTraits {
    doubleChance: number;
    critChance: number;
    comboCap: number;
    // Seconds of production paid per combo step when a combo fills (一气呵成).
    burstPerStep: number;
    autoTapsPerSec: number;
    goldenCallChance: number;
    // Seconds each tap adds to a running frenzy or livestream (饼香四溢).
    aromaSec: number;
}

export function tapTraits(state: GameState): TapTraits {
    return {
        doubleChance: Math.min(1, skillEffect(state, 'double')),
        critChance: Math.min(1, skillEffect(state, 'crit')),
        comboCap: skillEffect(state, 'combo'),
        burstPerStep: skillEffect(state, 'burst'),
        autoTapsPerSec: skillEffect(state, 'helper'),
        goldenCallChance: skillEffect(state, 'lucky'),
        aromaSec: skillEffect(state, 'aroma'),
    };
}

// Average value of one tap relative to the plain click value: lucky doubles
// and ten-fold taps.
export function luckFactor(t: TapTraits): number {
    return (1 + t.doubleChance) * (1 + t.critChance * (CRIT.mult - 1));
}

// Holding the shaobing: taps per second, faster with each craft breakthrough.
export function holdTapsPerSec(state: GameState): number {
    return Math.min(HOLD.maxTapsPerSec, HOLD.baseTapsPerSec + HOLD.perBreakthrough * breakthroughCount(state.run.tapLevel));
}

// 火力全开 at a skill level: how long it lasts and how fast it taps.
export function blazeSeconds(level: number): number {
    return BLAZE.baseSec + skillDef('blaze').per * Math.max(0, level - 1);
}

export function blazeRate(level: number): number {
    let rate = BLAZE.rates[0].tapsPerSec;
    for (const r of BLAZE.rates) if (level >= r.level) rate = r.tapsPerSec;
    return rate;
}

// Average income per second from tapping at a steady rhythm, including lucky
// taps, a held combo (rhythm players keep it near the cap) and its payout,
// the apprentice's taps and 火力全开 cast whenever ready. Used by the
// simulator and the goal advisor.
export function tapIncomePerSec(state: GameState, rates: Rates, tapsPerSec: number): number {
    const t = tapTraits(state);
    // With 一气呵成 the combo empties when it pays out, so it averages half full.
    const combo = 1 + (t.burstPerStep > 0 ? t.comboCap / 2 : t.comboCap) * COMBO.perStep;
    const blazeLevel = state.run.skills.blaze;
    const blazeTaps = blazeLevel > 0 ? blazeRate(blazeLevel) * blazeSeconds(blazeLevel) / BLAZE.cooldownSec : 0;
    // A full combo pays cap x burstPerStep seconds once every cap + 1 taps.
    const burst = t.comboCap > 0 ? tapsPerSec * t.burstPerStep * t.comboCap / (t.comboCap + 1) * rates.cps : 0;
    return rates.click * (tapsPerSec * combo + t.autoTapsPerSec + blazeTaps) * luckFactor(t) + burst;
}

// ---- Visibility ----

// The first item of each line is always listed; each later one appears once
// the previous one in its line is acquired. Post-tycoon items wait for the title.
export function isItemVisible(state: GameState, def: ItemDef): boolean {
    if (def.afterTycoon && state.perm.tycoonAt === null) return false;
    if (state.run.levels[def.id] > 0) return true;
    if (def.tier && routeDef(state.run.route)?.revealTiers.includes(def.tier)) return true;
    const line = def.line === 'tool' ? TOOLS : STAFF;
    const index = line.indexOf(def);
    return index === 0 || state.run.levels[line[index - 1].id] > 0;
}

// ---- Previews ----

// Rates as they would be after buying `qty` levels of the target.
export function previewRates(state: GameState, ctx: RateContext, target: Target, qty = 1): Rates {
    if (isSkillId(target)) {
        const before = state.run.skills[target];
        state.run.skills[target] = before + qty;
        try {
            return computeRates(state, ctx);
        } finally {
            state.run.skills[target] = before;
        }
    }
    if (target === 'tap') {
        const before = state.run.tapLevel;
        state.run.tapLevel = before + qty;
        try {
            return computeRates(state, ctx);
        } finally {
            state.run.tapLevel = before;
        }
    }
    const before = state.run.levels[target];
    state.run.levels[target] = before + qty;
    try {
        return computeRates(state, ctx);
    } finally {
        state.run.levels[target] = before;
    }
}

// Rates as they would be with one more upgrade card.
export function previewCard(state: GameState, ctx: RateContext, id: string): Rates {
    state.run.cards.push(id);
    try {
        return computeRates(state, ctx);
    } finally {
        state.run.cards.pop();
    }
}

// ---- Other derived values ----

export function goldenIntervalMult(state: GameState): number {
    let mult = routeDef(state.run.route)?.goldenIntervalMult ?? 1;
    for (const e of perkEffectsOf(state, 'goldenInterval')) mult *= e.mult;
    for (const e of ownedCardEffects(state, 'drone')) mult /= e.interval;
    return mult;
}

export function goldenVisibleMult(state: GameState): number {
    return ownedCardEffects(state, 'drone').reduce((m, e) => m * e.visible, 1);
}

export function goldenDurationMult(state: GameState): number {
    let mult = modifiers(state).golden;
    for (const e of perkEffectsOf(state, 'goldenDuration')) mult *= e.mult;
    for (const e of ownedCardEffects(state, 'drone')) mult *= e.duration;
    return mult;
}

export function offlineTerms(state: GameState): { rate: number; capHours: number } {
    let rate = OFFLINE.baseRate;
    let capHours = OFFLINE.baseCapHours;
    for (const e of perkEffectsOf(state, 'offline')) {
        if (e.rate !== undefined) rate = Math.max(rate, e.rate);
        if (e.capHours !== undefined) capHours = Math.max(capHours, e.capHours);
    }
    for (const e of perkEffectsOf(state, 'offlineAdd')) {
        rate += e.rate ?? 0;
        capHours += e.capHours ?? 0;
    }
    return { rate: Math.min(1, rate + modifiers(state).offlineAdd), capHours };
}

export function rankIndex(lifetimeEarned: number): number {
    let i = 0;
    while (i + 1 < RANKS.length && lifetimeEarned >= RANKS[i + 1].at) i++;
    return i;
}

// The rank the player sees. The last one, World's Richest, also waits for
// the branch gate (config/world WORLD.tycoonBranches), so it arrives with
// the tycoon event and never before it.
export function storyRank(perm: { lifetimeEarned: number; tycoonAt: number | null }): number {
    const i = rankIndex(perm.lifetimeEarned);
    return perm.tycoonAt === null ? Math.min(i, RANKS.length - 2) : i;
}

// How far the shown title is toward the next one, 0..1, on a log scale (the
// thresholds grow a thousandfold and more). 1 at the last title, and while
// World's Richest still waits for its branches.
export function rankProgress(perm: { lifetimeEarned: number; tycoonAt: number | null }): number {
    const i = storyRank(perm);
    const next = RANKS[i + 1];
    if (!next) return 1;
    const from = Math.max(1, RANKS[i].at);
    const span = Math.log10(next.at / from);
    if (span <= 0) return 1;
    return Math.max(0, Math.min(1, Math.log10(Math.max(1, perm.lifetimeEarned) / from) / span));
}

export function prestigeOwed(lifetimeEarned: number): number {
    // The epsilon keeps exact powers (e.g. 27 x divisor) from rounding down.
    return Math.floor(Math.pow(lifetimeEarned / PRESTIGE.divisor, PRESTIGE.exponent) + 1e-9);
}

// Whether restarting now is worth it (the heritage panel's advice): a few
// points the first time, then once it adds a good share of those claimed.
export function prestigeWorthwhile(gain: number, claimed: number): boolean {
    if (gain < 1) return false;
    return claimed === 0 ? gain >= PRESTIGE.advisedFirst : gain >= claimed * PRESTIGE.worthwhileShare;
}

// Lifetime earnings at which a restart becomes worth it, with `claimed`
// points already claimed.
export function nextWorthwhileAt(claimed: number): number {
    let points = claimed + 1;
    while (!prestigeWorthwhile(points - claimed, claimed)) points++;
    return Math.pow(points, 1 / PRESTIGE.exponent) * PRESTIGE.divisor;
}

// Lifetime earnings needed before the next recipe point is owed.
export function nextPrestigeAt(lifetimeEarned: number): number {
    const next = prestigeOwed(lifetimeEarned) + 1;
    return Math.pow(next, 1 / PRESTIGE.exponent) * PRESTIGE.divisor;
}
