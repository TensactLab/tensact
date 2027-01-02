"""area-1: Software. A developer workstation: wide monitor typing C++, Rust, Go and Python, a portrait file explorer,
a keyboard whose keys light as they are pressed, a mouse, a tower PC with blinking LEDs, flowing cables and a mug."""
import re, random
from lib import *

sc = Scene(U=48, cx=692, cy=335)
rnd = random.Random(11)
PANEL, BAR, STRIP, GUTTER = "#121311", "#0B0C0B", "#191B18", "#171916"
BEZEL_TOP, BEZEL_R = "#2B2D29", "#1B1D1A"
Z0 = .35            # desk surface height
SLOT, T = 15.0, 60.0

CODE = {
    "cpp": ("main.cpp", ["template <class T>", "T sum(const vector<T>& v) {", "    T acc{};", "    for (auto& x : v) acc += x;", "    return acc;", "}"], ["$ g++ -O2 main.cpp && ./a.out", "6"]),
    "rust": ("main.rs", ["fn main() {", "    let mut m = HashMap::new();", '    m.insert("block", 42u64);', "    let s: u64 = m.values().sum();", "    assert_eq!(s, 42);", "}"], ["$ cargo run --release", "ok: block 42"]),
    "go": ("main.go", ["func worker(jobs <-chan int) {", "    for j := range jobs {", '        println("job", j)', "    }", "}", "func main() { go worker(ch) }"], ["$ go run .", "job 7"]),
    "py": ("main.py", ["@dataclass", "class Block:", "    height: int", "    prev: str", "def verify(chain) -> bool:", "    return chain[0].prev == ''"], ["$ python3 main.py", "True"]),
}
KW = {
    "cpp": "template class const auto for return int void std struct",
    "rust": "fn let mut assert_eq u64 for in if else use",
    "go": "func for range go chan return var if int",
    "py": "class def return dataclass bool int str True False",
}
TOK = re.compile(r'(@\w+|"[^"]*"|\'[^\']*\'|\d+\w*|[A-Za-z_]\w*|\s+|.)')

def colour(lang, tok, nxt):
    if tok.isspace(): return "#2A2C28"
    if tok in KW[lang].split() or tok.startswith("@"): return "#F2EFE9"
    if tok[0] in "\"'": return "#A8A59C"
    if tok[0].isdigit(): return "#D9D5CC"
    if tok[0].isalpha() or tok[0] == "_": return "#CFCBC2" if nxt.startswith("(") else "#8C8A83"
    return "#6E6D68"

def tokens(lang, line):
    parts = TOK.findall(line)
    return [(p, colour(lang, p, "".join(parts[i + 1:i + 2]))) for i, p in enumerate(parts)]

def vface(x, y, ztop, inner, face="l"):
    """Content on a vertical face, origin at its top-left corner, y growing downward (so text is upright)."""
    ox, oy = sc.P(x, y, ztop)
    k, C = sc.U / 10, sc.C
    a = C * k if face == "l" else -C * k
    return f'<g transform="matrix({a:.4f} {.5 * k:.4f} 0 {k:.4f} {ox:.1f} {oy:.1f})">{inner}</g>'

def pulse(period, offset, lo=0, hi=.9, width=10):
    """Short flashes repeating every `period` seconds."""
    k = sc.kf(f"0%,{50 - width / 2:.0f}%{{opacity:{lo}}}{50 - width / 4:.0f}%,{50 + width / 4:.0f}%{{opacity:{hi}}}{50 + width / 2:.0f}%,100%{{opacity:{lo}}}")
    return f"opacity:{lo};" + sc.anim(k, period, -offset, "steps(1,end)")

# ============ desk ============
DX0, DY0, DW, DD, DH = -2.0, -.6, 17.4, 7.6, Z0
desk = sc.slab(DX0, DY0, DW, DD, DH, top="#F1F2F4", left="#BDBFC5", right="#D4D6DC")

