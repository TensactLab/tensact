import type { Metadata } from "next";
import { ContributorDirectory } from "@/components/cards/ContributorDirectory";
import { TIERS } from "@/components/cards/ContributorBadge";
import { PageHeader } from "@/components/ui/PageHeader";
import { GITHUB } from "@/config/site";
import { getHomePage } from "@/lib/data";
import { getContributors } from "@/lib/github";

export const metadata: Metadata = { title: "Contributors", description: "The people who build Tensact Labs projects in the open." };

export default async function ContributorsPage() {
  const [{ contributors: c }, { people, total, commits }] = await Promise.all([getHomePage(), getContributors()]);
  const projects = new Set(people.flatMap((p) => p.repos.map((r) => r.name))).size;
  return (
    <>
      <PageHeader label="Contributors program" title="Built in the open" intro={c.text ?? ""} banner="diamonds" />

      <section className="sec left cp-top">
        <div>
          <p className="label">How to take part</p>
          <ol className="contrib-steps">
            {c.steps.map((s, i) => <li key={s}><span>0{i + 1}</span>{s}</li>)}
          </ol>
          <div className="btns left">
            <a className="btn" href={GITHUB.url} target="_blank" rel="noopener noreferrer">{c.ctaLabel}</a>
            <a className="btn ghost" href={`${GITHUB.url}?tab=repositories`} target="_blank" rel="noopener noreferrer">{c.browseLabel}</a>
          </div>
        </div>
        <div>
          <p className="label">Badges</p>
          <ul className="cp-tiers">
            {[...TIERS].reverse().map((t) => (
              <li key={t.tier}><strong>{t.name}</strong><span>{t.min} contributions</span></li>
            ))}
          </ul>
          <p className="cp-hint">Open a contributor to see the badge they have earned.</p>
        </div>
      </section>

      {total > 0 && (
        <section className="sec left">
          <dl className="contrib-figures">
            <div><dt>People</dt><dd>{total}</dd></div>
            <div><dt>Contributions</dt><dd>{commits}</dd></div>
            <div><dt>Projects</dt><dd>{projects}</dd></div>
          </dl>
        </section>
      )}

      <section className="sec left">
        <p className="label">Everyone</p>
        {people.length ? <ContributorDirectory people={people} /> : <p className="lede left">No contributors are listed yet. Yours could be the first.</p>}
      </section>
    </>
  );
}
