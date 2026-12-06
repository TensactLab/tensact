import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { EntryList } from "@/components/ui/EntryList";
import { POSTS } from "@/lib/content";

export const metadata: Metadata = { title: "Blog" };

export default function BlogPage() {
  return (
    <>
      <PageHeader label="Blog" title="Blog" intro="Research notes, engineering write-ups, and announcements." art="blog" />
      <EntryList items={POSTS} />
    </>
  );
}
