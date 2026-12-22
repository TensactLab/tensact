/**
 * Makes the static ASCII cover images for news and research: node scripts/gen-ascii-covers.mjs
 * Needs Node 22.18 or newer (it reads the TypeScript scene file directly). Edit COVERS to change what each one shows.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderScene } from "../src/components/ascii/scenes.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const W = 1200, H = 675, FS = 13, COLS = Math.floor(W / (FS * 0.6)), ROWS = Math.floor(H / FS);

/** [folder, slug, scene, seed, time] */
const COVERS = [
  ["research", "bounded-staleness-reads", "network", 0, 3.1],
  ["research", "batch-verification-aggregated-signatures", "knot", 0, 1.4],
  ["research", "sparse-attention-schedules", "neural", 0, 2.2],
  ["research", "specification-first-verified-systems", "cube", 0, 2.6],
  ["research", "fault-domains-small-gpu-clusters", "racks", 0, 4.0],
  ["research", "noise-aware-quantum-compilation", "atom", 0, 2.0],
  ["news", "research-programme-2027", "wave", 1, 2.0],
  ["news", "inside-meridian", "network", 0, 5.0],
  ["news", "verify-before-we-ship", "cube", 0, 4.2],
  ["news", "bounded-staleness-note", "wave", 3, 3.0],
  ["news", "tensact-on-youtube", "atom", 0, 4.4],
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

for (const [folder, slug, scene, seed, t] of COVERS) {
  const lines = renderScene(scene, COLS, ROWS, t, seed).split("\n");
  const text = lines.map((l, i) => `<text x="0" y="${(i + 1) * FS - 3}" xml:space="preserve">${esc(l)}</text>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#121311"/><g font-family="'Geist Mono','SF Mono',Menlo,Consolas,'DejaVu Sans Mono',monospace" font-size="${FS}" fill="#F2EFE9" fill-opacity=".88">${text}</g></svg>`;
  mkdirSync(resolve(root, "public/images", folder), { recursive: true });
  writeFileSync(resolve(root, "public/images", folder, `${slug}.svg`), svg);
}
console.log(`Wrote ${COVERS.length} covers.`);
