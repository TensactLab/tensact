import Link from "next/link";
import type { EventItem } from "@/lib/data/types";
import { eventWhen } from "@/lib/event-dates";

/** Large event card. The whole card opens the event; the request button sits above it as its own link. */
export function EventCard({ e, request }: { e: EventItem; request?: boolean }) {
  return (
    <article className={`ev-card${e.image ? " has-img" : ""}`}>
      {e.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ev-card-img" src={e.image} alt="" loading="lazy" />
      )}
      <Link href={`/events/${e.slug}`} className="ev-card-link" aria-label={`${e.title}, ${e.city}, ${eventWhen(e)}`} />
      <div className="ev-card-body">
        <div>
          <h3 className="serif">{e.title}</h3>
          <p className="ev-card-sub">{e.format}</p>
          <p className="ev-card-when-m">{e.city}, {eventWhen(e)}</p>
          {request && <Link className="btn light ev-card-btn" href={`/events/${e.slug}/register`}>Request an invite</Link>}
        </div>
        <p className="ev-card-when"><strong>{e.city}</strong><span>{eventWhen(e)}</span></p>
      </div>
    </article>
  );
}
