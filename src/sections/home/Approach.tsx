import { Heading } from "@/components/ui/Heading";
import { getAboutContent, getPrinciples } from "@/lib/data";
import { ApproachDiagram, type DiagramNode } from "./ApproachDiagram";

const ICONS: DiagramNode["icon"][] = ["bulb", "search", "gear", "nodes"];

/** About page: how we think, as a diagram with the logo in the centre. */
export async function Approach() {
  const [{ approach }, principles] = await Promise.all([getAboutContent(), getPrinciples()]);
  // Principles 1-2 sit on the left of the logo, 3-4 on the right.
  const nodes = ICONS.map((icon, i) => ({ icon, label: principles[i] })) as [DiagramNode, DiagramNode, DiagramNode, DiagramNode];
  return (
    <>
      <section className="sec" id="approach">
        <p className="label">Our approach</p>
        <Heading title={approach.title} accent={approach.accent} />
        {approach.text && <p className="lede">{approach.text}</p>}
      </section>
      <div className="diagram-wrap">
        <ApproachDiagram nodes={nodes} />
      </div>
    </>
  );
}
