"use client";

import { useEffect, useRef } from "react";
import { HUBS, ROUTES } from "@/config/globe";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { centroid, loadWorld, type Ring, type World } from "./world";

const RAD = Math.PI / 180;
const INK = "16,17,16";
const SPIN = 5; // degrees per second
const SEG = 56; // points per arc

interface GlobeProps {
  /** Country name to fill with the accent colour. */
  highlight: string;
  /** Lon/lat the globe is centred on when the page loads. */
  home: { lon: number; lat: number };
}

type V3 = [number, number, number];
const unit = (lon: number, lat: number): V3 => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/** Great-circle points between two hubs, lifted above the surface so the route reads as an arc. */
function arcPoints(a: V3, b: V3): V3[] {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const w = Math.acos(dot), sw = Math.sin(w) || 1;
  const lift = 0.06 + 0.22 * (w / Math.PI);
  return Array.from({ length: SEG + 1 }, (_, i) => {
    const s = i / SEG;
    const k1 = Math.sin((1 - s) * w) / sw, k2 = Math.sin(s * w) / sw;
    const r = 1 + lift * Math.sin(Math.PI * s);
    return [(a[0] * k1 + b[0] * k2) * r, (a[1] * k1 + b[1] * k2) * r, (a[2] * k1 + b[2] * k2) * r] as V3;
  });
}

