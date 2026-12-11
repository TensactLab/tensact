import { Illustration } from "@/components/ui/Illustration";
import { Principles } from "@/components/ui/Principles";
import { getHomeContent, getPrinciples } from "@/lib/data";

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
      <Principles items={principles} />
    </>
  );
}
