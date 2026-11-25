// Prints the recipe table for docs (content-v4 §13), in Chinese.
export {};
(globalThis as { localStorage?: unknown }).localStorage = { getItem: () => 'zh' };
const { PERKS, perkCost } = await import('../../assets/scripts/config/perks');
const { perkEffectText } = await import('../../assets/scripts/core/heritage');

const branch = { craft: '手艺', industry: '实业', venture: '创业' };
const lines = ['| 分支 | 秘方 | 前置 | 首级价 | 每级价格倍率 | 上限 | 1 级 | 满级 | 升满总价 |', '|---|---|---|---|---|---|---|---|---|'];
for (const p of PERKS) {
    let total = 0;
    for (let n = 0; n < p.maxLevel; n++) total += perkCost(p, n);
    const req = p.requires ? PERKS.find(q => q.id === p.requires)!.name : '—';
    lines.push(`| ${branch[p.branch]} | ${p.name} | ${req} | ${perkCost(p, 0)} | ×${p.growth} | ${p.maxLevel} | ${perkEffectText(p.at(1))} | ${perkEffectText(p.at(p.maxLevel))} | ${total.toPrecision(2)} |`);
}
console.log(lines.join('\n'));
