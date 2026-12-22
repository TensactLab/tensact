"use client";

import { useRef, type ReactNode } from "react";

/** Horizontal scroller with previous and next buttons. Touch users simply swipe. */
export function ScrollRow({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <div className="scrollrow">
      <ul ref={ref} className="scrollrow-track" aria-label={label} tabIndex={0}>{children}</ul>
      <div className="scrollrow-ctl">
        <button type="button" onClick={() => go(-1)} aria-label="Previous">Prev</button>
        <button type="button" onClick={() => go(1)} aria-label="Next">Next</button>
      </div>
    </div>
  );
}
