#!/usr/bin/env python3
"""Generates public/images/illustrations/area-1.svg: an isometric 'software' scene (code editor, terminal,
git history, test results) in soft greys. Usage: python3 scripts/generate-software-illustration.py"""
import math, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H, U, C = 1600, 900, 56, math.cos(math.pi / 6)
CX, CY = 800, 478
TOP, SIDE_L, SIDE_R, EDGE, DARK, MID, LIGHT, PALE = "#F6FAFB", "#BDBFC5", "#D4D6DC", "#B3B6BD", "#70747A", "#A9ACB3", "#C7CAD0", "#EBEDEF"
MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

def P(x, y, z=0):
    return CX + (x - y) * C * U, CY + (x + y) * 0.5 * U - z * U

def pts(ps): return " ".join(f"{a:.1f},{b:.1f}" for a, b in ps)

def slab(x, y, w, d, h=0.16, top=TOP):
    shadow = [P(x + .35, y + .35, 0), P(x + w + .35, y + .35, 0), P(x + w + .35, y + d + .35, 0), P(x + .35, y + d + .35, 0)]
    t = [P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)]
    l = [P(x, y + d, 0), P(x + w, y + d, 0), P(x + w, y + d, h), P(x, y + d, h)]
    r = [P(x + w, y, 0), P(x + w, y + d, 0), P(x + w, y + d, h), P(x + w, y, h)]
    f = lambda q, c: f'<polygon points="{pts(q)}" fill="{c}" stroke="{EDGE}" stroke-width=".8" stroke-linejoin="round"/>'
    return f'<polygon points="{pts(shadow)}" fill="#E3E4E8" opacity=".8"/>' + f(l, SIDE_L) + f(r, SIDE_R) + f(t, top)

def panel(x, y, h, inner):
    """Panel space: 1 unit = 0.1 grid units, origin at the panel's top-left corner."""
    ox, oy = P(x, y, h)
    k = U / 10
    return f'<g transform="matrix({C * k:.4f} {.5 * k:.4f} {-C * k:.4f} {.5 * k:.4f} {ox:.1f} {oy:.1f})">{inner}</g>'

def rect(x, y, w, h, fill, rx=.5): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"/>'
def circ(x, y, r, fill, stroke="none", sw=.5): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def text(x, y, s, fill, size=3): return f'<text x="{x}" y="{y}" font-family="{MONO}" font-size="{size}" fill="{fill}">{s}</text>'
def dots(): return circ(4, 3, 1.1, DARK) + circ(8, 3, 1.1, MID) + circ(12, 3, 1.1, LIGHT)

# ---------- code editor (90 x 60) ----------
K, N, S, F, Pn = DARK, MID, LIGHT, "#3d4046", "#8D9097"
CODE = [
    [(0, 6, K), (1.6, 10, N), (1.4, 4, K), (1.4, 9, S)],
    [],
    [(0, 6, K), (1.6, 7, K), (1.6, 9, K), (1.6, 8, F), (1, 2, Pn)],
    [(4, 5, K), (1.6, 6, N), (1.2, 1.2, Pn), (1.6, 5, K), (1.6, 9, F)],
    [(4, 5, K), (1.6, 4, N), (1.2, 1.2, Pn), (1.6, 7, S)],
    [(4, 4, K), (1.6, 8, N), (1.6, 3, Pn), (1.6, 10, F)],
    [(8, 6, K), (1.6, 12, N), (1.4, 3, S)],
    [(4, 2, Pn)],
    [(4, 6, K), (1.6, 8, N), (1.4, 5, S)],
    [(0, 2, Pn)],
    [],
    [(0, 6, K), (1.6, 11, F), (1.6, 3, Pn), (1.6, 7, N)],
    [(4, 5, K), (1.6, 9, N)],
]
ed = rect(0, 0, 90, 60, TOP, 1) + rect(0, 0, 90, 7, PALE, 1) + dots() + rect(18, 1.2, 22, 5.8, TOP, 1.2) + text(21, 5, "app.ts", DARK, 2.8) + text(45, 5, "ui.tsx", MID, 2.8)
ed += rect(0, 55, 90, 5, PALE, 0) + rect(4, 56.8, 9, 1.4, DARK) + rect(16, 56.8, 6, 1.4, MID) + rect(76, 56.8, 8, 1.4, MID)
ed += rect(22, 12 + 3 * 3.9 - .9, 56, 3, PALE, .5)  # current line highlight
for i, (ind, ln, folder) in enumerate(((0, 6, 1), (2, 7, 0), (2, 9, 0), (2, 6, 1), (4, 8, 0), (4, 7, 0), (0, 5, 1), (2, 8, 0))):
    ey = 12 + i * 4.2
    ed += rect(2 + ind, ey - .2, 1.8, 1.6, DARK if folder else LIGHT, .4) + rect(5 + ind, ey, ln, 1.3, MID if folder else LIGHT)
for i, line in enumerate(CODE):
    y = 12 + i * 3.9
    ed += rect(17, y, 2.6, 1.3, LIGHT)
    x = 24
    for gap, ln, col in line:
        x += gap if line.index((gap, ln, col)) else gap
        ed += rect(x, y, ln, 1.6, col, .8)
        x += ln
