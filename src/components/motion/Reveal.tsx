"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const EASE = [0.2, 0.7, 0.2, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before starting. */
  delay?: number;
  /** Distance to travel, in px. */
  y?: number;
  /** Animate on page load instead of when scrolled into view (for the hero). */
  immediate?: boolean;
}

/** Fades and lifts its content into place, once, when it scrolls into view. Does nothing for people who prefer reduced motion. */
export function Reveal({ children, className, delay = 0, y = 24, immediate }: RevealProps) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const to = { opacity: 1, y: 0 };
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      {...(immediate ? { animate: to } : { whileInView: to, viewport: { once: true, margin: "0px 0px -8% 0px" } })}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}
