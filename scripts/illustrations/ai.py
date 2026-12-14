"""area-4: Artificial intelligence. A layered network running a forward pass, a loss curve and an attention heat-map."""
import math, random
from lib import *

sc = Scene(U=48, cx=800, cy=612)
rnd = random.Random(11)
T = 5.0
LAYERS = [(4, 0), (3, 2.9), (3, 5.8), (2, 8.7)]  # (grid size, z)
PL = 3.3  # half size of each plane

def spots(n):
    if n == 1: return [0.0]
    step = 4.0 / (n - 1)
    return [-2.0 + i * step for i in range(n)]

planes, nodes, lines = [], [], ""
pos = []
for li, (n, z) in enumerate(LAYERS):
    P = sc.P
    q = [P(-PL, -PL, z), P(PL, -PL, z), P(PL, PL, z), P(-PL, PL, z)]
    edge = [P(-PL, PL, z - .12), P(PL, PL, z - .12), P(PL, -PL, z - .12)]
    planes.append(f'<polygon points="{sc.pts([q[3], q[2], edge[1], edge[0]])}" fill="{SIDE_L}" opacity=".5"/><polygon points="{sc.pts([q[2], q[1], edge[2], edge[1]])}" fill="{SIDE_R}" opacity=".6"/>'
                  f'<polygon points="{sc.pts(q)}" fill="#fff" fill-opacity=".72" stroke="{EDGE}" stroke-width=".9" stroke-linejoin="round"/>')
    # faint inner grid on each plane
    g = ""
    for t in spots(n):
        a, b = P(t, -PL + .5, z), P(t, PL - .5, z)
        c, d = P(-PL + .5, t, z), P(PL - .5, t, z)
        g += f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}"/><line x1="{c[0]:.1f}" y1="{c[1]:.1f}" x2="{d[0]:.1f}" y2="{d[1]:.1f}"/>'
    planes.append(f'<g stroke="{LIGHT}" stroke-width=".7">{g}</g>')
    layer_pos = [(x, y) for x in spots(n) for y in spots(n)]
    pos.append([(x, y, z + .02) for x, y in layer_pos])

def pulse_kf(t0, width=.7, peak=1.0):
    p = lambda t: f"{(t % T) / T * 100:.3f}%"
    a, b, c = t0, t0 + width * .3, t0 + width
    return sc.kf(f"0%{{opacity:0}}{p(a)}{{opacity:0}}{p(b)}{{opacity:{peak}}}{p(c)},100%{{opacity:0}}")

link_g = ""
for li in range(len(LAYERS) - 1):
    A, B = pos[li], pos[li + 1]
    k = pulse_kf(li * .9 + .5, .9, .75)
    seg = ""
    for (ax, ay, az) in A:
        near = sorted(B, key=lambda b: (b[0] - ax) ** 2 + (b[1] - ay) ** 2)[:3]
        for (bx, by, bz) in near:
            a, b = sc.P(ax, ay, az), sc.P(bx, by, bz)
            seg += f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}"/>'
    link_g += f'<g stroke="{MID}" stroke-width=".8" opacity=".55">{seg}</g><g stroke="{INK}" stroke-width="1.2" style="opacity:0;{sc.anim(k, T)}">{seg}</g>'

node_g = ""
for li, layer in enumerate(pos):
    k = pulse_kf(li * .9, .8, 1.0)
    base, hot = "", ""
    for (x, y, z) in layer:
        cx_, cy_ = sc.P(x, y, z)
        base += f'<ellipse cx="{cx_:.1f}" cy="{cy_:.1f}" rx="8.5" ry="5" fill="{TOP}" stroke="{DARK}" stroke-width="1"/>'
        hot += f'<ellipse cx="{cx_:.1f}" cy="{cy_:.1f}" rx="8.5" ry="5" fill="{INK}"/>'
    node_g += f'<g>{base}</g><g style="opacity:0;{sc.anim(k, T)}">{hot}</g>'
