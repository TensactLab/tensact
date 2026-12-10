"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { Partner } from "@/lib/data/types";

const STEP_MS = 5500;
const VISIBLE_ROWS = 5; // 3 in the window, plus rows entering and leaving

/** Logos loop upward; whichever logo reaches the centre row shows its note on the right. */
export function PartnersShowcase({ partners }: { partners: Partner[] }) {
  const n = partners.length;
  const reduced = useReducedMotion();
  const track = useRef<HTMLUListElement>(null);
  const busy = useRef(false);
  const paused = useRef(false);
  // order[1] is the partner in the centre row
  const [order, setOrder] = useState(() => Array.from({ length: n }, (_, i) => (i + n - 1) % n));
  const [shown, setShown] = useState(0);

  const advance = useCallback(() => {
    const el = track.current;
    if (!el || busy.current || n < 2) return;
    busy.current = true;
    const row = el.firstElementChild?.getBoundingClientRect().height ?? 84;
    setShown(order[2 % n]);
    gsap.to(el, { y: -row, duration: 0.9, ease: "power2.inOut", onComplete: () => setOrder((o) => [...o.slice(1), o[0]]) });
  }, [n, order]);

  // After the order rotates, snap the track back so the loop is seamless
  useLayoutEffect(() => {
    if (track.current) gsap.set(track.current, { y: 0 });
    busy.current = false;
  }, [order]);

  useEffect(() => {
    if (reduced || n < 2) return;
    const t = setInterval(() => { if (!paused.current) advance(); }, STEP_MS);
    return () => clearInterval(t);
  }, [reduced, n, advance]);

  const go = (idx: number) => {
    if (idx === shown) return;
    if (track.current) gsap.killTweensOf(track.current);
    const k = (order.indexOf(idx) - 1 + n) % n;
    setOrder([...order.slice(k), ...order.slice(0, k)]);
    setShown(idx);
  };

  const rows = Array.from({ length: VISIBLE_ROWS }, (_, k) => order[k % n]);
  const p = partners[shown];

  return (
    <div className="partners" onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}>
      <div className="p-logos">
        <ul className="p-track" ref={track}>
          {rows.map((idx, k) => (
            <li key={k} className="p-row">
              <button type="button" aria-label={`Show note from ${partners[idx].name}`} aria-current={idx === shown} onClick={() => go(idx)}>
                {partners[idx].logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={partners[idx].logo} alt={partners[idx].name} />
                ) : (
                  <span className="wordmark">{partners[idx].name}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <div className="p-focus" aria-hidden="true" />
      </div>
      <figure className="p-quote" key={shown} aria-live="polite">
        <span className="p-mark serif" aria-hidden="true">“</span>
        <blockquote>{p.quote}</blockquote>
        <figcaption>
          <strong>{p.author}</strong>
          <span>{p.role}</span>
        </figcaption>
      </figure>
    </div>
  );
}
