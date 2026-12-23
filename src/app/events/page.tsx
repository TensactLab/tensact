import type { Metadata } from "next";
import Link from "next/link";
import { EventCalendar } from "@/components/events/EventCalendar";
import { EventCard } from "@/components/events/EventCard";
import { Reveal } from "@/components/motion/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";
import { getEvents } from "@/lib/data";
import { eventWhen } from "@/lib/event-dates";

export const metadata: Metadata = { title: "Events", description: "Events hosted by Tensact Labs, and where else to find the team." };

const byDate = (a: { date?: string }, b: { date?: string }) => (a.date ?? "").localeCompare(b.date ?? "");

export default async function EventsPage() {
  const all = await getEvents();
  const upcoming = all.filter((e) => e.status === "upcoming").sort(byDate);
  const planned = all.filter((e) => e.status === "planned").sort(byDate);
  const attending = all.filter((e) => e.status === "attending" && e.date).sort(byDate);
  const past = all.filter((e) => e.status === "past").sort((a, b) => byDate(b, a));
  const start = (attending[0]?.date ?? upcoming[0]?.date ?? new Date().toISOString().slice(0, 10));
  return (
    <>
      <PageHeader label="Events" title="Events we host." intro={`We share the purpose of each event, how participation is decided, and what we learned. ${upcoming.length} event${upcoming.length === 1 ? " is" : "s are"} scheduled${planned.length ? `, and ${planned.length} more ${planned.length === 1 ? "is" : "are"} planned` : ""}.`} />

      {upcoming.length > 0 && (
        <section className="sec left ev-section" id="upcoming">
          <p className="label">Upcoming</p>
          <div className="ev-stack">
            {upcoming.map((e, i) => <Reveal key={e.slug} y={20} delay={i * 0.06}><EventCard e={e} request /></Reveal>)}
          </div>
        </section>
      )}

      {planned.length > 0 && (
        <section className="sec left ev-section" id="planned">
          <p className="label">Planned</p>
          <ul className="ev-plan">
            {planned.map((e) => (
              <li key={e.slug}>
                <Link href={`/events/${e.slug}`}>
                  <span><strong className="serif">{e.city}</strong><em>{eventWhen(e)}</em></span>
                  <span className="ev-plan-t">{e.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="sec left ev-section" id="calendar">
        <h2 className="serif h2">Where else to <em>find us.</em></h2>
        <p className="lede left">Events we attend but do not host: who is going and what they are doing there.</p>
        <EventCalendar start={start} events={attending.map((e) => ({ slug: e.slug, title: e.title, date: e.date as string, endDate: e.endDate, city: e.city, when: eventWhen(e), externalUrl: e.externalUrl }))} />
      </section>

      {past.length > 0 && (
        <section className="sec left ev-section" id="past">
          <h2 className="serif h2">Past <em>events.</em></h2>
          <div className="ev-stack">
            {past.map((e, i) => <Reveal key={e.slug} y={20} delay={i * 0.05}><EventCard e={e} /></Reveal>)}
          </div>
        </section>
      )}
    </>
  );
}