export function Globe({ highlight, home }: GlobeProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let world: World | null = null;
    let disposed = false, visible = true;
    let W = 0, H = 0, R = 0, cx = 0, cy = 0;
    let base = home.lon; // longitude at the centre, before the intro offset
    const lat = home.lat;
    let intro = reduced ? 1 : 0;
    const mono = getComputedStyle(document.body).getPropertyValue("--font-mono") || "monospace";
    const t: [number, number, number] = [0, 0, 0];
    const hubs = HUBS.map((h) => ({ ...h, v: unit(h.lon, h.lat) }));
    const routes = ROUTES.map(([a, b], i) => ({ pts: arcPoints(hubs[a].v, hubs[b].v), from: a, to: b, period: 4.6 + (i % 4) * 0.7, offset: (i * 1.37) % 5 }));

    const draw = (time: number) => {
      const lon0 = base + (1 - ease(intro)) * -80;
      ctx.clearRect(0, 0, W, H);
      const s0 = Math.sin(lat * RAD), c0 = Math.cos(lat * RAD), l0 = lon0 * RAD;
      const cl = Math.cos(l0), sl = Math.sin(l0);

      /** Orthographic projection into t = [x, y, facing]; facing > 0 means the front hemisphere. */
      const project = (lon: number, la: number) => {
        const φ = la * RAD, dl = lon * RAD - l0, cφ = Math.cos(φ);
        t[0] = cx + R * cφ * Math.sin(dl);
        t[1] = cy - R * (c0 * Math.sin(φ) - s0 * cφ * Math.cos(dl));
        t[2] = s0 * Math.sin(φ) + c0 * cφ * Math.cos(dl);
      };
      /** Same, for a 3D point that may sit above the surface (radius > 1). */
      const projectV = (v: V3) => {
        const x1 = v[0] * cl - v[2] * sl, z1 = v[0] * sl + v[2] * cl;
        t[0] = cx + R * x1;
        t[1] = cy - R * (v[1] * c0 - z1 * s0);
        t[2] = v[1] * s0 + z1 * c0;
        // Points on the far side stay hidden, unless a lifted arc has cleared the edge of the globe.
        if (t[2] <= 0 && Math.hypot(t[0] - cx, t[1] - cy) > R) t[2] = 0.01;
      };
      const strokeLines = (lines: Ring[]) => {
        ctx.beginPath();
        for (const line of lines) {
          let pen = false;
          for (const [lon, la] of line) {
            project(lon, la);
            if (t[2] <= 0) { pen = false; continue; }
            if (pen) ctx.lineTo(t[0], t[1]); else { ctx.moveTo(t[0], t[1]); pen = true; }
          }
        }
        ctx.stroke();
      };
      const ringPath = (ring: Ring): boolean => {
        let any = false;
        ctx.beginPath();
        ring.forEach(([lon, la], i) => {
          project(lon, la);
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
      ctx.strokeStyle = `rgba(${INK},.12)`;
      const grid: Ring[] = [];
      for (let la = -80; la <= 80; la += 10) {
        const l: Ring = [];
        for (let lon = -180; lon <= 180; lon += 4) l.push([lon, la]);
        grid.push(l);
      }
      for (let lon = -180; lon < 180; lon += 10) {
        const l: Ring = [];
        for (let la = -90; la <= 90; la += 4) l.push([lon, la]);
        grid.push(l);
      }
      strokeLines(grid);

      if (world) {
        ctx.fillStyle = `rgba(${INK},.05)`;
        for (const c of world.countries) {
          if (c.name === highlight) continue;
          for (const r of c.rings) if (ringPath(r)) ctx.fill();
        }
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = `rgba(${INK},.34)`;
        strokeLines(world.lines);

        const target = world.countries.find((c) => c.name === highlight);
        if (target) {
          ctx.fillStyle = `rgba(${INK},.22)`;
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = `rgba(${INK},.85)`;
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

      // ---- Dotted routes: a faint dotted line per route, and a brighter dotted trail that travels from one country to the next
      const clock = reduced ? 0 : time / 1000;
      ctx.lineCap = "round";
      const trace = (pts: V3[], from: number, to: number) => {
        ctx.beginPath();
        let pen = false;
        for (let i = from; i <= to; i++) {
          projectV(pts[i]);
          if (t[2] <= 0) { pen = false; continue; }
          if (pen) ctx.lineTo(t[0], t[1]); else { ctx.moveTo(t[0], t[1]); pen = true; }
        }
        ctx.stroke();
      };
      for (const r of routes) {
        ctx.setLineDash([0.8, 5]);
        ctx.lineDashOffset = -clock * 14;
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = `rgba(${INK},.3)`;
        trace(r.pts, 0, SEG);
        if (reduced) continue;

        const p = ((clock + r.offset) % r.period) / r.period; // 0..1 through the cycle
        const travel = Math.min(1, p / 0.7); // the dot is moving for the first 70%
        const head = ease(travel) * SEG;
        const hi = Math.floor(head);
        const fade = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
        // Trail: the last third of the way travelled so far
        const tailStart = Math.max(0, Math.floor(head - SEG * 0.4));
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = `rgba(${INK},${0.85 * fade})`;
        trace(r.pts, tailStart, Math.min(SEG, hi + 1));
        ctx.setLineDash([]);

        // The moving dot
        const a = r.pts[Math.min(SEG, hi)], b = r.pts[Math.min(SEG, hi + 1)], f = head - hi;
        projectV([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
        if (t[2] > 0 && fade > 0.02) {
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = `rgba(${INK},${0.35 * fade})`;
          ctx.beginPath(); ctx.arc(t[0], t[1], 5.5, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = `rgba(${INK},${fade})`;
          ctx.beginPath(); ctx.arc(t[0], t[1], 1.8, 0, Math.PI * 2); ctx.fill();
        }
        // Arrival ripple at the destination
        if (p > 0.66 && p < 1) {
          const k = (p - 0.66) / 0.34;
          projectV(hubs[r.to].v);
          if (t[2] > 0) {
            ctx.setLineDash([]);
            ctx.lineWidth = 0.8;
            ctx.strokeStyle = `rgba(${INK},${0.55 * (1 - k)})`;
            ctx.beginPath(); ctx.arc(t[0], t[1], 4 + k * 16, 0, Math.PI * 2); ctx.stroke();
          }
        }
      }
      ctx.setLineDash([]);

      // City dots and names
      ctx.font = `500 10px ${mono}, monospace`;
      ctx.textBaseline = "middle";
      for (const h of hubs) {
        projectV(h.v);
        if (t[2] <= 0.05) continue;
        ctx.fillStyle = `rgb(${INK})`;
        ctx.beginPath(); ctx.arc(t[0], t[1], 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(${INK},${Math.min(1, t[2] * 1.6) * 0.8})`;
        if (h.name !== "Lagos") ctx.fillText(h.name.toUpperCase(), t[0] + 7, t[1] - 7);
      }

      // Label with leader line for the highlighted country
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
          ctx.fillStyle = "#FBFAF6";
          ctx.fillRect(lx + 8, ly - 10, w + 12, 20);
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(${INK},.85)`;
          ctx.strokeRect(lx + 8.5, ly - 9.5, w + 11, 19);
          ctx.fillStyle = `rgb(${INK})`;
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
      draw(performance.now());
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    loadWorld().then((w) => {
      if (disposed) return;
      world = w;
      draw(performance.now());
    });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(canvas);

    // Animation loop: the globe turns slowly, the dotted routes travel. Dragging takes over until you let go.
    let drag: { x: number; lon: number } | null = null;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      if (intro < 1) intro = Math.min(1, intro + dt / 2.6);
      if (!drag) base += SPIN * dt;
      draw(now);
    };
    if (!reduced) raf = requestAnimationFrame(tick);

    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, lon: base };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      base = drag.lon - ((e.clientX - drag.x) / R) * (180 / Math.PI);
      if (reduced) draw(performance.now());
    };
    const up = () => { drag = null; canvas.style.cursor = ""; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [reduced, highlight, home.lon, home.lat]);

  return <canvas ref={ref} className="globe-canvas" aria-hidden="true" />;
}
