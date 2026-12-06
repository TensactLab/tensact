import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { EntryList } from "@/components/ui/EntryList";
import { RESEARCH } from "@/lib/content";

export const metadata: Metadata = { title: "Research papers" };

export default function ResearchPage() {
  return (
    <>
      <PageHeader label="Research papers" title="Research papers" intro="Papers, notes, and technical reports from Tensact Labs." art="research" />
      <EntryList items={RESEARCH} />
    </>
  );
}
