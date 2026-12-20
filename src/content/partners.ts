import type { Partner } from "@/lib/data/types";

/** Placeholder partners and logos. In Sanity: "Partners". */
export const PARTNERS: Partner[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  slug: `partner-${n}`,
  name: `Partner ${["One", "Two", "Three", "Four", "Five", "Six"][n - 1]}`,
  logo: `/images/partners/partner-${n}.svg`,
}));
