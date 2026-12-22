"""Pixel-grid banner illustrations for the inner pages (dithered greys on a cell grid).
Run: python3 scripts/gen-banners.py   (needs Pillow and numpy). Output: public/images/banners/<name>.png"""
import numpy as np
from PIL import Image
import os

W, H, CELL = 140, 36, 12          # cells
LEVELS = [14, 52, 98, 150, 205, 246]
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0

def grid():
    y, x = np.mgrid[0:H, 0:W].astype(float)
    return x, y

def noise(seed, scale):
    r = np.random.default_rng(seed)
    out = np.zeros((H, W))
    for o in range(4):
        s = scale / (2 ** o)
        gh, gw = int(H / s) + 3, int(W / s) + 3
        g = r.random((gh, gw))
        yy, xx = np.mgrid[0:H, 0:W]
        fy, fx = yy / s, xx / s
        iy, ix = fy.astype(int), fx.astype(int)
        ty, tx = fy - iy, fx - ix
        ty, tx = ty * ty * (3 - 2 * ty), tx * tx * (3 - 2 * tx)
        v = (g[iy, ix] * (1 - tx) + g[iy, ix + 1] * tx) * (1 - ty) + (g[iy + 1, ix] * (1 - tx) + g[iy + 1, ix + 1] * tx) * ty
        out += v / (2 ** o)
    return out / out.max()

def waves():                                  # broad diagonal swells (like the reference)
    x, y = grid()
    n = noise(3, 14)
    return 0.5 + 0.5 * np.sin((x * 0.11 - y * 0.34) + n * 7.0)

def contours():                               # topographic lines
    x, y = grid()
    n = noise(8, 30)
    return 0.5 + 0.5 * np.sin(n * 22)

def rings():                                  # concentric ripples from two centres
    x, y = grid()
    d1 = np.hypot((x - 38) * 0.5, (y - 14)); d2 = np.hypot((x - 105) * 0.5, (y - 24))
    return 0.5 + 0.25 * np.sin(d1 * 0.9) + 0.25 * np.sin(d2 * 0.75)

def bands():                                  # flowing horizontal ribbons
    x, y = grid()
    n = noise(5, 20)
    return 0.5 + 0.5 * np.sin(y * 0.55 + n * 9 + x * 0.03)

def ripple():                                 # interference of three sources
    x, y = grid()
    v = 0
    for cx, cy in [(25, 10), (70, 30), (118, 12)]:
        v += np.sin(np.hypot((x - cx) * 0.5, y - cy) * 1.1)
    return 0.5 + v / 6

def dunes():                                  # layered ridges
    x, y = grid()
    n = noise(11, 26)
    ridge = np.abs(np.sin(x * 0.045 + n * 5 + y * 0.22))
    return 1 - ridge ** 0.7

def diamonds():                               # crossing diagonals
    x, y = grid()
    n = noise(2, 30)
    return 0.5 + 0.25 * np.sin((x * 0.5 + y) * 0.55 + n * 3) + 0.25 * np.sin((x * 0.5 - y) * 0.55 + n * 3)

PATTERNS = dict(waves=waves, contours=contours, rings=rings, bands=bands, ripple=ripple, dunes=dunes, diamonds=diamonds)

def render(name, fn):
    f = fn()
    f = (f - f.min()) / (f.max() - f.min() + 1e-9)
    t = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]
    idx = np.clip(np.floor(f * (len(LEVELS) - 1) + (t - 0.5) * 0.7 + 0.5), 0, len(LEVELS) - 1).astype(int)
    img = Image.new("L", (W * CELL, H * CELL), 236)
    px = img.load()
    for j in range(H):
        for i in range(W):
            v = LEVELS[idx[j, i]]
            for dy in range(CELL - 1):
                for dx in range(CELL - 1):
                    px[i * CELL + dx, j * CELL + dy] = v
    os.makedirs("public/images/banners", exist_ok=True)
    img.save(f"public/images/banners/{name}.png", optimize=True)

if __name__ == "__main__":
    for n, fn in PATTERNS.items():
        render(n, fn)
    print("wrote", ", ".join(PATTERNS))
