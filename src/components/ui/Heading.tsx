"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Heading as HeadingData } from "@/lib/data/types";

const TAGS = { h1: motion.h1, h2: motion.h2, h3: motion.h3 } as const;

/** Serif section heading: regular text followed by an italic accent, as in "Latest <em>projects.</em>". It rises into place when scrolled into view. */
export function Heading({ title, accent, as = "h2", className = "h2", immediate }: Pick<HeadingData, "title" | "accent"> & { as?: "h1" | "h2" | "h3"; className?: string; immediate?: boolean }) {
  const reduce = useReducedMotion();
  const M = TAGS[as];
  const Plain = as;
  const body = <>{title} <em>{accent}</em></>;
  if (reduce) return <Plain className={`serif ${className}`}>{body}</Plain>;
  return (
    <M className={`serif ${className}`} initial={{ opacity: 0, y: 28 }} {...(immediate ? { animate: { opacity: 1, y: 0 } } : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "0px 0px -10% 0px" } })} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
      {body}
    </M>
  );
}
