"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** One large paragraph whose words darken as it scrolls into view. Fully visible without JavaScript or with reduced motion. */
export function Statement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState<number | null>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useEffect(() => {
    if (reduced) { setProgress(null); return; }
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      setProgress(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25))));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [reduced]);

  return (
    <section className="statement">
      <p ref={ref} className={`serif statement-text${progress === null ? "" : " armed"}`} aria-label={text}>
        {words.map((w, i) => (
          <span key={i} aria-hidden="true" className={progress !== null && i / words.length < progress ? "w on" : "w"}>{w} </span>
        ))}
      </p>
    </section>
  );
}
