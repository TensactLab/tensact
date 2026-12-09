"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getGlobeData, RAD } from "./geo";

/** Nigeria sits at the centre of the view. */
const HOME = { lon: 8, lat: 9 };

const STATEMENTS = [
  "We explore the unknown. We engineer what comes next.",
  "Meaningful innovation begins with understanding how things work.",
  "We question how things could work better, then make it real.",
  "Technology is an interconnected field of ideas, systems, and possibilities.",
  "Research driven by curiosity, built with engineering discipline.",
];

export function GlobeHero() {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % STATEMENTS.length), 6500);
    return () => clearInterval(t);
  }, [reduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const data = getGlobeData();
    const view = { lon: reduced ? HOME.lon : HOME.lon - 80, lat: HOME.lat };
    let W = 0, H = 0, R = 0, cx = 0, cy = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const s0 = Math.sin(view.lat * RAD), c0 = Math.cos(view.lat * RAD), l0 = view.lon * RAD;
      const ink = "16,17,16";

      // Sphere outline
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${ink},.7)`;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(${ink},.25)`;
      ctx.beginPath(); ctx.arc(cx, cy, R + 7, 0, Math.PI * 2); ctx.stroke();

      // Graticule (every 10°)
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = `rgba(${ink},.16)`;
      const line = (pts: Array<[number, number]>) => {
        let pen = false;
        ctx.beginPath();
        for (const [lat, lon] of pts) {
          const φ = lat * RAD, dl = lon * RAD - l0;
          const c = s0 * Math.sin(φ) + c0 * Math.cos(φ) * Math.cos(dl);
          if (c <= 0) { pen = false; continue; }
          const x = cx + R * Math.cos(φ) * Math.sin(dl);
          const y = cy - R * (c0 * Math.sin(φ) - s0 * Math.cos(φ) * Math.cos(dl));
          if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; }
        }
        ctx.stroke();
      };
      for (let lat = -80; lat <= 80; lat += 10) {
        const pts: Array<[number, number]> = [];
        for (let lon = -180; lon <= 180; lon += 4) pts.push([lat, lon]);
        line(pts);
      }
      for (let lon = -180; lon < 180; lon += 10) {
        const pts: Array<[number, number]> = [];
        for (let lat = -90; lat <= 90; lat += 4) pts.push([lat, lon]);
        line(pts);
      }

      // Land stipple
      const size = Math.min(Math.max((R / 450) * 1.3, 0.9), 1.5);
      ctx.fillStyle = `rgba(${ink},.5)`;
      const L = data.land;
      for (let i = 0; i < L.length; i += 3) {
        const dl = L[i + 2] - l0;
        const cd = Math.cos(dl);
        const c = s0 * L[i] + c0 * L[i + 1] * cd;
        if (c <= 0.03) continue;
        const k = size * (0.55 + 0.45 * c);
        ctx.fillRect(cx + R * L[i + 1] * Math.sin(dl) - k / 2, cy - R * (c0 * L[i] - s0 * L[i + 1] * cd) - k / 2, k, k);
      }

      // Nigeria: lime fill, charcoal outline and denser stipple
      ctx.beginPath();
      data.ring.forEach(([lon, lat], i) => {
        const φ = lat * RAD, dl = lon * RAD - l0;
        const x = cx + R * Math.cos(φ) * Math.sin(dl);
        const y = cy - R * (c0 * Math.sin(φ) - s0 * Math.cos(φ) * Math.cos(dl));
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = "#C6F36B";
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = `rgba(${ink},.9)`;
      ctx.stroke();
      ctx.fillStyle = `rgba(${ink},.5)`;
      const N = data.nig, nk = Math.max(size * 0.9, 0.9);
      for (let i = 0; i < N.length; i += 3) {
        const dl = N[i + 2] - l0, cd = Math.cos(dl);
        if (s0 * N[i] + c0 * N[i + 1] * cd <= 0.03) continue;
        ctx.fillRect(cx + R * N[i + 1] * Math.sin(dl) - nk / 2, cy - R * (c0 * N[i] - s0 * N[i + 1] * cd) - nk / 2, nk, nk);
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(Math.max(W * 0.42, H * 0.5), W * 0.75);
      cx = W / 2; cy = H * 0.56;
      draw();
    };

    const settle = (duration: number, ease: string) =>
      gsap.to(view, { lon: HOME.lon, lat: HOME.lat, duration, ease, onUpdate: draw });

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (!reduced) settle(3.2, "power3.out");

    // Horizontal drag to look around; the globe eases back to Nigeria on release.
    let drag: { x: number; lon: number } | null = null;
    const down = (e: PointerEvent) => {
      gsap.killTweensOf(view);
      drag = { x: e.clientX, lon: view.lon };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      view.lon = drag.lon - ((e.clientX - drag.x) / R) * (180 / Math.PI);
      draw();
    };
    const up = () => {
      if (!drag) return;
      drag = null;
      canvas.style.cursor = "";
      settle(1.4, "power2.out");
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    return () => {
      gsap.killTweensOf(view);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [reduced]);

  return (
    <section className="globe-hero" aria-labelledby="globe-title">
      <canvas ref={canvasRef} className="globe-canvas" aria-hidden="true" />
      <div className="globe-copy">
        <h1 id="globe-title" className="serif">Research from Nigeria, for the world</h1>
        <p>
          Tensact Labs is an independent technology research and development organization exploring the foundations of emerging technologies and complex computational systems.
        </p>
      </div>
      <div className="globe-quote">
        <div className="pager" role="group" aria-label="Statements">
          {STATEMENTS.map((_, i) => (
            <button key={i} type="button" aria-label={`Statement ${i + 1}`} aria-current={i === idx} onClick={() => setIdx(i)} />
          ))}
        </div>
        <span className="tag">Tensact Labs · Nigeria</span>
        <p key={idx} className="serif quote" aria-live="polite">“{STATEMENTS[idx]}”</p>
      </div>
      <a className="jump" href="#areas">Explore our work</a>
    </section>
  );
}
