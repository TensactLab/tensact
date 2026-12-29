"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { compact } from "@/lib/format";

/** A number that counts up from zero the first time it is seen. The real value is in the markup, so it reads correctly without JavaScript. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(value);

  useEffect(() => {
    if (!inView || reduce || value === 0) return;
    const c = animate(0, value, { duration: 1.4, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, value]);

  return <span ref={ref} title={value.toLocaleString("en-GB")}>{compact(n)}</span>;
}
