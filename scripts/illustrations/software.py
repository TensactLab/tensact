"""area-1: Software. A developer workstation: wide monitor typing C++, Rust, Go and Python, a portrait file explorer,
a keyboard whose keys light as they are pressed, a mouse, a tower PC with blinking LEDs, flowing cables and a mug."""
import re, random
from lib import *

sc = Scene(U=44, cx=659, cy=325)
rnd = random.Random(11)
PANEL, BAR, STRIP, GUTTER = "#121311", "#0B0C0B", "#191B18", "#171916"
BEZEL_TOP, BEZEL_R = "#2B2D29", "#1B1D1A"
Z0 = .35            # desk surface height
SLOT, T = 20.0, 80.0

CODE = {
    "cpp": ("main.cpp", "C++", ["#include <vector>", "#include <numeric>", "", "// fold a vector into one value", "template <class T>", "T sum(const vector<T>& v) {", "    T acc{};", "    for (auto& x : v) acc += x;", "    return acc;", "}", "", "int main() {", "    vector<int> v{1, 2, 3};", "    return sum(v) - 6;", "}"],
            [("cmd", "$ g++ -O2 main.cpp"), ("out", "build ok  0.4s"), ("cmd", "$ ./a.out"), ("out", "exit 0")]),
    "rust": ("main.rs", "Rust", ["use std::collections::HashMap;", "", "fn main() {", "    let mut m = HashMap::new();", '    m.insert("block", 42u64);', "", "    // total of all values", "    let s: u64 = m.values().sum();", "    assert_eq!(s, 42);", '    println!("block = {s}");', "}"],
             [("cmd", "$ cargo run"), ("out", "Compiling core v0.1"), ("out", "Finished dev 0.6s"), ("out", "Running `core`"), ("out", "block = 42")]),
    "go": ("main.go", "Go", ["package main", "", 'import "fmt"', "", "func worker(jobs <-chan int) {", "    for j := range jobs {", '        fmt.Println("job", j)', "    }", "}", "", "func main() {", "    jobs := make(chan int, 3)", "    go worker(jobs)", "    for i := 1; i <= 3; i++ {", "        jobs <- i", "    }", "    close(jobs)", "}"],
           [("cmd", "$ go run ."), ("out", "job 1"), ("out", "job 2"), ("out", "job 3")]),
    "py": ("main.py", "Python", ["from dataclasses import dataclass", "", "@dataclass", "class Block:", "    height: int", "    prev: str", "", "def verify(c: list) -> bool:", "    return all(", "        b.prev == a.hash", "        for a, b in zip(c, c[1:])", "    )", "", 'print("chain ok:", verify([]))'],
           [("cmd", "$ python3 main.py"), ("out", "chain ok: True")]),
}
KW = {
    "cpp": "include template class const auto for return",
    "rust": "use fn let mut for in if else",
    "go": "package import func for range go chan return make",
    "py": "from import class def return all for in if else",
}
TYPES = set("vector int u64 HashMap T string list bool Block fmt std chan numeric dataclass".split())
TOK = re.compile(r'(@\w+|"[^"]*"|\'[^\']*\'|\d+\w*|[A-Za-z_]\w*|\s+|.)')

def colour(lang, tok, nxt):
    if tok.isspace(): return "#2A2C28"
    if tok in KW[lang].split() or tok.startswith("@"): return "#F2EFE9"
    if tok[0] in "\"'": return "#A8A59C"
    if tok[0].isdigit(): return "#D9D5CC"
    if tok in TYPES: return "#E3DFD6"
    if tok[0].isalpha() or tok[0] == "_": return "#CFCBC2" if nxt.startswith("(") else "#8C8A83"
    return "#6E6D68"

def tokens(lang, line):
    if re.match(r"\s*//", line): return [(line, "#5E605B")]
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
DX0, DY0, DW, DD, DH = -2.6, -.6, 19.0, 7.6, Z0
desk = sc.slab(DX0, DY0, DW, DD, DH, top="#F1F2F4", left="#BDBFC5", right="#D4D6DC")

