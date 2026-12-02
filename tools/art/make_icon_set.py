"""从定稿母图生成整套图标（2026-12-02，新图标手指点披萨）：商店 1024 / 512、桌面快捷方式 .ico、
安卓旧式 ic_launcher（48–192），再调 make_icon_layers.py 出自适应三层（432）并缩到各密度（108–432）。
Run: python tools/art/make_icon_set.py <master.png> <fg_magenta.png> <bg.png> <mono_magenta.png> <repo_root>
为什么旧式图标直接缩母图：旧系统不裁形状，满版方图在启动器里和商店图一致。
"""
import os, subprocess, sys
from PIL import Image

master, fg, bg, mono, root = sys.argv[1:6]
store = os.path.join(root, 'store', 'icon')
res = os.path.join(root, 'native', 'engine', 'android', 'res')
m = Image.open(master).convert('RGB')
m.resize((1024, 1024), Image.LANCZOS).save(os.path.join(store, 'icon_1024.png'))
m.resize((512, 512), Image.LANCZOS).convert('RGBA').save(os.path.join(store, 'icon_play_512.png'))
m.resize((256, 256), Image.LANCZOS).save(os.path.join(store, 'pizza_baron.ico'), sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
adaptive = os.path.join(store, 'adaptive')
subprocess.run([sys.executable, os.path.join(root, 'tools', 'art', 'make_icon_layers.py'), fg, bg, os.path.join(store, 'icon_play_512.png'), adaptive, mono], check=True)
DENSITY = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
for d, k in DENSITY.items():
    folder = os.path.join(res, f'mipmap-{d}')
    m.resize((round(48 * k), round(48 * k)), Image.LANCZOS).save(os.path.join(folder, 'ic_launcher.png'))
    for layer, name in (('ic_background', 'ic_launcher_background'), ('ic_foreground', 'ic_launcher_foreground'), ('ic_monochrome', 'ic_launcher_monochrome')):
        im = Image.open(os.path.join(adaptive, layer + '.png'))
        im.resize((round(108 * k), round(108 * k)), Image.LANCZOS).save(os.path.join(folder, name + '.png'))
print('ICON_SET_OK')
