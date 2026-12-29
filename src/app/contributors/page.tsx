import type { Metadata } from "next";
import { compact } from "@/lib/format";
import { ContributorDirectory } from "@/components/cards/ContributorDirectory";
import { ContributorBadge, TIERS } from "@/components/cards/ContributorBadge";
import { RepoList } from "@/components/cards/RepoList";
import { PageHeader } from "@/components/ui/PageHeader";
import { getHomePage } from "@/lib/data";
import { getContributors, getRepos } from "@/lib/github";

export const metadata: Metadata = { title: "Contributors", description: "Find a project, make a contribution, and see the people who build in the open." };

export default async function ContributorsPage() {
  const [{ contributors: c }, { people, total, commits, orgs }, repos] = await Promise.all([getHomePage(), getContributors(), getRepos()]);
  return (
    <>
      <PageHeader label="Contributors program" title="Built in the open" intro={c.text ?? ""} />

      <section className="sec left cp-top">
        <div>
          <p className="label">How to take part</p>
          <ol className="contrib-steps">
            {["Find a project below", "Pick an open issue or propose an idea", "Open a pull request", "Get listed here automatically"].map((s, i) => <li key={s}><span>0{i + 1}</span>{s}</li>)}
          </ol>
        </div>
        <div>
          <p className="label">Badges</p>
          <ul className="cp-tiers">
            {[...TIERS].reverse().map((t) => (
              <li key={t.tier}><strong>{t.name}<ContributorBadge tier={t.tier} size={16} /></strong><span>{t.min} contributions</span></li>
            ))}
          </ul>
          <p className="cp-hint">Open a contributor to see the badge they have earned.</p>
        </div>
      </section>

      <section className="sec left" id="projects">
        <p className="label">Projects to contribute to</p>
        <dl className="contrib-figures">
          <div><dt>Projects</dt><dd>{compact(repos.length)}</dd></div>
          {total > 0 && <div><dt>Contributors</dt><dd>{compact(total)}</dd></div>}
          {total > 0 && <div><dt>Contributions</dt><dd>{compact(commits)}</dd></div>}
        </dl>
        {repos.length ? <RepoList repos={repos} orgs={orgs} /> : <p className="lede left">Projects will appear here as soon as they are public.</p>}
      </section>

      <section className="sec left">
        <p className="label">Everyone who contributed</p>
        {people.length ? <ContributorDirectory people={people} /> : <p className="lede left">No contributors are listed yet. Yours could be the first.</p>}
      </section>
    </>
  );
}
