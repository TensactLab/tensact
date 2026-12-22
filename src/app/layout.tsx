import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import { ConsentBanner } from "@/components/layout/ConsentBanner";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SITE, SITE_URL } from "@/config/site";
import { getSiteSettings } from "@/lib/data";
import { getChannelVideos } from "@/lib/youtube";
import "@/styles/index.css";

// Geist Mono (Vercel) is the site font. See styles/tokens.css.
const geist = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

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
    <html lang="en" className={geist.variable}>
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
