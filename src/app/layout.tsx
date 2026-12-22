import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { ConsentBanner } from "@/components/layout/ConsentBanner";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SITE, SITE_URL } from "@/config/site";
import { getSiteSettings } from "@/lib/data";
import { getChannelVideos } from "@/lib/youtube";
import "@/styles/index.css";

// Stand-in monospace shown while Tabular loads, or if it is blocked. The site font is Tabular (see styles/tokens.css).
const fallback = JetBrains_Mono({ subsets: ["latin"], variable: "--font-fallback", display: "swap" });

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
    <html lang="en" className={fallback.variable}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        {/* Tabular, free from Fontshare (Indian Type Foundry). */}
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=tabular@400&display=swap" />
      </head>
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
