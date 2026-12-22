/**
 * ASCII scenes. Every scene is a pure function: (columns, rows, time) -> text. No dependencies, so the same code
 * draws the live banners in the browser and the static covers made by scripts/gen-ascii-covers.mjs.
 */
export type SceneName = "wave" | "cube" | "network" | "knot" | "neural" | "racks" | "atom";
export const SCENE_NAMES: SceneName[] = ["wave", "cube", "network", "knot", "neural", "racks", "atom"];

/** Light to dark. Index 0 is a blank. */
const RAMP = " .,:;-~=+*#%@";
/** A character cell is taller than it is wide (Geist Mono is 0.6em wide, rows are 1em tall). */
const ASPECT = 1 / 0.6;

interface Buf { cols: number; rows: number; lum: Float32Array; z: Float32Array; ch: (string | undefined)[] }
const mk = (cols: number, rows: number): Buf => ({ cols, rows, lum: new Float32Array(cols * rows), z: new Float32Array(cols * rows).fill(-1e9), ch: new Array(cols * rows) });

function plot(b: Buf, x: number, y: number, z: number, l: number, ch?: string) {
  const i = Math.round(x), j = Math.round(y);
  if (i < 0 || j < 0 || i >= b.cols || j >= b.rows) return;
  const k = j * b.cols + i;
  if (z < b.z[k]) return;
  b.z[k] = z; b.lum[k] = l; b.ch[k] = ch;
}

function out(b: Buf): string {
  const lines: string[] = [];
  for (let j = 0; j < b.rows; j++) {
    let s = "";
    for (let i = 0; i < b.cols; i++) {
      const k = j * b.cols + i;
      s += b.ch[k] ?? RAMP[Math.min(RAMP.length - 1, Math.floor(Math.max(0, b.lum[k]) * (RAMP.length - 1) + 0.0001))];
    }
    lines.push(s.replace(/\s+$/, ""));
  }
  return lines.join("\n");
}

type V = [number, number, number];
const rotXY = (p: V, ax: number, ay: number): V => {
  const [x, y, z] = p;
  const y1 = y * Math.cos(ax) - z * Math.sin(ax), z1 = y * Math.sin(ax) + z * Math.cos(ax);
  return [x * Math.cos(ay) + z1 * Math.sin(ay), y1, -x * Math.sin(ay) + z1 * Math.cos(ay)];
};
/** World to cell: orthographic with a touch of perspective. S is the size of one world unit in columns. */
function cam(b: Buf, k0 = 1) {
  const S = Math.min(b.cols * 0.42, b.rows * ASPECT * 0.44) * k0;
  return (p: V): [number, number, number] => {
    const k = 1 / (1 - p[2] * 0.12);
    return [b.cols / 2 + p[0] * S * k, b.rows / 2 - (p[1] * S * k) / ASPECT, p[2]];
  };
}
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function line(b: Buf, a: [number, number, number], c: [number, number, number], l: number, ch?: string) {
  const n = Math.max(2, Math.ceil(Math.hypot(c[0] - a[0], (c[1] - a[1]) * ASPECT)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    plot(b, a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t - 0.001, l, ch);
  }
}

// ---- wave: flowing ribbons -------------------------------------------------------------------------------------
function wave(cols: number, rows: number, t: number, seed = 0): string {
  const b = mk(cols, rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const u = i / cols, v = j / rows;
      const ph = v * 7.5 + 1.5 * Math.sin(u * 5.2 + t * 0.45 + seed) + 0.8 * Math.sin(u * 11 - t * 0.6 + seed * 2) + 0.35 * Math.sin(u * 23 + t * 0.9);
      const ridge = Math.pow(Math.abs(Math.sin(ph * Math.PI)), 1.5);
      const edge = Math.min(1, Math.min(v, 1 - v) * 7);
      b.lum[j * cols + i] = ridge * (0.25 + 0.75 * edge);
    }
  }
  return out(b);
}

