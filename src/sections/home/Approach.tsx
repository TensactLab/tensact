import { getHomeContent, getPrinciples } from "@/lib/data";
import { ApproachDiagram, type DiagramNode } from "./ApproachDiagram";

const ICONS: DiagramNode["icon"][] = ["bulb", "search", "gear", "nodes"];

export async function Approach() {
  const [{ approach }, principles] = await Promise.all([getHomeContent(), getPrinciples()]);
  // Principles 1-2 sit on the left of the logo, 3-4 on the right.
  const nodes = ICONS.map((icon, i) => ({ icon, label: principles[i] })) as [DiagramNode, DiagramNode, DiagramNode, DiagramNode];
  return (
    <>
      <section className="sec" id="approach">
        <p className="label">{approach.label}</p>
        <h2 className="serif h2">{approach.title}</h2>
        <p className="lede">{approach.lede}</p>
      </section>
      <div className="diagram-wrap">
        <ApproachDiagram nodes={nodes} />
      </div>
    </>
  );
}
