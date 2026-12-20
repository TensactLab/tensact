/**
 * Sanity connection. Set these in Vercel (and .env.local) once your Sanity project exists:
 *   NEXT_PUBLIC_SANITY_PROJECT_ID   the project ID from sanity.io/manage
 *   NEXT_PUBLIC_SANITY_DATASET      usually "production"
 * Until a project ID is set, the site shows the placeholder content in src/content.
 */
export const SANITY = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2026-02-01",
};
export const sanityConfigured = Boolean(SANITY.projectId);