# ============ main monitor (8.4 wide, 4.8 tall) ============
MX, MY, MW, MD, MZ, MH = 2.5, 1.2, 8.4, .26, 1.6, 4.8
stand = sc.box(5.8, .95, Z0, 2.2, 1.5, .12, top=TOP) + sc.box(6.6, 1.0, Z0 + .12, .6, .2, 1.15, top=TOP)
panel = sc.box(MX, MY, MZ, MW, MD, MH, top=BEZEL_TOP, left="#0F100E", right=BEZEL_R)
AW, AH = 80, 44                                   # screen area in local units (0.1 grid unit)
EW, ED = AW, AH
body = rect(0, 0, AW, AH, PANEL, .8)
body += rect(0, 0, AW, 5.2, BAR, 0) + window_dots(4, 2.6, 1.1) + text(AW / 2, 3.6, "tensact / core", "#6E6D68", 2.8, "middle")
body += rect(0, 5.2, AW, 5, STRIP, 0) + rect(0, 10.2, 9, 27, GUTTER, 0)
body += rect(0, AH - 7, AW, 7, BAR, 0) + rect(3, AH - 4.6, 9, 2.2, "#3A3D38") + rect(15, AH - 4.6, 7, 2.2, "#2A2C28") + rect(AW - 24, AH - 4.6, 20, 2.2, "#2A2C28")
langs = list(CODE)
for i, lg in enumerate(langs):
    tx = 10 + i * 17.5
    body += rect(tx, 5.6, 16.5, 4.5, "#1F211E", .8) + text(tx + 2.2, 8.7, CODE[lg][0], "#8C8A83", 2.8)
for i in range(1, 7):
    body += text(7, 15.4 + (i - 1) * 4.2, str(i), "#4A4C47", 3, "end")
CS, CP, CX0, CY0 = 3.3, 4.2, 12, 15.4
for slot, lg in enumerate(langs):
    delay = slot * SLOT
    tx = 10 + slot * 17.5
    g = rect(tx, 5.6, 16.5, 4.5, PANEL, .8) + rect(tx, 5.6, 16.5, .7, "#F2EFE9", 0) + text(tx + 2.2, 8.7, CODE[lg][0], "#F2EFE9", 2.8)
    t = .7
    for i, line in enumerate(CODE[lg][1]):
        s, dur = typed(sc, tokens(lg, line), CX0, CY0 + i * CP, CS, t, .022, T, delay, PANEL, caret="#F2EFE9")
        g += s
        t += dur + .14
    cmd, out = CODE[lg][2]
    g2 = text(4, AH - 4.3, cmd, "#CFCBC2", 2.6)
    k2 = fade_kf(sc, 8.6, 9.0, 13.2, 14.2, T)
    k = fade_kf(sc, 0, .35, 13.2, 14.2, T)
    base = 1 if slot == 0 else 0
    body += f'<g style="opacity:{base};{sc.anim(k, T, delay)}">{g}</g>'
    body += f'<g style="opacity:0;{sc.anim(k2, T, delay)}">{text(AW - 4, AH - 4.3, out, "#F2EFE9", 2.6, "end")}{g2}</g>'
sc.defs.append(f'<clipPath id="ecl"><rect x="0" y="5.2" width="{AW}" height="{AH - 5.2}"/></clipPath>')
screen = vface(MX + .2, MY + MD, MZ + MH - .2, f'<g clip-path="url(#ecl)">{body}</g>')
# soft glare across the glass
glare = vface(MX + .2, MY + MD, MZ + MH - .2, f'<polygon points="0,0 30,0 10,{AH} 0,{AH}" fill="#fff" opacity=".045"/>')
monitor = stand + panel + screen + glare

