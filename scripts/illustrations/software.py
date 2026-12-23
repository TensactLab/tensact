"""area-1: Software. A large isometric code editor typing C++, Rust, Go and Python in turn (cropped and faded)."""
import re
from lib import *

sc = Scene(U=60, cx=700, cy=190)
PANEL, BAR, STRIP, GUTTER = "#121311", "#0B0C0B", "#191B18", "#171916"   # brand ink editor
SLOT, T = 15.0, 60.0
CODE = {
    "cpp": ("main.cpp", """#include <vector>

template <typename T>
T sum(const std::vector<T>& v) {
    T acc{};
    for (const auto& x : v) acc += x;
    return acc;
}

int main() {
    std::vector<int> n{1, 2, 3};
    return sum(n);
}""", ["$ g++ -O2 main.cpp && ./a.out", "6"]),
    "rust": ("main.rs", """use std::collections::HashMap;

fn main() {
    let mut map = HashMap::new();
    map.insert("block", 42u64);
    for (k, v) in &map {
        println!("{k}: {v}");
    }
    let sum: u64 = map.values().sum();
    assert_eq!(sum, 42);
}""", ["$ cargo run --release", "block: 42"]),
    "go": ("main.go", """package main

func worker(id int, jobs <-chan int) {
    for j := range jobs {
        println("worker", id, j)
    }
}

func main() {
    jobs := make(chan int, 8)
    go worker(1, jobs)
}""", ["$ go run .", "worker 1 7"]),
    "py": ("main.py", """from dataclasses import dataclass

@dataclass
class Block:
    height: int
    prev: str

def verify(chain: list[Block]) -> bool:
    return all(
        b.prev == a.hash
        for a, b in zip(chain, chain[1:])
    )""", ["$ python3 main.py", "True"]),
}
KW = {
    "cpp": "include template typename const auto for return int void std struct class using static if else while",
    "rust": "use fn let mut for in if else match struct impl pub return u64 assert_eq println",
    "go": "package import func for range go chan make return var if else struct int string",
    "py": "from import class def return all zip for in if else list bool int str None True False dataclass",
}
TOK = re.compile(r'(#include|@\w+|"[^"]*"|<[^>\s]*>|\d+\w*|[A-Za-z_]\w*|\s+|.)')

def colour(lang, tok, nxt):
    if tok.isspace(): return "#2A2C28"
    if tok in KW[lang].split() or tok.startswith("#") or tok.startswith("@"): return "#F2EFE9"
    if tok[0] in "\"'": return "#A8A59C"
    if tok[0].isdigit(): return "#D9D5CC"
    if tok[0].isalpha() or tok[0] == "_": return "#CFCBC2" if nxt.startswith("(") else "#8C8A83"
    return "#6E6D68"

def tokens(lang, line):
    parts = TOK.findall(line)
    out = []
    for i, p in enumerate(parts):
        out.append((p, colour(lang, p, "".join(parts[i + 1:i + 2]))))
    return out

# ---------- editor panel (180 x 110 units) ----------
EW, ED, SIZE, PITCH, X0, Y0 = 152, 116, 4.6, 6.9, 26, 31
body = rect(0, 0, EW, ED, PANEL, 1.2) + rect(0, 0, EW, 9, BAR, 1.2) + window_dots(6, 4.5) + rect(0, 9, EW, 8, STRIP, 0) + rect(0, 17, 20, ED - 17, GUTTER, 0)
body += rect(0, ED - 6, EW, 6, BAR, 0) + rect(5, ED - 4.2, 14, 2.4, "#3A3D38") + rect(24, ED - 4.2, 10, 2.4, "#2A2C28") + rect(EW - 30, ED - 4.2, 24, 2.4, "#2A2C28")
langs = list(CODE)
for i, lg in enumerate(langs):
    tx = 22 + i * 32
    body += rect(tx, 9.6, 30, 7.4, "#1F211E", 1) + text(tx + 3.5, 14.8, CODE[lg][0], "#8C8A83", 3.6)
for i in range(1, 13):
    body += text(16, Y0 + (i - 1) * PITCH, str(i), "#4A4C47", 3.6, "end")
base_hidden = ""
for slot, lg in enumerate(langs):
    delay = slot * SLOT
    g = ""
    # active tab
    tx = 22 + slot * 32
    g += rect(tx, 9.6, 30, 7.4, PANEL, 1) + rect(tx, 9.6, 30, .9, "#F2EFE9", 0) + text(tx + 3.5, 14.8, CODE[lg][0], "#F2EFE9", 3.6)
    t = 0.7
    for i, line in enumerate(CODE[lg][1].split("\n")):
        s, dur = typed(sc, tokens(lg, line), X0, Y0 + i * PITCH, SIZE, t, 0.02, T, delay, PANEL, caret="#F2EFE9")
        g += s
        t += dur + 0.14
    k = fade_kf(sc, 0, .35, 13.2, 14.2, T)
    base = 1 if slot == 0 else 0
    body += f'<g clip-path="url(#ecl)" style="opacity:{base};{sc.anim(k, T, delay)}">{g}</g>'
sc.defs.append(f'<clipPath id="ecl"><rect x="20" y="17" width="{EW - 20}" height="{ED - 23}"/></clipPath>')
editor = sc.slab(0, 0, EW / 10, ED / 10, .2, top=PANEL, left="#0B0C0B", right="#1A1C19") + sc.hplane(0, 0, .2, body)

# ---------- terminal (7 x 4) ----------
tw, td = 70, 40
term = rect(0, 0, tw, td, DARKPANEL, 1.2) + window_dots(5, 4.2, 1.2)
for slot, lg in enumerate(langs):
    cmd, out = CODE[lg][2]
    g = text(5, 14, cmd, "#E3E4E8", 3.6) + text(5, 21, out, MID, 3.6) + text(5, 28, "$", "#E3E4E8", 3.6)
    k = fade_kf(sc, 9.4, 9.8, 13.2, 14.2, T)
    term += f'<g style="opacity:{1 if slot == 0 else 0};{sc.anim(k, T, slot * SLOT)}">{g}</g>'
terminal = sc.slab(0.8, -6.6, 7, 4, .16) + sc.hplane(0.8, -6.6, .16, term)

# ---------- faint decoration ----------
deco = ""
for i in range(-4, 24, 2):
    for a, b in ((sc.P(i, -9), sc.P(i, 14)), (sc.P(-4, i - 5), sc.P(24, i - 5))):
        deco += f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}"/>'
deco = f'<g stroke="{INK}" stroke-opacity=".05">{deco}</g>'
a, b, c = sc.P(10.9, -4.4), sc.P(10.9, -1.2), sc.P(10.9, 0)
trace = f'<polyline points="{sc.pts([sc.P(9, -2.4), sc.P(9, -.6)])}" fill="none" stroke="{DARK}" stroke-width="1.2"/>' + f'<circle cx="{sc.P(9, -2.4)[0]:.0f}" cy="{sc.P(9, -2.4)[1]:.0f}" r="4" fill="{DARK}"/>'

svg = sc.svg(deco + terminal + editor, "Isometric code editor typing C++, Rust, Go and Python",
             mask={"v0": .6, "v1": .98, "h0": .03, "h1": .9})
(OUT / "area-1.svg").write_text(svg)
print("area-1.svg", len(svg))
