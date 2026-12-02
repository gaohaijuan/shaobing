# Store screenshots v2: renders real game screens at a native 1080x1920 canvas
# (viewport 720x1280, device scale 1.5) from the saves made by shot_saves.ts.
# usage: python shoot.py <saves.json> <out_dir> <port> [scene ...]
import json, sys, time
from playwright.sync_api import sync_playwright

saves = json.load(open(sys.argv[1], encoding='utf-8'))
out, port = sys.argv[2], sys.argv[3]
only = sys.argv[4:]
# Taps are in game-layout px (720 wide); CSS px are the same at this viewport.
PLAN = json.load(open(sys.argv[1].replace('.json', '_plan.json'), encoding='utf-8'))  # copy of tools/store/shot_plan.json

HIDE_DEBUG = """() => {
  const cc = window.cc; if (!cc) return 'no cc';
  const walk = n => { if (n.name === 'UnlockDebugLayer') { n.active = false; return 1 } let k = 0; for (const c of n.children) k += walk(c); return k };
  return 'hidden ' + walk(cc.director.getScene());
}"""

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True, args=['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'])
    for name, raw in saves.items():
        if only and name not in only: continue
        ctx = b.new_context(viewport={'width': 720, 'height': 1280}, device_scale_factor=1.5)
        init = "localStorage.clear(); const s = JSON.parse(%s); s.lastActiveAt = Date.now(); s.goldenNextAt = Date.now() + 86400000;" \
               "localStorage.setItem('shaobing.save', JSON.stringify(s)); localStorage.setItem('pizza.locale', 'en'); localStorage.setItem('pizza.unlock.seeded', '1');" \
               "localStorage.setItem('shaobing.settings', JSON.stringify({music: false, sfx: false, vibration: true, age: 'adult', analytics: false}));" % json.dumps(raw)
        ctx.add_init_script("if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); " + init + " }")
        pg = ctx.new_page()
        pg.goto(f'http://127.0.0.1:{port}/index.html')
        time.sleep(PLAN.get('_load', 12))
        print(name, pg.evaluate(HIDE_DEBUG), pg.evaluate("() => { const c = document.querySelector('canvas'); return c.width + 'x' + c.height }"))
        for step in PLAN.get(name, []):
            if step[0] == 'tap':
                pg.mouse.click(step[1], step[2]); time.sleep(step[3] if len(step) > 3 else 0.15)
            elif step[0] == 'wait':
                time.sleep(step[1])
        pg.locator('canvas').screenshot(path=f'{out}/raw_{name}.png')
        ctx.close()
    b.close()