# ============ portrait monitor: file explorer + git ============
PX, PY, PW, PH = -1.2, 1.2, 3.3, 4.4
pstand = sc.box(-.4, .95, Z0, 1.7, 1.4, .12, top=TOP) + sc.box(.15, 1.0, Z0 + .12, .6, .2, 1.2, top=TOP)
ppanel = sc.box(PX, PY, Z0 + 1.32, PW, MD, PH, top=BEZEL_TOP, left="#0F100E", right=BEZEL_R)
pw, ph = 29, 40
pb = rect(0, 0, pw, ph, PANEL, .8) + rect(0, 0, pw, 5.2, BAR, 0) + text(3, 3.7, "EXPLORER", "#8C8A83", 2.6)
files = [("v src", 0), ("main.rs", 1), ("lib.rs", 1), ("chain.rs", 1), ("v tests", 0), ("sync.rs", 1), ("Cargo.toml", 0)]
sel = sc.kf("0%,19%{transform:translateY(0)}20%,39%{transform:translateY(3.6px)}40%,59%{transform:translateY(7.2px)}60%,79%{transform:translateY(10.8px)}80%,100%{transform:translateY(14.4px)}")
pb += rect(0, 7.8, pw, 3.6, "#262824", 0, extra=f'style="{sc.anim(sel, 12, 0, "steps(1,end)")}"')
for i, (nm, ind) in enumerate(files):
    pb += text(3 + ind * 3.6, 10.6 + i * 3.6, nm, "#CFCBC2" if ind == 0 and i in (0, 4, 6) else "#8C8A83", 2.7)
pb += rect(0, 33.5, pw, .5, "#2A2C28", 0) + text(3, 36.4, "GIT", "#8C8A83", 2.4)
pb += text(3, 39, "a1f3  fix sync", "#6E6D68", 2.4)
pscreen = vface(PX + .2, PY + MD, Z0 + 1.32 + PH - .2, pb)
portrait = pstand + ppanel + pscreen

# ============ tower PC ============
TX, TY, TW, TD, TH = 12.8, .4, 1.9, 2.5, 3.9
tower = sc.box(TX, TY, Z0, TW, TD, TH, top="#F6FAFB", left="#C9CBD1", right="#DCDEE3")
tf = rect(0, 0, 19, 39, "#E9EBEE", .6)
tf += rect(2, 3, 15, 3.2, "#CFD2D8", .5) + rect(2, 7.6, 15, 3.2, "#CFD2D8", .5) + rect(3, 4.2, 6, .8, DARK, .3)
for i in range(6):
    tf += rect(2, 14 + i * 2.2, 15, .8, LIGHT, .3)
tf += circ(9.5, 30, 2.4, PALE, DARK, .5) + circ(9.5, 30, .9, DARK)
tf += circ(14.6, 6.6 + 3.7, .9, INK, extra=f'style="{blink(sc, 1.3, .2, .15)}"') + circ(14.6, 4.4, .9, DARK, extra=f'style="{blink(sc, 2.1, 1.1, .2)}"')
tf += circ(5, 36.6, .8, INK, extra=f'style="{blink(sc, .8, .5, .1)}"') + circ(8, 36.6, .8, DARK, extra=f'style="{blink(sc, 1.7, .9, .2)}"') + circ(11, 36.6, .8, DARK, extra=f'style="{blink(sc, 2.6, .1, .2)}"')
tower += vface(TX, TY + TD, Z0 + TH, tf)
tv = "".join(rect(3, 4 + i * 2.6, 19, .9, LIGHT, .3) for i in range(12))
tower += vface(TX + TW, TY, Z0 + TH, tv, "r")

# ============ keyboard, mouse ============
KX, KY, KW_, KD, KH = 3.7, 3.4, 6.3, 2.2, .16
kb = sc.box(KX, KY, Z0, KW_, KD, KH, top="#E6E8EB", left=SIDE_L, right=SIDE_R)
keys, flashes = "", ""
KS, KP = 3.5, 4.0
rows = [(14, 0), (14, 0), (13, 2.0), (13, 3.0)]
for r, (n, off) in enumerate(rows):
    for c in range(n):
        kx, ky = 3 + off + c * KP, 2.4 + r * KP
        keys += rect(kx, ky, KS, KS, "#FFFFFF", .7, extra=f'stroke="{EDGE}" stroke-width=".35"')
        if rnd.random() < .34:
            flashes += rect(kx, ky, KS, KS, INK, .7, extra=f'style="{pulse(rnd.uniform(1.6, 3.8), rnd.uniform(0, 4), 0, .85, rnd.choice((8, 12)))}"')
