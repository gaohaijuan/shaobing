// 试一组 ECONOMY 参数：先报每个新设备出现时“首级回本 / 现有最佳”，再跑普通玩家的节奏。
// Run: cd tools/test && npx vite-node --config vitest.config.ts ../sim/econ_try.ts -- '<json ECONOMY patch>' [reveal|pace|both]
import { applyEconomy, ECONOMY } from '../../assets/scripts/config/items';
import { analyse } from './balance';
import { PROFILES, simulate, summary } from './run';

const args = process.argv.slice(2).filter(a => a !== '--');
const patch = JSON.parse(args[0] ?? '{}') as Record<string, unknown>;
const mode = args[1] ?? 'both';
for (const [path, value] of Object.entries(patch)) {
    const keys = path.split('.');
    let o = ECONOMY as unknown as Record<string, unknown>;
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
