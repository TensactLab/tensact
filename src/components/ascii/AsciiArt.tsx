"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { renderScene, type SceneName } from "./scenes";

interface Props {
  scene: SceneName;
  /** Varies the wave pattern so banners differ. */
  seed?: number;
  /** Set on dark backgrounds: light characters. */
  dark?: boolean;
  className?: string;
  /** Text for screen readers. Empty hides the art from them. */
  label?: string;
}

const CHAR_W = 0.6; // Geist Mono: a character is 0.6em wide; rows are 1em tall

/**
 * Live ASCII art that fills its container. The container's height comes from CSS. The art is redrawn about 18 times a
 * second while it is on screen, and held still for people who prefer reduced motion.
 */
export function AsciiArt({ scene, seed = 0, dark, className = "", label = "" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const reduced = useReducedMotion();
  // What the server sends, so the page has art before any script runs.
  const first = renderScene(scene, 110, 24, 2, seed);

  useEffect(() => {
    const box = wrap.current, el = pre.current;
    if (!box || !el) return;
    let cols = 110, rows = 24, visible = true, raf = 0, last = 0;
    const t0 = performance.now();

    const fit = () => {
      const w = box.clientWidth, h = box.clientHeight;
      const fs = w < 520 ? 7 : 9;
      el.style.fontSize = `${fs}px`;
      cols = Math.max(20, Math.floor(w / (fs * CHAR_W)));
      rows = Math.max(6, Math.floor(h / fs));
    };
    const draw = (now: number) => { el.textContent = renderScene(scene, cols, rows, reduced ? 2 : (now - t0) / 1000 + 2, seed); };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || now - last < 55) return;
      last = now;
      draw(now);
    };

    fit();
    draw(t0);
    const ro = new ResizeObserver(() => { fit(); draw(performance.now()); });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(box);
    if (!reduced) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [scene, seed, reduced]);

  return (
    <div ref={wrap} className={`ascii${dark ? " dark" : ""} ${className}`} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      <pre ref={pre} suppressHydrationWarning>{first}</pre>
    </div>
  );
}
