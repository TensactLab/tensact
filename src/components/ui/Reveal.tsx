"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current) return;
    const tween = gsap.from(ref.current.children, { opacity: 0, y: 14, duration: 0.8, stagger: 0.1, ease: "power2.out", clearProps: "all" });
    return () => {
      tween.kill();
    };
  }, []);
  return <div ref={ref}>{children}</div>;
}
