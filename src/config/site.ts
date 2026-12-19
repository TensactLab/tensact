/** Absolute site URL used for social previews. Set NEXT_PUBLIC_SITE_URL to your custom domain. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://tensact.zequel.xyz");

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
  { label: "YouTube", href: "https://youtube.com/@tensactlab", icon: "youtube" },
] as const;

/** YouTube channel whose latest videos are shown in the menu. The ID stays fixed even if the @handle changes. */
export const YOUTUBE = { handle: "@tensactlab", channelId: "UCO3_ZLiMfrXByx3n2QoobLQ", url: "https://youtube.com/@tensactlab" };

/**
 * GitHub account whose contributors appear in the Contributors section.
 * `repos` empty = every public, non-fork repository of the account. List names to limit it.
 * `exclude` hides logins (for example, your own bot accounts). Bots are hidden automatically.
 */
export const GITHUB = { org: "TensactLab", url: "https://github.com/TensactLab", repos: [] as string[], exclude: [] as string[] };
