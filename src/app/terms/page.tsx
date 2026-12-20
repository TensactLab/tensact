import type { Metadata } from "next";
import { LegalDocument, legalTitle } from "@/components/ui/LegalDocument";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await legalTitle("terms") };
}

export default function TermsPage() {
  return <LegalDocument slug="terms" />;
}
