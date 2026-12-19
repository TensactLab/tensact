import { ContributorGrid } from "@/components/cards/ContributorGrid";
import { GITHUB } from "@/config/site";
import { getContributors } from "@/lib/github";

/** The grid has room for 30 people. */
const ORDER_CAP = 30;
const STEPS = ["Pick a project", "Open a pull request", "Get listed here automatically"];

/** Contributors program: how to take part, and the people who already have (read from GitHub). */
export async function Contributors() {
  const { people, total, commits } = await getContributors();
  return (
    <section className="contrib" id="contributors">
      <div className="contrib-text">
        <p className="label">Contributors program</p>
        <h2 className="serif h2">Built in the open, with the people who build it.</h2>
        <p className="lede">Tensact Labs projects welcome contributions. Every commit, fix and idea from the community is recorded on GitHub and credited here.</p>
        {total > 0 && <p className="contrib-stat">{total} contributor{total === 1 ? "" : "s"} · {commits} contribution{commits === 1 ? "" : "s"}</p>}
        <ol className="contrib-steps">
          {STEPS.map((s, i) => <li key={s}><span>0{i + 1}</span>{s}</li>)}
        </ol>
        <div className="btns left">
          <a className="btn" href={GITHUB.url} target="_blank" rel="noopener noreferrer">Become a contributor</a>
          <a className="btn ghost" href={`${GITHUB.url}?tab=repositories`} target="_blank" rel="noopener noreferrer">Browse projects</a>
        </div>
      </div>
      <ContributorGrid people={people.slice(0, ORDER_CAP)} total={total} logo="/images/brand/logo.svg" />
    </section>
  );
}
