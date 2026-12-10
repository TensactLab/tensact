import { getFocusAreas, getHomeContent } from "@/lib/content";
import { cols } from "@/lib/ui";

export async function WhatWeDo() {
  const [{ whatWeDo }, areas] = await Promise.all([getHomeContent(), getFocusAreas()]);
  return (
    <>
      <section className="sec" id="areas">
        <p className="label">{whatWeDo.label}</p>
        <h2 className="serif h2">{whatWeDo.title}</h2>
        <p className="lede">{whatWeDo.lede}</p>
      </section>
      <div className="cells areas" style={cols(1, 3)}>
        {areas.map((a, i) => (
          <div key={a.title} className="area">
            <span className="label">{String(i + 1).padStart(2, "0")}</span>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </div>
        ))}
      </div>
      <div className="strip" aria-hidden="true" />
    </>
  );
}
