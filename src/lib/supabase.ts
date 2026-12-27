/**
 * Minimal Supabase (PostgREST) reader over plain HTTP, server side only.
 * Set in Vercel: SUPABASE_URL and SUPABASE_ANON_KEY (the usual alternative names are accepted too).
 * Tables are protected by Row Level Security: the anon key can only do what the policies in supabase/schema.sql allow (read).
 */
export const GITHUB_TAG_SB = "github-data";

const env = (...names: string[]) => names.map((n) => process.env[n]).find((v) => v && v.trim())?.trim();
const baseUrl = () => env("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL")?.replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
const apiKey = () => env("SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_KEY");

export const supabaseConfigured = () => Boolean(baseUrl() && apiKey());

function authHeaders(key: string): HeadersInit {
  // Older keys are JWTs and go in both headers; the newer "sb_publishable_" keys go in apikey only.
  return key.startsWith("eyJ") ? { apikey: key, Authorization: `Bearer ${key}` } : { apikey: key };
}

export async function supabaseSelect<T>(table: string, query = "select=*"): Promise<T[] | null> {
  const url = baseUrl();
  const key = apiKey();
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/${table}?${query}`, { headers: { ...authHeaders(key), Accept: "application/json" }, next: { revalidate: 300, tags: [GITHUB_TAG_SB] } });
    if (!res.ok) return null;
    return (await res.json()) as T[];
  } catch {
    return null;
  }
}

/** For the status page: what Supabase answers, without caching. */
export async function supabaseProbe(table: string): Promise<{ configured: boolean; status: number; message?: string; rows?: { url: string; hidden: boolean }[] }> {
  const url = baseUrl();
  const key = apiKey();
  if (!url || !key) return { configured: false, status: 0 };
  try {
    const res = await fetch(`${url}/rest/v1/${table}?select=url,hidden`, { headers: { ...authHeaders(key), Accept: "application/json" }, cache: "no-store" });
    const body = (await res.json().catch(() => null)) as unknown;
    if (!res.ok) return { configured: true, status: res.status, message: typeof (body as { message?: string })?.message === "string" ? (body as { message: string }).message : undefined };
    return { configured: true, status: res.status, rows: Array.isArray(body) ? (body as { url: string; hidden: boolean }[]) : [] };
  } catch {
    return { configured: true, status: 0, message: "network error" };
  }
}
