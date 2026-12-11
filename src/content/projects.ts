import type { Project } from "@/lib/data/types";

export const PROJECTS: Project[] = [
  { slug: "project-1", thumbnail: "/images/thumbnails/project-1.svg", title: "Project name", area: "Software", date: "2026-12-01", summary: "A short description of the project, its goals, and its current state.", placeholder: true },
  { slug: "project-2", thumbnail: "/images/thumbnails/project-2.svg", title: "Project name", area: "Distributed systems", date: "2026-11-12", summary: "A short description of the project, its goals, and its current state.", placeholder: true },
  { slug: "project-3", thumbnail: "/images/thumbnails/project-3.svg", title: "Project name", area: "Cryptography", date: "2026-10-20", summary: "A short description of the project, its goals, and its current state.", placeholder: true },
  { slug: "project-4", thumbnail: "/images/thumbnails/project-4.svg", title: "Project name", area: "Computational infrastructure", date: "2026-09-30", summary: "A short description of the project, its goals, and its current state.", placeholder: true },
];
