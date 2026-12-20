import Link from "next/link";
import { PaperCard } from "@/components/cards/PaperCard";
import { Heading } from "@/components/ui/Heading";
import { getHomePage, getLatestResearchPapers } from "@/lib/data";

export async function ResearchSection() {
  const [{ research }, papers] = await Promise.all([getHomePage(), getLatestResearchPapers(3)]);
  if (!papers.length) return null;
  return (
    <section className="sec left" id="research">
      <Heading title={research.title} accent={research.accent} />
      {research.text && <p className="lede">{research.text}</p>}
      <div className="card-grid papers">
        {papers.map((p) => <PaperCard key={p.slug} p={p} />)}
      </div>
      <Link href="/research" className="more-link">All research papers →</Link>
    </section>
  );
}
