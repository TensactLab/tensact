import { LAND, NIGERIA, WATER } from "./land";

export type Ring = [number, number][];
export const RAD = Math.PI / 180;

const parse = (s: string): Ring =>
  s.trim().split(/\s*,\s*/).map((p) => {
    const [a, b] = p.trim().split(/\s+/);
    return [parseFloat(a), parseFloat(b)] as [number, number];
  });

type Poly = { pts: Ring; minX: number; maxX: number; minY: number; maxY: number };
const poly = (pts: Ring): Poly => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { pts, minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
};

function inside(lon: number, lat: number, p: Poly): boolean {
  if (lon < p.minX || lon > p.maxX || lat < p.minY || lat > p.maxY) return false;
  let c = false;
  const r = p.pts;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Equal-area-ish jittered grid. Output triplets: sin(lat), cos(lat), lon in radians. */
function stipple(test: (lon: number, lat: number) => boolean, b: [number, number, number, number], step: number, seed: number): Float32Array {
  const rnd = rng(seed), out: number[] = [];
  for (let lat = b[2]; lat <= b[3]; lat += step) {
    const ls = step / Math.max(Math.cos(lat * RAD), 0.2);
    for (let lon = b[0]; lon <= b[1]; lon += ls) {
      const la = lat + (rnd() - 0.5) * step * 0.8, lo = lon + (rnd() - 0.5) * ls * 0.8;
      if (test(lo, la)) out.push(Math.sin(la * RAD), Math.cos(la * RAD), lo * RAD);
    }
  }
  return new Float32Array(out);
}

export type GlobeData = { land: Float32Array; nig: Float32Array; ring: Ring };
let cache: GlobeData | null = null;

export function getGlobeData(): GlobeData {
  if (cache) return cache;
  const land = LAND.map((s) => poly(parse(s)));
  const water = WATER.map((s) => poly(parse(s)));
  const nig = poly(parse(NIGERIA));
  const isLand = (lo: number, la: number) =>
    !inside(lo, la, nig) && land.some((p) => inside(lo, la, p)) && !water.some((p) => inside(lo, la, p));
  cache = {
    land: stipple(isLand, [-180, 180, -56, 84], 0.6, 7),
    nig: stipple((lo, la) => inside(lo, la, nig), [nig.minX, nig.maxX, nig.minY, nig.maxY], 0.2, 11),
    ring: nig.pts,
  };
  return cache;
}
