"""area-3: Distributed systems. A leader, replicas, packets, a node failing and recovering, and a growing ledger."""
import random
from lib import *

sc = Scene(U=52, cx=800, cy=470)
rnd = random.Random(3)
T = 12.0
NODES = [(-6.2, -1.5), (-3.2, -6), (3.2, -5.6), (6.8, -1.2), (5.2, 4.4), (-1, 6.4), (-6.4, 3.6)]
FAIL = 4  # index of the node that drops out and comes back
SZ = 2.2

def centre(n):
    return sc.P(n[0], n[1], 0)

# ---- links ----
links = ""
hub = (0, 0)
hx, hy = centre(hub)
for i, n in enumerate(NODES):
    nx, ny = centre(n)
    solid = f'<line x1="{hx:.1f}" y1="{hy:.1f}" x2="{nx:.1f}" y2="{ny:.1f}" stroke="{DARK}" stroke-width="1.3"/>'
    if i == FAIL:
        k_on = fade_kf(sc, 0, .01, 4.6, 5.0, T)
        k_off = sc.kf(f"0%,{4.6 / T * 100}%{{opacity:0}}{5.0 / T * 100}%,{8.4 / T * 100}%{{opacity:1}}{8.8 / T * 100}%,100%{{opacity:0}}")
        solid = f'<g style="opacity:1;{sc.anim(k_on, T)}"></g>'  # placeholder to keep structure simple
        k_s = sc.kf(f"0%,{4.6 / T * 100}%{{opacity:1}}{5.0 / T * 100}%,{8.4 / T * 100}%{{opacity:0}}{8.8 / T * 100}%,100%{{opacity:1}}")
        links += f'<line x1="{hx:.1f}" y1="{hy:.1f}" x2="{nx:.1f}" y2="{ny:.1f}" stroke="{DARK}" stroke-width="1.3" style="{sc.anim(k_s, T)}"/>'
        links += f'<line x1="{hx:.1f}" y1="{hy:.1f}" x2="{nx:.1f}" y2="{ny:.1f}" stroke="{MID}" stroke-width="1.3" stroke-dasharray="3 7" opacity="0" style="{sc.anim(k_off, T)}"/>'
    else:
        links += solid
    m = NODES[(i + 1) % len(NODES)]
    mx, my = centre(m)
    links += f'<line x1="{nx:.1f}" y1="{ny:.1f}" x2="{mx:.1f}" y2="{my:.1f}" stroke="{LIGHT}" stroke-width="1.1" stroke-dasharray="2 5"/>'

# ---- leader pulses on the ground ----
pulses = ""
for j in range(3):
    k = sc.kf("0%{transform:scale(.25);opacity:.75}100%{transform:scale(1.6);opacity:0}")
    pulses += iso_ellipse(sc, hx, hy, 3.0, fill="none", stroke=INK, stroke_width="1.2", style=f"transform-box:fill-box;transform-origin:center;{sc.anim(k, 3.6, -j * 1.2)}")

# ---- nodes ----
def server(x, y, idx, dead=False):
    s = sc.box(x - SZ / 2, y - SZ / 2, 0, SZ, SZ, .75, top=TOP)
    top = [sc.P(x - SZ / 2, y - SZ / 2, .75), sc.P(x + SZ / 2, y - SZ / 2, .75), sc.P(x + SZ / 2, y + SZ / 2, .75), sc.P(x - SZ / 2, y + SZ / 2, .75)]
    arrive = 1.25 + idx * .35
    k = fade_kf(sc, arrive, arrive + .1, arrive + .5, arrive + .9, 4.0)
    s += f'<polygon points="{sc.pts(top)}" fill="{DARK}" opacity="0" style="{sc.anim(k, 4.0)}"/>'
    # drive bays + LEDs on the +y face
    face = ""
    for r in range(3):
        face += rect(2, 1.6 + r * 2.0, 18, 1.2, PALE, .4)
        face += circ(18, 2.2 + r * 2.0, .5, DARK, extra=f'style="{blink(sc, 1.4 + rnd.random(), rnd.random() * 2)}"')
    s += sc.vplane("l", x - SZ / 2, y + SZ / 2, 0, face)
    return s

# ---- hub with the logo ----
hub_svg = sc.box(-2, -2, 0, 4, 4, .5, top=TOP) + sc.box(-1.5, -1.5, .5, 3, 3, .18, top=PALE)
lx, ly = sc.P(0, 0, .75)
logo = (f'<ellipse cx="{lx + 4:.1f}" cy="{ly:.1f}" rx="62" ry="22" fill="{INK}" opacity=".16"/>'
        f'<g transform="translate({lx - 75 * .95:.1f} {ly - 146 * .95:.1f}) scale(.95)">{logo_inner()}</g>')

# ---- ledger: blocks being appended ----
led = ""
for i in range(5):
    by = -3.2 + i * 2.15
    t0 = 1.0 + i * 1.7
    k = fade_kf(sc, t0, t0 + .4, 9.8, 10.6, T)
    blk = sc.box(-11.2, by, 0, 1.5, 1.5, .9, top=TOP)
    h_ = "".join(rnd.choice("0123456789abcdef") for _ in range(4))
    blk += sc.hplane(-11.2, by, .9, text(1.4, 5.6, h_, DARK, 3.6) + text(1.4, 11, f"#{i}", MID, 3.2))
    link = ""
    if i:
        a_, b_ = sc.P(-10.45, by - .65, .45), sc.P(-10.45, by, .45)
        link = f'<line x1="{a_[0]:.1f}" y1="{a_[1]:.1f}" x2="{b_[0]:.1f}" y2="{b_[1]:.1f}" stroke="{DARK}" stroke-width="1.4"/>'
    led += f'<g style="opacity:{1 if i < 3 else 0};{sc.anim(k, T)}">{link}{blk}</g>'

# ---- packets (SMIL, hidden for reduced motion) ----
packets = ""
for i, n in enumerate(NODES):
    nx, ny = centre(n)
    for rep, (a, b) in enumerate((((hx, hy), (nx, ny)),)):
        packets += (f'<circle class="mv" r="4.2" fill="{INK}"><animateMotion dur="1.4s" begin="{i * .35}s" repeatCount="indefinite" '
                    f'path="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/>'
                    f'<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="1.4s" begin="{i * .35}s" repeatCount="indefinite"/></circle>')

deco = ""
for i in range(-14, 16, 2):
    for a, b in ((sc.P(i, -14), sc.P(i, 12)), (sc.P(-14, i), sc.P(14, i))):
        deco += f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}"/>'
deco = f'<g stroke="{INK}" stroke-opacity=".05">{deco}</g>'

node_items = []
for i, (x, y) in enumerate(NODES):
    g = server(x, y, i)
    if i == FAIL:
        k = sc.kf(f"0%,{4.6 / T * 100}%{{opacity:1}}{5.0 / T * 100}%,{8.4 / T * 100}%{{opacity:.28}}{8.8 / T * 100}%,100%{{opacity:1}}")
        g = f'<g style="{sc.anim(k, T)}">{g}</g>'
    node_items.append((x + y, g))
node_items.append((0, hub_svg + logo))
node_items.append((-8, led))
scene = "".join(g for _, g in sorted(node_items, key=lambda t: t[0]))
svg = sc.svg(deco + links + pulses + scene + packets, "Isometric distributed network: a leader, replicas, packets and a growing ledger",
             mask={"v0": .95, "v1": 1.0, "h0": .03, "h1": .97})
(OUT / "area-3.svg").write_text(svg)
print("area-3.svg", len(svg))
