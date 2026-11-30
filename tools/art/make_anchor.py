"""拼风格锚图 art/style/anchor.png（基准第 2 版 03 第 1 节：锚图是物件整套表）。

只拼不重画（大总管 2026-11-30 定案）：从已定稿的物件表 art/approved/v3/I2.png（设备）、
I3.png（员工）按连通区域抠出 8 件，加经营页主披萨 stage-stall/shaobing_main.png，排成 3x3。
以后画图标、新物件都附这张；经营页 V3 整页图只作界面对照，不当出图参考。
Run: python tools/art/make_anchor.py  (需要 Pillow)
"""
from collections import deque
from PIL import Image, ImageChops

I2 = Image.open('art/approved/v3/I2.png').convert('RGB')
I3 = Image.open('art/approved/v3/I3.png').convert('RGB')
# 每件的宽松框（只框图，不含下方标签）；量自 docs/work-log/v3-slices/slices.md 的切图框再放宽。
CELLS = [
    ('doubleDeck', I2, (236, 110, 470, 400)), ('mixer', I2, (466, 110, 700, 400)), ('stone', I2, (690, 130, 941, 400)),
    ('line', I2, (236, 545, 466, 775)), ('pizza', None, None), ('airship', I2, (458, 895, 714, 1135)),
    ('trainee', I3, (10, 20, 186, 258)), ('chef', I3, (168, 0, 370, 246)), ('cashier', I3, (362, 10, 556, 252)),
]
CELL, PAD, BG = 340, 36, (253, 246, 238)


def cut(im, box):
    """框内按连通区域取主体，丢掉碰框边的邻件碎片；透明度按与底色的差值渐变，不用硬阈值。"""
    bgc = im.getpixel((5, 5))
    c = im.crop(box)
    w, h = c.size
    px = ImageChops.difference(c, Image.new('RGB', c.size, bgc)).convert('L').load()
    seen = [[False] * w for _ in range(h)]
    comps = []
    for y in range(h):
        for x in range(w):
            if px[x, y] > 22 and not seen[y][x]:
                q, pts = deque([(x, y)]), []
                seen[y][x] = True
                while q:
                    a, b = q.popleft()
                    pts.append((a, b))
                    for u, v in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= u < w and 0 <= v < h and not seen[v][u] and px[u, v] > 22:
                            seen[v][u] = True
                            q.append((u, v))
                comps.append(pts)
    comps.sort(key=len, reverse=True)
    keep = [p for i, p in enumerate(comps) if len(p) > len(comps[0]) * 0.02
            and (i == 0 or not any(a in (0, w - 1) or b == 0 for a, b in p))]
    alpha = Image.new('L', c.size, 0)
    ap = alpha.load()
    for p in keep:
        for a, b in p:
            ap[a, b] = min(255, px[a, b] * 255 // 50)
    out = c.convert('RGBA')
    out.putalpha(alpha)
    return out.crop(alpha.getbbox())


sheet = Image.new('RGB', (CELL * 3, CELL * 3), BG)
for i, (name, im, box) in enumerate(CELLS):
    p = Image.open('assets/resources/stage-stall/shaobing_main.png').convert('RGBA') if im is None else cut(im, box)
    p = p.crop(p.getbbox())
    s = min((CELL - PAD * 2) / p.width, (CELL - PAD * 2) / p.height)
    p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
    sheet.paste(p, ((i % 3) * CELL + (CELL - p.width) // 2, (i // 3) * CELL + (CELL - p.height) // 2), p)
sheet.save('art/style/anchor.png')
print('anchor', sheet.size)
