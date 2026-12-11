/**
 * Content access layer.
 *
 * Every page and section reads content through these async functions. Today they return
 * placeholder data from `src/content`. When a CMS is added, replace the bodies here with CMS
 * calls (returning the same types) and nothing else in the app has to change.
 */
import { ABOUT } from "@/content/about";
import { FOCUS_AREAS, HOME, PRINCIPLES } from "@/content/home";
import { NEWS_POSTS } from "@/content/news";
import { PROJECTS } from "@/content/projects";
import { RESEARCH_PAPERS } from "@/content/research";
import { PARTNERS } from "@/content/partners";
import type { FocusArea, TeamMember, NewsPost, Partner, Project, ResearchPaper } from "./types";

export async function getHomeContent() { return HOME; }
export async function getAboutContent() { return ABOUT; }
export async function getTeam(): Promise<TeamMember[]> { return ABOUT.team; }
export async function getFocusAreas(): Promise<FocusArea[]> { return FOCUS_AREAS; }
export async function getPrinciples(): Promise<string[]> { return PRINCIPLES; }
const newestFirst = <T extends { date: string }>(items: T[]): T[] => [...items].sort((a, b) => b.date.localeCompare(a.date));

export async function getResearchPapers(): Promise<ResearchPaper[]> { return newestFirst(RESEARCH_PAPERS); }
export async function getProjects(): Promise<Project[]> { return newestFirst(PROJECTS); }
export async function getNewsPosts(): Promise<NewsPost[]> { return newestFirst(NEWS_POSTS); }
export async function getLatestResearchPapers(n = 3) { return (await getResearchPapers()).slice(0, n); }
export async function getLatestProjects(n = 3) { return (await getProjects()).slice(0, n); }
export async function getLatestNews(n = 3) { return (await getNewsPosts()).slice(0, n); }
export async function getPartners(): Promise<Partner[]> { return PARTNERS; }
export async function getResearchPaper(slug: string) { return RESEARCH_PAPERS.find((p) => p.slug === slug); }
export async function getProject(slug: string) { return PROJECTS.find((p) => p.slug === slug); }
export async function getNewsPost(slug: string) { return NEWS_POSTS.find((p) => p.slug === slug); }
