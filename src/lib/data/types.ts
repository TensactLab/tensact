/**
 * Content shapes. The Sanity queries in src/sanity/queries.ts return exactly these types,
 * and the placeholder content in src/content uses them too. `date` is ISO (YYYY-MM-DD).
 */

/** Portable Text, as stored by Sanity. Plain strings are accepted too and become paragraphs ("## " starts a heading). */
export interface PortableBlock { _type: string; _key?: string; [key: string]: unknown }
export type Body = string[] | PortableBlock[];

export interface ResearchPaper {
  slug: string;
  title: string;
  /** Abstract shown on the card. */
  summary: string;
  area: string;
  date: string;
  authors: string;
  /** Wide cover image (16:9). */
  cover: string;
  /** The full article. */
  body: Body;
}
export interface Project {
  slug: string;
  /** Project name. */
  title: string;
  summary: string;
  area: string;
  date: string;
  logo: string;
  /** Optional link to the code (GitHub) or project site. */
  link?: string;
  body: Body;
}
export interface NewsPost {
  slug: string;
  title: string;
  summary: string;
  category: string;
  date: string;
  /** Wide banner image (16:9). */
  banner: string;
  body: Body;
}
export interface FocusArea {
  title: string;
  text: string;
  /** Optional illustration. Without one, the bundled public/images/illustrations/area-N.svg is used. */
  art?: string;
}
export interface TeamMember { slug: string; name: string; role: string; photo: string; bio: string; x?: string; linkedin?: string; github?: string; email?: string; website?: string; location?: string }
export interface Partner { slug: string; name: string; logo?: string; url?: string }
export interface Faq { question: string; answer: string }

export type SocialIcon = "x" | "linkedin" | "youtube";
export interface Social { label: string; href: string; icon: SocialIcon }

export interface Announcement { enabled: boolean; badge: string; text: string; linkLabel: string; href: string }
export interface SiteSettings {
  name: string;
  description: string;
  contactEmail: string;
  footerBlurb: string;
  disclaimer: string;
  announcement: Announcement;
  socials: Social[];
}

/** A section heading: `title` in regular type followed by `accent` in italic, e.g. "Latest" + "projects." */
export interface Heading { title: string; accent: string; text?: string }
export interface HomePage {
  hero: Heading & { ctaLabel: string; ctaHref: string; secondaryLabel: string; secondaryHref: string; partnersLabel: string };
  intro: Heading;
  statement: string;
  projects: Heading;
  focus: Heading;
  research: Heading;
  insights: Heading;
  mission: Heading & { ctaLabel: string; ctaHref: string };
  event?: { label: string; title: string; text: string; date: string; format: string; ctaLabel: string; ctaHref: string; image?: string };
  globe: Heading;
  contributors: Heading & { steps: string[]; ctaLabel: string; browseLabel: string };
  work: Heading & { cards: { title: string; text: string; ctaLabel: string; href: string }[] };
  newsletter: Heading & { placeholder: string; button: string; note: string };
  faq: Heading & { ctaLabel: string; ctaHref: string };
}
export interface AboutPage { title: string; intro: string; paragraphs: string[]; approach: Heading }
export interface Stat { value: number; label: string; note: string }

export interface LegalPage { slug: string; title: string; /** ISO date of the last change */ updated: string; body: Body }

export interface ContactPage { title: string; intro: string; topics: string[]; responseNote: string; location: string }

export interface CareerRole { slug: string; title: string; team: string; location: string; type: string; summary: string; responsibilities: string[]; profile: string[] }
export interface CareersPage { title: string; intro: string; perksTitle: string; perks: { title: string; text: string }[]; rolesTitle: string; roles: CareerRole[]; emptyNote: string; openApplication: string; applyNote: string }
