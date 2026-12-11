import type { Metadata } from "next";
import { EntryList } from "@/components/ui/EntryList";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/format";
import { getResearchPapers } from "@/lib/data";

export const metadata: Metadata = { title: "Research papers" };

export default async function ResearchPage() {
  const papers = await getResearchPapers();
  return (
    <>
      <PageHeader label="Research papers" title="Research papers" intro="Papers, notes, and technical reports from Tensact Labs." art="research" />
      <EntryList items={papers.map((p) => ({ key: p.slug, href: `/research/${p.slug}`, meta: `${formatDate(p.date)} · ${p.area}`, title: p.title, summary: p.summary, tag: p.placeholder ? "Placeholder" : undefined }))} />
    </>
  );
}