// ---- cube: a shaded, textured cube with a smaller one inside ---------------------------------------------------
function cube(cols: number, rows: number, t: number): string {
  const b = mk(cols, rows), P = cam(b, 0.6);
  const L: V = [0.4, 0.55, 0.73];
  const face = (axis: number, sign: number, size: number, steps: number, tone: number, ch?: string) => {
    for (let a = 0; a <= steps; a++) {
      for (let c = 0; c <= steps; c++) {
        const u = (a / steps) * 2 - 1, w = (c / steps) * 2 - 1;
        const p: V = axis === 0 ? [sign, u, w] : axis === 1 ? [u, sign, w] : [u, w, sign];
        const n: V = axis === 0 ? [sign, 0, 0] : axis === 1 ? [0, sign, 0] : [0, 0, sign];
        const r = rotXY([p[0] * size, p[1] * size, p[2] * size], 0.62, t * 0.6 + 0.6);
        const rn = rotXY(n, 0.62, t * 0.6 + 0.6);
        const d = Math.max(0, rn[0] * L[0] + rn[1] * L[1] + rn[2] * L[2]);
        const edge = Math.abs(u) > 0.93 || Math.abs(w) > 0.93;
        const grid = a % 6 === 0 || c % 6 === 0;
        const [x, y, z] = P(r);
        plot(b, x, y, z, edge ? 1 : grid ? (0.35 + 0.55 * d) * tone : (0.04 + 0.3 * d) * tone, ch);
      }
    }
  };
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { face(ax, s, 1, 36, 1); }
  return out(b);
}

// ---- network: nodes on a sphere, linked to neighbours, with messages travelling along links ----------------------
function network(cols: number, rows: number, t: number): string {
  const b = mk(cols, rows), P = cam(b);
  const N = 30, nodes: V[] = [];
  for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; nodes.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  const R = nodes.map((p) => rotXY(p, 0.35, t * 0.35));
  // faint globe outline
  for (let a = 0; a < 160; a++) { const th = (a / 160) * Math.PI * 2; const [x, y] = P([Math.cos(th) * 1.02, Math.sin(th) * 1.02, 0]); plot(b, x, y, -5, 0.22, "."); }
  let e = 0;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const d = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1], nodes[i][2] - nodes[j][2]);
    if (d > 0.78) continue;
    const A = P(R[i]), B = P(R[j]);
    const depth = (A[2] + B[2]) / 2;
    line(b, A, B, 0.3 + 0.25 * (depth + 1) / 2, ":");
    const ph = (t * 0.35 + hash(e++)) % 1;
    plot(b, A[0] + (B[0] - A[0]) * ph, A[1] + (B[1] - A[1]) * ph, depth + 0.5, 1, "*");
  }
  R.forEach((p) => { const [x, y, z] = P(p); plot(b, x, y, z + 2, 1, "@"); plot(b, x - 1, y, z + 2, 0.7, "("); plot(b, x + 1, y, z + 2, 0.7, ")"); });
  return out(b);
}

// ---- knot: a (2,3) torus knot drawn as a thick ribbon ---------------------------------------------------------------
function knot(cols: number, rows: number, t: number): string {
  const b = mk(cols, rows), P = cam(b, 1.55);
  const STEPS = 1400;
  for (let i = 0; i < STEPS; i++) {
    const th = (i / STEPS) * Math.PI * 2, r = Math.cos(3 * th) + 2;
    const base: V = [r * Math.cos(2 * th) * 0.33, r * Math.sin(2 * th) * 0.33, -Math.sin(3 * th) * 0.33];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2, tube = 0.09;
      const p = rotXY([base[0] + tube * Math.cos(a) * Math.cos(2 * th), base[1] + tube * Math.cos(a) * Math.sin(2 * th), base[2] + tube * Math.sin(a)], 0.9, t * 0.5);
      const [x, y, z] = P(p);
      plot(b, x, y, z, 0.3 + 0.7 * Math.max(0, Math.min(1, (z + 1.1) / 2.2)) * (0.65 + 0.35 * Math.cos(a - t)));
    }
  }
  return out(b);
}

// ---- neural: layers of nodes joined by links, with signals running along them -----------------------------------
function neural(cols: number, rows: number, t: number): string {
  const b = mk(cols, rows), P = cam(b);
  const layers = [4, 7, 7, 4, 2];
  const pts: V[][] = layers.map((n, li) => Array.from({ length: n }, (_, i) => [(li / (layers.length - 1) - 0.5) * 2.6, ((i + 0.5) / n - 0.5) * 1.9 + Math.sin(t * 0.8 + li + i) * 0.03, 0] as V));
  let e = 0;
  for (let li = 0; li < layers.length - 1; li++) for (const A of pts[li]) for (const B of pts[li + 1]) {
    const a = P(A), c = P(B);
    line(b, a, c, 0.22, ".");
    const ph = (t * 0.4 + hash(e++)) % 1;
    if (hash(e * 3.7) > 0.35) plot(b, a[0] + (c[0] - a[0]) * ph, a[1] + (c[1] - a[1]) * ph, 1, 1, "*");
  }
  pts.flat().forEach((p, i) => { const [x, y] = P(p); const on = Math.sin(t * 2 + i) > -0.2; plot(b, x, y, 5, 1, on ? "@" : "O"); plot(b, x - 1, y, 5, 1, "("); plot(b, x + 1, y, 5, 1, ")"); });
  return out(b);
}

