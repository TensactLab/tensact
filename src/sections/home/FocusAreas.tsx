import { AsciiArt } from "@/components/ascii/AsciiArt";
import { SCENE_NAMES, type SceneName } from "@/components/ascii/scenes";
import { Heading } from "@/components/ui/Heading";
import { getFocusAreas, getHomePage } from "@/lib/data";
import { FocusTabs } from "./FocusTabs";

/** Used when an area has no scene chosen: in order, so each area looks different. */
const DEFAULT_SCENES: SceneName[] = ["cube", "network", "knot", "neural", "racks", "atom"];

export async function FocusAreas() {
  const [{ focus }, areas] = await Promise.all([getHomePage(), getFocusAreas()]);
  if (!areas.length) return null;
  const items = areas.map((a, i) => {
    const scene = (SCENE_NAMES as string[]).includes(a.scene ?? "") ? (a.scene as SceneName) : DEFAULT_SCENES[i % DEFAULT_SCENES.length];
    return { title: a.title, text: a.text, art: <AsciiArt scene={scene} dark label={`${a.title}: ASCII illustration`} /> };
  });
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
