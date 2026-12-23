import type { EventItem } from "@/lib/data/types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

/** "18 March 2027", "10 to 11 February 2027", or the label set for the event. Computed from the ISO date, never from the viewer's time zone. */
export function eventWhen(e: Pick<EventItem, "date" | "endDate" | "dateLabel">): string {
  if (e.dateLabel) return e.dateLabel;
  if (!e.date) return "Date to be announced";
  const a = parts(e.date);
  if (!e.endDate || e.endDate === e.date) return `${a.d} ${MONTHS[a.m]} ${a.y}`;
  const b = parts(e.endDate);
  if (a.m === b.m && a.y === b.y) return `${a.d} to ${b.d} ${MONTHS[a.m]} ${a.y}`;
  return `${a.d} ${MONTHS[a.m]} to ${b.d} ${MONTHS[b.m]} ${b.y}`;
}

export const monthName = (m: number) => MONTHS[m];
export const isoParts = parts;