// ---- racks: three server racks, blinking lights, cables between them -------------------------------------------
function racks(cols: number, rows: number, t: number): string {
  const b = mk(cols, rows);
  const put = (x: number, y: number, s: string) => { for (let i = 0; i < s.length; i++) { const xx = x + i; if (xx >= 0 && xx < cols && y >= 0 && y < rows) b.ch[y * cols + xx] = s[i]; } };
  const rw = Math.max(16, Math.min(26, Math.floor(cols / 3.5))), gap = Math.max(4, Math.floor((cols - rw * 3) / 4));
  const h = rows - 1;
  for (let r = 0; r < 3; r++) {
    const x0 = gap + r * (rw + gap);
    put(x0, 0, "+" + "-".repeat(rw - 2) + "+");
    for (let y = 1; y < h; y++) {
      const unit = y % 2 === 1;
      let row = "|" + " ".repeat(rw - 2) + "|";
      if (unit && y < h - 1) {
        const led = hash(r * 97 + y * 13 + Math.floor(t * 1.5)) > 0.55 ? "*" : "o";
        const led2 = hash(r * 31 + y * 7 + Math.floor(t * 0.8)) > 0.7 ? "+" : ".";
        const body = "[" + "=".repeat(rw - 10) + "]";
        row = "| " + body + " " + led + led2 + "|";
      } else if (y === h - 1) row = "|" + "_".repeat(rw - 2) + "|";
      put(x0, y, row.slice(0, rw));
    }
    put(x0, h, "'" + "-".repeat(rw - 2) + "'");
    if (r < 2) { const yy = Math.floor(rows * 0.35) + r * 3; for (let x = x0 + rw; x < x0 + rw + gap; x++) put(x, yy, hash(x + t * 4) > 0.5 ? "~" : "="); }
  }
  return out(b);
}

// ---- atom: a shaded nucleus, tilted orbits, electrons ---------------------------------------------------------------
function atom(cols: number, rows: number, t: number): string {
  const b = mk(cols, rows), P = cam(b);
  const L: V = [0.4, 0.6, 0.7];
  for (let i = 0; i < 520; i++) {
    const y = 1 - (2 * (i + 0.5)) / 520, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    const n: V = [r * Math.cos(a), y, r * Math.sin(a)];
    const rn = rotXY(n, 0.4, t * 0.6);
    const [x, yy, z] = P(rotXY([n[0] * 0.32, n[1] * 0.32, n[2] * 0.32], 0.4, t * 0.6));
    plot(b, x, yy, z + 1, 0.25 + 0.75 * Math.max(0, rn[0] * L[0] + rn[1] * L[1] + rn[2] * L[2]));
  }
  for (let o = 0; o < 3; o++) {
    const tilt = (o * Math.PI) / 3;
    const at = (a: number): V => { const x = Math.cos(a) * 1.3, y = Math.sin(a) * 0.5; return rotXY([x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt), 0], 0.5, t * 0.25); };
    for (let k = 0; k < 220; k++) { const [x, y, z] = P(at((k / 220) * Math.PI * 2)); plot(b, x, y, z, 0.3, k % 2 ? "." : ":"); }
    const [ex, ey, ez] = P(at(t * (0.9 + o * 0.25) + o * 2));
    plot(b, ex, ey, ez + 3, 1, "@"); plot(b, ex - 1, ey, ez + 3, 0.8, "("); plot(b, ex + 1, ey, ez + 3, 0.8, ")");
  }
  return out(b);
}

/** Draws one frame. `seed` varies the wave. */
export function renderScene(name: SceneName, cols: number, rows: number, t: number, seed = 0): string {
  switch (name) {
    case "wave": return wave(cols, rows, t, seed);
    case "cube": return cube(cols, rows, t);
    case "network": return network(cols, rows, t);
    case "knot": return knot(cols, rows, t);
    case "neural": return neural(cols, rows, t);
    case "racks": return racks(cols, rows, t);
    case "atom": return atom(cols, rows, t);
  }
}
