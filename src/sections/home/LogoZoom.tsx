"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** The logo zooms in from a distance the first time it scrolls into view. */
export function LogoZoom() {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { opacity: 1, scale: 1 });
      return;
    }
    gsap.set(el, { opacity: 0, scale: 0.12, transformOrigin: "50% 50%" });
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        gsap.to(el, { opacity: 1, scale: 1, duration: 2.2, ease: "power3.out" });
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src="/images/brand/logo.svg" alt="Tensact Lab" width={120} height={120} style={{ opacity: 0 }} />
      <noscript>
        <style>{"img[src='/images/brand/logo.svg']{opacity:1!important}"}</style>
      </noscript>
    </>
  );
}
