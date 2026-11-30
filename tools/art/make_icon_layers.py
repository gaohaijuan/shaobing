"""安卓自适应图标三层 + 裁切预览（03 第 8.4 节第 5 条）。
前景原图是 Codex 画的品红底（#FF00FF），按颜色混合比例还原透明边，不用硬阈值；
背景原图直接缩放；单色层取前景的透明度轮廓。
Run: python tools/art/make_icon_layers.py <fg.png> <bg.png> <legacy_512.png> <out_dir> [mono.png]
mono.png（可选）：Codex 画的品红底白色简化剪影；没有时用前景轮廓。
"""
import sys, math
from PIL import Image, ImageDraw, ImageFilter

fg_path, bg_path, legacy_path, out = sys.argv[1:5]
mono_path = sys.argv[5] if len(sys.argv) > 5 else None
SIZE = 432          # 108 dp at xxxhdpi
SAFE = 66 / 108     # the always-visible circle, as a share of the side


def unmix_magenta(im):
    """c = a*f + (1-a)*m, m = magenta: the smallest a that keeps f inside 0..255."""
    im = im.convert('RGB')
    w, h = im.size
    src = im.load()
    out = Image.new('RGBA', im.size)
    dst = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            a = max((255 - r) / 255, g / 255, (255 - b) / 255)
            if a <= 0.02:
                dst[x, y] = (0, 0, 0, 0)
                continue
            a = min(1.0, a)
            f = lambda c, m: max(0, min(255, round((c - (1 - a) * m) / a)))
            dst[x, y] = (f(r, 255), f(g, 0), f(b, 255), round(a * 255))
    # 主体内部 3px 以上一律不透明、用原色（肤色、白色这类离品红远的颜色按混合公式会算成半透明，
    # 绿底会透上来），只有贴着品红底的边缘才按混合比例还原。
    alpha = out.getchannel('A')
    solid = alpha.point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MinFilter(7))
    opaque = im.convert('RGBA')
    return Image.composite(opaque, out, solid)


def fit_safe(layer, share=0.58):
    """整层绕中心等比缩小，让最远的不透明像素落进安全圆（只缩放，不改画）。"""
    a = layer.getchannel('A').load(); w = layer.width; c = w / 2
    far = max((math.hypot(x - c, y - c) for y in range(0, w, 2) for x in range(0, w, 2) if a[x, y] > 64), default=0)
    k = min(1.0, share * w / 2 / far) if far else 1.0
    if k >= 1.0: return layer
    small = layer.resize((round(w * k), round(w * k)), Image.LANCZOS)
    out = Image.new('RGBA', layer.size, (0, 0, 0, 0)); o = (w - small.width) // 2
    out.alpha_composite(small, (o, o)); return out


fg = fit_safe(unmix_magenta(Image.open(fg_path)).resize((SIZE, SIZE), Image.LANCZOS))
bg = Image.open(bg_path).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)
mono_alpha = (fit_safe(unmix_magenta(Image.open(mono_path)).resize((SIZE, SIZE), Image.LANCZOS)) if mono_path else fg).getchannel('A')
mono = Image.new('RGBA', (SIZE, SIZE), (255, 255, 255, 0))
mono.putalpha(mono_alpha)
fg.save(f'{out}/ic_foreground.png'); bg.save(f'{out}/ic_background.png'); mono.save(f'{out}/ic_monochrome.png')

# Safe-zone check: the farthest opaque pixel from the centre.
a = fg.getchannel('A').load()
c = SIZE / 2
far = max((math.hypot(x - c, y - c) for y in range(SIZE) for x in range(SIZE) if a[x, y] > 64), default=0)
print(f'foreground farthest opaque pixel: {far / SIZE * 2:.3f} of the side (safe circle {SAFE:.3f})')

# Previews: circle and rounded square, adaptive composite and the legacy 512 icon.
comp = bg.convert('RGBA'); comp.alpha_composite(fg)
def masked(img, kind):
    img = img.resize((SIZE, SIZE), Image.LANCZOS).convert('RGBA')
    m = Image.new('L', (SIZE, SIZE), 0); d = ImageDraw.Draw(m)
    # Launchers show the middle 72/108 of the adaptive square.
    inset = round(SIZE * 18 / 108) if img is not None and kind.startswith('a') else 0
    box = (inset, inset, SIZE - inset, SIZE - inset)
    if kind.endswith('circle'): d.ellipse(box, fill=255)
    else: d.rounded_rectangle(box, radius=round((box[2] - box[0]) * 0.22), fill=255)
    out_img = Image.new('RGBA', (SIZE, SIZE), (255, 255, 255, 255)); out_img.paste(img, (0, 0), m)
    return out_img.crop(box).resize((300, 300), Image.LANCZOS)
legacy = Image.open(legacy_path)
def small_round(img):
    img = img.resize((SIZE, SIZE), Image.LANCZOS).convert('RGBA')
    m = Image.new('L', (SIZE, SIZE), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, SIZE, SIZE), radius=round(SIZE * 0.1), fill=255)
    o = Image.new('RGBA', (SIZE, SIZE), (255, 255, 255, 255)); o.paste(img, (0, 0), m); return o.resize((300, 300), Image.LANCZOS)
def mono_tile():
    inset = round(SIZE * 18 / 108)
    t = Image.new('RGBA', (SIZE, SIZE), (40, 40, 40, 255)); t.alpha_composite(mono)
    m = Image.new('L', (SIZE, SIZE), 0); ImageDraw.Draw(m).ellipse((inset, inset, SIZE - inset, SIZE - inset), fill=255)
    o = Image.new('RGBA', (SIZE, SIZE), (255, 255, 255, 255)); o.paste(t, (0, 0), m)
    return o.crop((inset, inset, SIZE - inset, SIZE - inset)).resize((300, 300), Image.LANCZOS)
def tiny(img):
    s48 = img.resize((48, 48), Image.LANCZOS).convert('RGBA')
    o = Image.new('RGBA', (300, 300), (255, 255, 255, 255))
    o.paste(s48, (60, 126)); blk = Image.new('RGBA', (68, 68), (0, 0, 0, 255)); blk.paste(s48, (10, 10)); o.paste(blk, (172, 116)); return o
tiles = [masked(comp, 'a_circle'), masked(comp, 'a_square'), small_round(legacy), mono_tile(), tiny(legacy)]
labels = ['圆形', '圆角方形', '小圆角', '单色', '48px']
sheet = Image.new('RGB', (len(tiles) * 320 + 20, 340), (255, 255, 255))
for i, t in enumerate(tiles): sheet.paste(t, (20 + i * 320, 20), t)
sheet.save(f'{out}/crop_preview.png')