# the chosen output node stays lit
ox, oy, oz = pos[-1][1]
o = sc.P(ox, oy, oz)
kk = sc.kf(f"0%,{(3 * .9 + .2) / T * 100:.2f}%{{opacity:0}}{(3 * .9 + .6) / T * 100:.2f}%,92%{{opacity:1}}100%{{opacity:0}}")
node_g += f'<g style="opacity:0;{sc.anim(kk, T)}"><ellipse cx="{o[0]:.1f}" cy="{o[1]:.1f}" rx="13" ry="7.5" fill="none" stroke="{INK}" stroke-width="1.2"/><text x="{o[0] + 22:.1f}" y="{o[1] + 4:.1f}" font-family="{MONO}" font-size="13" fill="{INK}">0.97</text></g>'

# ---- loss curve panel ----
LW, LD = 52, 36
loss = rect(0, 0, LW, LD, TOP, 1.2) + rect(0, 0, LW, 7, PALE, 1.2) + window_dots(5, 3.5, 1.2) + text(17, 4.8, "loss", DARK, 3.2)
pts_ = [(6 + i * 0.78, 12 + 18 * math.exp(-i * .075) + (rnd.random() - .5) * 2.2 * math.exp(-i * .03)) for i in range(58)]
d = "M" + " L".join(f"{a:.2f} {b:.2f}" for a, b in pts_)
k = sc.kf("0%{stroke-dashoffset:1}70%,92%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}")
loss += f'<path d="M6 32H48M6 10V32" stroke="{LIGHT}" stroke-width=".5" fill="none"/>'
loss += f'<path d="{d}" pathLength="1" fill="none" stroke="{INK}" stroke-width=".9" stroke-linecap="round" style="stroke-dasharray:1;stroke-dashoffset:0;{sc.anim(k, T, 0, "ease-in-out")}"/>'
loss += text(8, 15, "0.031", MID, 3)
loss_panel = sc.slab(-11.4, 0.4, LW / 10, LD / 10, .16) + sc.hplane(-11.4, .4, .16, loss)

# ---- attention heat-map ----
HWD = 46
heat = rect(0, 0, HWD, HWD, TOP, 1.2) + rect(0, 0, HWD, 7, PALE, 1.2) + window_dots(5, 3.5, 1.2) + text(17, 4.8, "attention", DARK, 3.2)
frames = []
for f_ in range(5):
    frames.append(sc.kf("0%{opacity:.08}" + "".join(f"{(i + 1) * 20}%{{opacity:{rnd.choice([.05, .12, .25, .45, .7, .9]):.2f}}}" for i in range(5))))
for r in range(8):
    for c in range(8):
        diag = 1 if r == c else 0
        k = rnd.choice(frames)
        heat += rect(5 + c * 4.6, 10 + r * 4.6, 4.2, 4.2, INK, .5, extra=f'style="opacity:{.55 if diag else .12};{sc.anim(k, 4.0, -rnd.random() * 4, "steps(1,end)")}"')
heat_panel = sc.slab(5.4, -3.8, HWD / 10, HWD / 10, .16) + sc.hplane(5.4, -3.8, .16, heat)

deco = ""
for i in range(-14, 16, 2):
    for a, b in ((sc.P(i, -14), sc.P(i, 12)), (sc.P(-14, i), sc.P(14, i))):
        deco += f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}"/>'
deco = f'<g stroke="{INK}" stroke-opacity=".05">{deco}</g>'
shadow = f'<polygon points="{sc.pts([sc.P(-PL + .4, -PL + .4, 0), sc.P(PL + .4, -PL + .4, 0), sc.P(PL + .4, PL + .4, 0), sc.P(-PL + .4, PL + .4, 0)])}" fill="#E3E4E8" opacity=".8"/>'
svg = sc.svg(deco + loss_panel + heat_panel + shadow + "".join(planes) + link_g + node_g,
             "Isometric neural network with activations flowing through layers, a loss curve and an attention map",
             mask={"v0": .96, "v1": 1.0, "h0": .03, "h1": .97})
(OUT / "area-4.svg").write_text(svg)
print("area-4.svg", len(svg))
