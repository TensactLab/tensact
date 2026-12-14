"""area-2: Cryptography. SHA-256 mixing, elliptic-curve point addition, RSA modular exponentiation, XOR and an AES state."""
import hashlib, random
from lib import *

sc = Scene(U=50, cx=800, cy=440)
rnd = random.Random(7)
T = 12.0
p = lambda t: f"{t / T * 100:.3f}%"
def win(t0, t1, t2, t3, cycle=T): return fade_kf(sc, t0, t1, t2, t3, cycle)
def on(k, cycle=T, delay=0, base=0): return f"opacity:{base};{sc.anim(k, cycle, delay)}"

# ---------- SHA-256 (100 x 66) ----------
HW, HD = 100, 66
digest = hashlib.sha256(b"Tensact Lab").hexdigest()
h = rect(0, 0, HW, HD, TOP, 1.2) + rect(0, 0, HW, 8, PALE, 1.2) + window_dots(6, 4) + text(20, 5.4, "SHA-256", DARK, 3.6)
h += text(6, 17, "message", MID, 3) + text(6, 24.5, '"Tensact Lab"', "#2B2E33", 5)
h += f'<path d="M50 28l4 4 4-4" fill="none" stroke="{DARK}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>'
h += text(62, 31, "64 rounds", MID, 3)
for i in range(16):  # compression rounds light up one after another
    x = 6 + i * 5.7
    h += rect(x, 35, 4.8, 4.8, PALE, .8)
    k = win(.3 + i * .17, .32 + i * .17, .45 + i * .17, .75 + i * .17)
    h += rect(x, 35, 4.8, 4.8, INK, .8, extra=f'style="{on(k)}"')
frames = ["".join(rnd.choice("0123456789abcdef") for _ in range(64)) for _ in range(7)]
for i, fr in enumerate(frames):
    t0 = .3 + i * .45
    k = win(t0, t0 + .01, t0 + .44, t0 + .45)
    h += f'<g style="{on(k)}">' + text(6, 50, fr[:32], MID, 4, extra='textLength="88" lengthAdjust="spacingAndGlyphs"') + text(6, 57, fr[32:], MID, 4, extra='textLength="88" lengthAdjust="spacingAndGlyphs"') + "</g>"
kf_final = win(3.6, 3.9, 10.4, 10.8)
h += f'<g style="{on(kf_final, base=1)}">' + text(6, 50, digest[:32], "#2B2E33", 4, extra='textLength="88" lengthAdjust="spacingAndGlyphs"') + text(6, 57, digest[32:], "#2B2E33", 4, extra='textLength="88" lengthAdjust="spacingAndGlyphs"') + "</g>"
hash_panel = sc.slab(-5, -2, HW / 10, HD / 10, .2) + sc.hplane(-5, -2, .2, h)

# ---------- elliptic curve (64 x 62) ----------
CWD, CHT = 64, 62
f = lambda x: x ** 3 - 3 * x + 1
X = lambda x: 10 + (x + 2.1) * 9.2
Y = lambda y: 36 - y * 6.2
import math
oval_x = lambda th: -1.8794 + (0.3473 + 1.8794) * (1 - math.cos(th)) / 2
oval_up = [(X(oval_x(th)), Y(max(f(oval_x(th)), 0) ** .5)) for th in [i * math.pi / 60 for i in range(61)]]
oval_lo = [(X(oval_x(th)), Y(-max(f(oval_x(th)), 0) ** .5)) for th in [math.pi - i * math.pi / 60 for i in range(61)]]
oval_d = "M" + " L".join(f"{a:.2f} {b:.2f}" for a, b in oval_up + oval_lo) + "Z"
bx = [1.5321 + 0.9679 * (i / 50) ** 2 for i in range(51)]
branch_d = "M" + " L".join(f"{X(x):.2f} {Y(-(f(x) ** .5)):.2f}" for x in reversed(bx)) + " L" + " L".join(f"{X(x):.2f} {Y(f(x) ** .5):.2f}" for x in bx[1:])
xP, xQ = -1.5, 2.4
yP, yQ = f(xP) ** .5, -(f(xQ) ** .5)
lam = (yQ - yP) / (xQ - xP)
x3 = lam ** 2 - xP - xQ
y3 = yP + lam * (x3 - xP)
ec = rect(0, 0, CWD, CHT, TOP, 1.2) + rect(0, 0, CWD, 8, PALE, 1.2) + window_dots(6, 4) + text(20, 5.4, "y² = x³ − 3x + 1", DARK, 3.4)
ec += f'<path d="M6 {Y(0):.1f}H60M{X(0):.1f} 12V58" stroke="{LIGHT}" stroke-width=".5" fill="none"/>'
def draw(d, t0, t1, hold_end, stroke, width):
    k = sc.kf(f"0%,{p(t0)}{{stroke-dashoffset:1;opacity:1}}{p(t1)},{p(hold_end)}{{stroke-dashoffset:0;opacity:1}}{p(hold_end + .6)},100%{{stroke-dashoffset:0;opacity:0}}")
    return (f'<path d="{d}" pathLength="1" fill="none" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" style="stroke-dasharray:1;stroke-dashoffset:0;{sc.anim(k, T, 0, "ease-in-out")}"/>')
