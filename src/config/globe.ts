/** Globe settings. `home` is the point the globe starts facing (nothing is centred on a single country). */
export const GLOBE = {
  home: { lon: 20, lat: 18 },
} as const;

export interface Hub { name: string; lon: number; lat: number; /** Shown with a name label. Others are dots only. */ major?: boolean }

/** Cities the dotted routes connect, on every continent. Edit freely. */
export const HUBS: readonly Hub[] = [
  { name: "Lagos", lon: 3.4, lat: 6.5 },
  { name: "Casablanca", lon: -7.6, lat: 33.6 },
  { name: "Cairo", lon: 31.2, lat: 30 },
  { name: "Nairobi", lon: 36.8, lat: -1.3, major: true },
  { name: "Johannesburg", lon: 28, lat: -26.2 },
  { name: "Cape Town", lon: 18.4, lat: -33.9, major: true },
  { name: "London", lon: -0.1, lat: 51.5, major: true },
  { name: "Berlin", lon: 13.4, lat: 52.5 },
  { name: "Istanbul", lon: 29, lat: 41 },
  { name: "Moscow", lon: 37.6, lat: 55.8 },
  { name: "Dubai", lon: 55.3, lat: 25.2, major: true },
  { name: "Delhi", lon: 77.2, lat: 28.6 },
  { name: "Singapore", lon: 103.8, lat: 1.35, major: true },
  { name: "Jakarta", lon: 106.8, lat: -6.2 },
  { name: "Beijing", lon: 116.4, lat: 39.9 },
  { name: "Seoul", lon: 127, lat: 37.6 },
  { name: "Tokyo", lon: 139.7, lat: 35.7, major: true },
  { name: "Sydney", lon: 151.2, lat: -33.9, major: true },
  { name: "San Francisco", lon: -122.4, lat: 37.8, major: true },
  { name: "Mexico City", lon: -99.1, lat: 19.4 },
  { name: "New York", lon: -74, lat: 40.7, major: true },
  { name: "Bogotá", lon: -74.1, lat: 4.7 },
  { name: "São Paulo", lon: -46.6, lat: -23.5, major: true },
  { name: "Buenos Aires", lon: -58.4, lat: -34.6 },
];

const RAD = Math.PI / 180;
const ang = (a: Hub, b: Hub) => Math.acos(Math.min(1, Math.max(-1, Math.sin(a.lat * RAD) * Math.sin(b.lat * RAD) + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((a.lon - b.lon) * RAD))));

/** Pairs of hub indexes, in the direction the dot travels: every city to its nearest neighbour, plus long-haul links between continents. */
export const ROUTES: readonly (readonly [number, number])[] = (() => {
  const seen = new Set<string>();
  const out: [number, number][] = [];
  const add = (a: number, b: number) => { const k = a < b ? `${a}-${b}` : `${b}-${a}`; if (a !== b && !seen.has(k)) { seen.add(k); out.push([a, b]); } };
  HUBS.forEach((h, i) => HUBS.map((o, j) => [j, ang(h, o)] as const).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(0, 1).forEach(([j]) => add(i, j)));
  const by = (n: string) => HUBS.findIndex((h) => h.name === n);
  for (const [a, b] of [["Lagos", "London"], ["London", "New York"], ["New York", "São Paulo"], ["São Paulo", "Lagos"], ["Lagos", "Dubai"], ["Dubai", "Singapore"], ["Singapore", "Sydney"], ["Tokyo", "San Francisco"],
    ["San Francisco", "New York"], ["London", "Dubai"], ["Nairobi", "Mumbai"], ["Cape Town", "São Paulo"], ["Sydney", "Auckland"], ["Tokyo", "Singapore"], ["Berlin", "Beijing"], ["Moscow", "Seoul"], ["Cairo", "Delhi"],
    ["Mexico City", "Lisbon"], ["Johannesburg", "Sydney"], ["Auckland", "San Francisco"], ["Vancouver", "Tokyo"], ["Toronto", "London"], ["Accra", "São Paulo"], ["Casablanca", "New York"]] as const) if (by(a) >= 0 && by(b) >= 0) add(by(a), by(b));
  return out;
})();
