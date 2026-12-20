import type { Metadata } from "next";
import { LegalDocument, legalTitle } from "@/components/ui/LegalDocument";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await legalTitle("cookies") };
}

export default function CookiesPage() {
  return <LegalDocument slug="cookies" />;
}
