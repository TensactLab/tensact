/** Globe settings. `highlight` must match a country name in Natural Earth (world-atlas). */
export const GLOBE = {
  highlight: "Nigeria",
  home: { lon: 8, lat: 9 },
} as const;

export interface Hub { name: string; lon: number; lat: number }

/** Cities the dotted routes connect. Edit freely. */
export const HUBS: readonly Hub[] = [
  { name: "Lagos", lon: 3.4, lat: 6.5 },
  { name: "London", lon: -0.1, lat: 51.5 },
  { name: "New York", lon: -74, lat: 40.7 },
  { name: "São Paulo", lon: -46.6, lat: -23.5 },
  { name: "Nairobi", lon: 36.8, lat: -1.3 },
  { name: "Cape Town", lon: 18.4, lat: -33.9 },
  { name: "Dubai", lon: 55.3, lat: 25.2 },
  { name: "Mumbai", lon: 72.9, lat: 19.1 },
  { name: "Singapore", lon: 103.8, lat: 1.35 },
  { name: "Tokyo", lon: 139.7, lat: 35.7 },
  { name: "Sydney", lon: 151.2, lat: -33.9 },
  { name: "San Francisco", lon: -122.4, lat: 37.8 },
];

/** Pairs of hub indexes, in the direction the dot travels. */
export const ROUTES: readonly (readonly [number, number])[] = [
  [0, 1], [1, 2], [2, 3], [0, 4], [4, 6], [6, 7], [7, 8], [8, 9], [9, 10], [0, 5], [11, 9], [2, 11], [1, 6], [3, 0], [10, 8],
];
