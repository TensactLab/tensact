"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { centroid, loadWorld, type Ring, type World } from "./world";

const RAD = Math.PI / 180;
const INK = "16,17,16";

interface GlobeProps {
  /** Country name to fill with the accent colour. */
  highlight: string;
  /** Lon/lat the globe is centred on (and eases back to after a drag). */
  home: { lon: number; lat: number };
}

export function Globe({ highlight, home }: GlobeProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let world: World | null = null;
    let disposed = false;
    let W = 0, H = 0, R = 0, cx = 0, cy = 0;
    const view = { lon: reduced ? home.lon : home.lon - 80, lat: home.lat };
    const mono = getComputedStyle(document.body).getPropertyValue("--font-mono") || "monospace";
    const t: [number, number, number] = [0, 0, 0];

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const s0 = Math.sin(view.lat * RAD), c0 = Math.cos(view.lat * RAD), l0 = view.lon * RAD;

      /** Orthographic projection into t = [x, y, facing]; facing > 0 means the front hemisphere. */
      const project = (lon: number, lat: number) => {
        const φ = lat * RAD, dl = lon * RAD - l0, cφ = Math.cos(φ);
        t[0] = cx + R * cφ * Math.sin(dl);
        t[1] = cy - R * (c0 * Math.sin(φ) - s0 * cφ * Math.cos(dl));
        t[2] = s0 * Math.sin(φ) + c0 * cφ * Math.cos(dl);
      };
      const strokeLines = (lines: Ring[]) => {
        ctx.beginPath();
        for (const line of lines) {
          let pen = false;
          for (const [lon, lat] of line) {
            project(lon, lat);
            if (t[2] <= 0) { pen = false; continue; }
            if (pen) ctx.lineTo(t[0], t[1]); else { ctx.moveTo(t[0], t[1]); pen = true; }
          }
        }
        ctx.stroke();
      };
      const ringPath = (ring: Ring): boolean => {
        let any = false;
        ctx.beginPath();
        ring.forEach(([lon, lat], i) => {
          project(lon, lat);
          let x = t[0], y = t[1];
          if (t[2] > 0) any = true;
          else { // push hidden points onto the rim so fills stay closed
            const dx = x - cx, dy = y - cy, len = Math.hypot(dx, dy) || 1;
            x = cx + (dx / len) * R; y = cy + (dy / len) * R;
          }
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.closePath();
        return any;
      };

      // Orb body with a soft highlight
      const g = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.1, cx, cy, R);
      g.addColorStop(0, "rgba(255,255,255,.6)");
      g.addColorStop(1, "rgba(244,243,238,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();

      // Graticule every 10°
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = `rgba(${INK},.14)`;
      const grid: Ring[] = [];
      for (let lat = -80; lat <= 80; lat += 10) {
        const l: Ring = [];
        for (let lon = -180; lon <= 180; lon += 4) l.push([lon, lat]);
        grid.push(l);
      }
      for (let lon = -180; lon < 180; lon += 10) {
        const l: Ring = [];
        for (let lat = -90; lat <= 90; lat += 4) l.push([lon, lat]);
        grid.push(l);
      }
      strokeLines(grid);

      if (world) {
        // Land tint, then every country border
        ctx.fillStyle = `rgba(${INK},.05)`;
        for (const c of world.countries) {
          if (c.name === highlight) continue;
          for (const r of c.rings) if (ringPath(r)) ctx.fill();
        }
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = `rgba(${INK},.42)`;
        strokeLines(world.lines);

        // Highlighted country
        const target = world.countries.find((c) => c.name === highlight);
        if (target) {
          ctx.fillStyle = "#C6F36B";
          ctx.lineWidth = 1.3;
          ctx.strokeStyle = `rgba(${INK},.95)`;
          for (const r of target.rings) if (ringPath(r)) { ctx.fill(); ctx.stroke(); }
        }
      }
      ctx.restore();

      // Rim
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${INK},.75)`;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(${INK},.22)`;
      ctx.beginPath(); ctx.arc(cx, cy, R + 7, 0, Math.PI * 2); ctx.stroke();

      // Label with leader line
      const c = world && centroid(world, highlight);
      if (c) {
        project(c[0], c[1]);
        if (t[2] > 0.2) {
          const x = t[0], y = t[1], lx = x + 34, ly = y - 40;
          ctx.strokeStyle = `rgba(${INK},.9)`; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lx, ly); ctx.lineTo(lx + 8, ly); ctx.stroke();
          ctx.fillStyle = `rgb(${INK})`;
          ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.font = `500 11px ${mono}, monospace`;
          const label = highlight.toUpperCase(), w = ctx.measureText(label).width;
          ctx.fillStyle = "#C6F36B";
          ctx.fillRect(lx + 8, ly - 10, w + 12, 20);
          ctx.fillStyle = `rgb(${INK})`;
          ctx.textBaseline = "middle";
          ctx.fillText(label, lx + 14, ly + 0.5);
        }
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(Math.max(W * 0.42, H * 0.5), W * 0.75);
      cx = W / 2; cy = H * 0.58;
      draw();
    };

    const settle = (duration: number, ease: string) =>
      gsap.to(view, { lon: home.lon, lat: home.lat, duration, ease, onUpdate: draw });

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    loadWorld().then((w) => {
      if (disposed) return;
      world = w;
      draw();
    });
    if (!reduced) settle(3.2, "power3.out");

    // Drag sideways to look around; the orb eases back to the highlighted country.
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
      disposed = true;
      gsap.killTweensOf(view);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [reduced, highlight, home.lon, home.lat]);

  return <canvas ref={ref} className="globe-canvas" aria-hidden="true" />;
}
