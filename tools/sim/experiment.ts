// Pacing experiment: patches config values at runtime, then runs one profile.
// Run: cd tools/test && npx vite-node --config vitest.config.ts ../sim/experiment.ts -- <profile> '<json patch>'
// The patch maps "MODULE.EXPORT.path" to a value, e.g. {"balance.OFFLINE.baseCapHours": 8}.
import * as balance from '../../assets/scripts/config/balance';
import * as perks from '../../assets/scripts/config/perks';
import * as upgrades from '../../assets/scripts/config/upgrades';
import { PROFILES, simulate, summary } from './run';

const modules: Record<string, Record<string, unknown>> = { balance, perks, upgrades } as never;
// The last two arguments: profile name, then the patch.
const [name, json] = process.argv.slice(-2);
const profile = PROFILES.find(p => p.name === name)!;
const patch = JSON.parse(json) as Record<string, unknown>;
for (const [path, value] of Object.entries(patch)) {
    const [mod, ...keys] = path.split('.');
    let o = modules[mod] as Record<string, unknown>;
    for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
    o[keys[keys.length - 1]] = value;
}
console.log(`${JSON.stringify(patch)} ${summary(profile, simulate(profile)).slice(0, 60)}`);
