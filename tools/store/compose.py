# Store screenshots v2: puts each raw game frame (1080x1920) into poster.html
# under its title and renders the poster at exactly 1080x1920.
# usage: python compose.py <dir with raw_*.png> <out_dir>
import pathlib, sys, time
from playwright.sync_api import sync_playwright

SHOTS = [  # file, raw scene, title (from the approved poster prompts)
    ('shot_1_en.png', 'stall', 'Tap Pizzas,<br>Earn Coins!'),
    ('shot_2_en.png', 'shop', 'Upgrade Ovens,<br>Hire Chefs!'),
    ('shot_3_en.png', 'flagship', 'From Street Cart<br>to Pizza Empire!'),
    ('shot_4_en.png', 'space', 'Grow Your<br>Pizza Fortune!'),
    ('shot_5_en.png', 'collection', 'Bake Pizzas From<br>Around the World!'),
]
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
tpl = (pathlib.Path(__file__).parent / 'poster.html').read_text(encoding='utf-8')
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}, device_scale_factor=1)
    for name, scene, title in SHOTS:
        raw = src / f'raw_{scene}.png'
        html = src / f'_{scene}.html'
        html.write_text(tpl.replace('TITLE', title).replace('SHOT', raw.name), encoding='utf-8')
        pg.goto(html.as_uri()); pg.wait_for_load_state('networkidle'); time.sleep(0.5)
        pg.screenshot(path=str(out / name), full_page=False)
        print(name)
    b.close()
