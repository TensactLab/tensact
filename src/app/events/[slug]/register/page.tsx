import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventRegisterForm } from "@/components/events/EventRegisterForm";
import { getEvent, getEvents } from "@/lib/data";
import { eventWhen } from "@/lib/event-dates";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ for?: string }> };

export async function generateStaticParams() {
  return (await getEvents()).filter((e) => e.status === "upcoming" || e.status === "planned").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEvent((await params).slug);
  return { title: e ? `Request an invite, ${e.title}` : "Not found" };
}

export default async function RegisterPage({ params, searchParams }: Props) {
  const [e, q] = await Promise.all([getEvent((await params).slug), searchParams]);
  if (!e || (e.status !== "upcoming" && e.status !== "planned")) notFound();
  return (
    <>
      <div className="ev-hero ev-hero-short">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/events">Events</Link><span aria-hidden="true">/</span><Link href={`/events/${e.slug}`}>{e.title}</Link></nav>
        <h1 className="serif">Request an invite</h1>
        <dl className="ev-facts"><div><dt>Event</dt><dd>{e.title}</dd></div><div><dt>City</dt><dd>{e.city}</dd></div><div><dt>Date</dt><dd>{eventWhen(e)}</dd></div><div><dt>Format</dt><dd>{e.format}</dd></div></dl>
      </div>
      <section className="sec left ev-form-wrap">
        <h2 className="serif h2">Application form</h2>
        <p className="lede left">Applications are reviewed on a rolling basis. If successful, you will receive a confirmation email. If you can no longer attend, please let us know so we can offer your place to someone else.</p>
        <EventRegisterForm event={e.title} initialFor={q.for === "speak" ? "Apply to speak" : "Apply to attend"} />
      </section>
    </>
  );
}
