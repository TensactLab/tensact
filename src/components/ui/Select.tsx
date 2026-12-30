"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * The site's own dropdown (no browser select). Works with a keyboard and a screen reader (combobox + listbox)
 * and submits through a hidden input, so it works inside ordinary forms.
 */
export function Select({ name, options, defaultValue, labelledBy }: { name: string; options: string[]; defaultValue?: string; labelledBy?: string }) {
  const uid = useId();
  const [value, setValue] = useState(defaultValue && options.includes(defaultValue) ? defaultValue : options[0] ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const show = () => {
    const r = btn.current?.getBoundingClientRect();
    setUp(Boolean(r && window.innerHeight - r.bottom < 280 && r.top > 280));
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (i: number) => { setValue(options[i]); setOpen(false); btn.current?.focus(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      setActive((a) => Math.min(options.length - 1, Math.max(0, a + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Home" && open) { e.preventDefault(); setActive(0); }
    else if (e.key === "End" && open) { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (open) pick(active); else show(); }
    else if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1) {
      const i = options.findIndex((o, k) => k !== active && o.toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) { if (open) setActive(i); else setValue(options[i]); }
    }
  };
  return (
    <div className="sel" ref={root}>
      <input type="hidden" name={name} value={value} />
      <button ref={btn} type="button" className="sel-btn" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${uid}-l`} aria-labelledby={labelledBy} aria-activedescendant={open ? `${uid}-o${active}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey}>
        <span>{value}</span>
        <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 1.75 6 6.25l4.5-4.5" /></svg>
      </button>
      {open && (
        <ul ref={list} id={`${uid}-l`} role="listbox" className={`sel-list${up ? " up" : ""}`}>
          {options.map((o, i) => (
            <li key={o} id={`${uid}-o${i}`} role="option" aria-selected={o === value} className={i === active ? "on" : undefined} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(i)} onMouseEnter={() => setActive(i)}>
              <span>{o}</span>
              {o === value && <svg viewBox="0 0 14 10" width="14" height="10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m1.5 5.2 3.7 3.5 7.3-7.4" /></svg>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
