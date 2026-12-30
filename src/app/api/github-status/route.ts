import { NextRequest, NextResponse } from "next/server";
import { fullNameOf, probe } from "@/lib/github";
import { sameSecret } from "@/lib/secret";
import { supabaseProbe } from "@/lib/supabase";
import { getChannelVideosDetailed } from "@/lib/youtube";

export const dynamic = "force-dynamic";

/**
 * Health check for the GitHub connection. Open
 *   https://YOUR-DOMAIN/api/github-status?secret=SANITY_REVALIDATE_SECRET
 * It reports only counts and status codes (never names of private repositories, never the token).
 */
export async function GET(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ ok: false, reason: "SANITY_REVALIDATE_SECRET is not set in Vercel. Add it (any long random text), redeploy, then use the same text here." }, { status: 401 });
  if (!sameSecret(req.nextUrl.searchParams.get("secret"), secret)) return NextResponse.json({ ok: false, reason: "The secret in the link does not match SANITY_REVALIDATE_SECRET." }, { status: 401 });
  const token = Boolean(process.env.GITHUB_TOKEN);
  const me = token ? await probe("/user") : null;
  const rate = await probe("/rate_limit");
  // Repository links added in Supabase: for each row, can GitHub see it? (404 usually means a typo or a private repository.)
  const sb = await supabaseProbe("github_repos");
  const rows = await Promise.all((sb.rows ?? []).map(async (r, i) => {
    const n = fullNameOf(r.url);
    const g = n && !r.hidden ? await probe(`/repos/${n}`) : null;
    return { row: i + 1, parsed: Boolean(n), hidden: Boolean(r.hidden), githubStatus: g?.status ?? null, isPrivate: g && g.body ? Boolean((g.body as { private?: boolean }).private) : null };
  }));
  const yt = await getChannelVideosDetailed(3);
  return NextResponse.json({
    youtube: { videosFound: yt.videos.length, source: yt.source, hint: "source none means YouTube could not be read: add YOUTUBE_API_KEY (YouTube Data API v3) in Vercel for the most reliable result." },
    tokenSet: token,
    tokenStatus: me?.status ?? null, // 200 = valid, 401 = wrong or expired token
    rateLimit: rate.limit,
    rateRemaining: rate.remaining,
    supabase: { configured: sb.configured, status: sb.status, message: sb.message ?? null, rows },
    hint: "Repositories come only from the Supabase table github_repos. supabase.status 200 with 0 rows means the table is empty; 401/403 means RLS or the key is wrong; 404 means the table does not exist (run supabase/schema.sql). githubStatus 404 on a row means a typo or a private repository.",
  });
}
