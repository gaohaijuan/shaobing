# 商店竖图第 3 版（1.1）：真实游戏画面铺满 1080x1920，底部芝士波浪带写标语，
# 右下角一个 Codex 画的“冒出来”的物件。Play 不收营销插图（2026-12-01），所以
# 游戏画面原样不动、占约 80%；标语用游戏标题字体 Lilita One 由程序写，不让
# 生图模型写字（会写错）。设计思路见 docs/store/promo-redesign.md 第 3 节。
#
# 用法：python compose_v3.py <raw 目录> <物件目录> <输出目录> <LilitaOne-Regular.ttf> <芝士带去底图>
#   raw 目录：raw_1.png … raw_5.png，各为 1080x1920 的真实游戏画面（见 shot list）
#   物件目录：store_pop_1_pizza.png … store_pop_5_trophy.png（品红底原图，本脚本去底）
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAW, POP, OUT, FONT, BAND = (Path(a) for a in sys.argv[1:6])
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1080, 1920

# 标语：第一行深棕，第二行关键词金黄描棕边（避开 Play 禁用词 New/Best/#1/Free）。
SHOTS = [
    ('raw_1.png', 'store_pop_1_pizza.png', 'TAP PIZZAS,', 'GET RICH!'),
    ('raw_2.png', 'store_pop_2_oven.png', 'BUILD A PIZZA', 'EMPIRE'),
    ('raw_3.png', 'store_pop_3_chef.png', 'HIRE A', 'DREAM TEAM'),
    ('raw_4.png', 'store_pop_4_globe.png', 'OPEN SHOPS', 'WORLDWIDE'),
    # 第 5 张用月球阶段经营页（顶栏是世界首富称号）配首富奖杯。首富弹窗那版：
    # 标准视口下继续键压在波峰上，矮视口下游戏两侧出黑边，都不能用。
    ('raw_5.png', 'store_pop_5_trophy.png', 'BECOME THE', "WORLD'S RICHEST"),
]
BROWN, GOLD = (74, 32, 12), (255, 184, 0)
TEXT_BOX = (44, 1662, 640, 1890)   # 标语区：左、上、右、下（无物件时右边放宽到 1036）
POP_BOX = (648, 1510, 1064, 1906)  # 物件区：压住带子右端，尽量不压列表里的价格键
# 画面可以比 1920 矮（贴顶放，底下由芝士带盖住）：弹窗居中的页面用矮一点的视口截，
# 按钮就不会压在带子的波峰上。
RAW_MIN_H = 1665
LINE1_MAX, LINE2_MAX = 76, 108


def key_magenta(im: Image.Image) -> Image.Image:
    im = im.convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            m = min(r, b) - g
            if m > 120:
                px[x, y] = (0, 0, 0, 0)
            elif m > 30:
                # 边缘去粉：按品红程度降透明度，并把颜色里的品红拉掉
                px[x, y] = (r, max(g, min(r, b) - 30), min(b, g + 40), int(255 * (120 - m) / 90))
    return im.crop(im.getbbox())


def fit(text: str, size: int, width: int) -> ImageFont.FreeTypeFont:
    while size > 30:
        f = ImageFont.truetype(str(FONT), size)
        if f.getlength(text) <= width:
            return f
        size -= 2
    return ImageFont.truetype(str(FONT), size)


def compose(raw: Image.Image, pop: Image.Image | None, line1: str, line2: str) -> Image.Image:
    if raw.width != W or not RAW_MIN_H <= raw.height <= H:
        raise SystemExit(f'raw frame must be {W} wide and {RAW_MIN_H}-{H} high, got {raw.size}')
    page = Image.new('RGBA', (W, H))
    page.alpha_composite(raw.convert('RGBA'), (0, 0))
    if raw.height < H:
        # 矮画面下面露在带子波谷里的那一截：拉伸画面最底下几行补上，不留平直的米色条。
        edge = raw.convert('RGBA').crop((0, raw.height - 6, W, raw.height))
        page.alpha_composite(edge.resize((W, H - raw.height)), (0, raw.height))
    band = Image.open(BAND).convert('RGBA')
    band = band.resize((W, round(band.height * W / band.width)), Image.LANCZOS)
    page.alpha_composite(band, (0, H - band.height))  # 带高约 360，顶边约 y=1560

    d = ImageDraw.Draw(page)
    left, top, right, bottom = TEXT_BOX
    if pop is None:
        right = W - left
    width = right - left
    f1, f2 = fit(line1, LINE1_MAX, width), fit(line2, LINE2_MAX, width)
    h1 = f1.getbbox(line1)[3]
    h2 = f2.getbbox(line2)[3]
    gap = 10
    y = top + ((bottom - top) - (h1 + gap + h2)) // 2
    cx = (left + right) // 2
    d.text((cx, y), line1, font=f1, fill=BROWN, anchor='mt')
    d.text((cx, y + h1 + gap), line2, font=f2, fill=GOLD, anchor='mt', stroke_width=5, stroke_fill=BROWN)

    if pop is None:
        return page.convert('RGB')
    pl, pt, pr, pb = POP_BOX
    k = min((pr - pl) / pop.width, (pb - pt) / pop.height)
    p = pop.resize((round(pop.width * k), round(pop.height * k)), Image.LANCZOS)
    x, y = pr - p.width, pb - p.height
    # 软阴影让物件“站”在带子上
    sh = Image.new('RGBA', p.size, (60, 25, 5, 0))
    sh.putalpha(p.split()[3].point(lambda a: int(a * 0.4)))
    page.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)), (x + 6, y + 12))
    page.alpha_composite(p, (x, y))
    return page.convert('RGB')


sheet = Image.new('RGB', (W // 4 * 5 + 60, H // 4 + 20), (40, 40, 48))
for i, (raw_name, pop_name, l1, l2) in enumerate(SHOTS, 1):
    pop = None
    if pop_name:
        pop = key_magenta(Image.open(POP / pop_name))
        pop.save(OUT / pop_name.replace('.png', '_keyed.png'))
    out = compose(Image.open(RAW / raw_name), pop, l1, l2)
    out.save(OUT / f'store_shot_{i}_en.png')
    sheet.paste(out.resize((W // 4, H // 4)), (10 + (i - 1) * (W // 4 + 10), 10))
    print(f'store_shot_{i}_en.png')
sheet.save(OUT / 'contact_sheet.jpg', quality=88)
