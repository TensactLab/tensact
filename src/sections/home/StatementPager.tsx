"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function StatementPager({ statements, tag }: { statements: string[]; tag: string }) {
  const reduced = useReducedMotion();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (reduced || statements.length < 2) return;
    const timer = setInterval(() => setIdx((i) => (i + 1) % statements.length), 6500);
    return () => clearInterval(timer);
  }, [reduced, statements.length]);

  return (
    <div className="globe-quote">
      <div className="pager" role="group" aria-label="Statements">
        {statements.map((_, i) => (
          <button key={i} type="button" aria-label={`Statement ${i + 1}`} aria-current={i === idx} onClick={() => setIdx(i)} />
        ))}
      </div>
      <span className="tag">{tag}</span>
      <p key={idx} className="serif quote" aria-live="polite">“{statements[idx]}”</p>
    </div>
  );
}
