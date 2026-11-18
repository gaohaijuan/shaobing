import { BUILDINGS, BuildingDef, BuildingId, buildingDef } from '../config/buildings';
import { CLICK, COST_GROWTH, HEAT, MORNING_RUSH, OFFLINE, PRESTIGE, RANKS } from '../config/balance';
import { UPGRADES, UpgradeDef, upgradeDef } from '../config/upgrades';
import { perkDef, PerkEffect } from '../config/perks';
import { routeDef } from '../config/routes';
import { GameState } from './state';

// Pure production and price rules. Everything here derives from GameState;
// nothing mutates it.

export interface RateContext {
    now: number;
    // Local hour 0-23, for the morning rush.
    hour: number;
}

export interface Rates {
    // Steady production per second: buildings, upgrades, perks, route, prestige.
    // Offline settlement uses only this.
    baseCps: number;
    // What the player sees online: base plus buffs and the morning rush.
    cps: number;
    perBuilding: Record<BuildingId, number>;
    // Value of one ordinary tap before heat crits.
    click: number;
    morningRush: boolean;
}

function perkEffects(state: GameState): PerkEffect[] {
    const out: PerkEffect[] = [];
    for (const id of state.perm.perks) {
        const p = perkDef(id);
        if (p) out.push(p.effect);
    }
    return out;
}

function ownedUpgrades(state: GameState): UpgradeDef[] {
    const out: UpgradeDef[] = [];
    for (const id of state.run.upgrades) {
        const u = upgradeDef(id);
        if (u) out.push(u);
    }
    return out;
}

export function isMorningRush(hour: number): boolean {
    return hour >= MORNING_RUSH.startHour && hour < MORNING_RUSH.endHour;
}

export function prestigeMult(state: GameState): number {
    return 1 + state.perm.prestigeClaimed * PRESTIGE.cpsPerPoint;
}

export function computeRates(state: GameState, ctx: RateContext): Rates {
    const upgrades = ownedUpgrades(state);
    const perks = perkEffects(state);
    const route = routeDef(state.run.route);
    const counts = state.run.buildings;

    let global = prestigeMult(state);
    let clickMult = route ? route.clickMult : 1;
    let clickCpsFrac = 0;
    const buildingMult = {} as Record<BuildingId, number>;
    for (const b of BUILDINGS) buildingMult[b.id] = route?.tierMult[b.tier] ?? 1;

    for (const u of upgrades) {
        const e = u.effect;
        if (e.kind === 'building') buildingMult[e.target] *= e.mult;
        else if (e.kind === 'click') clickMult *= e.mult;
        else if (e.kind === 'clickCps') clickCpsFrac += e.frac;
        else if (e.kind === 'global') global *= e.mult;
        else if (e.kind === 'synergy') buildingMult[e.target] *= 1 + e.perSource * counts[e.source];
    }
    for (const e of perks) {
        if (e.kind === 'global') global *= e.mult;
        else if (e.kind === 'click') clickMult *= e.mult;
    }

    const perBuilding = {} as Record<BuildingId, number>;
    let baseCps = 0;
    for (const b of BUILDINGS) {
        const v = counts[b.id] * b.baseCps * buildingMult[b.id] * global;
        perBuilding[b.id] = v;
        baseCps += v;
    }

    let online = 1;
    for (const buff of state.buffs) {
        if (buff.kind === 'frenzy' && buff.endsAt > ctx.now) online *= buff.mult;
    }
    const morningRush = isMorningRush(ctx.hour);
    if (morningRush) online *= MORNING_RUSH.mult;
    const cps = baseCps * online;

    let tapMult = 1;
    for (const buff of state.buffs) {
        if (buff.kind === 'livestream' && buff.endsAt > ctx.now) tapMult *= buff.mult;
    }
    // Frenzy and the morning rush scale taps too ("all production").
    const click = (CLICK.base * clickMult + baseCps * clickCpsFrac) * tapMult * online;

    return { baseCps, cps, perBuilding, click, morningRush };
}

export function buildingCostMult(state: GameState): number {
    let mult = routeDef(state.run.route)?.buildingCostMult ?? 1;
    for (const e of perkEffects(state)) {
        if (e.kind === 'buildingCost') mult *= e.mult;
    }
    return mult;
}

