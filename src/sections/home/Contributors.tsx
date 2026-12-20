import { ContributorGrid } from "@/components/cards/ContributorGrid";
import { Heading } from "@/components/ui/Heading";
import { GITHUB } from "@/config/site";
import { getHomePage } from "@/lib/data";
import { getContributors } from "@/lib/github";

/** The grid has room for 30 people. */
const ORDER_CAP = 30;

/** Contributors program: how to take part, and the people who already have (read from GitHub). */
export async function Contributors() {
  const [{ contributors: c }, { people, total, commits }] = await Promise.all([getHomePage(), getContributors()]);
  return (
    <section className="contrib" id="contributors">
      <div className="contrib-text">
        <p className="label">Contributors program</p>
        <Heading title={c.title} accent={c.accent} />
        {c.text && <p className="lede">{c.text}</p>}
        {total > 0 && <p className="contrib-stat">{total} contributor{total === 1 ? "" : "s"} · {commits} contribution{commits === 1 ? "" : "s"}</p>}
        <ol className="contrib-steps">
          {c.steps.map((s, i) => <li key={s}><span>0{i + 1}</span>{s}</li>)}
        </ol>
        <div className="btns left">
          <a className="btn" href={GITHUB.url} target="_blank" rel="noopener noreferrer">{c.ctaLabel}</a>
          <a className="btn ghost" href={`${GITHUB.url}?tab=repositories`} target="_blank" rel="noopener noreferrer">{c.browseLabel}</a>
        </div>
      </div>
      <ContributorGrid people={people.slice(0, ORDER_CAP)} total={total} logo="/images/brand/logo.svg" />
    </section>
  );
}
