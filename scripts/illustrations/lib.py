"""Shared helpers for the animated isometric illustrations (greys + black, transparent background)."""
import math, pathlib

import re
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "public/images/illustrations"
W, H = 1600, 900
TOP, SIDE_L, SIDE_R, EDGE = "#F6FAFB", "#BDBFC5", "#D4D6DC", "#B3B6BD"
INK, DARK, MID, LIGHT, PALE = "#101110", "#70747A", "#A9ACB3", "#C7CAD0", "#EBEDEF"
DARKPANEL = "#1A1C19"
MONO = "Menlo, Consolas, 'DejaVu Sans Mono', ui-monospace, monospace"
CWR = 0.6  # monospace advance as a fraction of font size


class Scene:
    def __init__(self, U=56, cx=800, cy=470):
        self.U, self.cx, self.cy = U, cx, cy
        self.C = math.cos(math.pi / 6)
        self.css, self.defs, self.n = [], [], 0

    # ---- projection ----
    def P(self, x, y, z=0):
        return self.cx + (x - y) * self.C * self.U, self.cy + (x + y) * 0.5 * self.U - z * self.U

    @staticmethod
    def pts(ps):
        return " ".join(f"{a:.1f},{b:.1f}" for a, b in ps)

    # ---- css animation plumbing ----
    def kf(self, body):
        self.n += 1
        name = f"k{self.n}"
        self.css.append(f"@keyframes {name}{{{body}}}")
        return name

    @staticmethod
    def anim(name, dur, delay=0, timing="linear", iters="infinite"):
        return f"animation:{name} {dur}s {timing} {delay}s {iters} both"

    # ---- solids ----
    def slab(self, x, y, w, d, h=0.16, top=TOP, shadow=True, left=SIDE_L, right=SIDE_R, sw=0.8):
        P = self.P
        t = [P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)]
        l = [P(x, y + d, 0), P(x + w, y + d, 0), P(x + w, y + d, h), P(x, y + d, h)]
        r = [P(x + w, y, 0), P(x + w, y + d, 0), P(x + w, y + d, h), P(x + w, y, h)]
        f = lambda q, c: f'<polygon points="{self.pts(q)}" fill="{c}" stroke="{EDGE}" stroke-width="{sw}" stroke-linejoin="round"/>'
        s = ""
        if shadow:
            sh = [P(x + .35, y + .35, 0), P(x + w + .35, y + .35, 0), P(x + w + .35, y + d + .35, 0), P(x + .35, y + d + .35, 0)]
            s += f'<polygon points="{self.pts(sh)}" fill="#E3E4E8" opacity=".8"/>'
        return s + f(l, left) + f(r, right) + f(t, top)

    def hplane(self, x, y, z, inner, k=None, extra=""):
        """Group for flat content lying on the iso ground plane; local units = k grid units (default 0.1)."""
        ox, oy = self.P(x, y, z)
        k = k or self.U / 10
        C = self.C
        return f'<g transform="matrix({C * k:.4f} {.5 * k:.4f} {-C * k:.4f} {.5 * k:.4f} {ox:.1f} {oy:.1f})" {extra}>{inner}</g>'

    def vplane(self, face, x, y, z, inner, k=None):
        """Content on a vertical face. face='r' (+x face, runs along y) or 'l' (+y face, runs along x)."""
        ox, oy = self.P(x, y, z)
        k = k or self.U / 10
        C = self.C
        if face == "r":
            m = (-C * k, .5 * k, 0, -k)
        else:
            m = (C * k, .5 * k, 0, -k)
        return f'<g transform="matrix({m[0]:.4f} {m[1]:.4f} {m[2]:.4f} {m[3]:.4f} {ox:.1f} {oy:.1f})">{inner}</g>'

    def box(self, x, y, z, w, d, h, top=TOP, left=SIDE_L, right=SIDE_R, sw=0.8):
        P = self.P
        t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)]
        l = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)]
        r = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)]
        f = lambda q, c: f'<polygon points="{self.pts(q)}" fill="{c}" stroke="{EDGE}" stroke-width="{sw}" stroke-linejoin="round"/>'
        return f(l, left) + f(r, right) + f(t, top)

    # ---- document ----
    def svg(self, body, label, mask=None):
        reduced = ".so{display:none}@media (prefers-reduced-motion: reduce){*{animation:none!important}.mv{display:none}.so{display:inline}}"
        style = "".join(self.css) + reduced
        defs = "".join(self.defs)
        inner = body
        if mask:
            inner = f'<g mask="url(#mv)"><g mask="url(#mh)">{body}</g></g>'
            m = mask
            defs += (
                f'<linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="{m.get("t", 1)}"/><stop offset="{m["v0"]}" stop-color="#fff"/><stop offset="{m["v1"]}" stop-color="#000"/></linearGradient>'
                f'<linearGradient id="gh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="{m["h0"]}" stop-color="#fff"/><stop offset="{m["h1"]}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'
                f'<mask id="mv" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="url(#gv)"/></mask>'
                f'<mask id="mh" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="url(#gh)"/></mask>'
            )
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{label}">'
                f'<defs>{defs}</defs><style>{style}</style>{inner}</svg>')