ec += draw(oval_d, 0.2, 1.6, 10.2, DARK, .9) + draw(branch_d, 0.4, 1.8, 10.2, DARK, .9)
def dot(x, y, fill, label, t_on, lx=2.2, ly=-2.2, stroke=INK):
    k = win(t_on, t_on + .25, 10.2, 10.8)
    return f'<g style="{on(k)}">' + circ(x, y, 1.7, fill, stroke, .7) + text(x + lx, y + ly, label, "#2B2E33", 3.6) + "</g>"
ec += dot(X(xP), Y(yP), INK, "P", 1.8, -4.5, -1.6)
ec += dot(X(xQ), Y(yQ), INK, "Q", 2.3, 2.4, 1.2)
ex0, ey0, ex1, ey1 = X(xP - .5), Y(yP + lam * -.5), X(xQ + .35), Y(yQ + lam * .35)
ec += draw(f"M{ex0:.2f} {ey0:.2f}L{ex1:.2f} {ey1:.2f}", 2.6, 3.6, 10.2, MID, .7)
ec += dot(X(x3), Y(y3), TOP, "−R", 4.0, 2.2, 4.4)
ec += draw(f"M{X(x3):.2f} {Y(y3):.2f}V{Y(-y3):.2f}", 4.6, 5.4, 10.2, MID, .6)
ec += dot(X(x3), Y(-y3), INK, "R", 5.6, 2.4, -1.6)
k = win(6.2, 6.6, 10.2, 10.8)
ec += f'<g style="{on(k)}">' + rect(8, 52, 40, 6.5, PALE, 1) + text(10, 56.6, "P + Q = R", "#2B2E33", 3.8) + "</g>"
ec_panel = sc.slab(-1, -9.6, CWD / 10, CHT / 10, .2) + sc.hplane(-1, -9.6, .2, ec)

# ---------- RSA (74 x 44) ----------
RW, RD = 74, 44
rsa = rect(0, 0, RW, RD, DARKPANEL, 1.2) + window_dots(5, 4, 1.2)
LINES = [
    [("p", "#E3E4E8"), (" = 61   ", MID), ("q", "#E3E4E8"), (" = 53", MID)],
    [("n", "#E3E4E8"), (" = p·q = ", MID), ("3233", "#fff")],
    [("e", "#E3E4E8"), (" = 17   ", MID), ("d", "#E3E4E8"), (" = 2753", MID)],
    [("c", "#E3E4E8"), (" = 65^17 mod 3233 = ", MID), ("2790", "#fff")],
    [("m", "#E3E4E8"), (" = 2790^2753 mod 3233 = ", MID), ("65", "#fff")],
]
t = .5
body = ""
for i, ln in enumerate(LINES):
    s_, d_ = typed(sc, ln, 5, 14 + i * 6.6, 3.6, t, .045, T, 0, DARKPANEL, caret="#fff")
    body += s_
    t += d_ + .25
