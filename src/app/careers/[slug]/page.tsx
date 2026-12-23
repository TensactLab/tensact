import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCareerRole, getCareersPage, getSiteSettings } from "@/lib/data";
import { ApplyForm } from "@/sections/careers/ApplyForm";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getCareersPage()).roles.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await getCareerRole((await params).slug);
  return r ? { title: `${r.title}, Careers`, description: r.summary } : { title: "Not found" };
}

export default async function RolePage({ params }: Props) {
  const [role, careers, site] = await Promise.all([getCareerRole((await params).slug), getCareersPage(), getSiteSettings()]);
  if (!role) notFound();
  return (
    <>
      <div className="band page-band small" aria-hidden="true" />
      <article className="role-page">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/careers">Careers</Link><span aria-hidden="true">/</span><span>{role.title}</span></nav>
        <div className="role-layout">
          <div className="role-text">
            <h1 className="serif article-title">{role.title}</h1>
            <p className="role-chips"><span>{role.type}</span><span>{role.location}</span><span>{role.team}</span></p>
            <p className="role-lead">{role.summary}</p>
            {role.responsibilities?.length > 0 && (<><h2 className="role-h">Key responsibilities</h2><ul className="role-list">{role.responsibilities.map((x) => <li key={x}>{x}</li>)}</ul></>)}
            {role.profile?.length > 0 && (<><h2 className="role-h">Candidate profile</h2><ul className="role-list">{role.profile.map((x) => <li key={x}>{x}</li>)}</ul></>)}
          </div>
          <aside className="role-terms" aria-label="The terms">
            <div className="role-terms-head"><h2 className="serif">The terms</h2><span className="open-dot">Open</span></div>
            <dl>
              <div><dt>Location</dt><dd>{role.location}</dd></div>
              <div><dt>Type</dt><dd>{role.type}</dd></div>
              <div><dt>Applications</dt><dd><a href={`mailto:${site.contactEmail}?subject=${encodeURIComponent(`Application: ${role.title}`)}`}>{site.contactEmail}</a></dd></div>
            </dl>
            <a className="btn full" href="#apply">Apply for this role</a>
          </aside>
        </div>
        <section id="apply" className="role-apply">
          <h2 className="serif">Apply for this role</h2>
          <ApplyForm role={role.title} note={careers.applyNote} email={site.contactEmail} />
          <p className="role-back"><Link href="/careers">All open roles</Link></p>
        </section>
      </article>
    </>
  );
}
