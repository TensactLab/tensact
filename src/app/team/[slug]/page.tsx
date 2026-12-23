import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SocialLinks, type SocialItem } from "@/components/ui/SocialLinks";
import { getSiteSettings, getTeam, getTeamMember } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getTeam()).map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = await getTeamMember((await params).slug);
  return m ? { title: `${m.name}, ${m.role}`, description: m.bio } : { title: "Not found" };
}

const handle = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export default async function TeamMemberPage({ params }: Props) {
  const [m, site] = await Promise.all([getTeamMember((await params).slug), getSiteSettings()]);
  if (!m) notFound();
  const rows: { k: string; v: string; href?: string }[] = [
    ...(m.email ? [{ k: "Email", v: m.email, href: `mailto:${m.email}` }] : []),
    ...(m.location ? [{ k: "Location", v: m.location }] : []),
    ...(m.linkedin ? [{ k: "LinkedIn", v: handle(m.linkedin), href: m.linkedin }] : []),
    ...(m.x ? [{ k: "X", v: `@${handle(m.x).split("/").pop()}`, href: m.x }] : []),
    ...(m.github ? [{ k: "GitHub", v: handle(m.github).split("/").pop() ?? m.github, href: m.github }] : []),
    ...(m.website ? [{ k: "Website", v: handle(m.website), href: m.website }] : []),
  ];
  const links: SocialItem[] = [
    ...(m.linkedin ? [{ label: `${m.name} on LinkedIn`, href: m.linkedin, icon: "linkedin" as const }] : []),
    ...(m.x ? [{ label: `${m.name} on X`, href: m.x, icon: "x" as const }] : []),
  ];
  return (
    <article className="person">
      <Link href="/about#team" className="article-back">Back to About</Link>
      <div className="person-grid">
        <div className="person-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sanityImage(m.photo, 900)} alt={m.name} width={900} height={1100} />
        </div>
        <div className="person-body">
          <p className="label">{m.role}</p>
          <h1 className="serif article-title">{m.name}</h1>
          <p className="person-bio">{m.bio}</p>
          <dl className="person-details">
            {rows.map((r) => (
              <div key={r.k}><dt>{r.k}</dt><dd>{r.href ? <a href={r.href} target={r.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">{r.v}</a> : r.v}</dd></div>
            ))}
            {!m.email && <div><dt>Contact</dt><dd><Link href="/contact">Send a message to the team</Link> or write to {site.contactEmail}</dd></div>}
          </dl>
          <SocialLinks items={links} label={`${m.name} on social media`} />
        </div>
      </div>
    </article>
  );
}
