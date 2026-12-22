export type Banner = "waves" | "contours" | "rings" | "bands" | "ripple" | "dunes" | "diamonds";

/** Pixel-grid illustration at the top of an inner page, then the title (last word in italic) and intro. Each page uses its own pattern. */
export function PageHeader({ label, title, intro, banner = "waves", tall }: { label: string; title: string; intro: string; banner?: Banner; tall?: boolean }) {
  const i = title.lastIndexOf(" ");
  const head = i > 0 ? title.slice(0, i) : "";
  const tail = i > 0 ? title.slice(i + 1) : title;
  return (
    <>
      <div className={`page-band${tall ? " tall" : ""}`} aria-hidden="true" style={{ backgroundImage: `url(/images/banners/${banner}.png)` }} />
      <section className="sec page-head">
        <p className="label">{label}</p>
        <h1 className="serif h1">{head} <em>{tail}</em></h1>
        <p className="lede">{intro}</p>
      </section>
    </>
  );
}
