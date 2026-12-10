"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_LINKS, SITE } from "@/config/site";

/** Floating, rounded header. On mobile the menu opens as a full-page overlay. */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="site-header-bar">
        <Link href="/" className="logo" onClick={close}>{SITE.logo}</Link>
        <nav aria-label="Primary" className="site-nav">
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={current(l.href) ? "page" : undefined}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-header-actions">
          <Link href="/about#contact" className="btn btn-sm header-cta">Contact</Link>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-overlay" onClick={() => setOpen((o) => !o)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open && (
        <div id="menu-overlay" className="menu-overlay" role="dialog" aria-modal="true" aria-label="Menu">
          <nav aria-label="Mobile">
            <ol>
              {NAV_LINKS.map((l, i) => (
                <li key={l.href}>
                  <Link href={l.href} className="mo-link" aria-current={current(l.href) ? "page" : undefined} onClick={close}>
                    <span className="mo-n">{String(i + 1).padStart(2, "0")}</span>
                    <span>{l.label}</span>
                    <span className="mo-arrow" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <div className="mo-foot">
            <Link href="/about#contact" className="btn full" onClick={close}>Contact</Link>
            <p>Research. Engineering. Innovation.</p>
          </div>
        </div>
      )}
    </header>
  );
}
