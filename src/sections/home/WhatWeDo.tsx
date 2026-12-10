import { Illustration } from "@/components/ui/Illustration";
import { getFocusAreas, getHomeContent } from "@/lib/data";

/** Stacked feature blocks: text on the left, a large illustration on the right. */
export async function WhatWeDo() {
  const [{ whatWeDo }, areas] = await Promise.all([getHomeContent(), getFocusAreas()]);
  return (
    <>
      <section className="sec" id="areas">
        <p className="label">{whatWeDo.label}</p>
        <h2 className="serif h2">{whatWeDo.title}</h2>
        <p className="lede">{whatWeDo.lede}</p>
      </section>
      <div className="features">
        {areas.map((a, i) => (
          <article key={a.title} className="feature">
            <div className="feature-text">
              <span className="label">{String(i + 1).padStart(2, "0")}</span>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </div>
            <div className="feature-art">
              <Illustration name={`area-${i + 1}`} ratio="16 / 8" />
            </div>
          </article>
        ))}
      </div>
      <div className="strip" aria-hidden="true" />
    </>
  );
}
