import type { SiteSettings } from "@/lib/data/types";

/** Defaults for the global settings. In Sanity: "Site settings". Anything set there replaces these. */
export const SITE_SETTINGS: SiteSettings = {
  name: "Tensact Labs",
  description: "Tensact Labs explores and develops technologies across software, distributed systems, cryptography, and emerging computational systems.",
  contactEmail: "hello@tensactlab.com",
  footerBlurb: "Tensact Labs is an independent technology research and development organization exploring the foundations of emerging technologies and complex computational systems.",
  disclaimer: "Tensact Labs publishes research and open source software. Nothing on this site is investment, legal or financial advice.",
  announcement: { enabled: true, badge: "Update", text: "Our 2027 research programme is open", linkLabel: "Read more", href: "/news/research-programme-2027", images: ["/images/news/research-programme-2027.svg"] },
  socials: [
    { label: "LinkedIn", href: "https://linkedin.com/company/tensactlab", icon: "linkedin" },
    { label: "X", href: "https://x.com/tensactlab", icon: "x" },
    { label: "YouTube", href: "https://youtube.com/@tensactlab", icon: "youtube" },
    { label: "Reddit", href: "https://www.reddit.com/user/tensactlab", icon: "reddit" },
    { label: "Medium", href: "https://medium.com/tensactlab", icon: "medium" },
  ],
};