// Price of buying `qty` more of a building, as a geometric series.
export function buildingCost(state: GameState, id: BuildingId, qty = 1): number {
    const def = buildingDef(id);
    const owned = state.run.buildings[id];
    const first = def.baseCost * Math.pow(COST_GROWTH, owned);
    const series = (Math.pow(COST_GROWTH, qty) - 1) / (COST_GROWTH - 1);
    return Math.ceil(first * series * buildingCostMult(state));
}

// How many can be bought right now, capped at `limit`.
export function affordableCount(state: GameState, id: BuildingId, limit: number): number {
    let n = 0;
    while (n < limit && buildingCost(state, id, n + 1) <= state.run.coins) n++;
    return n;
}

export function upgradeCost(state: GameState, def: UpgradeDef): number {
    let mult = 1;
    for (const u of ownedUpgrades(state)) {
        if (u.effect.kind === 'upgradeCost') mult *= u.effect.mult;
    }
    return Math.ceil(def.cost * mult);
}

export function isUpgradeUnlocked(state: GameState, def: UpgradeDef): boolean {
    const u = def.unlock;
    if (u.kind === 'earned') return state.run.earned >= u.amount;
    if (state.run.buildings[u.building] < u.count) return false;
    return !u.also || state.run.buildings[u.also.building] >= u.also.count;
}

export function availableUpgrades(state: GameState): UpgradeDef[] {
    const owned = new Set(state.run.upgrades);
    return UPGRADES.filter(u => !owned.has(u.id) && isUpgradeUnlocked(state, u));
}

// A building shows up (name and price) once the run has earned a share of its
// price, or the route reveals its tier. Post-tycoon buildings wait for the title.
export function isBuildingVisible(state: GameState, def: BuildingDef): boolean {
    if (def.afterTycoon && state.perm.tycoonAt === null) return false;
    if (state.run.buildings[def.id] > 0) return true;
    if (routeDef(state.run.route)?.revealTiers.includes(def.tier)) return true;
    const index = BUILDINGS.indexOf(def);
    if (index === 0) return true;
    // Silhouette rule: visible when the previous one is owned.
    return state.run.buildings[BUILDINGS[index - 1].id] > 0;
}

export function heatZone(state: GameState): { min: number; max: number; crit: number } {
    let min = HEAT.goldenMin;
    let max = HEAT.goldenMax;
    let crit = HEAT.critMult;
    for (const e of perkEffects(state)) {
        if (e.kind === 'heatZone') {
            min -= e.widen / 2;
            max += e.widen / 2;
            crit = Math.max(crit, e.critMult);
        }
    }
    return { min, max: Math.min(max, HEAT.burnAt - 0.02), crit };
}

export function goldenIntervalMult(state: GameState): number {
    let mult = routeDef(state.run.route)?.goldenIntervalMult ?? 1;
    for (const e of perkEffects(state)) {
        if (e.kind === 'goldenInterval') mult *= e.mult;
    }
    return mult;
}

export function goldenDurationMult(state: GameState): number {
    let mult = 1;
    for (const e of perkEffects(state)) {
        if (e.kind === 'goldenDuration') mult *= e.mult;
    }
    return mult;
}

export function offlineTerms(state: GameState): { rate: number; capHours: number } {
    let rate = OFFLINE.baseRate;
    let capHours = OFFLINE.baseCapHours;
    for (const e of perkEffects(state)) {
        if (e.kind === 'offline') {
            if (e.rate !== undefined) rate = Math.max(rate, e.rate);
            if (e.capHours !== undefined) capHours = Math.max(capHours, e.capHours);
        }
    }
    return { rate, capHours };
}

export function hasPerkEffect(state: GameState, kind: PerkEffect['kind']): boolean {
    return perkEffects(state).some(e => e.kind === kind);
}

export function perkEffectsOf<K extends PerkEffect['kind']>(state: GameState, kind: K): Extract<PerkEffect, { kind: K }>[] {
    return perkEffects(state).filter((e): e is Extract<PerkEffect, { kind: K }> => e.kind === kind);
}

export function rankIndex(lifetimeEarned: number): number {
    let i = 0;
    while (i + 1 < RANKS.length && lifetimeEarned >= RANKS[i + 1].at) i++;
    return i;
}

export function prestigeOwed(lifetimeEarned: number): number {
    return Math.floor(Math.cbrt(lifetimeEarned / PRESTIGE.divisor));
}

// Lifetime earnings needed before the next recipe point is owed.
export function nextPrestigeAt(lifetimeEarned: number): number {
    const next = prestigeOwed(lifetimeEarned) + 1;
    return Math.pow(next, 3) * PRESTIGE.divisor;
}
