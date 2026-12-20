import type { Metadata } from "next";
import { LegalDocument, legalTitle } from "@/components/ui/LegalDocument";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await legalTitle("privacy") };
}

export default function PrivacyPage() {
  return <LegalDocument slug="privacy" />;
}
