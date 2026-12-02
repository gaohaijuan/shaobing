// 用法：node tools/qa/drive.js <截图目录> '[{"open":"lab","wait":900,"shot":"lab"}]'（先在 Windows 跑 pizza_qa_start.ps1）。
// 252 上经 CDP 操控 Windows 的 Edge 测试窗口：调 window.__game 开页面，原生 CDP 截图。
const fs = require('fs');
const { chromium } = require('/opt/workstation/mcp/node_modules/playwright-core');
const out = process.argv[2];
const steps = JSON.parse(process.argv[3] || '[]');
(async () => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:9334');
  const ctx = b.contexts()[0];
  const page = ctx.pages().find(p => p.url().includes('8766')) || ctx.pages()[0];
  const logs = [];
  page.on('console', m => { if (/error|warn/i.test(m.type()) || /MISSING|ERROR/.test(m.text())) logs.push(`${m.type()}: ${m.text()}`.slice(0, 300)); });
  page.on('pageerror', e => logs.push(`pageerror: ${e.message}`.slice(0, 300)));
  const cdp = await ctx.newCDPSession(page);
  const shot = async name => {
    const t = Date.now();
    const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 80, optimizeForSpeed: true });
    fs.writeFileSync(`${out}/${name}.jpg`, Buffer.from(r.data, 'base64'));
    return Date.now() - t;
  };
  await page.waitForFunction(() => (window).__game, null, { timeout: 60000 });
  for (const s of steps) {
    if (s.eval) console.log('EVAL', s.eval, JSON.stringify(await page.evaluate(s.eval)));
    if (s.open) console.log('OPEN', s.open, await page.evaluate(id => (window).__game.openPage(id), s.open));
    if (s.wait) await page.waitForTimeout(s.wait);
    if (s.shot) console.log('SHOT', s.shot, (await shot(s.shot)) + 'ms');
    if (s.tap) { const k = await page.evaluate(() => window.innerWidth) / s.tap[2]; await page.mouse.click(s.tap[0] * k, s.tap[1] * k); }
    if (s.reload) { await page.reload(); await page.waitForFunction(() => (window).__game, null, { timeout: 60000 }); await page.waitForTimeout(1500); }
  }
  console.log('STATE', JSON.stringify(await page.evaluate(() => (window).__game.state())));
  console.log('LOGS', JSON.stringify(logs));
  process.exit(0);
})().catch(e => { console.error('DRIVE_ERROR', e.message); process.exit(1); });
