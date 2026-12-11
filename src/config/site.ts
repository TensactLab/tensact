/** Absolute site URL used for social previews. Set NEXT_PUBLIC_SITE_URL to your custom domain. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://tensact.vercel.app");

export const SITE = {
  name: "Tensact Labs",
  logo: "Tensact Lab",
  title: "Tensact Labs — Research and Technology",
  description:
    "Tensact Labs explores and develops technologies across software, distributed systems, cryptography, and emerging computational systems.",
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Research papers", href: "/research" },
  { label: "Project showcase", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "News", href: "/news" },
] as const;

/** Company social profiles. Add more here and they appear in the footer, menu, and contact section. */
export const SOCIALS = [
  { label: "LinkedIn", href: "https://linkedin.com/company/tensactlab", icon: "linkedin" },
  { label: "X", href: "https://x.com/tensactlab", icon: "x" },
] as const;
