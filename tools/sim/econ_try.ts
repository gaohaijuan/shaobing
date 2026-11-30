// 试一组 ECONOMY 参数：先报每个新设备出现时“首级回本 / 现有最佳”，再跑普通玩家的节奏。
// Run: cd tools/test && npx vite-node --config vitest.config.ts ../sim/econ_try.ts -- '<json ECONOMY patch>' [reveal|pace|both]
import { applyEconomy, ECONOMY } from '../../assets/scripts/config/items';
import * as balance from '../../assets/scripts/config/balance';

// run.ts 和 balance.ts 被直接运行时会把三种玩家全跑一遍（重度玩家要几十分钟），
// 当库用必须先设 SIM_LIB，所以用动态 import 保证顺序。
process.env.SIM_LIB = '1';
const { analyse } = await import('./balance');
const { PROFILES, simulate, summary } = await import('./run');

const args = process.argv.slice(2).filter(a => a !== '--');
const patch = JSON.parse(args[0] ?? '{}') as Record<string, unknown>;
const mode = args[1] ?? 'both';
// Keys: ECONOMY paths ("tool.paybackRatio"), or "balance.EXPORT.path".
for (const [path, value] of Object.entries(patch)) {
    let keys = path.split('.');
    let o = ECONOMY as unknown as Record<string, unknown>;
    if (keys[0] === 'balance') {
        o = balance as unknown as Record<string, unknown>;
        keys = keys.slice(1);
    }
    for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
    o[keys[keys.length - 1]] = value;
}
applyEconomy();
const tag = JSON.stringify(patch);
if (mode !== 'pace') {
    const { reveals } = analyse(200);
    const tools = reveals.filter(r => r.minute >= 1).map(r => `${r.name.replace(/^(设备|员工) /, '')}@${r.minute.toFixed(0)}:${r.ratio.toFixed(2)}`);
    console.log(`REVEAL ${tag} ${tools.join(' ')}`);
}
if (mode !== 'reveal') {
    const p = PROFILES.find(x => x.name === '普通玩家')!;
    console.log(`PACE ${tag} ${summary(p, simulate(p)).slice(0, 90)}`);
}
