"""拆部件图：按连通区域把纯色底（品红）部件图拆成单个部件，并按颜色混合比例去底。

为什么用混合比例而不是阈值抠图：image_gen 的底色不是精确 #FF00FF（常见 #F90AFA 一带），
边缘像素是“部件色 × a + 底色 × (1-a)”。按每个通道反推最小的 a，再把底色从边缘里减掉，
描边和柔边才不会带品红色的毛边。

用法：python key_parts.py <部件图.png> <输出目录> 名字1:宽 名字2:宽 ...
部件按从左到右、从上到下的顺序对应名字；“宽”是输出像素宽（高按比例），不写就保持原大。
"""
import sys
from collections import Counter
from pathlib import Path
from PIL import Image


def background(im):
    # 取全图（抽样）出现最多的颜色当底色：底占大半；四条边上常有一圈压暗的边框，不可靠。
    w, h = im.size
    px = im.load()
    return Counter(px[x, y][:3] for x in range(0, w, 5) for y in range(0, h, 5)).most_common(1)[0][0]


# 底色本身有几个色阶的抖动；离底色接近 255 的通道分母很小，不扣掉会把抖动放大成半透明噪点。
NOISE = 10


def unmix(p, bg):
    # 每个通道：要让 p 成为 bg 与某个合法颜色（0..255）的混合，a 至少是多少。
    a = 0.0
    for c in range(3):
        d = p[c] - bg[c]
        d = (d - NOISE if d > NOISE else d + NOISE if d < -NOISE else 0)
        if d > 0:
            a = max(a, d / max(1, 255 - bg[c]))
        elif d < 0:
            a = max(a, -d / max(1, bg[c]))
    return min(1.0, a)


def main():
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    specs = [s.split(':') for s in sys.argv[3:]]
    out.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert('RGB')
    w, h = im.size
    bg = background(im)
    px = im.load()
    alpha = [[unmix(px[x, y], bg) for x in range(w)] for y in range(h)]
    # 噪点和底色抖动：a 太小的当底。
    for y in range(h):
        row = alpha[y]
        for x in range(w):
            if row[x] < 0.12:
                row[x] = 0.0
    # 部件内部不透明：离底色 3 像素以上的一律 a=1、保留原色（按通道反推的 a 对奶油色、
    # 深描边这类颜色会偏小，整只手会发灰发绿）。只有贴着底色的 1–2 像素边缘按混合比例算：
    # 取附近内部像素的颜色当部件色 F，a = (p-底)·(F-底) / |F-底|²。
    dist = [[0 if alpha[y][x] == 0 else 99 for x in range(w)] for y in range(h)]
    frontier = [(x, y) for y in range(h) for x in range(w) if dist[y][x] == 0]
    for d in (1, 2, 3):
        nxt = []
        for x, y in frontier:
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and 0 <= ny < h and dist[ny][nx] == 99:
                    dist[ny][nx] = d
                    nxt.append((nx, ny))
        frontier = nxt
    solid = {}
    for y in range(h):
        for x in range(w):
            if dist[y][x] == 0:
                continue
            if dist[y][x] >= 3:
                alpha[y][x] = 1.0
                continue
            best = None
            for r in range(1, 6):
                for yy in range(max(0, y - r), min(h, y + r + 1)):
                    for xx in range(max(0, x - r), min(w, x + r + 1)):
                        if dist[yy][xx] >= 3:
                            best = px[xx, yy]
                            break
                    if best:
                        break
                if best:
                    break
            if best is None:
                continue
            fb = [best[c] - bg[c] for c in range(3)]
            pb = [px[x, y][c] - bg[c] for c in range(3)]
            n = sum(v * v for v in fb)
            a = max(0.0, min(1.0, sum(pb[c] * fb[c] for c in range(3)) / n)) if n else 0.0
            alpha[y][x] = a if a >= 0.05 else 0.0
            solid[(x, y)] = best
    seen = [[False] * w for _ in range(h)]
    regions = []
    for y in range(h):
        for x in range(w):
            if alpha[y][x] > 0 and not seen[y][x]:
                stack, pts = [(x, y)], []
                seen[y][x] = True
                while stack:
                    cx, cy = stack.pop()
                    pts.append((cx, cy))
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and alpha[ny][nx] > 0:
                            seen[ny][nx] = True
                            stack.append((nx, ny))
                if len(pts) > 400:
                    xs = [p[0] for p in pts]
                    ys = [p[1] for p in pts]
                    regions.append((min(xs), min(ys), max(xs), max(ys)))
    regions.sort(key=lambda r: (r[1] // 200, r[0]))
    print('background', '#%02X%02X%02X' % bg, 'regions', len(regions))
    if len(regions) != len(specs):
        sys.exit(f'expected {len(specs)} parts, found {len(regions)}: {regions}')
    for (x0, y0, x1, y1), spec in zip(regions, specs):
        pad = 4
        x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(w - 1, x1 + pad), min(h - 1, y1 + pad)
        part = Image.new('RGBA', (x1 - x0 + 1, y1 - y0 + 1))
        pp = part.load()
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                a = alpha[y][x]
                if a <= 0:
                    continue
                p = px[x, y]
                if a >= 1.0:
                    f = p[:3]
                else:
                    f = tuple(max(0, min(255, round((p[c] - (1 - a) * bg[c]) / a))) for c in range(3))
                pp[x - x0, y - y0] = f + (round(a * 255),)
        name = spec[0]
        if len(spec) > 1:
            tw = int(spec[1])
            part = part.resize((tw, round(part.height * tw / part.width)), Image.LANCZOS)
        part.save(out / f'{name}.png', optimize=True)
        print(name, (x0, y0, x1 - x0 + 1, y1 - y0 + 1), '->', part.size)


if __name__ == '__main__':
    main()