keys += rect(3 + 12.6, 2.4 + 4 * KP, 22, KS, "#FFFFFF", .7, extra=f'stroke="{EDGE}" stroke-width=".35"')
flashes += rect(3 + 12.6, 2.4 + 4 * KP, 22, KS, INK, .7, extra=f'style="{pulse(2.3, .4, 0, .85, 9)}"')
kb += sc.hplane(KX, KY, Z0 + KH, keys + flashes)
pad = sc.box(10.6, 3.85, Z0, 2.5, 2.3, .05, top="#D9DBE0", left=SIDE_L, right=SIDE_R, sw=.5)
mouse = sc.box(11.6, 4.5, Z0 + .05, .8, 1.15, .2, top=TOP) + sc.hplane(11.6, 4.5, Z0 + .25, rect(0, 0, 8, 11.5, "none", 2, extra=f'stroke="{LIGHT}" stroke-width=".4"') + f'<path d="M0 4.6H8M4 0V4.6" stroke="{LIGHT}" stroke-width=".4"/>')

# ============ mug with steam ============
mx, my = sc.P(1.3, 5.4, Z0)
R = .42
rx, ry, hh = 1.2247 * R * sc.U, .7071 * R * sc.U, .62 * sc.U
mug = (f'<ellipse cx="{mx + 9:.1f}" cy="{my + 7:.1f}" rx="{rx + 3:.1f}" ry="{ry + 1:.1f}" fill="#E3E4E8" opacity=".8"/>'
       f'<path d="M{mx - rx:.1f} {my - hh:.1f}V{my:.1f}A{rx:.1f} {ry:.1f} 0 0 0 {mx + rx:.1f} {my:.1f}V{my - hh:.1f}Z" fill="{SIDE_R}" stroke="{EDGE}" stroke-width=".8"/>'
       f'<path d="M{mx + rx:.1f} {my - hh * .72:.1f}q{rx * .8:.1f} 2 0 {hh * .5:.1f}" fill="none" stroke="{EDGE}" stroke-width="3"/>'
       f'<ellipse cx="{mx:.1f}" cy="{my - hh:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{TOP}" stroke="{EDGE}" stroke-width=".8"/>'
       f'<ellipse cx="{mx:.1f}" cy="{my - hh:.1f}" rx="{rx * .82:.1f}" ry="{ry * .82:.1f}" fill="{DARK}"/>')
for i in range(3):
    dx = 6 if i % 2 else -6
    k = sc.kf(f"0%{{opacity:0;transform:translate(0,0)}}30%{{opacity:.6}}100%{{opacity:0;transform:translate({dx}px,-40px)}}")
    sx = mx + (i - 1) * 8
    mug += f'<path d="M{sx:.1f} {my - hh - 6:.1f}q4 -6 0 -12t0 -12" fill="none" stroke="{MID}" stroke-width="1.6" stroke-linecap="round" style="opacity:0;{sc.anim(k, 3.2, -i * 1.05)}"/>'

# ============ cables with flowing data ============
def cable(pts, dur, z=Z0 + .02):
    ps = [sc.P(x, y, z) for x, y in pts]
    d = "M" + " L".join(f"{p[0]:.1f} {p[1]:.1f}" for p in ps)
    k = sc.kf("to{stroke-dashoffset:-18}")
    return (f'<path d="{d}" fill="none" stroke="{DARK}" stroke-width="1.3" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 17" style="{sc.anim(k, dur)}"/>')
cables = cable([(6.9, 1.0), (6.9, .1), (13.6, .1), (13.6, .5)], 1.5)
cables += cable([(0.5, 1.0), (0.5, .2), (-.6, .2), (-.6, -.1)], 1.9)
cables += cable([(6.8, 3.4), (6.8, 2.4)], 1.2, Z0 + .17)

# ============ faint grid ============
deco = ""
for i in range(-6, 22, 2):
    for a, b in ((sc.P(i, -9), sc.P(i, 14)), (sc.P(-6, i - 6), sc.P(22, i - 6))):
        deco += f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}"/>'
deco = f'<g stroke="{INK}" stroke-opacity=".05">{deco}</g>'

scene = deco + desk + cables + portrait + monitor + tower + kb + pad + mouse + mug
svg = sc.svg(scene, "A developer workstation with a monitor typing C++, Rust, Go and Python")
(OUT / "area-1.svg").write_text(svg)
print("area-1.svg", len(svg))
