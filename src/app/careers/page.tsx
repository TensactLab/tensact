import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCareersPage } from "@/lib/data";

export const metadata: Metadata = { title: "Careers", description: "Open roles and how we work at Tensact Labs." };

export default async function CareersPage() {
  const c = await getCareersPage();
  return (
    <>
      <PageHeader label="Careers" title={c.title} intro={c.intro} />

      <section className="sec left" id="roles">
        <p className="label">{c.rolesTitle}</p>
        {c.roles.length === 0 ? (
          <p className="lede left">{c.emptyNote}</p>
        ) : (
          <ul className="roles">
            {c.roles.map((r) => (
              <li key={r.slug}>
                <Reveal y={16}>
                  <Link href={`/careers/${r.slug}`} className="role">
                    <div className="role-main"><h3 className="serif">{r.title}</h3><p>{r.summary}</p></div>
                    <dl className="role-meta">
                      <div><dt>Team</dt><dd>{r.team}</dd></div>
                      <div><dt>Location</dt><dd>{r.location}</dd></div>
                      <div><dt>Type</dt><dd>{r.type}</dd></div>
                    </dl>
                    <span className="btn ghost">View role</span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
        <p className="role-open">{c.openApplication} <Link href="/contact">Write to us</Link></p>
      </section>

      <section className="band dark how-we-work" aria-label={c.perksTitle}>
        <div className="wrap">
          <p className="label">{c.perksTitle}</p>
          <ol>
            {c.perks.map((p, i) => (
              <li key={p.title}><span>{String(i + 1).padStart(2, "0")}</span><h3 className="serif">{p.title}</h3><p>{p.text}</p></li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
