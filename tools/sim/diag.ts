// Where each profile's sales come from: offline settlement vs online play,
// per simulated day. Run like compare.ts.
import * as balance from '../../assets/scripts/config/balance';
import * as perks from '../../assets/scripts/config/perks';
import { Game } from '../../assets/scripts/core/game';
import { PROFILES, simulate } from './run';

const modules: Record<string, Record<string, unknown>> = { balance, perks } as never;
const [scheme, name, json] = process.argv.slice(-3);
const profile = { ...PROFILES.find(p => p.name === name)!, days: 160 };
const patch = JSON.parse(json) as Record<string, unknown>;
for (const [path, value] of Object.entries(patch)) {
    const [mod, ...keys] = path.split('.');
    let o = modules[mod] as Record<string, unknown>;
    for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
    o[keys[keys.length - 1]] = value;
}
let offline = 0;
const days: { day: number; offline: number; total: number }[] = [];
const settle = Game.prototype.settleOffline;
Game.prototype.settleOffline = function (this: Game, now: number) {
    const before = this.state.perm.lifetimeEarned;
    const r = settle.call(this, now);
    offline += this.state.perm.lifetimeEarned - before;
    return r;
} as typeof settle;
let lastTotal = 0, lastOff = 0, day = 0;
const tick = Game.prototype.tick;
let lastDay = -1;
Game.prototype.tick = function (this: Game, now: number) {
    const d = Math.floor((now - Date.UTC(2026, 0, 5)) / 86_400_000);
    if (d !== lastDay) {
        if (lastDay >= 0) days.push({ day: lastDay, offline: offline - lastOff, total: this.state.perm.lifetimeEarned - lastTotal });
        lastDay = d; lastOff = offline; lastTotal = this.state.perm.lifetimeEarned; day = d;
    }
    return tick.call(this, now);
} as typeof tick;
const r = simulate(profile);
const share = days.filter(x => x.total > 0).map(x => `${x.day + 1}:${Math.round(100 * x.offline / x.total)}%`);
console.log('DIAG ' + JSON.stringify({ scheme, profile: name, tycoonDay: r.tycoonDay, restarts: r.prestigeAt.length, offlineShareByDay: share.filter((_, i) => i % 3 === 0).join(' ') }));
