import { ContributorGrid } from "@/components/cards/ContributorGrid";
import { compact } from "@/lib/format";
import { Reveal } from "@/components/motion/Reveal";
import { Heading } from "@/components/ui/Heading";
import Link from "next/link";
import { getHomePage } from "@/lib/data";
import { getContributors, getRepos } from "@/lib/github";

/** Contributors program: how to take part, and the people who already have (read from GitHub). */
export async function Contributors() {
  const [{ contributors: c }, { people, total, commits, orgs }, repos] = await Promise.all([getHomePage(), getContributors(), getRepos()]);
  const projects = new Set(people.flatMap((p) => p.repos.map((r) => r.name))).size;
  return (
    <section className="contrib" id="contributors">
      <div>
        <p className="label">Contributors program</p>
        <Heading title={c.title} accent={c.accent} />
        {c.text && <p className="lede">{c.text}</p>}
        {total > 0 && (
          <dl className="contrib-figures">
            <div><dt>People</dt><dd>{compact(total)}</dd></div>
            <div><dt>Contributions</dt><dd>{compact(commits)}</dd></div>
            <div><dt>Projects</dt><dd>{compact(projects)}</dd></div>
          </dl>
        )}
        <ol className="contrib-steps">
          {c.steps.map((s, i) => <li key={s}><span>0{i + 1}</span>{s}</li>)}
        </ol>
        <div className="btns left">
          <Link className="btn" href="/contributors">{c.browseLabel}</Link>
        </div>
      </div>
      <Reveal y={32}>
        <ContributorGrid people={people} total={total} logo="/images/brand/logo.svg" orgs={orgs} repos={repos} />
      </Reveal>
    </section>
  );
}