# ============ main monitor: an IDE (10 wide, 5.6 tall; screen 96 x 52 local units) ============
MX, MY, MW, MD, MZ, MH = 2.5, 1.2, 10.0, .26, 1.6, 5.6
stand = sc.box(6.3, .95, Z0, 2.4, 1.5, .12, top=TOP) + sc.box(7.2, 1.0, Z0 + .12, .6, .2, 1.15, top=TOP)
panel = sc.box(MX, MY, MZ, MW, MD, MH, top=BEZEL_TOP, left="#0F100E", right=BEZEL_R)
AW, AH = 96, 52
TB, AB, SBW, EX, TABH, CRUMB, STAT = 5.5, 5.5, 18.5, 24, 5, 4, 5.5      # title bar, activity bar, sidebar width, editor x, tab row, breadcrumb, status bar
CODE_TOP, CODE_BOT = TB + TABH + CRUMB, AH - STAT                        # 14.5 .. 46.5
CS, CP, VIS = 2.7, 3.9, 8                                                 # code size, line pitch, visible lines
CY0, CX0, GUT = CODE_TOP + 3.1, EX + 9, EX + 6.6
langs = list(CODE)
body = rect(0, 0, AW, AH, PANEL, .8)
# title bar
body += rect(0, 0, AW, TB, BAR, 0) + window_dots(4, 2.7, 1.1) + rect(30, 1, 36, 3.5, "#1B1D1A", 1) + text(48, 3.4, "tensact-core", "#6E6D68", 2.4, "middle")
# activity bar
body += rect(0, TB, AB, AH - TB - STAT, "#0E0F0D", 0) + rect(0, TB + 1.5, .6, 4, "#F2EFE9", 0)
body += rect(1.9, TB + 2, 1.8, 2.6, "none", .3, extra='stroke="#CFCBC2" stroke-width=".35"') + circ(2.8, TB + 9, 1.1, "none", "#6E6D68", .35)
body += circ(1.9, TB + 14.6, .5, "#6E6D68") + circ(3.7, TB + 14.6, .5, "#6E6D68") + circ(2.8, TB + 17, .5, "#6E6D68") + f'<path d="M1.9 {TB + 14.9}V{TB + 16.6}M3.7 {TB + 15.1}Q3.7 {TB + 16.6} 2.8 {TB + 16.6}" stroke="#6E6D68" stroke-width=".3" fill="none"/>'
body += rect(1.7, TB + 20.4, 2.2, 2.2, "none", .3, extra='stroke="#6E6D68" stroke-width=".35"') + rect(2.4, TB + 21.1, 2.2, 2.2, "none", .3, extra='stroke="#6E6D68" stroke-width=".35"')
# sidebar (file tree; the highlighted file follows the language being typed)
SX0 = AB
body += rect(SX0, TB, SBW, AH - TB - STAT, "#141512", 0) + text(SX0 + 2, TB + 3.4, "EXPLORER", "#6E6D68", 2.1)
tree = [("v core", 0), ("main.cpp", 1), ("main.rs", 1), ("main.go", 1), ("main.py", 1), ("Makefile", 1), ("README.md", 1), ("> tests", 0), ("Cargo.toml", 0)]
TP, TY0 = 3.5, TB + 7.6
sel = sc.kf("".join(f"{i * 100 / 4:g}%,{(i + 1) * 100 / 4 - .01:.2f}%{{transform:translateY({i * TP}px)}}" for i in range(4)) + f"100%{{transform:translateY({3 * TP}px)}}")
body += rect(SX0, TY0 + TP - 2.5, SBW, 3.2, "#252723", 0, extra=f'style="{sc.anim(sel, T, 0, "steps(1,end)")}"') + rect(SX0, TY0 + TP - 2.5, .5, 3.2, "#CFCBC2", 0, extra=f'style="{sc.anim(sel, T, 0, "steps(1,end)")}"')
for i, (nm, ind) in enumerate(tree):
    body += text(SX0 + 2 + ind * 3, TY0 + i * TP, nm, "#CFCBC2" if ind == 0 and i < 1 else "#8C8A83", 2.3)
