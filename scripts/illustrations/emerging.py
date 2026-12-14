"""area-6: Emerging technologies. A quantum frontier: a Bloch sphere with a precessing state, a circuit and a measurement histogram."""
import math, random
from lib import *

sc = Scene(U=50, cx=800, cy=520)
rnd = random.Random(2)
T = 6.0

# ---- Bloch sphere (screen space, sitting on a pedestal) ----
SCX, SCY, R = 800, 320, 170
AZ, EL = math.radians(28), math.radians(22)
def proj(x, y, z):
    xr = x * math.cos(AZ) - y * math.sin(AZ)
    yr = x * math.sin(AZ) + y * math.cos(AZ)
    return SCX + R * xr, SCY - R * (z * math.cos(EL) - yr * math.sin(EL))

def circle3(fn, n=72):
    pts = [proj(*fn(2 * math.pi * i / n)) for i in range(n + 1)]
    return "M" + " L".join(f"{a:.1f} {b:.1f}" for a, b in pts)

sphere = f'<circle cx="{SCX}" cy="{SCY}" r="{R}" fill="#fff" fill-opacity=".6" stroke="{DARK}" stroke-width="1.4"/>'
sphere += f'<path d="{circle3(lambda t: (math.cos(t), math.sin(t), 0))}" fill="none" stroke="{MID}" stroke-width="1.1"/>'
sphere += f'<path d="{circle3(lambda t: (math.cos(t), 0, math.sin(t)))}" fill="none" stroke="{LIGHT}" stroke-width="1"/>'
sphere += f'<path d="{circle3(lambda t: (0, math.cos(t), math.sin(t)))}" fill="none" stroke="{LIGHT}" stroke-width="1"/>'
for name, v in (("|0⟩", (0, 0, 1.28)), ("|1⟩", (0, 0, -1.28)), ("x", (1.25, 0, 0)), ("y", (0, 1.25, 0))):
    x, y = proj(*v)
    sphere += text(x - 8, y + 4, name, DARK, 14, extra="")
    ax, ay = proj(*(c / 1.28 * 1.0 for c in v)) if v[2] else proj(*(c / 1.25 for c in v))
    sphere += f'<line x1="{SCX}" y1="{SCY}" x2="{ax:.1f}" y2="{ay:.1f}" stroke="{LIGHT}" stroke-width="1" stroke-dasharray="3 4"/>'
# state vector precessing around z
THETA, N = math.radians(58), 90
tips = [proj(math.sin(THETA) * math.cos(2 * math.pi * i / N), math.sin(THETA) * math.sin(2 * math.pi * i / N), math.cos(THETA)) for i in range(N + 1)]
feet = [proj(math.sin(THETA) * math.cos(2 * math.pi * i / N), math.sin(THETA) * math.sin(2 * math.pi * i / N), 0) for i in range(N + 1)]
def vals(seq, idx): return ";".join(f"{p[idx]:.1f}" for p in seq)
kt = ";".join(f"{i / N:.4f}" for i in range(N + 1))
dur = "9s"
anim = lambda attr, seq, idx: f'<animate attributeName="{attr}" values="{vals(seq, idx)}" keyTimes="{kt}" dur="{dur}" repeatCount="indefinite"/>'
sphere += f'<path d="{circle3(lambda t: (math.sin(THETA) * math.cos(t), math.sin(THETA) * math.sin(t), math.cos(THETA)))}" fill="none" stroke="{DARK}" stroke-width="1" stroke-dasharray="2 5"/>'
sphere += f'<path d="{circle3(lambda t: (math.sin(THETA) * math.cos(t), math.sin(THETA) * math.sin(t), 0))}" fill="none" stroke="{MID}" stroke-width="1" stroke-dasharray="2 5"/>'
t0, f0 = tips[0], feet[0]
sphere += (f'<g class="mv"><line x1="{SCX}" y1="{SCY}" x2="{t0[0]:.1f}" y2="{t0[1]:.1f}" stroke="{INK}" stroke-width="2.4" stroke-linecap="round">{anim("x2", tips, 0)}{anim("y2", tips, 1)}</line>'
           f'<line x1="{t0[0]:.1f}" y1="{t0[1]:.1f}" x2="{f0[0]:.1f}" y2="{f0[1]:.1f}" stroke="{DARK}" stroke-width="1" stroke-dasharray="3 3">{anim("x1", tips, 0)}{anim("y1", tips, 1)}{anim("x2", feet, 0)}{anim("y2", feet, 1)}</line>'
           f'<circle r="6" cx="{t0[0]:.1f}" cy="{t0[1]:.1f}" fill="{INK}">{anim("cx", tips, 0)}{anim("cy", tips, 1)}</circle>'
           f'<circle r="3.5" cx="{f0[0]:.1f}" cy="{f0[1]:.1f}" fill="{TOP}" stroke="{DARK}" stroke-width="1.2">{anim("cx", feet, 0)}{anim("cy", feet, 1)}</circle></g>')
sphere += (f'<g class="so"><line x1="{SCX}" y1="{SCY}" x2="{t0[0]:.1f}" y2="{t0[1]:.1f}" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/><circle r="6" cx="{t0[0]:.1f}" cy="{t0[1]:.1f}" fill="{INK}"/></g>')
sphere += circ(SCX, SCY, 4, TOP, INK, 1.4)
# pedestal under the sphere
base = sc.P(0, 0, 0)
ped = sc.slab(-2.6, -2.6, 5.2, 5.2, .3, top=TOP) + sc.box(-1.3, -1.3, .3, 2.6, 2.6, .5, top=PALE)
cup = iso_ellipse(sc, SCX, sc.P(0, 0, .8)[1], 1.2, fill=PALE, stroke=EDGE, stroke_width=".9")
rays = f'<line x1="{SCX}" y1="{SCY + R}" x2="{SCX}" y2="{sc.P(0, 0, .8)[1]:.1f}" stroke="{LIGHT}" stroke-width="1" stroke-dasharray="3 5"/>'