kf_rsa = win(0, .01, 9.6, 10.6)
rsa += f'<g style="{on(kf_rsa, base=1)}">{body}</g>'
rsa_panel = sc.slab(5.8, -1, RW / 10, RD / 10, .16) + sc.hplane(5.8, -1, .16, rsa)

# ---------- XOR + AES state (78 x 46) ----------
XW, XD = 88, 46
x = rect(0, 0, XW, XD, TOP, 1.2) + rect(0, 0, XW, 8, PALE, 1.2) + window_dots(6, 4) + text(20, 5.4, "XOR · AES state", DARK, 3.4)
rows = [("P", "0100 1000 0110 0101", "#2B2E33"), ("K", "1011 0101 1100 1010", DARK), ("C", "1111 1101 1010 1111", INK)]
bodyx = ""
t = .6
for i, (a, bits, col) in enumerate(rows):
    y_ = 18 + i * 8 + (3 if i == 2 else 0)
    s_, d_ = typed(sc, [(a + "  ", MID), (bits, col)], 5, y_, 3.6, t, .05, T, 0, TOP)
    bodyx += s_
    t += d_ + .35
x += f'<g style="{on(win(0, .01, 10.0, 10.8), base=1)}">{bodyx}</g>'
x += f'<path d="M5 29.5H50" stroke="{MID}" stroke-width=".5"/>' + text(52, 31.5, "⊕", DARK, 4) 
AES = [["19", "a0", "9a", "e9"], ["3d", "f4", "c6", "f8"], ["e3", "e2", "8d", "48"], ["be", "2b", "2a", "08"]]
for r in range(4):
    for c in range(4):
        cx_, cy_ = 62 + c * 5.6, 14 + r * 5.6
        x += rect(cx_, cy_, 5.1, 5.1, PALE, .6)
        k = win(.4 + (r + c) * .45, .45 + (r + c) * .45, .85 + (r + c) * .45, 1.4 + (r + c) * .45, 6.0)
        x += rect(cx_, cy_, 5.1, 5.1, INK, .6, extra=f'style="{on(k, 6.0)}"')
        x += text(cx_ + 2.55, cy_ + 3.5, AES[r][c], "#2B2E33", 2.6, "middle")
x += text(62, 39, "SubBytes · ShiftRows", MID, 2.4)
xor_panel = sc.slab(-14.4, -3, XW / 10, XD / 10, .16) + sc.hplane(-14.4, -3, .16, x)

# ---------- connectors ----------
def route(points, motion=True, start=0):
    g = [sc.P(a, b, 0) for a, b in points]
    s = f'<polyline points="{sc.pts(g)}" fill="none" stroke="{DARK}" stroke-width="1.2" stroke-linejoin="round"/>'
    for gx, gy in (g[0], g[-1]):
        s += f'<circle cx="{gx:.1f}" cy="{gy:.1f}" r="4" fill="{DARK}"/>'
    if motion:
        d = "M" + " L".join(f"{a:.1f} {b:.1f}" for a, b in g)
        s += f'<circle class="mv" r="3.6" fill="{INK}"><animateMotion dur="3.4s" begin="{start}s" repeatCount="indefinite" path="{d}"/></circle>'
    return s
lines = route([(-10, 1.6), (-10, 3.8), (-5, 3.8)], start=0) + route([(2.2, -3.4), (2.2, -2)], motion=False) + route([(3, 4.6), (3, 6.6), (9.5, 6.6), (9.5, 3.4)], start=1)
deco = ""
for i in range(-14, 16, 2):
    for a, b in ((sc.P(i, -14), sc.P(i, 12)), (sc.P(-14, i), sc.P(14, i))):
        deco += f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}"/>'
deco = f'<g stroke="{INK}" stroke-opacity=".05">{deco}</g>'

svg = sc.svg(deco + lines + "".join(s for _, s in sorted([(-11, xor_panel), (-8, ec_panel), (0, hash_panel), (8, rsa_panel)])),
             "Isometric panels animating SHA-256, elliptic-curve addition, RSA and XOR",
             mask={"v0": .95, "v1": 1.0, "h0": .03, "h1": .97})
(OUT / "area-2.svg").write_text(svg)
print("area-2.svg", len(svg))
