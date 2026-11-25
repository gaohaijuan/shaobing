// Pacing comparison: one profile under a config patch, printed as JSON.
// Run from tools/test: npx vite-node --config vitest.config.ts ../sim/compare.ts -- <scheme> <profile> '<json patch>'
import * as balance from '../../assets/scripts/config/balance';
import * as perks from '../../assets/scripts/config/perks';
import * as upgrades from '../../assets/scripts/config/upgrades';
import * as world from '../../assets/scripts/config/world';
import { PROFILES, simulate } from './run';

const modules: Record<string, Record<string, unknown>> = { balance, perks, upgrades, world } as never;
const [scheme, name, json] = process.argv.slice(-3);
const profile = { ...PROFILES.find(p => p.name === name)!, days: 160 };
const patch = JSON.parse(json) as Record<string, unknown>;
for (const [path, value] of Object.entries(patch)) {
    const [mod, ...keys] = path.split('.');
    let o = modules[mod] as Record<string, unknown>;
    for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
    o[keys[keys.length - 1]] = value;
}
const r = simulate(profile);
console.log('RESULT ' + JSON.stringify({ scheme, profile: name, patch, tycoonDay: r.tycoonDay, firstPrestigeMin: Math.round(r.firstPrestigeMin ?? -1), restarts: r.prestigeAt.length }));
