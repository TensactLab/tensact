import { timingSafeEqual } from "node:crypto";

/** Constant-time comparison for shared secrets (avoids leaking length or prefix through timing). */
export function sameSecret(given: string | null | undefined, expected: string | undefined): boolean {
  if (!given || !expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
