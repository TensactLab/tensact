/**
 * Minimal Supabase (PostgREST) reader over plain HTTP, server side only.
 * SUPABASE_URL and SUPABASE_ANON_KEY are set in Vercel (no NEXT_PUBLIC_ prefix, so they never reach the browser).
 * Tables are protected by Row Level Security: the anon key can only do what the policies in supabase/schema.sql allow (read).
 */
export const GITHUB_TAG_SB = "github-data";

export const supabaseConfigured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);

export async function supabaseSelect<T>(table: string, query = "select=*"): Promise<T[] | null> {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
      next: { revalidate: 300, tags: [GITHUB_TAG_SB] },
    });
    if (!res.ok) return null;
    return (await res.json()) as T[];
  } catch {
    return null;
  }
}
