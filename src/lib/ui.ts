import type { CSSProperties } from "react";

/** Column counts for the bordered `.cells` grid: m = mobile, d = desktop. */
export const cols = (m: number, d: number) => ({ "--c-m": m, "--c-d": d }) as CSSProperties;