# editor chrome: tabs, breadcrumb, gutter, minimap, status bar
body += rect(EX, TB, AW - EX, TABH, STRIP, 0) + rect(EX, TB + TABH, AW - EX, CRUMB, PANEL, 0) + rect(EX, CODE_TOP, 7.5, CODE_BOT - CODE_TOP, GUTTER, 0)
for i, lg in enumerate(langs):
    tx = EX + 1 + i * 17.4
    body += rect(tx, TB + .4, 16.8, TABH - .4, "#1F211E", .8) + text(tx + 2.4, TB + 3.4, CODE[lg][0], "#6E6D68", 2.4)
MMX = AW - 7
body += rect(MMX, CODE_TOP, 7, CODE_BOT - CODE_TOP, "#10110F", 0)
for r in range(13):
    w = 1.2 + ((r * 7) % 5) * .9
    body += rect(MMX + 1.2 + (0 if r % 4 else 1.2), CODE_TOP + 1.5 + r * 2.3, w, .7, "#2E302C", .2)
body += rect(MMX, CODE_TOP, 7, 17.5, "#fff", 0, extra='opacity=".05"')
body += rect(0, AH - STAT, AW, STAT, "#1C1E1B", 0) + rect(0, AH - STAT, AB + 13, STAT, "#262824", 0) + text(2.4, AH - 1.9, "git: main   0 errors  0 warnings", "#8C8A83", 2.2)
body += text(AW - 3, AH - 1.9, "UTF-8   LF   Spaces: 4", "#6E6D68", 2.2, "end")

TIM = {}   # seconds at which each language's code is finished typing (terminal starts after this)
for slot, lg in enumerate(langs):
    delay = slot * SLOT
    fname, label, lines, _ = CODE[lg]
    tx = EX + 1 + slot * 17.4
    chrome = rect(tx, TB + .4, 16.8, TABH - .4, PANEL, .8) + rect(tx, TB + .4, 16.8, .6, "#F2EFE9", 0) + text(tx + 2.4, TB + 3.4, fname, "#F2EFE9", 2.4)
    chrome += text(EX + 2, TB + TABH + 2.8, f"core  >  {fname}", "#6E6D68", 2.2)
    chrome += text(AW - 37, AH - 1.9, label, "#CFCBC2", 2.2, "end")
    code = ""
    t, events = .7, []
    for i, line in enumerate(lines):
        code += text(EX + 6, CY0 + i * CP, str(i + 1), "#4A4C47", 2.5, "end")
        s_, dur = typed(sc, tokens(lg, line), CX0, CY0 + i * CP, CS, t, .02, T, delay, PANEL, caret="#F2EFE9")
        code += s_
        if i >= VIS: events.append((t, (i - VIS + 1) * CP))
        t += dur + .14
    TIM[lg] = t
    frames, cur = "", 0.0
    for te, off in events:
        frames += f"{(te - .05) / T * 100:.3f}%{{transform:translateY({-cur:.2f}px)}}{(te + .25) / T * 100:.3f}%{{transform:translateY({-off:.2f}px)}}"
        cur = off
    kscroll = sc.kf(f"0%{{transform:translateY(0px)}}{frames}100%{{transform:translateY({-cur:.2f}px)}}")
    kf = fade_kf(sc, 0, .35, 18.4, 19.4, T)
    base = 1 if slot == 0 else 0
    inner = f'<g clip-path="url(#ecl)"><g style="{sc.anim(kscroll, T, delay)}">{code}</g></g>'
    body += f'<g style="opacity:{base};{sc.anim(kf, T, delay)}">{chrome}{inner}</g>'
sc.defs.append(f'<clipPath id="ecl"><rect x="{EX}" y="{CODE_TOP}" width="{AW - EX - 7}" height="{CODE_BOT - CODE_TOP}"/></clipPath>')
screen = vface(MX + .2, MY + MD, MZ + MH - .2, body)
glare = vface(MX + .2, MY + MD, MZ + MH - .2, f'<polygon points="0,0 34,0 12,{AH} 0,{AH}" fill="#fff" opacity=".04"/>')
monitor = stand + panel + screen + glare

