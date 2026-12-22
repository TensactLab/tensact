import { ContributorBadge, TIERS } from "@/components/cards/ContributorBadge";
import { ContributorGrid } from "@/components/cards/ContributorGrid";
import { Reveal } from "@/components/motion/Reveal";
import { Heading } from "@/components/ui/Heading";
import { GITHUB } from "@/config/site";
import { getHomePage } from "@/lib/data";
import { getContributors } from "@/lib/github";

/** Contributors program: how to take part, and the people who already have (read from GitHub). */
export async function Contributors() {
  const [{ contributors: c }, { people, total, commits }] = await Promise.all([getHomePage(), getContributors()]);
  const projects = new Set(people.flatMap((p) => p.repos.map((r) => r.name))).size;
  return (
    <section className="contrib" id="contributors">
      <div>
        <p className="label">Contributors program</p>
        <Heading title={c.title} accent={c.accent} />
        {c.text && <p className="lede">{c.text}</p>}
        {total > 0 && (
          <dl className="contrib-figures">
            <div><dt>People</dt><dd>{total}</dd></div>
            <div><dt>Contributions</dt><dd>{commits}</dd></div>
            <div><dt>Projects</dt><dd>{projects}</dd></div>
          </dl>
        )}
        <ol className="contrib-steps">
          {c.steps.map((s, i) => <li key={s}><span>0{i + 1}</span>{s}</li>)}
        </ol>
        <div className="cbadges">
          <p className="label">Badges</p>
          <ul>
            {[...TIERS].reverse().map((t) => (
              <li key={t.tier}><ContributorBadge tier={t.tier} size={22} /><span>{t.min}</span><em>{t.name}</em></li>
            ))}
          </ul>
        </div>
        <div className="btns left">
          <a className="btn" href={GITHUB.url} target="_blank" rel="noopener noreferrer">{c.ctaLabel}</a>
          <a className="btn ghost" href={`${GITHUB.url}?tab=repositories`} target="_blank" rel="noopener noreferrer">{c.browseLabel}</a>
        </div>
      </div>
      <Reveal y={32}>
        <ContributorGrid people={people} total={total} logo="/images/brand/logo.svg" />
      </Reveal>
    </section>
  );
}
