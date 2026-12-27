/**
 * Content access layer. Every page and section reads content through these functions.
 *
 * - With NEXT_PUBLIC_SANITY_PROJECT_ID set, content comes from Sanity (see src/sanity/queries.ts).
 *   Text settings are merged over the defaults in src/content, so a missing field never breaks a page.
 * - Without it, the placeholder content in src/content is used.
 */
import { ABOUT } from "@/content/about";
import { FAQS } from "@/content/faq";
import { FOCUS_AREAS, HOME, PRINCIPLES } from "@/content/home";
import { NEWS_POSTS } from "@/content/news";
import { PARTNERS } from "@/content/partners";
import { EVENTS } from "@/content/events";
import { CAREERS } from "@/content/careers";
import { COLLABORATORS } from "@/content/collaborators";
import { CONTACT } from "@/content/contact";
import { LEGAL_PAGES } from "@/content/legal";
import { PROJECTS } from "@/content/projects";
import { RESEARCH_PAPERS } from "@/content/research";
import { SITE_SETTINGS } from "@/content/site";
import { getContributors, getRepos } from "@/lib/github";
import { languageIconUrl } from "@/components/cards/LanguageIcons";
import { sanityConfigured } from "@/sanity/config";
import { sanityFetch } from "@/sanity/fetch";
import { Q } from "@/sanity/queries";
import type { AboutPage, Faq, FocusArea, HomePage, LegalPage, ContactPage, CareersPage, EventItem, Collaborator, CollaboratorGroup, NewsPost, Partner, Project, ResearchPaper, SiteSettings, Stat, TeamMember } from "./types";

type Plain = Record<string, unknown>;
const isPlain = (v: unknown): v is Plain => typeof v === "object" && v !== null && !Array.isArray(v);

/** Overlays `over` on `base`. Null, undefined and empty strings in `over` are ignored; arrays replace. */
function merge<T>(base: T, over: unknown): T {
  if (!isPlain(base) || !isPlain(over)) return (over === null || over === undefined || over === "" ? base : (over as T));
  const out: Plain = { ...base };
  for (const [k, v] of Object.entries(over)) {
    if (k.startsWith("_")) continue;
    out[k] = k in base ? merge(base[k], v) : v;
  }
  return out as T;
}

/** A list from Sanity when configured, otherwise the placeholder list. */
async function list<T>(query: string, local: T[]): Promise<T[]> {
  if (!sanityConfigured) return local;
  const got = await sanityFetch<T[]>(query);
  // An empty or unreachable dataset shows the placeholder content, so the site is never blank while Sanity is being filled.
  return got && got.length > 0 ? got : local;
}
async function single<T>(query: string, local: T, params: Record<string, unknown> = {}): Promise<T | undefined> {
  if (!sanityConfigured) return local;
  return (await sanityFetch<T>(query, params)) ?? local;
}

const newestFirst = <T extends { date: string }>(items: T[]): T[] => [...items].sort((a, b) => b.date.localeCompare(a.date));

export async function getSiteSettings(): Promise<SiteSettings> {
  return merge(SITE_SETTINGS, sanityConfigured ? await sanityFetch<SiteSettings>(Q.site) : null);
}
export async function getHomePage(): Promise<HomePage> {
  return merge(HOME, sanityConfigured ? await sanityFetch<HomePage>(Q.home) : null);
}
export async function getAboutContent(): Promise<AboutPage> {
  return merge({ title: ABOUT.title, intro: ABOUT.intro, paragraphs: ABOUT.paragraphs, approach: ABOUT.approach }, sanityConfigured ? await sanityFetch<AboutPage>(Q.about) : null);
}
export async function getPrinciples(): Promise<string[]> {
  return (sanityConfigured ? await sanityFetch<string[]>(Q.principles) : null) ?? PRINCIPLES;
}
export async function getTeam(): Promise<TeamMember[]> { return list<TeamMember>(Q.team, ABOUT.team); }
export async function getFocusAreas(): Promise<FocusArea[]> { return list<FocusArea>(Q.focusAreas, FOCUS_AREAS); }
export async function getTeamMember(slug: string) { return (await getTeam()).find((m) => m.slug === slug); }
/** Collaborators grouped by category, in the order the categories are set in Sanity. */
export async function getCollaboratorGroups(): Promise<CollaboratorGroup[]> {
  const all = await list<Collaborator>(Q.collaborators, COLLABORATORS);
  const groups: CollaboratorGroup[] = [];
  for (const c of all) {
    const g = groups.find((x) => x.title === c.category);
    if (g) g.items.push(c); else groups.push({ title: c.category, items: [c] });
  }
  return groups;
}
export async function getPartners(): Promise<Partner[]> { return list<Partner>(Q.partners, PARTNERS); }
export async function getFaqs(): Promise<Faq[]> { return list<Faq>(Q.faqs, FAQS); }