# ---- quantum circuit panel (84 x 46) ----
CW, CD = 84, 46
circ_p = rect(0, 0, CW, CD, TOP, 1.2) + rect(0, 0, CW, 7, PALE, 1.2) + window_dots(5, 3.5, 1.2) + text(17, 4.8, "circuit", DARK, 3.2)
ys = [16, 26, 36]
for i, y in enumerate(ys):
    circ_p += f'<path d="M8 {y}H78" stroke="{DARK}" stroke-width=".7"/>' + text(3, y + 1.2, f"q{i}", MID, 3, "middle")
def gate(x, y, label, t_on):
    k = fade_kf(sc, t_on, t_on + .05, t_on + .4, t_on + .7, T)
    return rect(x - 3.4, y - 3.4, 6.8, 6.8, TOP, .8, extra=f'stroke="{DARK}" stroke-width=".7"') + text(x, y + 1.3, label, INK, 3.6, "middle") + rect(x - 3.4, y - 3.4, 6.8, 6.8, INK, .8, extra=f'style="opacity:0;{sc.anim(k, T)}"') + text(x, y + 1.3, label, TOP, 3.6, "middle", extra=f'style="opacity:0;{sc.anim(k, T)}"')
circ_p += gate(20, ys[0], "H", 1.0) + gate(20, ys[2], "X", 1.0)
circ_p += f'<line x1="38" y1="{ys[0]}" x2="38" y2="{ys[1]}" stroke="{DARK}" stroke-width=".8"/>' + circ(38, ys[0], 1.3, INK)
circ_p += circ(38, ys[1], 3.2, TOP, DARK, .8) + f'<path d="M38 {ys[1] - 3.2}V{ys[1] + 3.2}M{38 - 3.2} {ys[1]}H{38 + 3.2}" stroke="{DARK}" stroke-width=".8"/>'
k = fade_kf(sc, 2.0, 2.05, 2.4, 2.8, T)
circ_p += circ(38, ys[1], 3.2, INK, extra=f'style="opacity:0;{sc.anim(k, T)}"')
circ_p += gate(54, ys[2], "H", 3.0)
for i, y in enumerate(ys):
    kk = fade_kf(sc, 4.0 + i * .15, 4.05 + i * .15, 5.0, 5.6, T)
    circ_p += rect(66, y - 3.4, 8, 6.8, TOP, .8, extra=f'stroke="{DARK}" stroke-width=".7"') + f'<path d="M67.6 {y + 1.4}A2.4 2.4 0 0 1 72.4 {y + 1.4}M70 {y + 1.4}L72 {y - 1.6}" fill="none" stroke="{DARK}" stroke-width=".6"/>'
    circ_p += rect(66, y - 3.4, 8, 6.8, INK, .8, extra=f'style="opacity:0;{sc.anim(kk, T)}"')
pulses = ""
circuit_panel = sc.slab(-13.4, -0.6, CW / 10, CD / 10, .16) + sc.hplane(-13.4, -.6, .16, circ_p)
for i, y in enumerate(ys):
    a, b = sc.P(-13.4 + .8, -.6 + y / 10, .16), sc.P(-13.4 + 7.8, -.6 + y / 10, .16)
    pulses += f'<circle class="mv" r="3.2" fill="{INK}"><animateMotion dur="{T}s" begin="{i * .05}s" repeatCount="indefinite" path="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}" keyPoints="0;1" keyTimes="0;1"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur="{T}s" begin="{i * .05}s" repeatCount="indefinite"/></circle>'

# ---- measurement histogram (60 x 44) ----
HW_, HD_ = 60, 44
hist = rect(0, 0, HW_, HD_, TOP, 1.2) + rect(0, 0, HW_, 7, PALE, 1.2) + window_dots(5, 3.5, 1.2) + text(17, 4.8, "counts", DARK, 3.2)
hist += f'<path d="M6 34H54" stroke="{LIGHT}" stroke-width=".5"/>'
levels = [(.95, .45), (.05, .12), (.05, .1), (.95, .5)]
for i, (a, b) in enumerate(levels):
    k = sc.kf(f"0%,100%{{transform:scaleY({a})}}50%{{transform:scaleY({b})}}")
    hist += rect(9 + i * 11.5, 12, 7, 22, DARK if i in (0, 3) else MID, .6, extra=f'style="transform-box:fill-box;transform-origin:bottom;transform:scaleY({a});{sc.anim(k, 4.0, -i * .5, "ease-in-out")}"')
    hist += text(12.5 + i * 11.5, 39, ["00", "01", "10", "11"][i], MID, 3, "middle")
hist_panel = sc.slab(1.2, -9.4, HW_ / 10, HD_ / 10, .16) + sc.hplane(1.2, -9.4, .16, hist)

deco = ""
for i in range(-16, 18, 2):
    for a, b in ((sc.P(i, -16), sc.P(i, 14)), (sc.P(-16, i), sc.P(16, i))):
        deco += f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}"/>'
deco = f'<g stroke="{INK}" stroke-opacity=".05">{deco}</g>'
svg = sc.svg(deco + circuit_panel + hist_panel + ped + cup + rays + sphere + pulses,
             "A Bloch sphere with a precessing quantum state, a quantum circuit and a measurement histogram",
             mask={"v0": .95, "v1": 1.0, "h0": .03, "h1": .97})
(OUT / "area-6.svg").write_text(svg)
print("area-6.svg", len(svg))
