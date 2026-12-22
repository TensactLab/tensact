import { AsciiArt } from "@/components/ascii/AsciiArt";
import { Reveal } from "@/components/motion/Reveal";
import { Heading } from "@/components/ui/Heading";
import { getHomePage } from "@/lib/data";
import { NewsletterForm } from "./NewsletterForm";

export async function Newsletter() {
  const { newsletter } = await getHomePage();
  return (
    <section className="band newsletter" id="newsletter">
      <div className="wave"><AsciiArt scene="wave" seed={4} /></div>
      <div className="wrap">
        <Reveal><div className="nl">
          <div>
            <Heading title={newsletter.title} accent={newsletter.accent} />
            {newsletter.text && <p className="lede">{newsletter.text}</p>}
          </div>
          <NewsletterForm placeholder={newsletter.placeholder} button={newsletter.button} note={newsletter.note} />
        </div></Reveal>
      </div>
    </section>
  );
}