export async function getResearchPapers(): Promise<ResearchPaper[]> { return list<ResearchPaper>(Q.research, newestFirst(RESEARCH_PAPERS)); }
export async function getProjects(): Promise<Project[]> { return list<Project>(Q.projects, newestFirst(PROJECTS)); }
export async function getNewsPosts(): Promise<NewsPost[]> { return list<NewsPost>(Q.news, newestFirst(NEWS_POSTS)); }
export async function getProject(slug: string) { return single<Project>(Q.project, PROJECTS.find((p) => p.slug === slug) as Project, { slug }); }
export async function getNewsPost(slug: string) { return single<NewsPost>(Q.newsPost, NEWS_POSTS.find((p) => p.slug === slug) as NewsPost, { slug }); }

export async function getResearchPaper(slug: string) { return single<ResearchPaper>(Q.researchPaper, RESEARCH_PAPERS.find((p) => p.slug === slug) as ResearchPaper, { slug }); }
export async function getCareersPage() { return merge<CareersPage>(CAREERS, await single<Partial<CareersPage>>(Q.careers, {} as Partial<CareersPage>)); }
export async function getCareerRole(slug: string) { return (await getCareersPage()).roles.find((r) => r.slug === slug); }
export async function getEvents(): Promise<EventItem[]> { return list<EventItem>(Q.events, EVENTS); }
export async function getEvent(slug: string) { return (await getEvents()).find((e) => e.slug === slug); }
export async function getContactPage() { return merge<ContactPage>(CONTACT, await single<Partial<ContactPage>>(Q.contact, {} as Partial<ContactPage>)); }
export async function getLegalPage(slug: string) { return single<LegalPage>(Q.legal, LEGAL_PAGES.find((p) => p.slug === slug) as LegalPage, { slug }); }

export async function getLatestResearchPapers(n = 3) { return (await getResearchPapers()).slice(0, n); }
export async function getLatestProjects(n = 6) { return (await getProjects()).slice(0, n); }
export async function getLatestNews(n = 5) { return (await getNewsPosts()).slice(0, n); }

/** Figures for the stats band. Counted from the content itself and from GitHub, so they are never typed by hand. */
export async function getStats(): Promise<Stat[]> {
  const [papers, projects, gh, repos] = await Promise.all([getResearchPapers(), getProjects(), getContributors(), getRepos()]);
  const langs = [...repos.reduce((m, r) => { for (const l of r.languages) m.set(l, (m.get(l) ?? 0) + 1); return m; }, new Map<string, number>())].sort((a, b) => b[1] - a[1]).map(([l]) => l);
  const SHOWN = 4;
  const stack = (items: { src: string; alt: string }[], total: number) => ({ faces: items.slice(0, SHOWN), more: Math.max(0, total - Math.min(items.length, SHOWN)) });
  return [
    { value: papers.length, label: "Research", note: "Full articles on our research page", ...stack(papers.filter((x) => x.cover).map((x) => ({ src: x.cover, alt: x.title })), papers.length) },
    { value: projects.length, label: "Projects", note: "Open source systems and experiments", ...stack(projects.filter((x) => x.logo).map((x) => ({ src: x.logo, alt: x.title })), projects.length) },
    { value: gh.total, label: "Contributors", note: `${gh.commits} contributions across our repositories`, ...stack(gh.people.map((x) => ({ src: x.avatar, alt: x.login })), gh.total) },
    { value: repos.length, label: "Repositories", note: "Public repositories you can contribute to", ...stack(langs.map((l) => ({ src: languageIconUrl(l), alt: l })).filter((x) => x.src), 0) },
  ];
}