ed += circ(22.6, 12 + 3 * 3.9 + .7, .7, DARK)
for i in range(14):  # minimap
    ed += rect(80, 11 + i * 2.7, 3 + (i * 7) % 7, 1.1, LIGHT, .5)
ed += '<path d="M15 8V55" stroke="#E3E4E8" stroke-width=".4"/>'

# ---------- terminal (55 x 36) ----------
term = rect(0, 0, 55, 36, "#3A3D42", 1) + circ(4, 3, 1, "#8D9097") + circ(8, 3, 1, "#6B6F76") + circ(12, 3, 1, "#52565C")
for i, (s, c) in enumerate([("$ npm run build", "#E3E4E8"), ("&gt; compiled in 1.2s", MID), ("$ git commit -m ship", "#E3E4E8"), ("[main 3f2a9c1] ship", MID), ("$ _", "#E3E4E8")]):
    term += text(4, 11 + i * 4.8, s, c)

# ---------- git history (55 x 38) ----------
git = rect(0, 0, 55, 38, TOP, 1) + rect(0, 0, 55, 7, PALE, 1) + dots()
git += f'<path d="M12 10V34M12 14 22 18V26L12 30" fill="none" stroke="{DARK}" stroke-width=".7" stroke-linejoin="round"/>'
for y, x in ((10, 12), (22, 12), (34, 12), (18, 22), (26, 22)):
    git += circ(x, y, 1.9, TOP, DARK, .7)
for i, (y, w) in enumerate(((10, 20), (18, 15), (22, 24), (26, 18), (34, 22))):
    git += rect(28, y - .8, 6, 1.6, LIGHT) + rect(36, y - .8, w * .6, 1.6, MID if i % 2 else LIGHT)

# ---------- test results (50 x 34) ----------
ci = rect(0, 0, 50, 34, TOP, 1) + rect(0, 0, 50, 7, PALE, 1) + dots()
for i, w in enumerate((20, 15, 24, 17)):
    y = 12 + i * 5.4
    if i < 3:
        ci += circ(6, y, 1.9, DARK) + f'<path d="M5 {y}l.8.9 1.6-1.8" stroke="#fff" stroke-width=".5" fill="none" stroke-linecap="round"/>'
    else:
        ci += circ(6, y, 1.9, TOP, MID, .6)
    ci += rect(11, y - .8, w, 1.6, MID if i < 3 else LIGHT)
ci += f'<circle cx="40" cy="18" r="6.5" fill="none" stroke="{SIDE_R}" stroke-width="2"/><circle cx="40" cy="18" r="6.5" fill="none" stroke="{DARK}" stroke-width="2" stroke-linecap="round" stroke-dasharray="40.8" stroke-dashoffset="8" transform="rotate(-90 40 18)"/>'
ci += text(36.6, 19.2, "98%", DARK, 3)

# ---------- connectors ----------
def route(points, wifi=None):
    g = [P(x, y, 0) for x, y in points]
    s = f'<polyline points="{pts(g)}" fill="none" stroke="{DARK}" stroke-width="1.2" stroke-linejoin="round"/>'
    for gx, gy in (g[0], g[-1]):
        s += f'<circle cx="{gx:.1f}" cy="{gy:.1f}" r="4" fill="{DARK}"/>'
    if wifi:
        wx, wy = P(*wifi, 0)
        for r in (14, 24, 34):
            s += f'<path d="M{wx - r * .72:.1f} {wy - r * .5:.1f}A{r} {r} 0 0 1 {wx - r * .72:.1f} {wy + r * .5:.1f}" fill="none" stroke="{MID}" stroke-width="1.4" stroke-linecap="round"/>'
    return s
lines = route([(-8.25, -1), (-8.25, 2), (-4.5, 2)]) + route([(0.75, -3), (0.75, -6.5)], wifi=(0.2, -4.6)) + route([(3, 3), (3, 5.2), (8, 5.2), (8, 2.6)], wifi=(5.6, 5.4))
# faint binary dots, bottom-left
bits = ""
for i in range(11):
    for j in range(7):
        x, y = P(-9 + i * .7, 3.5 + j * .7, 0)
        op = max(0, 1 - (i * .7 + j * .9) / 8)
        bits += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{2.2 if (i + j) % 3 else 1.2}" fill="none" stroke="{MID}" stroke-width=".9" opacity="{op:.2f}"/>'

# ---------- assemble (painter's order) ----------
items = [
    (-11, slab(-11, -4.5, 5.5, 3.6) + panel(-11, -4.5, .16, term)),
    (-7.5, slab(-2, -10, 5.5, 3.8) + panel(-2, -10, .16, git)),
    (0, slab(-4.5, -3, 9, 6, .2) + panel(-4.5, -3, .2, ed)),
    (8.7, slab(5.6, -1.2, 5, 3.4) + panel(5.6, -1.2, .16, ci)),
]
scene = "".join(s for _, s in sorted(items))
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Isometric illustration of a code editor, terminal, git history and test results">{bits}{lines}{scene}</svg>'
out = ROOT / "public/images/illustrations/area-1.svg"
out.write_text(svg)
print("wrote", out, len(svg))
