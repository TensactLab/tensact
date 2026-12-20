import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { getFaqs, getHomePage } from "@/lib/data";

/** Dark band with questions and answers. Uses <details>, so it works without JavaScript. */
export async function Faq() {
  const [{ faq }, faqs] = await Promise.all([getHomePage(), getFaqs()]);
  if (!faqs.length) return null;
  return (
    <section className="band dark" id="faq">
      <div className="wrap faq">
        <div className="faq-head">
          <Heading title={faq.title} accent={faq.accent} />
          {faq.text && <p>{faq.text}</p>}
          <Link href={faq.ctaHref} className="btn light">{faq.ctaLabel}</Link>
        </div>
        <Reveal className="faq-list">
          {faqs.map((f) => (
            <details key={f.question}>
              <summary>{f.question}<span aria-hidden="true" /></summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
