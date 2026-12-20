"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState, type ReactNode } from "react";

export interface FocusItem { title: string; text: string; art: ReactNode }

/** Numbered focus areas: "01 of 06" and a list on the left, the selected area on the right. */
export function FocusTabs({ items }: { items: FocusItem[] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const pad = (n: number) => String(n).padStart(2, "0");
  const cur = items[i];
  return (
    <div className="focus">
      <div className="focus-nav">
        <p className="focus-count serif">{pad(i + 1)} <span>of {pad(items.length)}</span></p>
        <div role="tablist" aria-label="Focus areas" aria-orientation="vertical">
          {items.map((it, n) => (
            <button key={it.title} role="tab" id={`focus-tab-${n}`} aria-selected={n === i} aria-controls="focus-panel" tabIndex={n === i ? 0 : -1} type="button" onClick={() => setI(n)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); setI((i + 1) % items.length); }
                if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); setI((i - 1 + items.length) % items.length); }
              }}>
              {it.title}
            </button>
          ))}
        </div>
      </div>
      <motion.div className="focus-panel" role="tabpanel" id="focus-panel" aria-labelledby={`focus-tab-${i}`} key={i} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}>
        <div className="focus-art">{cur.art}</div>
        <h3>{cur.title}</h3>
        <p>{cur.text}</p>
      </motion.div>
    </div>
  );
}
