"use client";

import { useMemo, useState } from "react";
import { isoParts, monthName } from "@/lib/event-dates";

export interface CalEvent { slug: string; title: string; date: string; endDate?: string; city: string; when: string; externalUrl?: string }

const DAY = 86400000;
const utc = (iso: string) => { const p = isoParts(iso); return Date.UTC(p.y, p.m, p.d); };

/** A month grid with the days of other organisations' events marked, and the events of that month listed beside it. */
export function EventCalendar({ events, start }: { events: CalEvent[]; start: string }) {
  const s = isoParts(start);
  const [ym, setYm] = useState({ y: s.y, m: s.m });
  const first = Date.UTC(ym.y, ym.m, 1);
  const days = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate();
  const offset = (new Date(first).getUTCDay() + 6) % 7; // Monday first
  const marked = useMemo(() => {
    const set = new Set<number>();
    for (const e of events) for (let t = utc(e.date); t <= utc(e.endDate ?? e.date); t += DAY) set.add(t);
    return set;
  }, [events]);
  const inMonth = events.filter((e) => {
    const a = utc(e.date), b = utc(e.endDate ?? e.date);
    return a <= Date.UTC(ym.y, ym.m + 1, 0) && b >= first;
  });
  const step = (n: number) => setYm(({ y, m }) => { const d = new Date(Date.UTC(y, m + n, 1)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; });
  return (
    <div className="cal">
      <div className="cal-grid">
        <div className="cal-head">
          <div><h3 className="serif">{monthName(ym.m)} {ym.y}</h3><p>{inMonth.length} event{inMonth.length === 1 ? "" : "s"}</p></div>
          <div className="cal-nav">
            <button type="button" onClick={() => step(-1)} aria-label="Previous month">Prev</button>
            <button type="button" onClick={() => step(1)} aria-label="Next month">Next</button>
          </div>
        </div>
        <div className="cal-days" role="grid" aria-label={`${monthName(ym.m)} ${ym.y}`}>
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} className="cal-dow">{d}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={`o${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const on = marked.has(Date.UTC(ym.y, ym.m, i + 1));
            return <span key={i} className={on ? "cal-day on" : "cal-day"} aria-label={on ? `${i + 1}, has an event` : undefined}>{i + 1}</span>;
          })}
        </div>
      </div>
      <ul className="cal-list">
        {inMonth.length === 0 && <li className="cal-empty">No events this month.</li>}
        {inMonth.map((e) => (
          <li key={e.slug}>
            <div><strong>{e.title}</strong><p>{e.when}, {e.city}</p></div>
            {e.externalUrl && <a href={e.externalUrl} target="_blank" rel="noopener noreferrer">Event website</a>}
          </li>
        ))}
      </ul>
    </div>
  );
}
