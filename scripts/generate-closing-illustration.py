#!/usr/bin/env python3
"""Generates public/images/illustrations/closing.svg: an isometric platform with the Tensact logo,
connected to satellite chips by circuit traces. Black and white only, with a soft radial fade.
Usage: python3 scripts/generate-closing-illustration.py"""
import math, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
INK, PAPER, GREY, LIGHT = "#101110", "#FBFAF6", "#D9D8D2", "#ECEBE5"
W, H, U, C = 1600, 900, 46, math.cos(math.pi / 6)
CX, CY = 800, 470

def P(x, y, z=0):
    return CX + (x - y) * C * U, CY + (x + y) * 0.5 * U - z * U

def pts(points):
    return " ".join(f"{a:.1f},{b:.1f}" for a, b in points)

def poly(points, fill, sw=1.6, extra=""):
    return f'<polygon points="{pts(points)}" fill="{fill}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>'

def box(x, y, z, w, d, h, top=PAPER, left=INK, right=GREY, sw=1.6):
    t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)]
    l = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)]
    r = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)]
    return poly(l, left, sw) + poly(r, right, sw) + poly(t, top, sw)

def ground_poly(x, y, w, d, z=0, fill=INK, opacity=1):
    q = [P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]
    return f'<polygon points="{pts(q)}" fill="{fill}" opacity="{opacity}"/>'

def plane(x, y, z, inner, scale=1.0):
    """Draw 2D glyph (unit square) lying on the iso plane at (x, y, z)."""
    ox, oy = P(x, y, z)
    a, b, c, d = C * U * scale, 0.5 * U * scale, -C * U * scale, 0.5 * U * scale
    return f'<g transform="matrix({a:.3f} {b:.3f} {c:.3f} {d:.3f} {ox:.1f} {oy:.1f})" fill="none" stroke="{INK}" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round">{inner}</g>'

NS = 'vector-effect="non-scaling-stroke"'
GLYPHS = [
    f'<rect x=".25" y=".25" width=".5" height=".5" {NS}/>',
    f'<path d="M.5 .22 .22 .75H.78Z" {NS}/><circle cx=".5" cy=".22" r=".06" fill="{INK}" stroke="none"/>',
    f'<circle cx=".5" cy=".5" r=".26" {NS}/><circle cx=".5" cy=".5" r=".07" fill="{INK}" stroke="none"/>',
    f'<path d="M.5 .2 .75 .35V.65L.5 .8 .25 .65V.35Z" {NS}/>',
    f'<path d="M.22 .3H.78M.22 .5H.78M.22 .7H.78" {NS}/>',
    f'<rect x=".3" y=".3" width=".4" height=".4" {NS}/><path d="M.4 .15V.3M.6 .15V.3M.4 .7V.85M.6 .7V.85M.15 .4H.3M.15 .6H.3M.7 .4H.85M.7 .6H.85" {NS}/>',
    f'<ellipse cx=".5" cy=".32" rx=".24" ry=".1" {NS}/><path d="M.26 .32V.68C.26 .8 .74 .8 .74 .68V.32" {NS}/>',
    f'<rect x=".2" y=".25" width=".6" height=".5" {NS}/><path d="M.2 .42H.8" {NS}/>',
]

def chip(x, y, glyph):
    s = 1.9
    shadow = ground_poly(x + 0.3, y + 0.3, s, s, 0, INK, 0.9)
    return shadow + box(x, y, 0, s, s, 0.55) + plane(x + s * 0.2, y + s * 0.2, 0.55, GLYPHS[glyph], scale=s * 0.6)

# ---------- traces (ground plane) ----------
ROUTES = [  # (route points, chip centre)
    ([(-3.6, -1.5), (-8, -1.5), (-8, -3), (-12, -3)], (-12, -3)),
    ([(-3.6, 1.5), (-6, 1.5), (-6, 5), (-10, 5)], (-10, 5)),
    ([(-1.5, 3.6), (-1.5, 7), (-3, 7), (-3, 10)], (-3, 10)),
    ([(1.5, 3.6), (1.5, 8), (6, 8), (6, 10)], (6, 10)),
    ([(3.6, 1.5), (8, 1.5), (8, 3), (12, 3)], (12, 3)),
    ([(3.6, -1.5), (6, -1.5), (6, -6), (10, -6)], (10, -6)),
    ([(1.5, -3.6), (1.5, -7), (4, -7), (4, -10)], (4, -10)),
    ([(0, -3.6), (0, -11), (-1, -11), (-1, -13)], (-1, -13)),
]
traces = ""
for route, _ in ROUTES:
    g = [P(x, y, 0) for x, y in route]
    traces += f'<polyline points="{pts(g)}" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/>'
    sx, sy = g[0]
    traces += f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="4.5" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>'
