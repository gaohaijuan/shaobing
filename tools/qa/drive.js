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
  page.on('pageerror', e => logs.push(`pageerror: ${e.message} @ ${(e.stack || '').split('\n').slice(1, 4).join(' | ')}`.slice(0, 600)));
  const cdp = await ctx.newCDPSession(page);
  const shot = async name => {
    const t = Date.now();
    const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 80, optimizeForSpeed: true });
    fs.writeFileSync(`${out}/${name}.jpg`, Buffer.from(r.data, 'base64'));
    return Date.now() - t;
  };
  // keepalive（基准 01 第 5.2 节，2026-12-02）：窗口全程最小化时浏览器几乎不调 requestAnimationFrame，Cocos 主循环不走。
  // 页面加载前换掉它：每帧同时排一个浏览器帧和一个 16 毫秒定时器，谁先到用谁。win-orca 上最小化时
  // document.hidden 仍是 false（只看 hidden 切换的写法在这里不起作用），所以不按 hidden 判断。
  if (process.env.QA_NO_KEEPALIVE !== '1') {
    await cdp.send('Page.enable');
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
      const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window);
      const live = new Map(); let seq = 0;
      window.requestAnimationFrame = (cb) => {
        const id = ++seq;
        const fire = (t) => { const e = live.get(id); if (!e) return; live.delete(id); caf(e.r); clearTimeout(e.t); cb(t ?? performance.now()); };
        live.set(id, { r: raf(fire), t: setTimeout(() => fire(performance.now()), 16) });
        return id;
      };
      window.cancelAnimationFrame = (id) => { const e = live.get(id); if (!e) return; live.delete(id); caf(e.r); clearTimeout(e.t); };
    })();` });
    const t0 = Date.now();
    await page.reload();
    await page.waitForFunction(() => (window).__game, null, { timeout: 60000 });
    console.log('KEEPALIVE_OK ' + (Date.now() - t0) + 'ms');
  }
  await page.waitForFunction(() => (window).__game, null, { timeout: 60000 });
  for (const s of steps) {
    // 截图统一按 720x1280 设计尺寸（和优化稿、历轮对照图同一套坐标），不改窗口本身大小。
    if (s.emulate) await cdp.send('Emulation.setDeviceMetricsOverride', { width: s.emulate[0], height: s.emulate[1], deviceScaleFactor: 1, mobile: false });
    if (s.eval) console.log('EVAL', s.eval, JSON.stringify(await page.evaluate(s.eval)));
    if (s.open) console.log('OPEN', s.open, await page.evaluate(id => (window).__game.openPage(id), s.open));
    if (s.wait) await page.waitForTimeout(s.wait);
    if (s.shot) console.log('SHOT', s.shot, (await shot(s.shot)) + 'ms');
    if (s.tap) { const k = await page.evaluate(() => window.innerWidth) / s.tap[2]; await page.mouse.click(s.tap[0] * k, s.tap[1] * k); }
    if (s.fps) { const f = () => page.evaluate(() => cc.director.getTotalFrames()); const a = await f(); await page.waitForTimeout(1000); console.log('FPS', (await f()) - a); }
    if (s.reload) { await page.reload(); await page.waitForFunction(() => (window).__game, null, { timeout: 60000 }); await page.waitForTimeout(1500); }
  }
  console.log('STATE', JSON.stringify(await page.evaluate(() => (window).__game.state())));
  console.log('LOGS', JSON.stringify(logs));
  process.exit(0);
})().catch(e => { console.error('DRIVE_ERROR', e.message); process.exit(1); });
