import { SANITY, sanityConfigured } from "./config";

/** Cache tag. The /api/revalidate webhook clears it, so published changes appear within seconds. */
export const SANITY_TAG = "sanity";

/**
 * Runs a GROQ query against Sanity's public CDN over plain HTTP (no SDK needed).
 * Returns null if Sanity is not configured or the request fails, so callers can fall back.
 */
export async function sanityFetch<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  if (!sanityConfigured) return null;
  const qs = new URLSearchParams({ query, perspective: "published" });
  for (const [k, v] of Object.entries(params)) qs.set(`$${k}`, JSON.stringify(v));
  const url = `https://${SANITY.projectId}.apicdn.sanity.io/v${SANITY.apiVersion}/data/query/${SANITY.dataset}?${qs}`;
  try {
    const res = await fetch(url, { next: { tags: [SANITY_TAG], revalidate: 3600 } });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: T };
    return json.result ?? null;
  } catch {
    return null;
  }
}

/** Resizes and optimises an image served by Sanity's CDN. Other URLs are returned unchanged. */
export function sanityImage(url: string | undefined | null, width: number): string {
  if (!url) return "";
  return url.includes("cdn.sanity.io") ? `${url}?w=${width}&auto=format&q=80` : url;
}
