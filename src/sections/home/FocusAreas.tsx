import { Heading } from "@/components/ui/Heading";
import { Illustration } from "@/components/ui/Illustration";
import { getFocusAreas, getHomePage } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";
import { FocusTabs } from "./FocusTabs";

export async function FocusAreas() {
  const [{ focus }, areas] = await Promise.all([getHomePage(), getFocusAreas()]);
  if (!areas.length) return null;
  const items = areas.map((a, i) => ({
    title: a.title,
    text: a.text,
    // An illustration uploaded in the CMS wins; otherwise the bundled area-N.svg is used.
    // eslint-disable-next-line @next/next/no-img-element
    art: a.art ? <img className="illus" src={sanityImage(a.art, 1200)} alt="" /> : <Illustration name={`area-${i + 1}`} ratio="16 / 9" alt={`${a.title}: animated illustration`} />,
  }));
  return (
    <section className="sec left" id="areas">
      <Heading title={focus.title.replace(/\b(Six|Five|Four|Seven)\b/, () => numberWord(areas.length))} accent={focus.accent} />
      {focus.text && <p className="lede">{focus.text}</p>}
      <FocusTabs items={items} />
    </section>
  );
}

function numberWord(n: number) {
  return ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][n] ?? String(n);
}