# ============ portrait monitor: terminal that runs the finished program ============
PX, PY, PW, PH = -1.6, 1.2, 3.9, 4.6
pstand = sc.box(-.5, .95, Z0, 1.7, 1.4, .12, top=TOP) + sc.box(.05, 1.0, Z0 + .12, .6, .2, 1.2, top=TOP)
ppanel = sc.box(PX, PY, Z0 + 1.32, PW, MD, PH, top=BEZEL_TOP, left="#0F100E", right=BEZEL_R)
pw, ph = 35, 42
TPANEL = "#0E0F0D"
pb = rect(0, 0, pw, ph, TPANEL, .8) + rect(0, 0, pw, 5, BAR, 0) + window_dots(3.6, 2.5, 1)
pb += rect(11, 0.5, 9, 4.5, TPANEL, 0.6) + rect(11, .5, 9, .5, "#F2EFE9", 0) + text(12.4, 3.5, "zsh", "#CFCBC2", 2.3) + text(23, 3.5, "output", "#4A4C47", 2.3)
pb += rect(0, ph - 3.6, pw, 3.6, "#1C1E1B", 0) + text(2, ph - 1.2, "running", "#6E6D68", 2.1)
pb += circ(pw - 3, ph - 1.9, .8, "#CFCBC2", extra=f'style="{blink(sc, 1.2, 0, .2)}"')
RP, RY0, TS = 3.6, 10.2, 2.5
for slot, lg in enumerate(langs):
    delay = slot * SLOT
    steps = CODE[lg][3]
    g = text(2, 7.8, "~/core", "#4A4C47", 2.2)
    t, row = TIM[lg] + .5, 0
    for kind, txt in steps:
        y = RY0 + 2.4 + row * RP
        if kind == "cmd":
            s_, dur = typed(sc, [(txt, "#F2EFE9")], 2, y, TS, t, .05, T, delay, TPANEL, caret="#F2EFE9")
            g += s_
            t += dur + .45
        else:
            ko = fade_kf(sc, t, t + .05, 18.4, 19.4, T)
            g += f'<g style="opacity:0;{sc.anim(ko, T, delay)}">{text(2, y, txt, "#8C8A83", TS)}</g>'
            t += .4
        row += 1
    kp = fade_kf(sc, t, t + .05, 18.4, 19.4, T)
    y = RY0 + 2.4 + row * RP
    g += f'<g style="opacity:0;{sc.anim(kp, T, delay)}">{text(2, y, "$", "#CFCBC2", TS)}{rect(5, y - 2.2, 1.4, 2.8, "#CFCBC2", 0, extra=f"style=\"{blink(sc, 1.0, 0, .1)}\"")}</g>'
    kf = fade_kf(sc, 0, .35, 18.4, 19.4, T)
    base = 1 if slot == 0 else 0
    pb += f'<g style="opacity:{base};{sc.anim(kf, T, delay)}">{g}</g>'
pscreen = vface(PX + .2, PY + MD, Z0 + 1.32 + PH - .2, pb)
portrait = pstand + ppanel + pscreen

# ============ tower PC ============
TX, TY, TW, TD, TH = 14.0, .4, 1.9, 2.5, 3.9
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
KX, KY, KW_, KD, KH = 4.3, 3.4, 6.3, 2.2, .16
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
pad = sc.box(11.3, 3.85, Z0, 2.5, 2.3, .05, top="#D9DBE0", left=SIDE_L, right=SIDE_R, sw=.5)
mouse = sc.box(12.3, 4.5, Z0 + .05, .8, 1.15, .2, top=TOP) + sc.hplane(12.3, 4.5, Z0 + .25, rect(0, 0, 8, 11.5, "none", 2, extra=f'stroke="{LIGHT}" stroke-width=".4"') + f'<path d="M0 4.6H8M4 0V4.6" stroke="{LIGHT}" stroke-width=".4"/>')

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
cables = cable([(7.5, 1.0), (7.5, .1), (14.8, .1), (14.8, .5)], 1.5)
cables += cable([(0.35, 1.0), (0.35, .2), (-.9, .2), (-.9, -.1)], 1.9)
cables += cable([(7.4, 3.4), (7.4, 2.4)], 1.2, Z0 + .17)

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
