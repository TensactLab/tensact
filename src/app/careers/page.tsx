import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCareersPage, getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Careers", description: "Open roles and how we work at Tensact Labs." };

export default async function CareersPage() {
  const [c, s] = await Promise.all([getCareersPage(), getSiteSettings()]);
  const mail = (subject: string) => `mailto:${s.contactEmail}?subject=${encodeURIComponent(subject)}`;
  return (
    <>
      <PageHeader label="Careers" title={c.title} intro={c.intro} banner="dunes" />

      <section className="sec left">
        <p className="label">{c.perksTitle}</p>
        <ul className="pgrid perks">
          {c.perks.map((p, i) => (
            <li key={p.title}><span>{String(i + 1).padStart(2, "0")}</span><div><strong>{p.title}</strong><p>{p.text}</p></div></li>
          ))}
        </ul>
      </section>

      <section className="sec left" id="roles">
        <p className="label">{c.rolesTitle}</p>
        {c.roles.length === 0 ? (
          <p className="lede left">{c.emptyNote}</p>
        ) : (
          <ul className="roles">
            {c.roles.map((r) => (
              <Reveal key={r.title} y={16}>
                <li className="role">
                  <div className="role-main">
                    <h3 className="serif">{r.title}</h3>
                    <p>{r.summary}</p>
                  </div>
                  <dl className="role-meta">
                    <div><dt>Team</dt><dd>{r.team}</dd></div>
                    <div><dt>Location</dt><dd>{r.location}</dd></div>
                    <div><dt>Type</dt><dd>{r.type}</dd></div>
                  </dl>
                  <a className="btn ghost" href={mail(`Application: ${r.title}`)}>Apply</a>
                </li>
              </Reveal>
            ))}
          </ul>
        )}
        <p className="role-open">{c.openApplication} <Link href="/contact">Write to us</Link></p>
      </section>
    </>
  );
}
