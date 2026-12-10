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
import type { FocusArea, Founder, NewsPost, Project, ResearchPaper } from "./types";

export async function getHomeContent() { return HOME; }
export async function getAboutContent() { return ABOUT; }
export async function getFounder(): Promise<Founder> { return ABOUT.founder; }
export async function getFocusAreas(): Promise<FocusArea[]> { return FOCUS_AREAS; }
export async function getPrinciples(): Promise<string[]> { return PRINCIPLES; }
export async function getResearchPapers(): Promise<ResearchPaper[]> { return RESEARCH_PAPERS; }
export async function getProjects(): Promise<Project[]> { return PROJECTS; }
export async function getNewsPosts(): Promise<NewsPost[]> { return NEWS_POSTS; }