def rect(x, y, w, h, fill, rx=0.5, extra=""):
    return f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" rx="{rx}" fill="{fill}" {extra}/>'


def circ(x, y, r, fill, stroke="none", sw=0.5, extra=""):
    return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'


_BARE_AMP = re.compile(r"&(?!(?:amp|lt|gt|quot|apos|#\d+);)")


def text(x, y, s, fill, size=3.4, anchor="start", extra=""):
    s = _BARE_AMP.sub("&amp;", s)  # a bare "&" (e.g. "&&" in shell code) makes the whole SVG invalid XML
    return f'<text x="{x:.2f}" y="{y:.2f}" font-family="{MONO}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>'


def window_dots(ox=5, oy=4.5, r=1.4):
    return circ(ox, oy, r, DARK) + circ(ox + 5, oy, r, MID) + circ(ox + 10, oy, r, LIGHT)


def fade_kf(sc, t0, t1, t2, t3, cycle):
    """Opacity 0 -> 1 (t0..t1), hold, 1 -> 0 (t2..t3) inside a cycle of `cycle` seconds."""
    p = lambda t: f"{t / cycle * 100:.3f}%"
    return sc.kf(f"0%,{p(t0)}{{opacity:0}}{p(t1)},{p(t2)}{{opacity:1}}{p(t3)},100%{{opacity:0}}")


def typed(sc, tokens, x, y, size, t_start, per_char, cycle, delay, cover, caret=INK):
    """A line of coloured monospace tokens typed in with a stepped reveal. Returns (svg, seconds_taken)."""
    cw = size * CWR
    n = sum(len(t) for t, _ in tokens)
    if n == 0:
        return "", 0
    out, cx = "", x
    for t, col in tokens:
        if t.strip():
            lead = len(t) - len(t.lstrip())
            body = t.strip()
            out += text(cx + lead * cw, y, body.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"), col, size,
                        extra=f'textLength="{len(body) * cw:.2f}" lengthAdjust="spacingAndGlyphs"')
        cx += len(t) * cw
    dur = n * per_char
    p = lambda t: f"{t / cycle * 100:.3f}%"
    wd = n * cw
    k1 = sc.kf(f"0%,{p(t_start)}{{transform:scaleX(1)}}{p(t_start + dur)},100%{{transform:scaleX(0)}}")
    k2 = sc.kf(f"0%,{p(t_start)}{{opacity:0;transform:translateX(0)}}{p(t_start + .001)}{{opacity:1;transform:translateX(0)}}"
               f"{p(t_start + dur)}{{opacity:1;transform:translateX({wd:.2f}px)}}{p(t_start + dur + .001)},100%{{opacity:0;transform:translateX({wd:.2f}px)}}")
    cover_el = (f'<rect x="{x - .4:.2f}" y="{y - size * .92:.2f}" width="{wd + 1:.2f}" height="{size * 1.25:.2f}" fill="{cover}" '
                f'style="transform-box:fill-box;transform-origin:100% 50%;transform:scaleX(0);{sc.anim(k1, cycle, delay, f"steps({n},end)")}"/>')
    caret_el = (f'<rect x="{x:.2f}" y="{y - size * .88:.2f}" width="{size * .16:.2f}" height="{size * 1.1:.2f}" fill="{caret}" opacity="0" '
                f'style="{sc.anim(k2, cycle, delay, f"steps({n},end)")}"/>')
    return out + cover_el + caret_el, dur


def logo_inner():
    import re
    src = (ROOT / "public/images/brand/logo.svg").read_text()
    return re.search(r"<svg[^>]*>(.*)</svg>", src, re.S).group(1)


def iso_ellipse(sc, cx, cy, r, **attrs):
    """Ellipse for a circle of grid-radius r lying on the ground plane, centred on screen point (cx, cy)."""
    a = " ".join(f'{k.replace("_", "-")}="{v}"' for k, v in attrs.items())
    return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{1.2247 * r * sc.U:.1f}" ry="{.7071 * r * sc.U:.1f}" {a}/>'


def blink(sc, period, offset, lo=.15):
    k = sc.kf(f"0%,45%{{opacity:1}}50%,95%{{opacity:{lo}}}100%{{opacity:1}}")
    return sc.anim(k, period, -offset, "steps(1,end)")
