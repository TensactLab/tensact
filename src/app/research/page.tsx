import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchableGrid } from "@/components/ui/SearchableGrid";
import { getResearchPapers } from "@/lib/data";

export const metadata: Metadata = { title: "Research papers" };

export default async function ResearchPage() {
  const papers = await getResearchPapers();
  return (
    <>
      <PageHeader label="Research papers" title="Research papers" intro="Papers, notes, and technical reports from Tensact Labs. Select a paper to open the PDF." />
      <section className="browse">
        <SearchableGrid kind="papers" label="Search research papers" items={papers.map((p) => ({ slug: p.slug, title: p.title, summary: p.summary, area: p.area, date: p.date, pdf: p.pdf, preview: p.preview }))} />
      </section>
    </>
  );
}
