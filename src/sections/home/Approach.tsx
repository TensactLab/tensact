import { Illustration } from "@/components/ui/Illustration";
import { getHomeContent, getPrinciples } from "@/lib/content";
import { cols } from "@/lib/ui";

export async function Approach() {
  const [{ approach }, principles] = await Promise.all([getHomeContent(), getPrinciples()]);
  return (
    <>
      <section className="sec" id="approach">
        <p className="label">{approach.label}</p>
        <h2 className="serif h2">{approach.title}</h2>
        <p className="lede">{approach.lede}</p>
      </section>
      <div className="art"><Illustration name="approach" ratio="16 / 5" /></div>
      <div className="cells ticks p5" style={cols(2, 5)}>
        {principles.map((p) => <div key={p}>{p}</div>)}
      </div>
      <div className="strip" aria-hidden="true" />
    </>
  );
}