# faint secondary traces
for route in ([(-3.6, 0), (-5, 0), (-5, 8), (-8, 8)], [(3.6, 0), (7, 0), (7, -3), (13, -3)], [(0.8, 3.6), (0.8, 6), (-5, 6)], [(-0.8, -3.6), (-0.8, -9), (2, -9)]):
    g = [P(x, y, 0) for x, y in route]
    traces += f'<polyline points="{pts(g)}" fill="none" stroke="{INK}" stroke-opacity=".35" stroke-width="1.2" stroke-linejoin="round"/>'
    ex, ey = g[-1]
    traces += f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="3.5" fill="{PAPER}" stroke="{INK}" stroke-opacity=".6" stroke-width="1.2"/>'

# ---------- ground grid ----------
grid = ""
for i in range(-16, 17, 2):
    for a, b in ((P(i, -16), P(i, 16)), (P(-16, i), P(16, i))):
        grid += f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}"/>'
grid = f'<g stroke="{INK}" stroke-opacity=".07" stroke-width="1">{grid}</g>'

# ---------- central platform ----------
logo_src = (ROOT / "public/images/brand/logo.svg").read_text()
logo_inner = re.search(r"<svg[^>]*>(.*)</svg>", logo_src, re.S).group(1)
lx, ly = P(-0.2, -0.5, 1.2 + 0.28)
s = 1.7
logo = (
    f'<ellipse cx="{lx + 6:.1f}" cy="{ly:.1f}" rx="105" ry="38" fill="{INK}" opacity=".16"/>'
    f'<g transform="translate({lx - 75 * s:.1f} {ly - 146 * s:.1f}) scale({s})">{logo_inner}</g>'
)
platform = ground_poly(0.6, 0.6, 6, 6, 0, INK, 0.92) if False else ground_poly(-2.4, -2.4, 6, 6, 0, INK, 0.92)
platform += box(-3, -3, 0, 6, 6, 0.9)
inset = [P(-2.5, -2.5, 0.9), P(2.5, -2.5, 0.9), P(2.5, 2.5, 0.9), P(-2.5, 2.5, 0.9)]
platform += poly(inset, LIGHT, 1.2)
# ports on the right-front face
for k in range(6):
    px, py = P(3, -2.2 + k * 0.85, 0.28)
    platform += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3.2" fill="{PAPER}" stroke="{INK}" stroke-width="1.2"/>'
# keys along the front
for k in range(5):
    kx, ky = -2.3 + k * 1.05, 1.05
    platform += box(kx, ky, 0.9, 0.9, 0.9, 0.22) + plane(kx + 0.08, ky + 0.08, 1.12, GLYPHS[k], scale=0.74)
# pedestal for the logo
platform += box(-1.4, -1.7, 0.9, 2.4, 2.4, 0.28, top=PAPER)
platform += logo

# ---------- satellites ----------
GL = [5, 7, 6, 1, 3, 4, 0, 2]
items = [(0.0, platform)]
for (route, (cx_, cy_)), g in zip(ROUTES, GL):
    x, y = cx_ - 0.95, cy_ - 0.95
    items.append((cx_ + cy_, chip(x, y, g)))
items.sort(key=lambda t: t[0])
scene = "".join(s for _, s in items)

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>
<radialGradient id="fade" gradientUnits="userSpaceOnUse" cx="{CX}" cy="{CY - 20}" r="{W * 0.56}" gradientTransform="translate({CX} {CY - 20}) scale(1 0.8) translate({-CX} {-(CY - 20)})">
<stop offset="0" stop-color="#fff"/><stop offset=".74" stop-color="#fff"/><stop offset="1" stop-color="#000"/>
</radialGradient>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="url(#fade)"/></mask>
</defs>
<g mask="url(#m)">{grid}{traces}{scene}</g>
</svg>'''
out = ROOT / "public/images/illustrations/closing.svg"
out.write_text(svg)
print("wrote", out, len(svg))
