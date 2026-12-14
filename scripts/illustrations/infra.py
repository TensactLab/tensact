"""area-5: Computational infrastructure. Server racks with blinking LEDs, flowing cables, a live dashboard and a fan."""
import math, random
from lib import *

sc = Scene(U=46, cx=760, cy=470)
rnd = random.Random(5)
T = 6.0

RACKS = [(-7.2, -2.4), (-4.4, -2.4), (-1.6, -2.4), (1.2, -2.4), (4.0, -2.4)]
RW, RDp, RH = 1.7, 1.7, 4.4

def rack(x, y, idx):
    s = sc.box(x, y, 0, RW, RDp, RH, top=TOP)
    face = ""
    rows = 9
    for r in range(rows):
        yy = 2 + r * 4.6
        face += rect(1.5, yy, 14, 3.4, PALE if r % 3 else "#E3E4E8", .5)
        face += rect(2.5, yy + 1.1, 6, 1.2, LIGHT, .4)
        face += circ(13.6, yy + 1.7, .75, INK, extra=f'style="{blink(sc, .9 + rnd.random() * 1.6, rnd.random() * 3, .12)}"')
        face += circ(11.2, yy + 1.7, .75, DARK, extra=f'style="{blink(sc, 1.5 + rnd.random() * 2.2, rnd.random() * 3, .2)}"')
    s += sc.vplane("l", x, y + RDp, 0, face)
    # side (right) face: vents
    vent = "".join(rect(2, 2 + i * 3.2, 13, .8, LIGHT, .3) for i in range(12))
    s += sc.vplane("r", x + RW, y, 0, vent)
    return s

# ---- network switch + cables ----
SX, SY = -1.0, 3.2
switch = sc.box(SX, SY, 0, 3.2, 1.6, .7, top=TOP)
sface = "".join(rect(2 + i * 3.8, 2.4, 2.6, 2.4, DARK if i % 3 == 0 else LIGHT, .4) for i in range(8))
switch += sc.vplane("l", SX, SY + 1.6, 0, sface)
cables = ""
sx0, sy0 = sc.P(SX + 1.6, SY, 0)
for i, (x, y) in enumerate(RACKS):
    a = (SX + 1.6, SY)
    mid = (x + RW / 2, SY - .6)
    b = (x + RW / 2, y + RDp + .05)
    pts_ = [sc.P(*a, 0), sc.P(a[0], mid[1], 0), sc.P(mid[0], mid[1], 0), sc.P(*b, 0)]
    d = "M" + " L".join(f"{p[0]:.1f} {p[1]:.1f}" for p in pts_)
    k = sc.kf("to{stroke-dashoffset:-18}")
    cables += f'<path d="{d}" fill="none" stroke="{DARK}" stroke-width="1.2" stroke-linejoin="round"/>'
    cables += f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 17" style="{sc.anim(k, 1.1 + i * .12)}"/>'
    cables += f'<circle cx="{pts_[-1][0]:.1f}" cy="{pts_[-1][1]:.1f}" r="3.4" fill="{DARK}"/>'
# uplink from the switch to the "cloud"
up0 = sc.P(SX + 3.2, SY + .8, 0)
up = [up0, sc.P(SX + 5.4, SY + .8, 0), sc.P(SX + 5.4, SY + 3.6, 0)]
d = "M" + " L".join(f"{p[0]:.1f} {p[1]:.1f}" for p in up)
k = sc.kf("to{stroke-dashoffset:-18}")
cables += f'<path d="{d}" fill="none" stroke="{DARK}" stroke-width="1.2"/><path d="{d}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 17" style="{sc.anim(k, 1.4)}"/>'

# ---- dashboard (bars + gauge) ----
DW, DD = 66, 42
dash = rect(0, 0, DW, DD, TOP, 1.2) + rect(0, 0, DW, 7, PALE, 1.2) + window_dots(5, 3.5, 1.2) + text(17, 4.8, "cluster", DARK, 3.2)
dash += f'<path d="M6 34H42" stroke="{LIGHT}" stroke-width=".5"/>'
for i in range(7):
    lo, hi = rnd.uniform(.25, .5), rnd.uniform(.65, 1.0)
    k = sc.kf(f"0%,100%{{transform:scaleY({lo:.2f})}}35%{{transform:scaleY({hi:.2f})}}70%{{transform:scaleY({(lo + hi) / 2:.2f})}}")
    dash += rect(7 + i * 5.2, 13, 3.4, 21, DARK if i % 2 else MID, .5, extra=f'style="transform-box:fill-box;transform-origin:bottom;transform:scaleY(.6);{sc.anim(k, 3 + rnd.random() * 2, -rnd.random() * 3, "ease-in-out")}"')
dash += f'<circle cx="54" cy="21" r="8" fill="none" stroke="{SIDE_R}" stroke-width="2.4"/>'
kg = sc.kf("0%,100%{stroke-dashoffset:34}50%{stroke-dashoffset:12}")
dash += f'<circle cx="54" cy="21" r="8" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="50.3" transform="rotate(-90 54 21)" style="{sc.anim(kg, 5, 0, "ease-in-out")}"/>'
dash += text(54, 22.2, "cpu", DARK, 3, "middle") + text(7, 40, "nodes 128   gpu 64", MID, 2.8)
dash_panel = sc.slab(6.4, 0.2, DW / 10, DD / 10, .16) + sc.hplane(6.4, .2, .16, dash)

# ---- cooling fan panel ----
FW = 38
fan = rect(0, 0, FW, FW, TOP, 1.2) + rect(0, 0, FW, 7, PALE, 1.2) + window_dots(5, 3.5, 1.2) + text(17, 4.8, "cooling", DARK, 3.2)
fan += circ(19, 23, 12.5, "none", DARK, .9) + circ(19, 23, 14.5, "none", LIGHT, .5)
kf_ = sc.kf("to{transform:rotate(360deg)}")
blades = "".join(f'<path d="M0 0C3 -3 8 -9 4 -11.5C0 -9 -2 -4 0 0Z" fill="{DARK}" transform="rotate({a})"/>' for a in range(0, 360, 72))
fan += f'<g transform="translate(19 23)"><g style="transform-box:view-box;transform-origin:0 0;{sc.anim(kf_, 1.6)}">{blades}</g></g>' + circ(19, 23, 1.6, INK)
fan_panel = sc.slab(-11.6, 2.4, FW / 10, FW / 10, .16) + sc.hplane(-11.6, 2.4, .16, fan)

# ---- floor tiles under the racks ----
floor = sc.slab(-8.2, -3.6, 14.6, 3.8, .12, shadow=True, top="#EEF0F2")
deco = ""
for i in range(-14, 16, 2):
    for a, b in ((sc.P(i, -14), sc.P(i, 12)), (sc.P(-14, i), sc.P(14, i))):
        deco += f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}"/>'
deco = f'<g stroke="{INK}" stroke-opacity=".05">{deco}</g>'

items = [(x + y + 1, rack(x, y, i)) for i, (x, y) in enumerate(RACKS)]
items += [(SX + SY, switch), (9, dash_panel), (-9, fan_panel)]
scene = "".join(s for _, s in sorted(items, key=lambda t: t[0]))
svg = sc.svg(deco + floor + cables + scene, "Isometric server racks with blinking lights, network cables and a live cluster dashboard",
             mask={"v0": .95, "v1": 1.0, "h0": .03, "h1": .97})
(OUT / "area-5.svg").write_text(svg)
print("area-5.svg", len(svg))
