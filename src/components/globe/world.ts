import { LAND, NIGERIA } from "./fallback-land";

export type Ring = [number, number][]; // [lon, lat]
export interface World {
  countries: { name: string; rings: Ring[] }[];
  /** Every border and coastline, each shared border once. */
  lines: Ring[];
}

type Topology = {
  arcs: number[][][];
  transform: { scale: [number, number]; translate: [number, number] };
  objects: { countries: { geometries: { type: string; arcs: unknown; properties?: { name?: string } }[] } };
};

/** Decode Natural Earth TopoJSON (world-atlas) into plain lon/lat rings. */
export function fromTopology(t: Topology): World {
  const [sx, sy] = t.transform.scale, [tx, ty] = t.transform.translate;
  const decoded = t.arcs.map((arc) => {
    let x = 0, y = 0;
    return arc.map(([dx, dy]) => {
      x += dx; y += dy;
      return [x * sx + tx, y * sy + ty] as [number, number];
    });
  });
  const ring = (idx: number[]): Ring => {
    const out: Ring = [];
    for (const i of idx) {
      const a = i >= 0 ? decoded[i] : [...decoded[~i]].reverse();
      out.push(...(out.length ? a.slice(1) : a));
    }
    return out;
  };
  const countries = t.objects.countries.geometries.map((g) => {
    const polys = (g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []) as number[][][];
    return { name: g.properties?.name ?? "", rings: polys.flatMap((p) => p.map(ring)) };
  });
  return { countries, lines: decoded };
}

const parse = (s: string): Ring =>
  s.trim().split(/\s*,\s*/).map((p) => {
    const [a, b] = p.trim().split(/\s+/);
    return [parseFloat(a), parseFloat(b)] as [number, number];
  });

function fallbackWorld(): World {
  const rings = LAND.map(parse);
  const nigeria = parse(NIGERIA);
  return {
    countries: [{ name: "Nigeria", rings: [nigeria] }, ...rings.map((r) => ({ name: "", rings: [r] }))],
    lines: [...rings, nigeria],
  };
}

let cache: Promise<World> | null = null;

/** Loads country geometry lazily (separate JS chunk). Falls back to coarse outlines on failure. */
export function loadWorld(): Promise<World> {
  if (!cache) {
    cache = import("world-atlas/countries-110m.json")
      .then((mod) => fromTopology(((mod as { default?: unknown }).default ?? mod) as Topology))
      .catch(() => fallbackWorld());
  }
  return cache;
}

/** Average of the largest ring's vertices: good enough for placing a label. */
export function centroid(world: World, name: string): [number, number] | null {
  const c = world.countries.find((x) => x.name === name);
  if (!c || !c.rings.length) return null;
  const r = c.rings.reduce((a, b) => (b.length > a.length ? b : a));
  return [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
}
