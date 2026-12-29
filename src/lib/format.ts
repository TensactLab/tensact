/** "2026-11-25" -> "Nov 25, 2026" */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** "2026-11-25" -> "Nov 2026" */
export function formatMonth(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** 999 -> "999", 1000 -> "1k", 1250 -> "1.2k", 10400 -> "10.4k", 1500000 -> "1.5M". Used for every public counter. */
export function compact(n: number): string {
  const v = Math.abs(n);
  const fmt = (x: number, s: string) => `${(Math.floor(x * 10) / 10).toString().replace(/\.0$/, "")}${s}`;
  if (v < 1000) return String(n);
  if (v < 1_000_000) return `${n < 0 ? "-" : ""}${fmt(v / 1000, "k")}`;
  if (v < 1_000_000_000) return `${n < 0 ? "-" : ""}${fmt(v / 1_000_000, "M")}`;
  return `${n < 0 ? "-" : ""}${fmt(v / 1_000_000_000, "B")}`;
}
