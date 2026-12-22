import { AsciiArt } from "@/components/ascii/AsciiArt";
import type { SceneName } from "@/components/ascii/scenes";

/** Page title with the last word in italic, plus a dark ASCII band so inner pages share the home page's look. */
export function PageHeader({ label, title, intro, scene = "wave", seed = 1 }: { label: string; title: string; intro: string; scene?: SceneName; seed?: number }) {
  const i = title.lastIndexOf(" ");
  const head = i > 0 ? title.slice(0, i) : "";
  const tail = i > 0 ? title.slice(i + 1) : title;
  return (
    <>
      <section className="sec first">
        <p className="label">{label}</p>
        <h1 className="serif h1">{head} <em>{tail}</em></h1>
        <p className="lede">{intro}</p>
      </section>
      <div className="page-band" aria-hidden="true"><AsciiArt scene={scene} seed={seed} dark /></div>
    </>
  );
}
