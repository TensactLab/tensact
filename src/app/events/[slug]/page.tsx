import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent, getEvents, getSiteSettings } from "@/lib/data";
import { eventWhen } from "@/lib/event-dates";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getEvents()).filter((e) => e.status !== "attending").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEvent((await params).slug);
  if (!e) return { title: "Not found" };
  const title = `${e.title}, ${e.city}`;
  return { title, description: e.summary, alternates: { canonical: `/events/${e.slug}` }, openGraph: { type: "website", title, description: e.summary, url: `/events/${e.slug}` }, twitter: { card: "summary_large_image", title, description: e.summary } };
}

export default async function EventPage({ params }: Props) {
  const [e, site] = await Promise.all([getEvent((await params).slug), getSiteSettings()]);
  if (!e || e.status === "attending") notFound();
  const open = e.status === "upcoming" || e.status === "planned";
  const facts = [{ k: "City", v: e.city }, { k: "Date", v: eventWhen(e) }, { k: "Format", v: e.format }, ...(e.venue ? [{ k: "Venue", v: e.venue }] : [])];
  return (
    <>
      <div className="ev-hero" style={e.image ? { backgroundImage: `linear-gradient(rgba(18,19,17,.72), rgba(18,19,17,.9)), url(${e.image})` } : undefined}>
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/events">Events</Link><span aria-hidden="true">/</span><span>{e.title}</span></nav>
        <h1 className="serif">{e.title}, {e.city}</h1>
        <p className="ev-hero-lede">{e.summary}</p>
        {open && (
          <div className="btns left">
            <Link className="btn light" href={`/events/${e.slug}/register`}>Request an invite</Link>
            {e.agenda.length > 0 && <a className="btn ghost-light" href="#agenda">View agenda</a>}
          </div>
        )}
        <dl className="ev-facts">{facts.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl>
      </div>

      {e.about.length > 0 && (
        <section className="sec left ev-split" id="about">
          <h2 className="serif h2">About the <em>event.</em></h2>
          <div className="ev-prose">{e.about.map((p) => <p key={p}>{p}</p>)}</div>
        </section>
      )}

      {e.speakers.length > 0 && (
        <section className="sec left" id="speakers">
          <h2 className="serif h2">Speakers and <em>hosts.</em></h2>
          <ul className="ev-speakers">
            {e.speakers.map((s) => (
              <li key={s.name}>
                <span className="ev-initial" aria-hidden="true">{s.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                <div><strong className="serif">{s.name}</strong><p>{s.role}</p><p className="ev-org">{s.org}</p></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {e.agenda.length > 0 && (
        <section className="sec left" id="agenda">
          <h2 className="serif h2">Agenda.</h2>
          <ol className="ev-agenda">
            {e.agenda.map((a) => (
              <li key={`${a.time}-${a.title}`}><time>{a.time}</time><span className="ev-kind">{a.kind}</span><strong>{a.title}</strong></li>
            ))}
          </ol>
          <p className="ev-note">Times are local to {e.city}.</p>
        </section>
      )}

      {e.faqs.length > 0 && (
        <section className="sec left ev-split" id="faq">
          <div>
            <h2 className="serif h2">FAQs.</h2>
            <p className="lede left">For questions or more information, please email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></p>
          </div>
          <div className="ev-faq">
            {e.faqs.map((f) => (
              <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </section>
      )}

      {open && (
        <section className="band dark ev-cta">
          <div className="wrap">
            <h2 className="serif">Get in <em>touch.</em></h2>
            <p>Places are limited and requests are reviewed on a rolling basis. If you would like to attend, speak or partner with us, please complete the request form.</p>
            <div className="btns">
              <Link className="btn light" href={`/events/${e.slug}/register`}>Request an invite</Link>
              <Link className="btn ghost-light" href={`/events/${e.slug}/register?for=speak`}>Request to speak</Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
