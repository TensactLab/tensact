import type { SVGProps } from "react";

export type Tier = "bronze" | "verified" | "gold" | "black";

/** Contribution counts that earn a badge, highest first. */
export const TIERS: { tier: Tier; min: number; name: string }[] = [
  { tier: "black", min: 1000, name: "Black" },
  { tier: "gold", min: 500, name: "Gold" },
  { tier: "verified", min: 100, name: "Verified" },
  { tier: "bronze", min: 50, name: "Bronze" },
];

/** The badge a person has earned, or null below 50 contributions. */
export function tierFor(contributions: number) {
  return TIERS.find((t) => contributions >= t.min) ?? null;
}

/** The next badge to work towards, or null once the top one is earned. */
export function nextTier(contributions: number) {
  return [...TIERS].reverse().find((t) => contributions < t.min) ?? null;
}

const FILL: Record<Tier, string> = { bronze: "#B9733B", verified: "#1D9BF0", gold: "#E3AE1B", black: "#0B0C0B" };
const SEAL = "M23.35 12.00 L23.31 12.37 L23.19 12.73 L23.00 13.08 L22.76 13.42 L22.47 13.73 L22.15 14.02 L21.83 14.29 L21.51 14.55 L21.23 14.80 L20.98 15.05 L20.78 15.31 L20.64 15.58 L20.55 15.87 L20.51 16.19 L20.50 16.55 L20.53 16.92 L20.57 17.33 L20.61 17.75 L20.62 18.18 L20.61 18.61 L20.55 19.01 L20.43 19.40 L20.26 19.74 L20.03 20.03 L19.74 20.26 L19.40 20.43 L19.01 20.55 L18.61 20.61 L18.18 20.62 L17.75 20.61 L17.33 20.57 L16.93 20.53 L16.55 20.50 L16.19 20.51 L15.87 20.55 L15.58 20.64 L15.31 20.78 L15.05 20.98 L14.80 21.23 L14.55 21.51 L14.29 21.83 L14.02 22.15 L13.73 22.47 L13.42 22.76 L13.08 23.00 L12.73 23.19 L12.37 23.31 L12.00 23.35 L11.63 23.31 L11.27 23.19 L10.92 23.00 L10.58 22.76 L10.27 22.47 L9.98 22.15 L9.71 21.83 L9.45 21.51 L9.20 21.23 L8.95 20.98 L8.69 20.78 L8.42 20.64 L8.13 20.55 L7.81 20.51 L7.45 20.50 L7.08 20.53 L6.67 20.57 L6.25 20.61 L5.82 20.62 L5.39 20.61 L4.99 20.55 L4.60 20.43 L4.26 20.26 L3.97 20.03 L3.74 19.74 L3.57 19.40 L3.45 19.01 L3.39 18.61 L3.38 18.18 L3.39 17.75 L3.43 17.33 L3.47 16.92 L3.50 16.55 L3.49 16.19 L3.45 15.87 L3.36 15.58 L3.22 15.31 L3.02 15.05 L2.77 14.80 L2.49 14.55 L2.17 14.29 L1.85 14.02 L1.53 13.73 L1.24 13.42 L1.00 13.08 L0.81 12.73 L0.69 12.37 L0.65 12.00 L0.69 11.63 L0.81 11.27 L1.00 10.92 L1.24 10.58 L1.53 10.27 L1.85 9.98 L2.17 9.71 L2.49 9.45 L2.77 9.20 L3.02 8.95 L3.22 8.69 L3.36 8.42 L3.45 8.13 L3.49 7.81 L3.50 7.45 L3.47 7.08 L3.43 6.67 L3.39 6.25 L3.38 5.82 L3.39 5.39 L3.45 4.99 L3.57 4.60 L3.74 4.26 L3.97 3.97 L4.26 3.74 L4.60 3.57 L4.99 3.45 L5.39 3.39 L5.82 3.38 L6.25 3.39 L6.67 3.43 L7.07 3.47 L7.45 3.50 L7.81 3.49 L8.13 3.45 L8.42 3.36 L8.69 3.22 L8.95 3.02 L9.20 2.77 L9.45 2.49 L9.71 2.17 L9.98 1.85 L10.27 1.53 L10.58 1.24 L10.92 1.00 L11.27 0.81 L11.63 0.69 L12.00 0.65 L12.37 0.69 L12.73 0.81 L13.08 1.00 L13.42 1.24 L13.73 1.53 L14.02 1.85 L14.29 2.17 L14.55 2.49 L14.80 2.77 L15.05 3.02 L15.31 3.22 L15.58 3.36 L15.87 3.45 L16.19 3.49 L16.55 3.50 L16.93 3.47 L17.33 3.43 L17.75 3.39 L18.18 3.38 L18.61 3.39 L19.01 3.45 L19.40 3.57 L19.74 3.74 L20.03 3.97 L20.26 4.26 L20.43 4.60 L20.55 4.99 L20.61 5.39 L20.62 5.82 L20.61 6.25 L20.57 6.67 L20.53 7.07 L20.50 7.45 L20.51 7.81 L20.55 8.13 L20.64 8.42 L20.78 8.69 L20.98 8.95 L21.23 9.20 L21.51 9.45 L21.83 9.71 L22.15 9.98 L22.47 10.27 L22.76 10.58 L23.00 10.92 L23.19 11.27 L23.31 11.63Z";

/** A scalloped seal with a check mark, placed in front of a contributor's name. */
export function ContributorBadge({ tier, size = 20, title, ...rest }: { tier: Tier; size?: number; title?: string } & Omit<SVGProps<SVGSVGElement>, "width" | "height">) {
  const info = TIERS.find((t) => t.tier === tier)!;
  const label = title ?? `${info.name} contributor: ${info.min}+ contributions`;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role="img" aria-label={label} className="cbadge" {...rest}>
      <title>{label}</title>
      <path d={SEAL} fill={FILL[tier]} stroke={tier === "black" ? "rgba(255,255,255,.7)" : "none"} strokeWidth=".7" />
      <path d="M7.4 12.4l3.1 3.1 6.2-6.7" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
