"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/constants";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const current = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="nav">
      <Link href="/" className="logo">Tensact Lab</Link>
      <nav aria-label="Primary">
        <ul className="nav-links">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={current(l.href) ? "page" : undefined}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href="/about#contact" className="btn nav-cta">Contact</Link>
      <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-panel" onClick={() => setOpen((o) => !o)}>
        {open ? "Close" : "Menu"}
      </button>
      {open && (
        <nav id="menu-panel" className="menu-panel" aria-label="Mobile">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={current(l.href) ? "page" : undefined}>{l.label}</Link>
          ))}
          <Link href="/about#contact">Contact</Link>
        </nav>
      )}
    </header>
  );
}
