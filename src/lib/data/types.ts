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
  /** Optional 4:5 banner for the "Latest projects" card (falls back to the logo on a tan background). */
  banner?: string;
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
/** A collaborator listed on /partners, shown under its category. */
export interface Collaborator { slug: string; name: string; description: string; logo?: string; url?: string; category: string; tags?: string[] }
export interface CollaboratorGroup { title: string; items: Collaborator[] }
export interface Faq { question: string; answer: string }

export type SocialIcon = "x" | "linkedin" | "youtube" | "reddit" | "medium";
export interface Social { label: string; href: string; icon: SocialIcon }

export interface Announcement { enabled: boolean; badge: string; text: string; linkLabel: string; href: string; /** Small pictures at the start of the bar: profile photos or thumbnails. Up to 3 are shown. */ images?: string[] }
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
export interface Stat { value: number; label: string; note: string; /** Small pictures stacked beside the number. */ faces: { src: string; alt: string }[]; /** How many more there are beyond the pictures shown. */ more: number }

export interface LegalPage { slug: string; title: string; /** ISO date of the last change */ updated: string; body: Body }

export interface ContactPage { title: string; intro: string; topics: string[]; responseNote: string; location: string }

export interface CareerRole { slug: string; title: string; team: string; location: string; type: string; summary: string; responsibilities: string[]; profile: string[] }
export interface CareersPage { title: string; intro: string; perksTitle: string; perks: { title: string; text: string }[]; rolesTitle: string; roles: CareerRole[]; emptyNote: string; openApplication: string; applyNote: string }

export type EventStatus = "upcoming" | "planned" | "past" | "attending";
export interface EventItem {
  slug: string;
  title: string;
  /** upcoming: hosted, dated. planned: hosted, not yet dated. past: hosted, finished. attending: someone else's event we go to (shown on the calendar). */
  status: EventStatus;
  /** ISO date, YYYY-MM-DD. Optional for planned events. */
  date?: string;
  endDate?: string;
  /** Shown instead of the date when set, e.g. "September 2027". */
  dateLabel?: string;
  city: string;
  venue?: string;
  format: string;
  summary: string;
  about: string[];
  image?: string;
  externalUrl?: string;
  speakers: { name: string; role: string; org: string }[];
  agenda: { time: string; kind: string; title: string }[];
  faqs: { q: string; a: string }[];
}
