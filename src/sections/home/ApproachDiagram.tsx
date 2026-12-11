import type { CSSProperties, ReactNode } from "react";

/* Geometry: "wide" is a 1000×400 canvas (desktop), "tall" is 360×520 (mobile). The HTML items are placed with the same
   percentages in home.css, so the lines always meet the labels and the card. */
const WIDE = {
  paths: ["M292 120 C345 120 337 170 390 170", "M292 280 C345 280 337 230 390 230", "M610 170 C663 170 653 120 706 120", "M610 230 C663 230 653 280 706 280"],
  mids: [[341.0, 145.0], [341.0, 255.0], [658.0, 145.0], [658.0, 255.0]],
  dots: [[390, 170], [390, 230], [610, 170], [610, 230]],
};
const TALL = {
  paths: ["M90 104 C90 150 150 144 150 190", "M270 104 C270 150 210 144 210 190", "M150 330 C150 372 90 374 90 412", "M210 330 C210 372 270 374 270 412"],
  mids: [[120.0, 147.0], [240.0, 147.0], [120.0, 372.5], [240.0, 372.5]],
  dots: [[150, 190], [210, 190], [150, 330], [210, 330]],
};

const strokeProps = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ICONS: Record<string, ReactNode> = {
  bulb: <g {...strokeProps}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></g>,
  search: <g {...strokeProps}><circle cx="11" cy="11" r="6" /><path d="m16 16 5 5" /></g>,
  gear: <g {...strokeProps}><path d="m12 3 7 4v10l-7 4-7-4V7z" /><circle cx="12" cy="12" r="3" /></g>,
  nodes: <g {...strokeProps}><circle cx="6" cy="6" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="12" cy="18" r="2" /><path d="M8 6h8M7 8l4 8M17 8l-4 8" /></g>,
};
export type DiagramIcon = keyof typeof ICONS;
export interface DiagramNode { label: string; icon: DiagramIcon }

const POS: { dx: string; dy: string; mx: string; my: string }[] = [
  { dx: "3%", dy: "30%", mx: "25%", my: "4%" },
  { dx: "3%", dy: "70%", mx: "75%", my: "4%" },
  { dx: "71%", dy: "30%", mx: "25%", my: "80%" },
  { dx: "71%", dy: "70%", mx: "75%", my: "80%" },
];

function Lines({ g, className, w, h }: { g: typeof WIDE; className: string; w: number; h: number }) {
  return (
    <svg className={`d-lines ${className}`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      {g.paths.map((d) => <path key={d} d={d} />)}
      {g.dots.map(([x, y]) => <circle key={`${x}-${y}`} className="dot" cx={x} cy={y} r="3.5" />)}
      {g.mids.map(([x, y]) => <circle key={`m${x}-${y}`} className="mid" cx={x} cy={y} r="4.5" />)}
    </svg>
  );
}

/** The Tensact logo in the centre with two ideas on each side, joined by curved lines. */
export function ApproachDiagram({ nodes }: { nodes: [DiagramNode, DiagramNode, DiagramNode, DiagramNode] }) {
  return (
    <div className="diagram">
      <Lines g={TALL} className="d-lines-tall" w={360} h={520} />
      <Lines g={WIDE} className="d-lines-wide" w={1000} h={400} />
      <div className="d-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/logo.svg" alt="Tensact Lab" width={120} height={120} />
      </div>
      <ul className="d-items">
        {nodes.map((n, i) => (
          <li key={n.label} className="d-item" style={{ "--dx": POS[i].dx, "--dy": POS[i].dy, "--mx": POS[i].mx, "--my": POS[i].my } as CSSProperties}>
            <span className="d-icon"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">{ICONS[n.icon]}</svg></span>
            <span className="d-label">{n.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
