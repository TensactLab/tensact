import type { Metadata } from "next";
import { DM_Mono, DM_Sans, Instrument_Serif } from "next/font/google";
import { ConsentBanner } from "@/components/layout/ConsentBanner";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SITE, SITE_URL } from "@/config/site";
import { getSiteSettings } from "@/lib/data";
import { getChannelVideos } from "@/lib/youtube";
import "@/styles/index.css";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE.title, template: "%s — Tensact Labs" },
  description: SITE.description,
  openGraph: { title: SITE.title, description: SITE.description, siteName: SITE.name, type: "website", url: "/", locale: "en_US" },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [videos, settings] = await Promise.all([getChannelVideos(), getSiteSettings()]);
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <div className="frame">
          <SiteHeader videos={videos} socials={settings.socials} />
          <main id="main">{children}</main>
          <SiteFooter />
          <ConsentBanner />
          <AnnouncementBar a={settings.announcement} />
        </div>
      </body>
    </html>
  );
}
